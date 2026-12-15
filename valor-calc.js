// =====================================================================
//  MOTOR DE CÁLCULO DE VALORIZACIONES DE OBRA
//  Reajustes: D.S. 011-79-VC y modificatorias (017-79-VC, 006-86-VC)
//  Amortización del adelanto directo: descuentos proporcionales
// =====================================================================
(function (root) {
  const r2 = x => Math.round((x + Number.EPSILON) * 100) / 100;
  const r3 = x => Math.round((x + Number.EPSILON) * 1000) / 1000;
  const num = v => { const n = typeof v === "number" ? v : parseFloat(String(v ?? "").replace(/,/g, "")); return isFinite(n) ? n : 0 };
  const esPartida = p => p && p.met !== null && p.met !== "" && p.met !== undefined && num(p.pu) !== 0;

  // Coeficiente K = Σ aᵢ·(Irᵢ/Ioᵢ), redondeado a 3 decimales
  function calcK(formula, ind) {
    let suma = 0, ok = true; const det = [];
    for (const m of formula || []) {
      const a = num(m.coef), io = num(m.io), ir = num(ind && ind[m.cod]);
      if (!io || !ir) ok = false;
      const t = io ? a * ir / io : 0;
      det.push({ cod: m.cod, desc: m.desc, coef: a, io, ir, termino: t });
      suma += t;
    }
    const sc = (formula || []).reduce((s, m) => s + num(m.coef), 0);
    return { K: (formula && formula.length && ok) ? r3(suma) : null, det, sumaCoef: r3(sc) };
  }

  function metVigente(o, p) {
    const ded = (o.deductivos || []).filter(d => d.partida === p.id).reduce((s, d) => s + num(d.met), 0);
    return num(p.met) - ded - num(p.ded);
  }

  function calcular(o) {
    const gg = num(o.gg) / 100, ut = num(o.ut) / 100, igv = (o.igv === undefined ? 18 : num(o.igv)) / 100;
    const f = 1 + gg + ut;
    const parts = (o.partidas || []).filter(esPartida);
    const P = parts.filter(p => (p.tipo || "P") === "P"), A = parts.filter(p => p.tipo === "A");
    const cdC = r2(P.reduce((s, p) => s + num(p.met) * num(p.pu), 0));
    const C = r2(cdC * f);                                   // monto contractual sin IGV (base de amortización)
    const cdVig = r2(P.reduce((s, p) => s + metVigente(o, p) * num(p.pu), 0));
    const cdAd = r2(A.reduce((s, p) => s + num(p.met) * num(p.pu), 0));
    const pres = {
      cd: cdC, gg: r2(cdC * gg), ut: r2(cdC * ut), C, igv: r2(C * igv), total: r2(C * (1 + igv)),
      cdVigente: cdVig, vigente: r2(cdVig * f), cdAdic: cdAd, adicional: r2(cdAd * f),
      deductivo: r2((cdC - cdVig) * f)
    };

    const AD = num(o.adelantos?.ad?.monto), Ka = num(o.adelantos?.ad?.ka);
    const mats = (o.adelantos?.mat || []).map(m => ({ ...m, monto: num(m.monto) }));
    let amADprev = 0; const amMatPrev = mats.map(() => 0);
    const acum = {}; // metrado acumulado por partida
    let Vac = 0, Rac = 0, Vaac = 0, progAc = 0;
    const vals = [];

    (o.meses || []).forEach((mes, i) => {
      const met = mes.met || {};
      let cdP = 0, cdA = 0;
      const filas = parts.map(p => {
        const ant = acum[p.id] || 0, act = num(met[p.id]);
        const ac = ant + act; acum[p.id] = ac;
        const vig = p.tipo === "A" ? num(p.met) : metVigente(o, p);
        const pu = num(p.pu);
        if ((p.tipo || "P") === "P") cdP += act * pu; else cdA += act * pu;
        return { id: p.id, ant, act, ac, vig, saldo: vig - ac, pct: vig ? ac / vig : 0, exceso: ac > vig + 1e-9,
                 vAnt: r2(ant * pu), vAct: r2(act * pu), vAc: r2(ac * pu), vSaldo: r2((vig - ac) * pu) };
      });
      cdP = r2(cdP); cdA = r2(cdA);
      const V = r2(cdP * f), Va = r2(cdA * f);
      const { K, det } = calcK(o.formula, mes.ind);
      const Kx = K === null ? 1 : K;
      const R = r2(V * (Kx - 1)), Ra = r2(Va * (Kx - 1));

      // Amortización proporcional del adelanto directo (sin IGV)
      let amAD = C ? r2(AD * V / C) : 0;
      amAD = Math.min(amAD, r2(AD - amADprev)); amADprev = r2(amADprev + amAD);
      // Deducción del reajuste que no corresponde por adelanto directo: D = Am·(K−Ka)/Ka
      const dAD = (AD && Ka && K !== null) ? r2(amAD * (K - Ka) / Ka) : 0;

      // Adelantos para materiales: amortización proporcional y deducción D = A·(Imr−Ima)/Imo
      const mDet = mats.map((m, j) => {
        let am = C ? r2(m.monto * V / C) : 0;
        am = Math.min(am, r2(m.monto - amMatPrev[j])); amMatPrev[j] = r2(amMatPrev[j] + am);
        const imr = num(mes.ind && mes.ind[m.cod]), ima = num(m.ima), imo = num(m.imo);
        const d = (imr && imo) ? r2(am * (imr - ima) / imo) : 0;
        return { desc: m.desc, cod: m.cod, am, d, imr, ima, imo };
      });
      const amMat = r2(mDet.reduce((s, x) => s + x.am, 0)), dMat = r2(mDet.reduce((s, x) => s + x.d, 0));

      const neto = r2(V + R - amAD - amMat - dAD - dMat);
      const netoA = r2(Va + Ra);
      const sub = r2(neto + netoA);
      const vIgv = r2(sub * igv);

      Vac = r2(Vac + V); Rac = r2(Rac + R); Vaac = r2(Vaac + Va);
      progAc += num(mes.prog);
      const base = pres.vigente || C;
      vals.push({
        n: i + 1, periodo: mes.periodo || "", filas,
        cd: cdP, gg: r2(cdP * gg), ut: r2(cdP * ut), V, K, kDet: det, R,
        amAD, dAD, amMat, dMat, mDet, neto,
        cdA, Va, Ra, netoA, sub, igv: vIgv, total: r2(sub + vIgv),
        acum: { V: Vac, R: Rac, Va: Vaac, amAD: amADprev, amMat: r2(amMatPrev.reduce((s, x) => s + x, 0)) },
        avance: { real: base ? Vac / base * 100 : 0, mes: base ? V / base * 100 : 0, prog: progAc, progMes: num(mes.prog) },
        excesos: filas.filter(x => x.exceso).length
      });
    });
    return { pres, vals, f, saldoAD: r2(AD - amADprev), saldoMat: r2(mats.reduce((s, m, j) => s + m.monto - amMatPrev[j], 0)) };
  }

  // Lee filas pegadas desde Excel/S10: Ítem | Descripción | Und | Metrado | P.U.
  function parsearPresupuesto(texto) {
    const out = [];
    const lin = String(texto || "").replace(/\r/g, "").split("\n").filter(l => l.trim());
    for (const l of lin) {
      const c = l.split("\t").map(s => s.trim());
      if (c.length < 2) continue;
      const [item, desc, und, met, pu] = c;
      if (/^(item|ítem)$/i.test(item)) continue;
      const m = met === undefined || met === "" ? null : num(met);
      out.push({ item, desc: desc || "", und: und || "", met: (und && m !== null) ? m : null, pu: (und && m !== null) ? num(pu) : 0 });
    }
    return out;
  }

  const API = { calcular, calcK, parsearPresupuesto, r2, r3, num, esPartida, metVigente };
  if (typeof module !== "undefined") module.exports = API; else root.Valor = API;
})(typeof window !== "undefined" ? window : globalThis);
