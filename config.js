// =====================================================================
//  CONFIGURACIÓN DEL SITIO  ·  edite solo este archivo
// =====================================================================
window.CONFIG = {
  // Supabase › Project Settings › API  (copie "Project URL" y la clave "anon public")
  SUPABASE_URL: "https://dkxdjmvrilxttykfttpg.supabase.co",
  SUPABASE_KEY: "sb_publishable_ee71Nc39DpGbBrnBR4fIwg_5lbNCwRi",

  // Plan Premium anual
  PRECIO_TEXTO: "S/ 20 al año",   // texto que ven los usuarios
  MONTO: 20,                      // monto en soles

  // Datos de cobro (Yape / Plin)
  TITULAR: "Guilber Alberca Vallejos",
  YAPE: "927 871 123",
  PLIN: "927 871 123",

  // WhatsApp para recibir la captura del pago (código de país + número, sin espacios)
  WHATSAPP: "51927871123",

  // Correo para recibir pedidos de la página Servicios y ventas ("" = solo WhatsApp)
  CORREO: ""
};

// ---------------------------------------------------------------------
//  Menú desplegable de Servicios en la barra de todas las páginas
//  (no hace falta editar esto)
// ---------------------------------------------------------------------
(function () {
  const carga = src => new Promise(ok => { const s = document.createElement("script"); s.src = src; s.onload = s.onerror = ok; document.head.appendChild(s) });
  const v = "?v=2";
  const ir = async () => {
    if (!document.querySelector('nav a[href="servicios.html"]')) return;
    if (!window.SERVICIOS_NORMALIZAR) await carga("servicios-datos.js" + v);
    await carga("servicios-menu.js" + v);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ir); else ir();
})();
