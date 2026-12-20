// =====================================================================
//  MENÚ DESPLEGABLE DE SERVICIOS · Cálculo vivo
//  Convierte el enlace "Servicios" de la barra en un menú con pestañas
//  (Complementos Revit, Complementos Excel, Otros servicios…) y sus
//  elementos. El contenido es el mismo que edita el administrador en
//  Panel › Servicios y ventas (tabla "ajustes", clave "servicios").
//  Se carga solo desde config.js; no hace falta tocar cada página.
// =====================================================================
(function () {
  if (window.__svMenu) return; window.__svMenu = true;
  const C = window.CONFIG || {};
  const CACHE = "servicios-cache";
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const srcOk = v => /^https:\/\/[^\s"'<>]+$/i.test(v || "") || /^img\/[\w\/.-]+$/.test(v || "");
  const norm = v => window.SERVICIOS_NORMALIZAR ? window.SERVICIOS_NORMALIZAR(v) : null;

  const ICONOS = {
    revit: '<path d="M12 2 3 7v10l9 5 9-5V7z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m3 7 9 5 9-5M12 12v10" fill="none" stroke="currentColor" stroke-width="2"/>',
    excel: '<rect x="3" y="3" width="18" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 9h18M3 15h18M9 3v18" stroke="currentColor" stroke-width="2"/>',
    otros: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  "base-viva": '<path d="M12 3v7" stroke="currentColor" stroke-width="2.4"/><path d="M8 10h8v4H8z" fill="currentColor"/><path d="M3 14h18v4H3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M5 21h2M11 21h2M17 21h2" stroke="currentColor" stroke-width="2"/>',
    def: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 12h8M12 8v8" stroke="currentColor" stroke-width="2"/>'
  };
  const icono = c => srcOk(c.imagen) ? `<img src="${esc(c.imagen)}" alt="" loading="lazy">`
    : `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[c.id] || ICONOS.def}</svg>`;

  // ---------------- datos: por defecto → caché → servidor ----------------
  let K = null;
  try { const c = JSON.parse(localStorage.getItem(CACHE) || "null"); if (c) K = norm(c) } catch (e) {}
  if (!K) K = norm(null);
  function actualizar() {
    if (!(C.SUPABASE_URL && C.SUPABASE_KEY)) return;
    const ctl = new AbortController(); setTimeout(() => ctl.abort(), 6000);
    fetch(`${C.SUPABASE_URL}/rest/v1/ajustes?clave=eq.servicios&select=valor`, { headers: { apikey: C.SUPABASE_KEY }, signal: ctl.signal })
      .then(r => r.ok ? r.json() : null)
      .then(d => {
        const v = d && d[0] && d[0].valor; if (!v) return;
        try { localStorage.setItem(CACHE, JSON.stringify(v)) } catch (e) {}
        K = norm(v); menus.forEach(m => m.pintar());
      }).catch(() => {});
  }

  // ---------------- estilos ----------------
  const css = document.createElement("style");
  css.textContent = `
.svm-car{width:14px;height:14px;margin-left:4px;transition:transform .2s;flex:none}
[aria-expanded=true]>.svm-car{transform:rotate(180deg)}
.svm{position:fixed;z-index:60;width:min(760px,calc(100vw - 16px));background:var(--panel,#fff);color:var(--ink,#121212);
  border:1px solid var(--line,#d3cec6);border-top:4px solid var(--acc,#e0412b);border-radius:10px;box-shadow:0 22px 50px rgba(0,0,0,.28);
  display:grid;grid-template-columns:250px minmax(0,1fr);overflow:hidden;font-size:15px;line-height:1.4;
  opacity:0;transform:translateY(-6px);pointer-events:none;transition:opacity .16s,transform .16s;max-height:calc(100vh - 90px)}
.svm.on{opacity:1;transform:none;pointer-events:auto}
.svm a{color:inherit;text-decoration:none}
.svm-tabs{background:var(--soft,rgba(127,127,127,.08));border-right:1px solid var(--line,#d3cec6);padding:8px;display:flex;flex-direction:column;gap:4px;overflow:auto}
.svm-tab{display:grid;grid-template-columns:36px minmax(0,1fr) auto;gap:10px;align-items:center;text-align:left;width:100%;min-height:56px;padding:8px 10px;
  border:0;border-radius:8px;background:none;color:inherit;font:inherit;cursor:pointer}
.svm-tab:hover,.svm-tab[aria-selected=true]{background:var(--panel,#fff);box-shadow:inset 3px 0 0 var(--acc,#e0412b)}
.svm-ic{width:36px;height:36px;border-radius:8px;display:grid;place-items:center;background:var(--acc,#e0412b);color:#fff;overflow:hidden}
.svm-ic svg{width:20px;height:20px}.svm-ic img{width:100%;height:100%;object-fit:cover}
.svm-tab b{display:block;font-size:15px}.svm-tab small{display:block;color:var(--mute,#57524c);font-size:12.5px;line-height:1.3}
.svm-n{font:600 12px/1 "JetBrains Mono",monospace;padding:4px 7px;border-radius:99px;background:var(--line,#d3cec6)}
.svm-pan{padding:14px 16px;overflow:auto;display:flex;flex-direction:column;gap:6px}
.svm-pan h4{margin:0 0 2px;font-size:17px}
.svm-pan>p{margin:0 0 6px;color:var(--mute,#57524c);font-size:13.5px}
.svm-it{display:grid;grid-template-columns:56px minmax(0,1fr);gap:12px;align-items:center;padding:8px;border-radius:8px;border:1px solid transparent}
.svm-it:hover,.svm-it:focus-visible{border-color:var(--line,#d3cec6);background:var(--soft,rgba(127,127,127,.08))}
.svm-th{width:56px;height:40px;border-radius:6px;background:var(--soft,rgba(127,127,127,.12));overflow:hidden;display:grid;place-items:center;color:var(--acc,#e0412b)}
.svm-th img{width:100%;height:100%;object-fit:cover}.svm-th svg{width:22px;height:22px}
.svm-tx b{display:block;font-size:15px;color:var(--ink,#121212)}
.svm-tx small{color:var(--mute,#57524c);font-size:13px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.svm-it em{font-style:normal;font:600 11.5px/1 "JetBrains Mono",monospace;color:var(--acc,#e0412b);margin-left:6px}
.svm-vacio{color:var(--mute,#57524c);font-size:14px;padding:8px}
.svm-pie{margin-top:auto;padding-top:10px;border-top:1px solid var(--line,#d3cec6);display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
.svm-pie a{font-weight:700;color:var(--acc,#e0412b);min-height:36px;display:inline-flex;align-items:center}
@media(max-width:700px){.svm{grid-template-columns:minmax(0,1fr)}.svm-tabs{flex-direction:row;overflow-x:auto;border-right:0;border-bottom:1px solid var(--line,#d3cec6)}
  .svm-tab{grid-template-columns:28px auto;min-width:max-content;min-height:48px}.svm-tab small,.svm-n{display:none}.svm-ic{width:28px;height:28px}.svm-ic svg{width:16px;height:16px}}
@media (prefers-reduced-motion:reduce){.svm,.svm-car{transition:none}}`;
  document.head.appendChild(css);

  const menus = [];
  let abierto = null;

  function crear(a) {
    const id = "svm-" + menus.length;
    const href = a.getAttribute("href").split("#")[0];
    a.setAttribute("aria-haspopup", "true"); a.setAttribute("aria-expanded", "false"); a.setAttribute("aria-controls", id);
    a.insertAdjacentHTML("beforeend", '<svg class="svm-car" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>');
    const box = document.createElement("div");
    box.className = "svm"; box.id = id; box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "Servicios");
    document.body.appendChild(box);
    let sel = 0, t = null;
    const m = {
      a, box,
      pintar() {
        const cats = K.CATEGORIAS;
        if (sel >= cats.length) sel = 0;
        const c = cats[sel];
        const items = c ? K.PRODUCTOS.filter(p => p.cat === c.id) : [];
        box.innerHTML = `
          <div class="svm-tabs" role="tablist" aria-label="Tipos de servicio">${cats.map((x, i) => `
            <button class="svm-tab" type="button" role="tab" aria-selected="${i === sel}" data-i="${i}">
              <span class="svm-ic">${icono(x)}</span><span><b>${esc(x.nombre)}</b><small>${esc(x.corto)}</small></span>
              <span class="svm-n">${K.PRODUCTOS.filter(p => p.cat === x.id).length}</span></button>`).join("")}</div>
          <div class="svm-pan" role="tabpanel">${c ? `
            <h4>${esc(c.nombre)}</h4>${c.subtitulo ? `<p>${esc(c.subtitulo)}</p>` : ""}
            ${items.map(p => {
              const cap = p.capturas.find(k => srcOk(k.src));
              return `<a class="svm-it" href="${p.accion === "abrir" && p.enlace ? esc(p.enlace) : `${href}#${esc(p.id)}`}"><span class="svm-th">${cap ? `<img src="${esc(cap.src)}" alt="" loading="lazy">` : `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[c.id] || ICONOS.def}</svg>`}</span>
                <span class="svm-tx"><b>${esc(p.nombre)}${p.version ? `<em>v${esc(p.version)}</em>` : ""}</b><small>${esc(p.resumen)}</small></span></a>`;
            }).join("") || `<p class="svm-vacio">Pronto habrá novedades en esta sección.</p>`}
            <div class="svm-pie"><a href="${href}#cat-${esc(c.id)}">Ver ${esc(c.nombre.toLowerCase())} →</a><a href="${href}">Todos los servicios</a></div>` : `<p class="svm-vacio">Sin servicios publicados.</p>`}
          </div>`;
        if (abierto === m) m.ubicar();
      },
      ubicar() {
        const r = a.getBoundingClientRect(), w = box.offsetWidth;
        box.style.top = Math.round(r.bottom + 6) + "px";
        box.style.left = Math.round(Math.max(8, Math.min(r.left, innerWidth - w - 8))) + "px";
      },
      abrir() {
        if (abierto && abierto !== m) abierto.cerrar();
        abierto = m; m.pintar(); m.ubicar(); box.classList.add("on"); a.setAttribute("aria-expanded", "true");
      },
      cerrar() { box.classList.remove("on"); a.setAttribute("aria-expanded", "false"); if (abierto === m) abierto = null }
    };
    a.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;   // abrir en pestaña nueva sigue funcionando
      e.preventDefault(); abierto === m ? m.cerrar() : m.abrir();
    });
    a.addEventListener("keydown", e => { if (e.key === "ArrowDown") { e.preventDefault(); m.abrir(); box.querySelector(".svm-tab")?.focus() } });
    // pasar el mouse abre en computadoras
    const fino = matchMedia("(hover:hover) and (pointer:fine)").matches;
    if (fino) {
      const entrar = () => { clearTimeout(t); t = setTimeout(() => m.abrir(), 120) };
      const salir = () => { clearTimeout(t); t = setTimeout(() => m.cerrar(), 280) };
      a.addEventListener("mouseenter", entrar); a.addEventListener("mouseleave", salir);
      box.addEventListener("mouseenter", () => clearTimeout(t)); box.addEventListener("mouseleave", salir);
    }
    box.addEventListener("mouseover", e => { const b = e.target.closest(".svm-tab"); if (b && +b.dataset.i !== sel) { sel = +b.dataset.i; m.pintar() } });
    box.addEventListener("click", e => {
      const b = e.target.closest(".svm-tab"); if (b) { sel = +b.dataset.i; m.pintar(); box.querySelector(`.svm-tab[data-i="${sel}"]`)?.focus(); return }
      if (e.target.closest("a")) m.cerrar();
    });
    box.addEventListener("keydown", e => {
      const b = e.target.closest(".svm-tab"); if (!b) return;
      const n = K.CATEGORIAS.length;
      if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) {
        e.preventDefault(); sel = (sel + (/Down|Right/.test(e.key) ? 1 : n - 1)) % n; m.pintar(); box.querySelector(`.svm-tab[data-i="${sel}"]`)?.focus();
      }
    });
    menus.push(m);
  }

  function iniciar() {
    if (!K) return;
    document.querySelectorAll('nav a[href]').forEach(a => {
      const h = a.getAttribute("href");
      if (/^(\.\/)?servicios\.html$/i.test(h) || /^https:\/\/[^/]+\/servicios\.html$/i.test(h)) crear(a);
    });
    if (!menus.length) return;
    document.addEventListener("click", e => { const r = e.composedPath(); if (abierto && !r.includes(abierto.box) && !r.includes(abierto.a)) abierto.cerrar() });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && abierto) { const a = abierto.a; abierto.cerrar(); a.focus() } });
    addEventListener("resize", () => abierto && abierto.ubicar());
    addEventListener("scroll", () => abierto && abierto.ubicar(), { passive: true });
    actualizar();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
