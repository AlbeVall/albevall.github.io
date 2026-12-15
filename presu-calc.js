// =====================================================================
//  MOTOR: METRADOS, ANÁLISIS DE PRECIOS UNITARIOS Y PRESUPUESTO
// =====================================================================
(function (root) {
  const num = v => { if (v === "" || v === null || v === undefined) return null; const n = parseFloat(String(v).replace(/,/g, "")); return isFinite(n) ? n : null };
  const n0 = v => num(v) ?? 0;
  const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;
  const r4 = x => Math.round((x + Number.EPSILON) * 10000) / 10000;

  // Peso del acero corrugado por metro (kg/m)
  const ACERO = { '6 mm': 0.222, '8 mm': 0.395, '1/4"': 0.250, '3/8"': 0.560, '12 mm': 0.888, '1/2"': 0.994, '5/8"': 1.552, '3/4"': 2.235, '1"': 3.973 };

  // Parcial de una fila: veces × largo × ancho × alto × (kg/m); los campos vacíos no intervienen
  function parcialFila(f) {
    const vals = [f.veces, f.l, f.a, f.h, f.kg].map(num).filter(v => v !== null);
    if (!vals.length) return 0;
    return vals.reduce((p, v) => p * v, 1);
  }
  function metrado(p) {
    const filas = p.filas || [];
    if (!filas.length) return n0(p.metManual);
    return r2(filas.reduce((s, f) => s + (f.resta ? -1 : 1) * parcialFila(f), 0));
  }

  // APU: cantidad de MO y equipo por cuadrilla = cuadrilla × jornada / rendimiento
  function apu(a, recursos, jornada) {
    const rec = Object.fromEntries((recursos || []).map(r => [r.id, r]));
    const J = n0(jornada) || 8, R = n0(a && a.rend);
    const filas = [];
    let mo = 0, mat = 0, eq = 0, sub = 0;
    ((a && a.filas) || []).forEach((x, idx) => {
      const r = rec[x.rec]; if (!r) return;
      let cant;
      if ((r.tipo === "MO" || r.tipo === "EQ") && num(x.cuad) !== null && R) cant = n0(x.cuad) * J / R;
      else cant = n0(x.cant);
      cant = r4(cant);
      const parcial = r2(cant * n0(r.precio));
      filas.push({ ...x, idx, r, cant, parcial });
      if (r.tipo === "MO") mo += parcial; else if (r.tipo === "MAT") mat += parcial; else if (r.tipo === "EQ") eq += parcial; else sub += parcial;
    });
    mo = r2(mo); mat = r2(mat); eq = r2(eq); sub = r2(sub);
    const herr = r2(mo * n0(a && a.herr) / 100);
    const total = r2(mo + mat + eq + herr + sub);
    return { filas, mo, mat, eq, herr, sub, total, R, J };
  }

  function presupuesto(P) {
    const items = (P.partidas || []).map(p => {
      if (p.titulo) return { ...p, met: null, pu: null, parcial: null };
      const met = metrado(p), a = apu(P.apu && P.apu[p.id], P.recursos, P.jornada);
      const pu = a.filas.length ? a.total : n0(p.puManual);
      return { ...p, met, pu, apu: a, parcial: r2(met * pu) };
    });
    const cd = r2(items.reduce((s, i) => s + (i.parcial || 0), 0));
    const gg = r2(cd * n0(P.gg) / 100), ut = r2(cd * n0(P.ut) / 100), sub = r2(cd + gg + ut);
    const igv = r2(sub * n0(P.igv ?? 18) / 100);
    // Recursos totales (insumos) del presupuesto
    const ins = {};
    items.forEach(i => { if (!i.apu) return; i.apu.filas.forEach(f => { const k = f.r.id; ins[k] = ins[k] || { r: f.r, cant: 0, parcial: 0 }; ins[k].cant += f.cant * (i.met || 0); ins[k].parcial += f.parcial * (i.met || 0) }) });
    Object.values(ins).forEach(x => { x.cant = r2(x.cant); x.parcial = r2(x.parcial) });
    return { items, cd, gg, ut, sub, igv, total: r2(sub + igv), insumos: Object.values(ins) };
  }

  const API = { ACERO, parcialFila, metrado, apu, presupuesto, num, n0, r2, r4 };
  if (typeof module !== "undefined") module.exports = API; else root.Presu = API;
})(typeof window !== "undefined" ? window : globalThis);
