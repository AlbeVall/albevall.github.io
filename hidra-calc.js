// =====================================================================
//  MOTOR DE HIDRÁULICA
//  Canales (Manning) · Tuberías (Hazen-Williams y Darcy-Weisbach)
//  Instalaciones sanitarias IS.010 · Drenaje pluvial OS.060 (método racional)
// =====================================================================
(function (root) {
  const g = 9.81;
  const nz = v => { if (v === "" || v === null || v === undefined) return null; const n = parseFloat(v); return isFinite(n) ? n : null };
  const n0 = v => nz(v) ?? 0;

  // ---------- Geometría de secciones ----------
  // tipo: rect {b}, trap {b,z}, tri {z}, circ {D}
  function geom(s, y) {
    const b = n0(s.b), z = n0(s.z), D = n0(s.D);
    if (s.tipo === 'circ') {
      const yy = Math.min(Math.max(y, 0), D);
      const th = 2 * Math.acos(1 - 2 * yy / D);       // ángulo central (rad)
      const A = D * D / 8 * (th - Math.sin(th)), P = th * D / 2, T = D * Math.sin(th / 2);
      return { A, P, T, R: P ? A / P : 0 };
    }
    const zz = s.tipo === 'rect' ? 0 : z, bb = s.tipo === 'tri' ? 0 : b;
    const A = (bb + zz * y) * y, P = bb + 2 * y * Math.sqrt(1 + zz * zz), T = bb + 2 * zz * y;
    return { A, P, T, R: P ? A / P : 0 };
  }
  const manningQ = (s, y, n, S) => { const G = geom(s, y); return G.A * Math.pow(G.R, 2 / 3) * Math.sqrt(S) / n };
  function biseccion(f, a, b, it = 200) { let fa = f(a); for (let i = 0; i < it; i++) { const m = (a + b) / 2, fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm } if (b - a < 1e-7) break } return (a + b) / 2 }
  function canal(s, Q, n, S) {
    Q = n0(Q); n = n0(n); S = n0(S);
    const ymax = s.tipo === 'circ' ? n0(s.D) * 0.9999 : 50;
    let yn = null, lleno = false;
    if (Q > 0 && n > 0 && S > 0) {
      if (s.tipo === 'circ') {
        // la capacidad máxima de un conducto circular ocurre cerca de y/D = 0.938
        const ycap = 0.938 * n0(s.D), Qmax = manningQ(s, ycap, n, S);
        if (Q > Qmax) lleno = true; else yn = biseccion(y => manningQ(s, y, n, S) - Q, 1e-6, ycap);
      } else yn = biseccion(y => manningQ(s, y, n, S) - Q, 1e-6, ymax);
    }
    const yc = Q > 0 ? biseccion(y => { const G = geom(s, y); return G.T ? Q * Q * G.T / (g * G.A ** 3) - 1 : -1 }, 1e-6, ymax) : null;
    const r = { yn, yc, lleno };
    if (yn !== null) {
      const G = geom(s, yn), v = Q / G.A, Dh = G.A / G.T, F = v / Math.sqrt(g * Dh);
      Object.assign(r, G, { v, Dh, F, E: yn + v * v / (2 * g), regimen: F < 0.95 ? 'Subcrítico' : F > 1.05 ? 'Supercrítico' : 'Crítico (inestable)' });
      const Gc = geom(s, yc); r.Sc = Math.pow(n * (Q / Gc.A) / Math.pow(Gc.R, 2 / 3), 2);
    }
    return r;
  }

  // ---------- Tuberías ----------
  // Q (L/s), D (mm), L (m), C (HW), eps (mm), K (suma de accesorios), z1, z2 (m), P1 (m)
  function tuberia(u) {
    const Q = n0(u.Q) / 1000, D = n0(u.D) / 1000, L = n0(u.L), C = n0(u.C), e = n0(u.eps) / 1000, K = n0(u.K), nu = n0(u.nu) || 1.01e-6;
    const A = Math.PI * D * D / 4, v = A ? Q / A : 0, hv = v * v / (2 * g);
    const hfHW = C && D && Q ? 10.67 * L * Math.pow(Q, 1.852) / (Math.pow(C, 1.852) * Math.pow(D, 4.8704)) : 0;
    const Re = D ? v * D / nu : 0;
    let f = 0; if (Re > 0) f = Re < 2000 ? 64 / Re : 0.25 / Math.pow(Math.log10(e / (3.7 * D) + 5.74 / Math.pow(Re, 0.9)), 2);
    const hfDW = D ? f * L / D * hv : 0, hm = K * hv;
    const metodo = u.metodo === 'dw' ? 'dw' : 'hw', hf = metodo === 'dw' ? hfDW : hfHW;
    const Pf = n0(u.P1) + n0(u.z1) - n0(u.z2) - hf - hm;
    return { Q, D, A, v, hv, hfHW, hfDW, Re, f, hm, hf, ht: hf + hm, Sf: L ? hf / L : 0, Pf, metodo, regimen: Re < 2000 ? 'Laminar' : Re < 4000 ? 'Transición' : 'Turbulento' };
  }

  // ---------- IS.010 ----------
  const UNIF = [[200, 1500], [300, 1700], [400, 1900], [500, 2100], [600, 2200], [700, 2300], [800, 2400], [900, 2500], [1000, 2600], [1200, 2800], [1400, 3000], [1700, 3400], [2000, 3800], [2500, 4500], [3000, 5000]];
  const MULTI = { 1: 500, 2: 850, 3: 1200, 4: 1350, 5: 1500 };
  function dotUnif(area) { const a = n0(area); for (const [lim, d] of UNIF) if (a <= lim) return d; return 5000 + Math.ceil((a - 3000) / 100) * 100 }
  const dotDepto = dorm => { const d = Math.max(1, Math.round(n0(dorm))); return d <= 5 ? MULTI[d] : 1500 + (d - 5) * 80 };
  function almacenamiento(Qd, sistema) {
    Qd = n0(Qd);
    if (sistema === 'te') return { te: Math.max(Qd, 1000), ci: 0 };
    if (sistema === 'ci') return { ci: Qd, te: 0 };
    return { ci: Qd * 3 / 4, te: Qd / 3 };
  }
  // Anexo N.° 3: gasto probable (L/s) por unidades de gasto: [UG, tanque, válvula]
  const HUNTER = [[3, .12, null], [4, .16, null], [5, .23, .91], [6, .25, .94], [7, .28, .97], [8, .29, 1.00], [9, .32, 1.03], [10, .34, 1.06], [12, .38, 1.12], [14, .42, 1.17], [16, .46, 1.22], [18, .50, 1.27], [20, .54, 1.33], [22, .58, 1.37], [24, .61, 1.42], [26, .67, 1.45], [28, .71, 1.51], [30, .75, 1.55], [32, .79, 1.59], [34, .82, 1.63], [36, .85, 1.67], [38, .88, 1.70], [40, .91, 1.74], [42, .95, 1.78], [44, 1.00, 1.82], [46, 1.03, 1.84], [48, 1.09, 1.92], [50, 1.13, 1.97], [55, 1.19, 2.04], [60, 1.25, 2.11], [65, 1.31, 2.17], [70, 1.36, 2.23], [75, 1.41, 2.29], [80, 1.45, 2.35], [85, 1.50, 2.40], [90, 1.56, 2.45], [95, 1.62, 2.50], [100, 1.67, 2.55], [110, 1.75, 2.60], [120, 1.83, 2.72], [130, 1.91, 2.80], [140, 1.98, 2.85], [150, 2.06, 2.95], [160, 2.14, 3.04], [170, 2.22, 3.12], [180, 2.29, 3.20], [190, 2.37, 3.25], [200, 2.45, 3.36], [210, 2.53, 3.44], [220, 2.60, 3.51], [230, 2.65, 3.58], [240, 2.75, 3.65], [250, 2.84, 3.71], [260, 2.91, 3.79], [270, 2.99, 3.87], [280, 3.07, 3.94], [290, 3.15, 4.04], [300, 3.32, 4.12], [320, 3.37, 4.24], [340, 3.52, 4.35], [380, 3.79, 4.71], [390, 3.86, 4.80], [400, 3.94, 4.90], [420, 4.12, 5.11], [440, 4.24, 5.21], [460, 4.35, 5.31], [480, 4.46, 5.41], [500, 4.58, 5.51]];
  function hunter(UG, valvula) {
    const u = n0(UG), col = valvula ? 2 : 1, T = HUNTER.filter(r => r[col] !== null);
    if (u <= 0) return 0; if (u <= T[0][0]) return T[0][col]; if (u >= T[T.length - 1][0]) return null;
    for (let i = 0; i < T.length - 1; i++) { const a = T[i], b = T[i + 1]; if (u >= a[0] && u <= b[0]) return a[col] + (u - a[0]) / (b[0] - a[0]) * (b[col] - a[col]) }
    return null;
  }
  // Diámetros comerciales (mm interior aproximado PVC clase 10) y velocidad máxima IS.010
  const DIAM = [['1/2"', 15, 1.90], ['3/4"', 20, 2.20], ['1"', 25, 2.48], ['1 1/4"', 32, 2.85], ['1 1/2"', 40, 3.00], ['2"', 50, 3.00], ['2 1/2"', 65, 3.00], ['3"', 80, 3.00], ['4"', 100, 3.00]];
  function diametro(Qls) {
    const Q = n0(Qls) / 1000;
    const filas = DIAM.map(([t, mm, vmax]) => { const A = Math.PI * (mm / 1000) ** 2 / 4, v = Q / A; return { t, mm, vmax, v, ok: v <= vmax && v >= 0.6 } });
    const ok = filas.find(f => f.v <= f.vmax) || null;
    return { filas, elegido: ok };
  }

  // ---------- Drenaje pluvial ----------
  // Q = 0.278 Σ(Cj·Aj)·I  (A en km², I en mm/h, Q en m³/s)
  function racional(subs, I) { const CA = subs.reduce((s, x) => s + n0(x.C) * n0(x.A), 0), A = subs.reduce((s, x) => s + n0(x.A), 0); return { Q: 0.278 * CA * n0(I), A, C: A ? CA / A : 0 } }
  const kirpich = (L, S) => (n0(L) && n0(S)) ? 0.01947 * Math.pow(n0(L), 0.77) * Math.pow(n0(S), -0.385) : null; // min, L en m, S en m/m

  const API = { geom, manningQ, canal, tuberia, UNIF, MULTI, dotUnif, dotDepto, almacenamiento, HUNTER, hunter, DIAM, diametro, racional, kirpich, nz, n0, g };
  if (typeof module !== "undefined") module.exports = API; else root.Hidra = API;
})(typeof window !== "undefined" ? window : globalThis);
