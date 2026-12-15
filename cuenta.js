// =====================================================================
//  CUENTAS Y PLANES  ·  registro, inicio de sesión, Premium (Yape/Plin)
//  Requiere: config.js y supabase-js cargados antes que este archivo.
// =====================================================================
(function () {
  const C = window.CONFIG || {};
  const listo = !!(C.SUPABASE_URL && C.SUPABASE_KEY && window.supabase);
  const sb = listo ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY) : null;
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fecha = d => d ? new Date(d).toLocaleDateString("es-PE", { day: "2-digit", month: "long", year: "numeric" }) : "";

  const st = { user: null, perfil: null, premium: false, admin: false, cargado: false };
  const subs = [];
  const avisar = () => subs.forEach(f => { try { f(st) } catch (e) { console.error(e) } });

  // ---------------- estilos del modal ----------------
  const css = document.createElement("style");
  css.textContent = `
.cx-btn{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border-radius:4px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;border:2px solid currentColor;background:none;color:inherit}
.cx-btn.cx-prem{background:#e0412b;border-color:#e0412b;color:#fff}
.cx-badge{font-size:11px;font-weight:800;padding:2px 7px;border-radius:99px;background:#e0412b;color:#fff;letter-spacing:.02em}
.cx-badge.free{background:rgba(127,127,127,.3);color:inherit}
.cx-ov{position:fixed;inset:0;background:rgba(10,20,35,.6);display:grid;place-items:center;padding:16px;z-index:100}
.cx-box{background:var(--panel,#fff);color:var(--ink,#111);width:min(440px,100%);max-height:calc(100vh - 32px);overflow:auto;border-radius:10px;border-top:6px solid #123a63;padding:24px;position:relative;box-shadow:0 20px 50px rgba(0,0,0,.35)}
.cx-box h3{font-size:24px;margin:0 0 6px;line-height:1.1}
.cx-box p{margin:6px 0;color:var(--mute,#555);font-size:15px}
.cx-box label{display:block;font-size:14px;color:var(--mute,#555);margin:12px 0 4px}
.cx-box input,.cx-box select{width:100%;min-height:46px;padding:8px 12px;font:inherit;font-size:16px;border:1px solid var(--line,#ccc);border-radius:4px;background:var(--panel,#fff);color:var(--ink,#111)}
.cx-box .cx-main{width:100%;margin-top:16px;min-height:48px;border:0;border-radius:4px;background:#e0412b;color:#fff;font:inherit;font-weight:800;font-size:16px;cursor:pointer}
.cx-box .cx-main:disabled{opacity:.6;cursor:wait}
.cx-box .cx-sec{width:100%;margin-top:8px;min-height:44px;border:1px solid var(--line,#ccc);border-radius:4px;background:none;color:inherit;font:inherit;font-weight:600;cursor:pointer}
.cx-x{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;background:none;color:inherit;font-size:26px;cursor:pointer}
.cx-link{background:none;border:0;color:#e0412b;font:inherit;font-weight:700;cursor:pointer;padding:8px 0;min-height:44px}
.cx-msg{margin-top:12px;padding:10px 12px;border-radius:4px;font-size:14px}
.cx-msg.err{background:rgba(224,65,43,.12);border:1px solid #e0412b}
.cx-msg.ok{background:rgba(29,111,66,.12);border:1px solid #1d6f42}
.cx-pay{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}
.cx-pay div{border:2px solid var(--line,#ccc);border-radius:6px;padding:10px;text-align:center}
.cx-pay b{display:block;font-size:13px;color:var(--mute,#555)}
.cx-pay span{font-size:19px;font-weight:800;font-family:"JetBrains Mono",ui-monospace,monospace}
.cx-steps{margin:10px 0 0;padding-left:20px;font-size:15px}
.cx-steps li{margin:4px 0}
.cx-row{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--line,#ccc);font-size:15px}
.cx-wa{display:flex;align-items:center;justify-content:center;gap:8px;min-height:48px;margin-top:10px;border-radius:4px;background:#1d6f42;color:#fff;text-decoration:none;font-weight:800}
.cx-list{list-style:none;margin:12px 0 0;padding:0}
.cx-list li{display:flex;align-items:center;gap:8px;border-bottom:1px solid var(--line,#ccc);padding:6px 0}
.cx-list li span{flex:1;font-size:15px}
.cx-list small{display:block;color:var(--mute,#555);font-size:12px}
.cx-list button{min-height:40px;padding:0 10px;border:1px solid var(--line,#ccc);border-radius:4px;background:none;color:inherit;font:inherit;font-size:14px;cursor:pointer}
@media (prefers-reduced-motion:no-preference){.cx-box{animation:cxin .18s ease-out}@keyframes cxin{from{transform:translateY(12px);opacity:0}}}`;
  document.head.appendChild(css);

  // ---------------- modal genérico ----------------
  let ov = null;
  function cerrar() { if (ov) { ov.remove(); ov = null; document.removeEventListener("keydown", tecla) } }
  function tecla(e) { if (e.key === "Escape") cerrar() }
  function modal(html) {
    cerrar();
    ov = document.createElement("div");
    ov.className = "cx-ov";
    ov.innerHTML = `<div class="cx-box" role="dialog" aria-modal="true"><button class="cx-x" aria-label="Cerrar">×</button>${html}</div>`;
    ov.addEventListener("click", e => { if (e.target === ov || e.target.closest(".cx-x")) cerrar() });
    document.addEventListener("keydown", tecla);
    document.body.appendChild(ov);
    const f = ov.querySelector("input,select,button.cx-main");
    if (f) f.focus();
    return ov.querySelector(".cx-box");
  }
  const msg = (box, t, ok) => { let m = box.querySelector(".cx-msg"); if (!m) { m = document.createElement("div"); box.appendChild(m) } m.className = "cx-msg " + (ok ? "ok" : "err"); m.textContent = t };
  const traducir = e => {
    const m = (e && e.message) || String(e);
    if (/Invalid login/i.test(m)) return "Correo o contraseña incorrectos.";
    if (/Email not confirmed/i.test(m)) return "Primero confirma tu correo: revisa tu bandeja de entrada (y spam).";
    if (/already registered|already been registered/i.test(m)) return "Ese correo ya tiene una cuenta. Inicia sesión.";
    if (/Password should be/i.test(m)) return "La contraseña debe tener al menos 6 caracteres.";
    if (/rate limit/i.test(m)) return "Demasiados intentos. Espera unos minutos y vuelve a intentar.";
    return m;
  };
  const sinConfig = () => modal(`<h3>Cuentas aún no activadas</h3><p>El sistema de cuentas se está configurando. Vuelve a intentarlo pronto.</p>`);

  // ---------------- vistas ----------------
  function abrirLogin(motivo) {
    if (!listo) return sinConfig();
    const box = modal(`<h3>Inicia sesión</h3>${motivo ? `<p>${esc(motivo)}</p>` : `<p>Entra a tu cuenta para usar todas las herramientas.</p>`}
      <form><label for="cx-e">Correo</label><input id="cx-e" type="email" autocomplete="email" required>
      <label for="cx-p">Contraseña</label><input id="cx-p" type="password" autocomplete="current-password" required minlength="6">
      <button class="cx-main" type="submit">Entrar</button></form>
      <button class="cx-link" data-v="reg">¿No tienes cuenta? Créala gratis</button><br>
      <button class="cx-link" data-v="olv">Olvidé mi contraseña</button>`);
    box.querySelector('[data-v="reg"]').onclick = () => abrirRegistro(motivo);
    box.querySelector('[data-v="olv"]').onclick = abrirOlvido;
    box.querySelector("form").onsubmit = async e => {
      e.preventDefault(); const b = box.querySelector(".cx-main"); b.disabled = true;
      const { error } = await sb.auth.signInWithPassword({ email: box.querySelector("#cx-e").value.trim(), password: box.querySelector("#cx-p").value });
      b.disabled = false;
      if (error) return msg(box, traducir(error));
      cerrar();
    };
  }

  function abrirRegistro(motivo) {
    if (!listo) return sinConfig();
    const box = modal(`<h3>Crea tu cuenta gratis</h3><p>${motivo ? esc(motivo) : "Gratis para siempre. Pásate a Premium cuando lo necesites."}</p>
      <form><label for="cx-n">Nombre y apellido</label><input id="cx-n" autocomplete="name" required maxlength="120">
      <label for="cx-e">Correo</label><input id="cx-e" type="email" autocomplete="email" required>
      <label for="cx-p">Contraseña (mínimo 6 caracteres)</label><input id="cx-p" type="password" autocomplete="new-password" required minlength="6">
      <button class="cx-main" type="submit">Crear cuenta</button></form>
      <button class="cx-link" data-v="log">¿Ya tienes cuenta? Inicia sesión</button>`);
    box.querySelector('[data-v="log"]').onclick = () => abrirLogin(motivo);
    box.querySelector("form").onsubmit = async e => {
      e.preventDefault(); const b = box.querySelector(".cx-main"); b.disabled = true;
      const { data, error } = await sb.auth.signUp({
        email: box.querySelector("#cx-e").value.trim(), password: box.querySelector("#cx-p").value,
        options: { data: { nombre: box.querySelector("#cx-n").value.trim() }, emailRedirectTo: location.origin + location.pathname }
      });
      b.disabled = false;
      if (error) return msg(box, traducir(error));
      if (data.session) return cerrar();
      box.querySelector("form").remove();
      msg(box, "¡Listo! Te enviamos un correo para confirmar tu cuenta. Ábrelo, haz clic en el enlace y vuelve aquí para iniciar sesión.", true);
    };
  }

  function abrirOlvido() {
    const box = modal(`<h3>Recuperar contraseña</h3><p>Te enviaremos un enlace para crear una nueva.</p>
      <form><label for="cx-e">Correo</label><input id="cx-e" type="email" required autocomplete="email">
      <button class="cx-main" type="submit">Enviar enlace</button></form>`);
    box.querySelector("form").onsubmit = async e => {
      e.preventDefault();
      const { error } = await sb.auth.resetPasswordForEmail(box.querySelector("#cx-e").value.trim(), { redirectTo: location.origin + location.pathname });
      if (error) return msg(box, traducir(error));
      box.querySelector("form").remove(); msg(box, "Revisa tu correo y abre el enlace para cambiar la contraseña.", true);
    };
  }

  function abrirNuevaClave() {
    const box = modal(`<h3>Nueva contraseña</h3><form><label for="cx-p">Contraseña nueva</label>
      <input id="cx-p" type="password" required minlength="6" autocomplete="new-password"><button class="cx-main" type="submit">Guardar</button></form>`);
    box.querySelector("form").onsubmit = async e => {
      e.preventDefault();
      const { error } = await sb.auth.updateUser({ password: box.querySelector("#cx-p").value });
      if (error) return msg(box, traducir(error));
      box.querySelector("form").remove(); msg(box, "Contraseña actualizada.", true);
    };
  }

  async function abrirCuenta() {
    if (!st.user) return abrirLogin();
    const p = st.perfil || {};
    const box = modal(`<h3>Mi cuenta</h3>
      <div class="cx-row"><span>Nombre</span><b>${esc(p.nombre || "—")}</b></div>
      <div class="cx-row"><span>Correo</span><b>${esc(st.user.email)}</b></div>
      <div class="cx-row"><span>Plan</span><b>${st.premium ? '<span class="cx-badge">PREMIUM</span>' : '<span class="cx-badge free">GRATIS</span>'}</b></div>
      ${st.premium ? `<div class="cx-row"><span>Vigente hasta</span><b>${fecha(p.premium_hasta)}</b></div>` : ""}
      ${!st.premium && p.plan === "premium" ? `<p>Tu Premium venció el ${fecha(p.premium_hasta)}. Renuévalo para seguir usando las funciones Premium.</p>` : ""}
      ${st.admin ? `<a class="cx-sec" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="admin.html">Panel de administrador</a><a class="cx-sec" style="display:flex;align-items:center;justify-content:center;text-decoration:none" href="editor.html">Editor de contenido y diseño</a>` : ""}
      ${st.premium ? "" : `<button class="cx-main" data-v="prem">Hazte Premium · ${esc(C.PRECIO_TEXTO)}</button>`}
      <button class="cx-sec" data-v="out">Cerrar sesión</button>`);
    const pb = box.querySelector('[data-v="prem"]'); if (pb) pb.onclick = () => abrirPremium();
    box.querySelector('[data-v="out"]').onclick = async () => { await sb.auth.signOut(); cerrar() };
  }

  async function abrirPremium(motivo) {
    if (!listo) return sinConfig();
    if (!st.user) return abrirRegistro(motivo || "Primero crea tu cuenta gratis; luego activas Premium.");
    if (st.premium) return abrirCuenta();
    let pend = null;
    pend = await pendiente("premium");
    const wa = t => `https://wa.me/${C.WHATSAPP}?text=${encodeURIComponent(t)}`;
    const txt = op => `Hola, soy ${st.perfil?.nombre || ""} (${st.user.email}). Pagué el plan Premium anual (${C.PRECIO_TEXTO}). N.° de operación: ${op}. Adjunto la captura.`;
    if (pend) {
      modal(`<h3>Pago en revisión</h3><p>Recibimos tu solicitud del ${fecha(pend.creado)} (${esc(pend.metodo)}, operación ${esc(pend.operacion)}). Activaremos tu Premium apenas verifiquemos el pago.</p>
        <a class="cx-wa" href="${wa(txt(pend.operacion))}" target="_blank" rel="noopener">Enviar captura por WhatsApp</a>
        <p style="font-size:13px">WhatsApp: +${esc(C.WHATSAPP)}</p>`);
      return;
    }
    const box = modal(`<h3>Premium anual</h3>${motivo ? `<p>${esc(motivo)}</p>` : ""}
      <p><b style="color:var(--ink,#111);font-size:22px">${esc(C.PRECIO_TEXTO)}</b> · Excel, copiar a ETABS, proyectos guardados y todas las herramientas nuevas.</p>
      <div class="cx-pay"><div><b>Yape</b><span>${esc(C.YAPE)}</span></div><div><b>Plin</b><span>${esc(C.PLIN)}</span></div></div>
      <p>A nombre de <b>${esc(C.TITULAR)}</b></p>
      <ol class="cx-steps"><li>Paga <b>S/ ${esc(C.MONTO)}</b> por Yape o Plin.</li><li>Escribe abajo el número de operación.</li><li>Envía la captura por WhatsApp.</li></ol>
      <form><label for="cx-m">Pagué con</label><select id="cx-m"><option>Yape</option><option>Plin</option></select>
      <label for="cx-o">N.° de operación</label><input id="cx-o" required minlength="3" maxlength="40" inputmode="numeric">
      <button class="cx-main" type="submit">Ya pagué, enviar solicitud</button></form>`);
    box.querySelector("form").onsubmit = async e => {
      e.preventDefault(); const b = box.querySelector(".cx-main"); b.disabled = true;
      const op = box.querySelector("#cx-o").value.trim();
      const { error } = await sb.from("solicitudes_pago").insert({ metodo: box.querySelector("#cx-m").value, operacion: op, monto: C.MONTO });
      b.disabled = false;
      if (error) return msg(box, traducir(error));
      box.querySelector("form").remove();
      msg(box, "Solicitud enviada. Último paso: manda la captura por WhatsApp para activar tu Premium.", true);
      const a = document.createElement("a"); a.className = "cx-wa"; a.href = wa(txt(op)); a.target = "_blank"; a.rel = "noopener"; a.textContent = "Enviar captura por WhatsApp";
      box.appendChild(a);
    };
  }

  // Última solicitud pendiente de un producto ("premium" o "ia")
  async function pendiente(prod) {
    const { data } = await sb.from("solicitudes_pago").select("*").eq("estado", "pendiente").order("creado", { ascending: false }).limit(10);
    return (data || []).find(r => (r.producto || "premium") === prod) || null;
  }

  // Devuelve true si el usuario puede usar la función; si no, abre la ventana adecuada
  function requiere(nivel, que) {
    if (nivel === "cuenta") { if (st.user) return true; abrirRegistro(`Crea tu cuenta gratis para ${que}.`); return false }
    if (st.premium) return true;
    abrirPremium(`${que[0].toUpperCase() + que.slice(1)} es una función Premium.`);
    return false;
  }

  // ---------------- botón en la barra ----------------
  function pintarBoton() {
    document.querySelectorAll("[data-cuenta]").forEach(el => {
      if (!st.cargado) { el.innerHTML = ""; return }
      if (!st.user) el.innerHTML = `<button class="cx-btn" type="button">Ingresar</button> <button class="cx-btn cx-prem" type="button" data-r>Crear cuenta</button>`;
      else el.innerHTML = `<button class="cx-btn" type="button">${esc((st.perfil?.nombre || st.user.email).split(" ")[0])} ${st.premium ? '<span class="cx-badge">PREMIUM</span>' : '<span class="cx-badge free">GRATIS</span>'}</button>`;
      el.querySelectorAll("button").forEach(b => b.onclick = () => st.user ? abrirCuenta() : b.hasAttribute("data-r") ? abrirRegistro() : abrirLogin());
    });
  }

  async function cargarPerfil() {
    if (!st.user) { st.perfil = null; st.premium = false; st.admin = false; return }
    const { data } = await sb.from("perfiles").select("*").eq("id", st.user.id).maybeSingle();
    st.perfil = data;
    st.premium = !!(data && data.plan === "premium" && data.premium_hasta && new Date(data.premium_hasta) > new Date());
    st.admin = !!(data && data.es_admin);
  }

  async function iniciar() {
    if (!listo) { st.cargado = true; pintarBoton(); avisar(); return }
    const { data } = await sb.auth.getSession();
    st.user = data.session?.user || null;
    await cargarPerfil(); st.cargado = true; pintarBoton(); avisar();
    sb.auth.onAuthStateChange((ev, ses) => {
      if (ev === "PASSWORD_RECOVERY") abrirNuevaClave();
      const u = ses?.user || null;
      if ((u?.id || null) === (st.user?.id || null) && ev !== "USER_UPDATED") return;
      st.user = u;
      setTimeout(async () => { await cargarPerfil(); pintarBoton(); avisar() }, 0);
    });
  }

  window.Cuenta = {
    sb, listo, estado: st, modal, cerrar, esc, fecha,
    abrirLogin, abrirRegistro, abrirCuenta, abrirPremium, requiere,
    alCambiar(f) { subs.push(f); if (st.cargado) f(st) }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
