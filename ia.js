// =====================================================================
//  PREGÚNTALE A TU IA · Cálculo vivo
//  Prepara una pregunta con los datos del cálculo en pantalla y la abre
//  en la IA que elija el usuario (Claude, ChatGPT o Gemini), con SU
//  propia cuenta. Cálculo vivo no envía nada a ningún servidor ni paga
//  ninguna API: el texto solo se copia y se abre en otra pestaña.
//
//  Privacidad: nunca se incluye el nombre del proyecto, el correo ni nada
//  de la cuenta. El usuario ve el texto completo antes de enviarlo.
// =====================================================================
(function () {
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const herramienta = (document.title.split("·")[0] || "").trim();

  const IAS = [
    { id: "claude", nom: "Claude", url: q => "https://claude.ai/new" + (q ? "?q=" + q : "") },
    { id: "chatgpt", nom: "ChatGPT", url: q => "https://chatgpt.com/" + (q ? "?q=" + q : "") },
    { id: "gemini", nom: "Gemini", url: () => "https://gemini.google.com/app" },
  ];
  const SUG = ["Explícame estos resultados paso a paso", "¿Cumple con la norma? ¿Por qué?", "¿De dónde sale cada fórmula?", "¿Qué dato cambio para mejorar el diseño?", "Hazme 3 preguntas para comprobar si entendí este cálculo"];

  const css = document.createElement("style");
  css.textContent = `
#ia-fab{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;align-items:center;gap:8px;min-height:52px;padding:0 18px;border:0;border-radius:99px;background:#123a63;color:#fff;font:inherit;font-weight:800;font-size:15px;cursor:pointer;box-shadow:0 10px 26px rgba(0,0,0,.3)}
#ia-fab:hover{background:#0d2d4f}#ia-fab svg{width:22px;height:22px}
#ia-p{position:fixed;right:18px;bottom:18px;z-index:61;width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 36px);display:flex;flex-direction:column;background:var(--panel,#fff);color:var(--ink,#111);border:1px solid var(--line,#ccc);border-radius:14px;box-shadow:0 24px 60px rgba(0,0,0,.35);overflow:hidden}
#ia-p[hidden]{display:none}
@media(max-width:560px){#ia-p{right:0;bottom:0;width:100vw;max-height:100dvh;height:100dvh;border-radius:0}}
.ia-hd{display:flex;align-items:center;gap:10px;padding:12px 12px 12px 16px;color:#fff;background:linear-gradient(rgba(255,255,255,.08) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,rgba(255,255,255,.08) 1px,transparent 1px) 0 0/18px 18px #123a63}
.ia-hd b{font-size:17px;display:block}.ia-hd small{font-size:12px;color:rgba(255,255,255,.75)}.ia-hd .sp{flex:1}
.ia-hd button{min-width:40px;min-height:40px;border:1px solid rgba(255,255,255,.4);border-radius:6px;background:none;color:#fff;font:inherit;cursor:pointer}
.ia-bd{overflow:auto;padding:14px 16px 16px;display:grid;gap:12px}
.ia-in{font-size:14px;color:var(--mute,#555);margin:0;line-height:1.45}
.ia-st{font:700 12px "JetBrains Mono",monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--mute,#555);margin:0 0 6px;display:flex;gap:8px;align-items:center}
.ia-st i{font-style:normal;display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:#e0412b;color:#fff;font-size:11px}
.ia-ch{display:flex;flex-wrap:wrap;gap:6px}
.ia-ch button{min-height:36px;padding:0 12px;border:1px solid var(--line,#ccc);border-radius:99px;background:var(--panel,#fff);color:var(--ink,#111);font:inherit;font-size:13px;cursor:pointer;text-align:left}
.ia-ch button:hover,.ia-ch button.on{border-color:#123a63;background:rgba(18,58,99,.08)}
#ia-tx{width:100%;min-height:76px;resize:vertical;padding:10px 12px;font:inherit;font-size:16px;border:1px solid var(--line,#ccc);border-radius:10px;background:var(--panel,#fff);color:var(--ink,#111);box-sizing:border-box}
.ia-op{font-size:14px;display:grid;gap:6px}
.ia-op label{display:flex;align-items:center;gap:8px;font-weight:600}.ia-op input{width:18px;height:18px;margin:0}
.ia-op summary{cursor:pointer;font-weight:700;min-height:30px;display:flex;align-items:center}
.ia-op pre{max-height:180px;overflow:auto;white-space:pre-wrap;font:11px/1.45 "JetBrains Mono",monospace;background:var(--soft,#f5f3ef);border:1px solid var(--line,#ccc);border-radius:6px;padding:8px;margin:6px 0 0}
.ia-bt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.ia-bt button{min-height:52px;border:2px solid #123a63;border-radius:10px;background:var(--panel,#fff);color:var(--ink,#111);font:inherit;font-weight:800;font-size:15px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px}
.ia-bt button small{font-weight:500;font-size:11px;color:var(--mute,#555)}
.ia-bt button:hover{background:#123a63;color:#fff}.ia-bt button:hover small{color:rgba(255,255,255,.8)}
.ia-cp{min-height:42px;border:1px dashed var(--line,#aaa);border-radius:10px;background:none;color:var(--ink,#111);font:inherit;font-weight:700;cursor:pointer}
.ia-ok{font-size:14px;padding:10px 12px;border-radius:8px;background:rgba(29,111,66,.12);border:1px solid #1d6f42;margin:0}
.ia-ok[hidden]{display:none}
.ia-pv{font-size:12px;color:var(--mute,#555);margin:0;line-height:1.45;border-top:1px solid var(--line,#ddd);padding-top:10px}
@media print{#ia-fab,#ia-p{display:none!important}}`;
  document.head.appendChild(css);

  // ---------------- datos del cálculo en pantalla ----------------
  const valor = c => c.tagName === "SELECT" ? (c.selectedOptions[0]?.text || "") : c.type === "checkbox" ? (c.checked ? "sí" : "no") : c.value;
  const textoSin = el => { const k = el.cloneNode(true); k.querySelectorAll("input,select,textarea,button,.ni").forEach(x => x.remove()); return k.textContent.replace(/\s+/g, " ").trim() };
  const fuera = el => el.closest("[data-cuenta],.cx-ov,#ia-p,#print,[data-base],.nbase,nav,header,.lock2") || el.offsetParent === null;
  function contexto() {
    const raiz = document.querySelector('[role="tabpanel"].on') || document.getElementById("app") || document.querySelector("main") || document.body;
    if (raiz.classList.contains("lk")) return "";
    const L = [];
    raiz.querySelectorAll("label").forEach(l => {
      if (fuera(l)) return;
      const c = l.querySelector("input,select,textarea") || (l.htmlFor && document.getElementById(l.htmlFor));
      if (!c || c.id === "nombre" || /password|email|search/.test(c.type) || c.offsetParent === null) return;
      const n = textoSin(l); if (n) L.push(`${n}: ${valor(c)}`);
    });
    raiz.querySelectorAll(".res > div").forEach(d => { if (fuera(d)) return; const b = d.querySelector("b"), s = d.querySelector("span"); if (b && s) L.push(`Resultado · ${s.textContent.trim()}: ${b.textContent.trim()}`) });
    raiz.querySelectorAll(".chk > div").forEach(d => { if (fuera(d)) return; L.push(`Verificación · ${d.innerText.replace(/\s+/g, " ").trim()}`) });
    raiz.querySelectorAll(".calc").forEach(d => { if (fuera(d)) return; L.push(`Cálculo:\n${d.innerText.trim()}`) });
    raiz.querySelectorAll("table").forEach(t => {
      if (fuera(t)) return;
      const filas = [...t.rows].slice(0, 21).map(r => [...r.cells].map(td => { const c = td.querySelector("input,select"); return (c ? valor(c) : td.innerText).replace(/\s+/g, " ").trim() }).filter(Boolean).join(" | ")).filter(Boolean);
      if (filas.length) L.push(`Tabla${t.rows.length > 21 ? ` (primeras 20 de ${t.rows.length - 1} filas)` : ""}:\n` + filas.join("\n"));
    });
    return L.join("\n").slice(0, 5000);
  }
  const pestana = () => (document.querySelector('[role="tab"][aria-selected="true"]')?.childNodes[0]?.textContent || "").trim();

  function armar() {
    const q = $("#ia-tx").value.trim() || SUG[0];
    const ctx = $("#ia-ctx").checked ? contexto() : "";
    const pz = pestana();
    return `Actúa como un ingeniero civil especialista y docente. Estoy usando la herramienta «${herramienta}»${pz ? ` (pestaña «${pz}»)` : ""} de Cálculo vivo (albevall.github.io), basada en el Reglamento Nacional de Edificaciones del Perú.
${ctx ? `\nDatos y resultados de mi cálculo:\n---\n${ctx}\n---\n` : ""}
Mi pregunta: ${q}

Responde en español, paso a paso, con las fórmulas y unidades. Cita la norma peruana aplicable (E.020, E.030, E.050, E.060, IS.010, OS.060, etc.) y, si ayuda, la referencia internacional. Si no estás seguro del número de un artículo, indícalo en lugar de suponerlo.`;
  }

  // ---------------- interfaz ----------------
  const fab = document.createElement("button");
  fab.id = "ia-fab"; fab.type = "button";
  fab.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.2 6.3L20 10l-5.8 1.9L12 18l-2.2-6.1L4 10l5.8-1.7z" fill="#ffb3a6"/><path d="M19 15l.9 2.4 2.1.6-2.1.7L19 21l-.9-2.3-2.1-.7 2.1-.6z" fill="#fff"/></svg>Pregúntale a tu IA`;
  const p = document.createElement("section");
  p.id = "ia-p"; p.hidden = true; p.setAttribute("aria-label", "Pregúntale a tu IA");
  p.innerHTML = `<div class="ia-hd"><div><b>Pregúntale a tu IA</b><small>${esc(herramienta)}</small></div><span class="sp"></span><button type="button" data-a="cerrar" aria-label="Cerrar">✕</button></div>
  <div class="ia-bd">
    <p class="ia-in">Armamos la pregunta con los datos de este cálculo y la abrimos en la IA que uses, con tu propia cuenta. Es gratis.</p>
    <div><p class="ia-st"><i>1</i>Elige o escribe tu pregunta</p>
      <div class="ia-ch">${SUG.map(s => `<button type="button">${esc(s)}</button>`).join("")}</div></div>
    <textarea id="ia-tx" maxlength="1500" placeholder="O escribe tu propia pregunta…" aria-label="Tu pregunta"></textarea>
    <div class="ia-op"><label><input type="checkbox" id="ia-ctx" checked> Incluir los datos y resultados de esta pestaña</label>
      <details><summary>Ver el texto completo que se enviará</summary><pre id="ia-pre"></pre></details></div>
    <div><p class="ia-st"><i>2</i>Ábrela en tu IA</p>
      <div class="ia-bt">${IAS.map(a => `<button type="button" data-ia="${a.id}">${a.nom}<small>abrir</small></button>`).join("")}</div></div>
    <button type="button" class="ia-cp" data-a="copiar">Solo copiar el texto</button>
    <p class="ia-ok" id="ia-ok" role="status" hidden></p>
    <p class="ia-pv">🔒 Cálculo vivo no envía tus datos a ningún servidor: el texto solo se copia y se abre en otra pestaña. No incluye el nombre del proyecto ni datos de tu cuenta. Las respuestas de la IA son de apoyo; verifica con la norma vigente.</p>
  </div>`;
  document.body.append(fab, p);
  const $ = s => p.querySelector(s);
  const vista = () => { $("#ia-pre").textContent = armar() };

  function copiar(t) {
    let ok = false;
    try { const a = document.createElement("textarea"); a.value = t; a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;top:-1000px;opacity:0"; document.body.appendChild(a); a.select(); ok = document.execCommand("copy"); a.remove() } catch (e) { }
    if (!ok && navigator.clipboard) { navigator.clipboard.writeText(t).catch(() => { }); ok = true }
    return ok;
  }
  function aviso(t) { const o = $("#ia-ok"); o.textContent = t; o.hidden = false; clearTimeout(aviso.t); aviso.t = setTimeout(() => { o.hidden = true }, 12000) }

  fab.onclick = () => { p.hidden = false; fab.hidden = true; vista(); $("#ia-tx").focus() };
  const cerrar = () => { p.hidden = true; fab.hidden = false; fab.focus() };
  p.addEventListener("click", e => {
    const ch = e.target.closest(".ia-ch button"), ia = e.target.closest("[data-ia]"), a = e.target.closest("[data-a]");
    if (ch) { p.querySelectorAll(".ia-ch button").forEach(b => b.classList.toggle("on", b === ch)); $("#ia-tx").value = ch.textContent; vista() }
    if (a && a.dataset.a === "cerrar") cerrar();
    if (a && a.dataset.a === "copiar") { const ok = copiar(armar()); aviso(ok ? "Texto copiado. Pégalo en tu IA (Ctrl + V, o mantén presionado y «Pegar» en el celular)." : "No se pudo copiar: abre «Ver el texto completo» y cópialo a mano.") }
    if (ia) {
      const d = IAS.find(x => x.id === ia.dataset.ia), t = armar(), enc = encodeURIComponent(t);
      const ok = copiar(t);
      window.open(d.url(enc.length < 7000 ? enc : ""), "_blank", "noopener");
      aviso(`Abrimos ${d.nom} en otra pestaña${ok ? " y copiamos la pregunta" : ""}. Si no aparece escrita, pégala con Ctrl + V (en el celular, mantén presionado y «Pegar»).`);
    }
  });
  $("#ia-tx").addEventListener("input", vista);
  $("#ia-ctx").addEventListener("change", vista);
  $("details").addEventListener("toggle", vista);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !p.hidden && !document.querySelector(".cx-ov")) cerrar() });
})();
