// =====================================================================
//  MOTOR DE MECÁNICA DE SUELOS
//  Clasificación SUCS (ASTM D2487) y AASHTO (M 145) · Capacidad portante
//  (ecuación general de Meyerhof con factores de Vesic, De Beer y Hansen)
//  Asentamiento elástico y por consolidación · Proctor y cono de arena
// =====================================================================
(function (root) {
  const D = Math.PI / 180;
  const nz = v => { if (v === "" || v === null || v === undefined) return null; const n = parseFloat(v); return isFinite(n) ? n : null };
  const n0 = v => nz(v) ?? 0;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  const TAMICES = [['3"', 75], ['2"', 50], ['1 1/2"', 37.5], ['1"', 25], ['3/4"', 19], ['3/8"', 9.5], ['N.° 4', 4.75], ['N.° 10', 2.0], ['N.° 20', 0.85], ['N.° 40', 0.425], ['N.° 60', 0.25], ['N.° 100', 0.15], ['N.° 200', 0.075]];

  // ---------- Granulometría ----------
  function granulometria(ret, total) {
    const T = n0(total); let ac = 0;
    const filas = TAMICES.map(([t, mm], i) => {
      const r = n0(ret[i]); ac += r;
      const pr = T ? r / T * 100 : 0, pa = T ? ac / T * 100 : 0;
      return { t, mm, ret: r, pRet: pr, pAc: pa, pasa: Math.max(0, 100 - pa) };
    });
    const pasa = mm => { const f = filas.find(x => Math.abs(x.mm - mm) < 1e-9); return f ? f.pasa : null };
    return { filas, P4: pasa(4.75), P10: pasa(2.0), P40: pasa(0.425), P200: pasa(0.075), sumRet: ac, fondo: T - ac };
  }
  // Diámetro para un % que pasa (interpolación semilogarítmica)
  function Dx(filas, p) {
    const pts = filas.map(f => [f.mm, f.pasa]).sort((a, b) => b[0] - a[0]);
    for (let i = 0; i < pts.length - 1; i++) {
      const [d1, p1] = pts[i], [d2, p2] = pts[i + 1];
      if (p1 >= p && p2 <= p && p1 !== p2) return Math.pow(10, Math.log10(d2) + (p - p2) / (p1 - p2) * (Math.log10(d1) - Math.log10(d2)));
    }
    return null;
  }

  // ---------- SUCS ----------
  const lineaA = LL => 0.73 * (LL - 20);
  function finos(LL, IP, np) {
    if (np || IP < 4 || IP < lineaA(LL)) return LL >= 50 ? 'MH' : 'ML';
    if (IP <= 7 && LL < 50) return 'CL-ML';
    return LL >= 50 ? 'CH' : 'CL';
  }
  const NOMBRE = { GW: 'Grava bien graduada', GP: 'Grava mal graduada', SW: 'Arena bien graduada', SP: 'Arena mal graduada', GM: 'Grava limosa', GC: 'Grava arcillosa', SM: 'Arena limosa', SC: 'Arena arcillosa', 'GC-GM': 'Grava limo-arcillosa', 'SC-SM': 'Arena limo-arcillosa', ML: 'Limo de baja plasticidad', CL: 'Arcilla de baja plasticidad', 'CL-ML': 'Arcilla limosa de baja plasticidad', MH: 'Limo de alta plasticidad', CH: 'Arcilla de alta plasticidad' };
  function sucs(g, LL, LP, np, d) {
    const F = g.P200, P4 = g.P4; LL = n0(LL); const IP = np ? 0 : Math.max(0, LL - n0(LP));
    if (F === null || P4 === null) return null;
    const D10 = d.D10, D30 = d.D30, D60 = d.D60;
    const Cu = D10 && D60 ? D60 / D10 : null, Cc = D10 && D30 && D60 ? D30 * D30 / (D10 * D60) : null;
    const res = { F, IP, LL, Cu, Cc };
    if (F >= 50) { const s = finos(LL, IP, np); return { ...res, simbolo: s, nombre: NOMBRE[s], grupo: 'Suelo fino' } }
    const G = 100 - P4, S = P4 - F, pref = G > S ? 'G' : 'S';
    const bien = pref === 'G' ? (Cu !== null && Cc !== null && Cu >= 4 && Cc >= 1 && Cc <= 3) : (Cu !== null && Cc !== null && Cu >= 6 && Cc >= 1 && Cc <= 3);
    const gr = bien ? 'W' : 'P';
    const ff = finos(LL, IP, np), tf = ff === 'CL-ML' ? 'CM' : (ff[0] === 'C' ? 'C' : 'M');
    let s;
    if (F < 5) s = pref + gr;
    else if (F <= 12) s = `${pref}${gr}-${pref}${tf === 'CM' ? 'C' : tf}`;
    else s = tf === 'CM' ? `${pref}C-${pref}M` : pref + tf;
    let nombre = NOMBRE[s];
    if (!nombre) { const [a, b] = s.split('-'); nombre = `${NOMBRE[a]} con ${b.endsWith('M') ? 'limo' : 'arcilla'}` }
    return { ...res, simbolo: s, nombre, grupo: pref === 'G' ? 'Suelo grueso · grava' : 'Suelo grueso · arena', G, S };
  }

  // ---------- AASHTO ----------
  function aashto(g, LL, LP, np) {
    const F = g.P200, P10 = g.P10, P40 = g.P40; LL = n0(LL); const IP = np ? 0 : Math.max(0, LL - n0(LP));
    if (F === null) return null;
    let grupo;
    if (F <= 35) {
      if (P10 <= 50 && P40 <= 30 && F <= 15 && IP <= 6) grupo = 'A-1-a';
      else if (P40 <= 50 && F <= 25 && IP <= 6) grupo = 'A-1-b';
      else if (P40 >= 51 && F <= 10 && np) grupo = 'A-3';
      else if (LL <= 40 && IP <= 10) grupo = 'A-2-4';
      else if (LL >= 41 && IP <= 10) grupo = 'A-2-5';
      else if (LL <= 40) grupo = 'A-2-6';
      else grupo = 'A-2-7';
    } else {
      if (LL <= 40 && IP <= 10) grupo = 'A-4';
      else if (LL >= 41 && IP <= 10) grupo = 'A-5';
      else if (LL <= 40) grupo = 'A-6';
      else grupo = IP <= LL - 30 ? 'A-7-5' : 'A-7-6';
    }
    const a = clamp(F - 35, 0, 40), b = clamp(LL - 40, 0, 20), c = clamp(F - 15, 0, 40), dd = clamp(IP - 10, 0, 20);
    let IG;
    if (['A-1-a', 'A-1-b', 'A-3', 'A-2-4', 'A-2-5'].includes(grupo)) IG = 0;
    else if (grupo === 'A-2-6' || grupo === 'A-2-7') IG = 0.01 * c * dd;
    else IG = a * (0.2 + 0.005 * b) + 0.01 * c * dd;
    IG = Math.max(0, Math.round(IG));
    const desc = { 'A-1-a': 'Fragmentos de roca, grava y arena', 'A-1-b': 'Fragmentos de roca, grava y arena', 'A-3': 'Arena fina', 'A-2-4': 'Grava y arena limosa o arcillosa', 'A-2-5': 'Grava y arena limosa o arcillosa', 'A-2-6': 'Grava y arena limosa o arcillosa', 'A-2-7': 'Grava y arena limosa o arcillosa', 'A-4': 'Suelo limoso', 'A-5': 'Suelo limoso', 'A-6': 'Suelo arcilloso', 'A-7-5': 'Suelo arcilloso', 'A-7-6': 'Suelo arcilloso' }[grupo];
    const sub = F <= 35 ? 'Excelente a bueno como subrasante' : 'Regular a malo como subrasante';
    return { grupo, IG, texto: `${grupo} (${IG})`, desc, sub, IP };
  }

  // ---------- Capacidad portante ----------
  function factores(phi) {
    const t = Math.tan(phi * D);
    const Nq = phi ? Math.pow(Math.tan((45 + phi / 2) * D), 2) * Math.exp(Math.PI * t) : 1;
    const Nc = phi ? (Nq - 1) / t : 5.14;
    const Ng = 2 * (Nq + 1) * t;
    return { Nc, Nq, Ng };
  }
  // u: c (t/m²), phi (°), g (t/m³ sobre NF), gsat, B, L, Df, Dw (prof. NF, null = no hay), beta (°), FS, local (bool), forma: 'rect'|'corrida'|'circ'
  function capacidad(u) {
    let c = n0(u.c), phi = n0(u.phi);
    if (u.local) { c = 2 / 3 * c; phi = Math.atan(2 / 3 * Math.tan(phi * D)) / D }
    const B = n0(u.B), L = u.forma === 'corrida' ? Infinity : (u.forma === 'circ' ? B : Math.max(n0(u.L), B)), Df = n0(u.Df);
    const g = n0(u.g), gs = n0(u.gsat) || g, gw = 1, gp = gs - gw, Dw = nz(u.Dw), beta = n0(u.beta);
    const { Nc, Nq, Ng } = factores(phi);
    // sobrecarga y peso unitario con nivel freático
    let q, gb, caso = 'Sin nivel freático';
    if (Dw === null || Dw >= Df + B) { q = g * Df; gb = g; if (Dw !== null) caso = 'NF por debajo de Df + B: no influye' }
    else if (Dw <= Df) { q = g * Math.max(Dw, 0) + gp * (Df - Math.max(Dw, 0)); gb = gp; caso = 'NF sobre el nivel de cimentación' }
    else { q = g * Df; gb = gp + (Dw - Df) / B * (g - gp); caso = 'NF entre Df y Df + B' }
    const BL = isFinite(L) ? B / L : 0, t = Math.tan(phi * D);
    const Fcs = 1 + BL * Nq / Nc, Fqs = 1 + BL * t, Fgs = Math.max(1 - 0.4 * BL, 0.6);
    const k = Df / B <= 1 ? Df / B : Math.atan(Df / B);
    const Fqd = phi ? 1 + 2 * t * Math.pow(1 - Math.sin(phi * D), 2) * k : 1;
    const Fcd = phi ? Fqd - (1 - Fqd) / (Nc * t) : 1 + 0.4 * k;
    const Fgd = 1;
    const Fci = Math.pow(1 - beta / 90, 2), Fqi = Fci, Fgi = phi ? Math.pow(Math.max(1 - beta / phi, 0), 2) : 1;
    const t1 = c * Nc * Fcs * Fcd * Fci, t2 = q * Nq * Fqs * Fqd * Fqi, t3 = 0.5 * gb * B * Ng * Fgs * Fgd * Fgi;
    const qu = t1 + t2 + t3, FS = n0(u.FS) || 3, qadm = qu / FS, qnet = (qu - q) / FS;
    return { c, phi, Nc, Nq, Ng, q, gb, caso, Fcs, Fqs, Fgs, Fcd, Fqd, Fgd, Fci, Fqi, Fgi, t1, t2, t3, qu, FS, qadm, qnet, B, L, Df };
  }

  // ---------- Asentamiento elástico ----------
  // Factores de influencia (cimentación flexible: centro, esquina, promedio; rígida)
  const IF = [[1, 1.12, 0.56, 0.95, 0.82], [1.5, 1.36, 0.68, 1.15, 1.06], [2, 1.53, 0.77, 1.30, 1.20], [3, 1.78, 0.89, 1.52, 1.42], [5, 2.10, 1.05, 1.83, 1.70], [10, 2.54, 1.27, 2.25, 2.10]];
  function factorIf(LB, col) {
    const x = clamp(LB, 1, 10); for (let i = 0; i < IF.length - 1; i++) { const a = IF[i], b = IF[i + 1]; if (x >= a[0] && x <= b[0]) return a[col] + (x - a[0]) / (b[0] - a[0]) * (b[col] - a[col]) }
    return IF[IF.length - 1][col];
  }
  // q (t/m²), B (m), Es (t/m²), mu, LB, tipo: 1 centro, 2 esquina, 3 promedio, 4 rígida → Si en cm
  function elastico(u) { const If = factorIf(n0(u.LB) || 1, n0(u.tipo) || 4); const Si = n0(u.q) * n0(u.B) * (1 - n0(u.mu) ** 2) / (n0(u.Es) || 1) * If * 100; return { If, Si } }

  // ---------- Consolidación ----------
  // q neto (t/m²), B, L, Df, ztop (prof. techo de arcilla desde superficie), H (espesor), g, gsat, Dw, e0, Cc, Cs, sc (preconsolidación, vacío = NC)
  function consolidacion(u) {
    const B = n0(u.B), L = Math.max(n0(u.L), B), Df = n0(u.Df), zt = n0(u.ztop), H = n0(u.H), g = n0(u.g), gs = n0(u.gsat) || g, Dw = nz(u.Dw);
    const zm = zt + H / 2;
    const sv = z => { if (Dw === null || z <= Dw) return g * z; return g * Dw + (gs - 1) * (z - Dw) };
    const s0 = sv(zm), z = Math.max(zm - Df, 0);
    const ds = n0(u.q) * B * L / ((B + z) * (L + z));
    const sf = s0 + ds, e0 = n0(u.e0), Cc = n0(u.Cc), Cs = n0(u.Cs), sc = nz(u.sc);
    let Sc, tipo;
    if (sc === null || sc <= s0) { Sc = Cc * H / (1 + e0) * Math.log10(sf / s0); tipo = 'Normalmente consolidada' }
    else if (sf <= sc) { Sc = Cs * H / (1 + e0) * Math.log10(sf / s0); tipo = 'Preconsolidada (σf ≤ σc)' }
    else { Sc = H / (1 + e0) * (Cs * Math.log10(sc / s0) + Cc * Math.log10(sf / sc)); tipo = 'Preconsolidada (σf > σc)' }
    return { zm, s0, z, ds, sf, Sc: Sc * 100, tipo, OCR: sc ? sc / s0 : 1 };
  }

  // ---------- Proctor ----------
  // pts: [{w (%), Wms (g)}], Wm molde (g), V (cm³), Gs
  function proctor(pts, Wm, V, Gs) {
    const P = pts.filter(p => nz(p.w) !== null && nz(p.Wms) !== null).map(p => { const gh = (n0(p.Wms) - n0(Wm)) / (n0(V) || 1); return { w: n0(p.w), gh, gd: gh / (1 + n0(p.w) / 100) } });
    let fit = null, MDS = null, OCH = null;
    if (P.length >= 3) {
      // mínimos cuadrados: gd = a + b w + c w²
      let S = [0, 0, 0, 0, 0], T = [0, 0, 0];
      P.forEach(p => { const x = p.w; for (let k = 0; k < 5; k++) S[k] += x ** k; for (let k = 0; k < 3; k++) T[k] += p.gd * x ** k });
      const M = [[S[0], S[1], S[2]], [S[1], S[2], S[3]], [S[2], S[3], S[4]]];
      const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      const d0 = det(M); if (Math.abs(d0) > 1e-12) {
        const col = j => M.map((r, i) => r.map((v, k) => k === j ? T[i] : v));
        const a = det(col(0)) / d0, b = det(col(1)) / d0, c = det(col(2)) / d0;
        fit = { a, b, c };
        if (c < 0) { OCH = -b / (2 * c); MDS = a + b * OCH + c * OCH * OCH }
      }
    }
    if (MDS === null && P.length) { const m = P.reduce((x, y) => y.gd > x.gd ? y : x); MDS = m.gd; OCH = m.w }
    const zav = w => n0(Gs) ? n0(Gs) / (1 + w / 100 * n0(Gs)) : null;
    return { P, fit, MDS, OCH, zav };
  }
  // Cono de arena: Wi, Wf (frasco+arena, g), Wcono (arena en el cono, g), rhoA (g/cm³), Wsh (suelo húmedo, g), w (%), MDS, req (%)
  function cono(u) {
    const Va = (n0(u.Wi) - n0(u.Wf) - n0(u.Wcono)) / (n0(u.rhoA) || 1);
    const gh = Va ? n0(u.Wsh) / Va : 0, gd = gh / (1 + n0(u.w) / 100), pc = n0(u.MDS) ? gd / n0(u.MDS) * 100 : null;
    return { Va, gh, gd, pc, cumple: pc !== null ? pc >= n0(u.req) : null };
  }

  const API = { TAMICES, granulometria, Dx, sucs, aashto, lineaA, factores, capacidad, IF, factorIf, elastico, consolidacion, proctor, cono, nz, n0 };
  if (typeof module !== "undefined") module.exports = API; else root.Suelos = API;
})(typeof window !== "undefined" ? window : globalThis);
