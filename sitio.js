// =====================================================================
//  DISEÑO EDITABLE · Cálculo vivo
//  Aplica en todas las páginas lo que el administrador guarda en el
//  editor (tabla "ajustes", clave "sitio"): colores, tipografía, nombre,
//  logo, textos de la portada, orden de secciones y aviso destacado.
//  Solo usa valores validados (colores #hex, enlaces https o del sitio)
//  y escribe texto, nunca HTML ni código.
// =====================================================================
(function () {
  const C = window.CONFIG || {};
  const KEY = "sitio-ajustes";
  const FUENTES = {
    "Schibsted Grotesk": "", // la original, ya cargada
    "Inter": "Inter:wght@400;600;700;800",
    "Poppins": "Poppins:wght@400;600;700;800",
    "Montserrat": "Montserrat:wght@400;600;700;800",
    "Source Sans 3": "Source+Sans+3:wght@400;600;700;800",
    "Roboto Slab": "Roboto+Slab:wght@400;600;700;800",
    "Merriweather": "Merriweather:wght@400;700;900",
  };
  const SECCIONES = [
    ["cifras", "Cifras"], ["areas", "Áreas y buscador"], ["novedades", "Novedades"], ["cursos", "Curso de ETABS"],
    ["estructuras", "Estructuras"], ["suelos-area", "Suelos y cimentaciones"], ["hidraulica-area", "Hidráulica"],
    ["gestion", "Gestión de proyectos"], ["ruta", "Ruta del proyecto"], ["planes", "Planes"], ["perfil", "Perfil"],
  ];
  const hex = v => /^#[0-9a-f]{6}$/i.test(v || "") ? v : null;
  const enlace = v => (/^https:\/\/[^\s"'<>]+$/i.test(v || "") || /^(#[\w-]*|[\w-]+\.html([?#][\w=&%-]*)?)$/.test(v || "")) ? v : null;
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const oscuro = (h, f = 0.72) => { const n = parseInt(h.slice(1), 16), r = Math.round((n >> 16) * f), g = Math.round((n >> 8 & 255) * f), b = Math.round((n & 255) * f); return "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("") };

  // ---- estado original de la página (para poder volver al diseño de fábrica) ----
  const ORIG = { titulo: document.title, textos: {}, nombre: [], orden: [] };
  document.querySelectorAll("[data-t]").forEach(el => { ORIG.textos[el.dataset.t] = el.innerHTML });
  const nombreEls = [...document.querySelectorAll("nav .logo, nav.top .wrap > a[href='index.html']")];
  nombreEls.forEach(a => { const t = [...a.childNodes].find(n => n.nodeType === 3 && n.textContent.includes("Cálculo vivo")); if (t) ORIG.nombre.push([a, t, t.textContent]) });
  const pie = document.getElementById("contacto");
  if (pie) ORIG.orden = SECCIONES.map(s => document.getElementById(s[0])).filter(Boolean);

  const aTexto = html => html.replace(/<(em|mark)>(.*?)<\/\1>/g, "**$2**").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const formato = (t, tag) => esc(t).replace(/\*\*(.+?)\*\*/g, `<${tag}>$1</${tag}>`).replace(/\n/g, "<br>");

  let actual = {};
  function aplicar(a) {
    a = a && typeof a === "object" ? a : {};
    actual = a;
    const r = document.documentElement.style;
    // Colores
    const c = a.colores || {};
    ["--acc", "--bp", "--bp2", "--c1", "--c2", "--c3", "--c4"].forEach(v => r.removeProperty(v));
    let css = "";
    if (hex(c.acc)) { r.setProperty("--acc", c.acc); r.setProperty("--c1", hex(c.c1) || c.acc) }
    ["c1", "c2", "c3", "c4"].forEach(k => { if (hex(c[k])) r.setProperty("--" + k, c[k]) });
    if (hex(c.bp)) {
      r.setProperty("--bp", c.bp); r.setProperty("--bp2", oscuro(c.bp));
      css += `nav,nav.top{background-color:${oscuro(c.bp)}!important}header,header.hd,.bp,.hero2,.ex,.ia-hd,.ruta,.addon,.spec,.tc.tip{background-color:${c.bp}!important}form.card{border-top-color:${c.bp}!important}#ia-fab{background:${c.bp}!important}`;
    }
    if (hex(c.acc)) css += `.btn,.tag:not(.free),.cx-main,.ia-bt button:hover{background-color:${c.acc}}`;
    // Tipografía
    const f = a.fuente in FUENTES ? a.fuente : "";
    if (f && FUENTES[f]) {
      let l = document.getElementById("sitio-fuente");
      const href = `https://fonts.googleapis.com/css2?family=${FUENTES[f]}&display=swap`;
      if (!l) { l = document.createElement("link"); l.id = "sitio-fuente"; l.rel = "stylesheet"; document.head.appendChild(l) }
      if (l.href !== href) l.href = href;
      css += `body,button,input,select,textarea,h1,h2,h3,h4{font-family:"${f}",system-ui,sans-serif}`;
    }
    let st = document.getElementById("sitio-css");
    if (!st) { st = document.createElement("style"); st.id = "sitio-css"; document.head.appendChild(st) }
    st.textContent = css;

    // Nombre del sitio y logo
    const nom = String(a.nombre || "").trim().slice(0, 40);
    ORIG.nombre.forEach(([el, nodo, t]) => { nodo.textContent = nom ? t.replace("Cálculo vivo", nom) : t });
    document.title = nom ? ORIG.titulo.replace("Cálculo vivo", nom) : ORIG.titulo;
    const logo = enlace(a.logo) && /^https:/.test(a.logo) ? a.logo : null;
    document.querySelectorAll("nav .logo").forEach(el => {
      const svg = el.querySelector("svg"); let img = el.querySelector("img.sitio-logo");
      if (logo) { if (!img) { img = document.createElement("img"); img.className = "sitio-logo"; img.alt = ""; img.style.cssText = "height:30px;width:auto;max-width:120px;object-fit:contain;margin-right:8px"; el.prepend(img) } img.src = logo; if (svg) svg.style.display = "none" }
      else { if (img) img.remove(); if (svg) svg.style.display = "" }
    });

    // Textos de la portada
    const tx = a.textos || {};
    document.querySelectorAll("[data-t]").forEach(el => {
      const v = tx[el.dataset.t];
      el.innerHTML = typeof v === "string" && v.trim() ? formato(v.slice(0, 600), el.dataset.f === "em" ? "em" : "mark") : ORIG.textos[el.dataset.t];
    });

    // Orden y visibilidad de secciones (solo en la portada)
    if (pie && ORIG.orden.length) {
      const lista = Array.isArray(a.secciones) && a.secciones.length ? a.secciones : SECCIONES.map(s => ({ id: s[0], ver: true }));
      const vistos = new Set();
      lista.forEach(s => { const el = document.getElementById(s.id); if (!el || vistos.has(s.id) || !ORIG.orden.includes(el)) return; vistos.add(s.id); pie.before(el); el.dataset.oculta = s.ver === false ? "1" : "" });
      ORIG.orden.forEach(el => { if (!vistos.has(el.id)) { pie.before(el); el.dataset.oculta = "" } });
      ORIG.orden.forEach(el => { if (el.id === "novedades") el.hidden = el.dataset.oculta === "1" || !el.dataset.lleno; else el.hidden = el.dataset.oculta === "1" });
    }

    // Aviso destacado
    let av = document.getElementById("sitio-aviso");
    const v = a.aviso || {};
    if (v.activo && String(v.texto || "").trim()) {
      if (!av) {
        av = document.createElement("div"); av.id = "sitio-aviso"; av.setAttribute("role", "status");
        const nav = document.querySelector("nav"); nav ? nav.after(av) : document.body.prepend(av);
      }
      const color = hex(v.color) || (hex(c.acc) || "#e0412b");
      av.style.cssText = `background:${color};color:#fff;font-weight:700;font-size:15px;text-align:center;padding:10px 16px;display:flex;gap:12px;justify-content:center;align-items:center;flex-wrap:wrap`;
      const url = enlace(v.enlace);
      av.innerHTML = `<span>${esc(String(v.texto).slice(0, 200))}</span>` + (url ? `<a href="${esc(url)}" style="color:#fff;background:rgba(0,0,0,.22);padding:6px 12px;border-radius:99px;text-decoration:none;white-space:nowrap">${esc(String(v.boton || "Ver más").slice(0, 40))} →</a>` : "");
    } else if (av) av.remove();
  }

  // 1) Lo guardado en este navegador, al instante (evita parpadeo)
  try { const g = JSON.parse(localStorage.getItem(KEY) || "null"); if (g) aplicar(g) } catch (e) { }
  // 2) Lo último publicado por el administrador
  const previa = new URLSearchParams(location.search).has("previa");
  if (C.SUPABASE_URL && C.SUPABASE_KEY && !previa) {
    fetch(`${C.SUPABASE_URL}/rest/v1/ajustes?clave=eq.sitio&select=valor`, { headers: { apikey: C.SUPABASE_KEY } })
      .then(r => r.ok ? r.json() : null)
      .then(d => { const v = d && d[0] ? d[0].valor : {}; if (JSON.stringify(v) !== JSON.stringify(actual)) aplicar(v); try { localStorage.setItem(KEY, JSON.stringify(v)) } catch (e) { } })
      .catch(() => { });
  }
  // 3) Vista previa desde el editor (misma web, solo dentro del editor)
  window.addEventListener("message", e => {
    if (e.origin !== location.origin || !e.data || e.data.tipo !== "sitio-previa") return;
    aplicar(e.data.ajustes);
  });

  window.Sitio = {
    aplicar, SECCIONES, FUENTES,
    actual: () => actual,
    originales: () => Object.fromEntries(Object.entries(ORIG.textos).map(([k, v]) => [k, aTexto(v)])),
  };
})();
