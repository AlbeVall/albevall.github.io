// =====================================================================
//  NOTAS · lectura de publicaciones y formato del contenido
//  El contenido se escribe en un formato sencillo (tipo Markdown) y se
//  convierte aquí a HTML seguro: todo se escapa y solo se generan
//  etiquetas conocidas. Las fórmulas $…$ y $$…$$ las dibuja KaTeX.
// =====================================================================
(function () {
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const AREAS = {
    general: ["General", "var(--acc,#e0412b)"], estructuras: ["Estructuras", "var(--c1,#e0412b)"], suelos: ["Suelos y cimentaciones", "var(--c2,#c58a3d)"],
    hidraulica: ["Hidráulica", "var(--c3,#3a9ad9)"], gestion: ["Gestión de proyectos", "var(--c4,#2fa36b)"],
  };
  const urlOk = u => /^https:\/\/[^\s"'<>]+$/i.test(u) || /^(#[\w-]*|[\w-]+\.html([?#][\w=&%.-]*)?)$/.test(u);

  function inl(s) {
    // s ya viene escapado
    const math = [];
    s = s.replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g, m => { math.push(m); return `\u0000${math.length - 1}\u0000` });
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => { const raw = u.replace(/&amp;/g, "&"); return urlOk(raw) ? `<a href="${esc(raw)}"${/^https:/.test(raw) ? ' target="_blank" rel="noopener"' : ""}>${t}</a>` : m })
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/(^|[\s(])\*([^\s*][^*]*?)\*(?=[\s).,;:!?]|$)/g, "$1<i>$2</i>")
      .replace(/(^|[\s(])_([^\s_][^_]*?)_(?=[\s).,;:!?]|$)/g, "$1<i>$2</i>");
    return s.replace(/\u0000(\d+)\u0000/g, (m, i) => math[+i]);
  }
  function md(src) {
    const L = String(src || "").replace(/\r/g, "").split("\n");
    let out = "", lista = null, code = null, par = [], ncap = 0;
    const cp = () => { if (par.length) { out += `<p>${inl(esc(par.join("\n")).replace(/\n/g, "<br>"))}</p>`; par = [] } };
    const cl = () => { if (lista) { out += `</${lista}>`; lista = null } };
    for (const l of L) {
      let m;
      if (code) { if (/^```/.test(l)) { out += `<pre><code>${esc(code.join("\n"))}</code></pre>`; code = null } else code.push(l); continue }
      if (/^```/.test(l)) { cp(); cl(); code = []; continue }
      if ((m = l.match(/^(#{1,3})\s+(.+)/))) { cp(); cl(); const n = m[1].length + 1; out += `<h${n}>${inl(esc(m[2]))}</h${n}>`; continue }
      if ((m = l.match(/^\s*[-*•]\s+(.+)/))) { cp(); if (lista !== "ul") { cl(); out += "<ul>"; lista = "ul" } const k = m[1].match(/^\[([ xX])\]\s+(.*)/); out += k ? `<li class="ck${k[1] === " " ? "" : " ok"}">${inl(esc(k[2]))}</li>` : `<li>${inl(esc(m[1]))}</li>`; continue }
      if ((m = l.match(/^\s*\d+[.)]\s+(.+)/))) { cp(); if (lista !== "ol") { cl(); out += "<ol>"; lista = "ol" } out += `<li>${inl(esc(m[1]))}</li>`; continue }
      if ((m = l.match(/^>\s?(.*)/))) { cp(); cl(); out += `<blockquote>${inl(esc(m[1]))}</blockquote>`; continue }
      if (/^-{3,}\s*$/.test(l)) { cp(); cl(); out += "<hr>"; continue }
      if ((m = l.match(/^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)\s*$/))) { cp(); cl(); out += `<figure><img src="${esc(m[2])}" alt="${esc(m[1])}" loading="lazy">${m[1] ? `<figcaption>${esc(m[1])}</figcaption>` : ""}</figure>`; continue }
      if ((m = l.match(/^@captura\s*(.*)/))) { cp(); cl(); out += `<div class="captura" data-cap="${ncap++}"><b>📷 Captura pendiente</b><span>${esc(m[1])}</span></div>`; continue }
      if ((m = l.match(/^@youtube\s+(\S+)/))) {
        cp(); cl();
        const id = (m[1].match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || m[1].match(/^([\w-]{11})$/) || [])[1];
        if (id) out += `<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="Video de YouTube" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
        continue;
      }
      if (!l.trim()) { cp(); cl(); continue }
      cl(); par.push(l);
    }
    if (code) out += `<pre><code>${esc(code.join("\n"))}</code></pre>`;
    cp(); cl();
    return out;
  }

  let katexCarga = null;
  function formulas(el) {
    if (!/\$/.test(el.textContent)) return;
    if (!katexCarga) katexCarga = new Promise(ok => {
      const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css"; document.head.appendChild(l);
      const s = document.createElement("script"); s.src = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js";
      s.onload = () => { const a = document.createElement("script"); a.src = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js"; a.onload = ok; a.onerror = ok; document.head.appendChild(a) };
      s.onerror = ok; document.head.appendChild(s);
    });
    katexCarga.then(() => { if (window.renderMathInElement) window.renderMathInElement(el, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false }) });
  }

  const fecha = d => new Date(d).toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" });
  function tarjeta(n) {
    const a = AREAS[n.area] || AREAS.general;
    return `<a class="nt" href="nota.html?id=${encodeURIComponent(n.id)}" style="--c:${a[1]}">
      ${n.imagen && /^https:/.test(n.imagen) ? `<img src="${esc(n.imagen)}" alt="" loading="lazy">` : `<div class="nt-ph" aria-hidden="true"></div>`}
      <div class="nt-b"><div class="nt-m"><span class="nt-a">${esc(a[0])}</span>${n.solo_premium ? '<span class="nt-p">Premium</span>' : ""}</div>
      <h3>${esc(n.titulo)}</h3>${n.resumen ? `<p>${esc(n.resumen)}</p>` : ""}<small>${fecha(n.creado)}</small></div></a>`;
  }
  const CSS = `.nt{display:flex;flex-direction:column;background:var(--panel);border:1px solid var(--line);border-top:5px solid var(--c);border-radius:10px;overflow:hidden;text-decoration:none;color:var(--ink);transition:transform .2s,box-shadow .2s}
.nt:hover{transform:translateY(-4px);box-shadow:0 14px 30px rgba(0,0,0,.12)}
.nt img,.nt-ph{width:100%;aspect-ratio:16/9;object-fit:cover;display:block;background:linear-gradient(rgba(255,255,255,.1) 1px,transparent 1px) 0 0/18px 18px,linear-gradient(90deg,rgba(255,255,255,.1) 1px,transparent 1px) 0 0/18px 18px var(--bp,#123a63)}
.nt-b{padding:16px;display:flex;flex-direction:column;gap:6px;flex:1}
.nt-m{display:flex;gap:6px;flex-wrap:wrap}.nt-a{font:700 11px "JetBrains Mono",monospace;text-transform:uppercase;letter-spacing:.06em;color:var(--c)}
.nt-p{font-size:11px;font-weight:800;padding:1px 8px;border-radius:99px;background:var(--acc,#e0412b);color:#fff}
.captura{display:none}
.ver-capturas .captura{display:flex;flex-direction:column;align-items:flex-start;gap:4px;margin:18px 0;padding:16px;border:2px dashed var(--acc,#e0412b);border-radius:10px;background:rgba(224,65,43,.06);font-size:15px;line-height:1.4}
.ver-capturas .captura b{color:var(--acc,#e0412b)}
li.ck{list-style:none;margin-left:-22px;padding-left:28px;position:relative}
li.ck::before{content:"";position:absolute;left:2px;top:.3em;width:16px;height:16px;border:2px solid var(--mute,#777);border-radius:4px}
li.ck.ok::before{background:var(--ok,#1d6f42);border-color:var(--ok,#1d6f42)}
.nt h3{font-size:20px;line-height:1.2;margin:0}.nt p{margin:0;color:var(--mute);font-size:15px}.nt small{margin-top:auto;color:var(--mute);font-size:13px}`;
  const st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);

  async function lista(lim) {
    const C = window.CONFIG || {};
    if (window.Cuenta && Cuenta.listo) { const { data, error } = await Cuenta.sb.rpc("publicaciones_lista", { p_limite: lim || 100 }); if (error) throw error; return data || [] }
    if (!C.SUPABASE_URL) return [];
    const r = await fetch(`${C.SUPABASE_URL}/rest/v1/rpc/publicaciones_lista`, { method: "POST", headers: { apikey: C.SUPABASE_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_limite: lim || 100 }) });
    return r.ok ? r.json() : [];
  }
  const CURSOS = {
    "etabs-edificio": {
      titulo: "ETABS: análisis y diseño sísmico de un edificio de departamentos de 8 pisos",
      sub: "Del predimensionamiento al diseño: modela en ETABS un edificio de departamentos de 8 pisos con placas y comprueba que cumple la E.030-2026, la E.020 y la E.060.",
      nivel: "Intermedio", area: "estructuras",
      aprendes: ["Estructurar un edificio con placas, columnas y vigas, y predimensionarlo", "Configurar ETABS con 8 pisos, materiales, secciones, placas malladas y losas aligeradas", "Asignar cargas según la E.020 y definir la masa sísmica", "Hacer el análisis estático y el modal espectral con sismo en dos direcciones", "Verificar masa participativa, cortante mínimo, derivas, piso blando, torsión y sistema estructural", "Diseñar vigas, columnas y placas con las combinaciones y factores de la E.060"],
      requisitos: ["ETABS 20 o posterior instalado", "Conocimientos básicos de concreto armado y análisis sísmico", "Normas E.020, E.030-2026 y E.060 a la mano"],
    },
    "etabs-vivienda": {
      titulo: "ETABS: análisis y diseño sísmico de una vivienda",
      sub: "Versión anterior del curso.", nivel: "Intermedio", area: "estructuras", aprendes: [], requisitos: [],
    },
  };
  async function lecciones(curso) {
    if (!(window.Cuenta && Cuenta.listo)) return [];
    const { data, error } = await Cuenta.sb.rpc("curso_lecciones", { p_curso: curso });
    if (error) throw error; return data || [];
  }
  const progreso = c => { try { return JSON.parse(localStorage.getItem("curso-" + c) || "[]") } catch (e) { return [] } };
  const marcar = (c, id, ok) => { const p = new Set(progreso(c)); ok ? p.add(id) : p.delete(id); try { localStorage.setItem("curso-" + c, JSON.stringify([...p])) } catch (e) { } };

  async function una(id) {
    if (!(window.Cuenta && Cuenta.listo)) return null;
    const { data } = await Cuenta.sb.from("publicaciones").select("*").eq("id", id).maybeSingle();
    return data || null;
  }
  window.Notas = { md, formulas, tarjeta, lista, una, AREAS, fecha, esc, CURSOS, lecciones, progreso, marcar };
})();
