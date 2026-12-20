// =====================================================================
//  SERVICIOS Y VENTAS · contenido por defecto (versión 2: con pestañas)
//  Lo que guardes en Panel de administración › Servicios y ventas
//  (tabla "ajustes", clave "servicios") reemplaza a este contenido.
//  Las imágenes se suben desde ese editor (no hace falta la carpeta img).
//
//  Estructura:
//    CATEGORIAS: pestañas del menú Servicios (orden = orden en el menú)
//    PRODUCTOS : cada complemento o servicio, con "cat" = id de su pestaña
//      accion: "comprar"  → formulario de pedido (licencia en la cuenta si licencia = true)
//              "cotizar"  → botón "Solicitar cotización" por WhatsApp
// =====================================================================
window.SERVICIOS_DEFECTO = {
  VERSION: 2,
  CORREO: "",

  CATEGORIAS: [
    { id: "revit", nombre: "Complementos Revit", corto: "Armado automático del modelo en Revit",
      titulo: "Automatiza el armado de tu modelo",
      subtitulo: "Cada complemento se instala en tu Revit y agrega su propia pestaña en la cinta. Toca una captura para verla en grande.",
      plataforma: "Revit", imagen: "" },
    { id: "excel", nombre: "Complementos Excel", corto: "Metrado y análisis sísmico en tus hojas",
      titulo: "Cálculo estructural dentro de Excel",
      subtitulo: "Complementos .xlam que agregan su propia pestaña y funciones de celda con la normativa peruana.",
      plataforma: "Excel", imagen: "" },
    { id: "otros", nombre: "Otros servicios", corto: "Desarrollos y asesorías a medida",
      titulo: "¿Necesitas algo a medida?",
      subtitulo: "También desarrollo herramientas según lo que necesite tu oficina o tu proyecto.",
      plataforma: "", imagen: "" },
    { id: "base-viva", nombre: "Base Viva", corto: "Diseño de cimentaciones en línea",
      titulo: "Base Viva: diseña tus cimentaciones en el navegador",
      subtitulo: "Plataforma web, sin instalar nada: zapatas aisladas, combinadas, conectadas y cimientos corridos según E.060 y E.050.",
      plataforma: "", imagen: "" }
  ],

  PRODUCTOS: [
    {
      id: "acero-estructural", cat: "revit", accion: "comprar", licencia: true,
      nombre: "Acero Estructural para Revit",
      version: "1.2",
      precio: "Consultar",
      precioNota: "pago único",
      resumen: "Coloca el acero de refuerzo en vigas, columnas, zapatas, losas aligeradas y macizas con un clic, " +
               "calcula la cuantía mínima y la distribución de estribos según la Norma E.060.",
      versiones: ["2023", "2024", "2025", "2026", "2027"],
      requisitos: [
        "Windows 10/11 y Autodesk Revit 2023 a 2027",
        "Diámetros en pulgadas: 3/8\", 1/2\", 5/8\", 3/4\", 1\"…",
        "Estribos E.060 por sistema estructural (muros, dual, pórticos)",
        "Tabla de revisión editable antes de colocar el acero",
        "Instalador y guía de uso en español",
        "Licencia ligada a tu cuenta de Cálculo vivo"
      ],
      capturas: [
        { src: "", nota: "**Esquema:** estribos con zonas de confinamiento en cada extremo (1@5, n@10, resto@20) y barras longitudinales." }
      ],
      funciones: [
        ["Vigas", "Barras superiores e inferiores por cuantía mínima y estribos con zona 2h, d/4, 10db/8db, 24dbe."],
        ["Columnas", "Cuantía 1 % o la que indiques, de un nivel a otro, con Lo, nudo y empalmes por piso."],
        ["Zapatas", "Parrilla inferior (y superior opcional) con espaciamiento para 0.0018·b·h."],
        ["Losa aligerada", "Acero por vigueta, bastones en los extremos y acero de temperatura."],
        ["Losa maciza", "Refuerzo por área con malla inferior y superior, para cualquier contorno."],
        ["Verificación E.060", "Avisos de cuantías, diámetros mínimos de estribo y ganchos sísmicos."]
      ]
    },
    {
      id: "estructuras-pe", cat: "excel", accion: "comprar", licencia: false,
      nombre: "Estructuras PE para Excel",
      version: "1.2",
      precio: "Consultar",
      precioNota: "pago único",
      resumen: "Agrega a Excel la pestaña Estructuras PE: metrado de cargas, predimensionamiento y análisis sísmico " +
               "según E.020, E.030-2026 y E.060, con comparación frente a ASCE 7-22 y Eurocódigo 8.",
      versiones: ["2016", "2019", "2021", "2024", "365"],
      requisitos: [
        "Windows y Excel de escritorio 2013 o posterior",
        "E.030 modificada por R.M. 183-2026-VIVIENDA (suelos S0–S5)",
        "Hojas con fórmulas vivas enlazadas entre sí",
        "Espectro exportable a ETABS e importación de tablas de ETABS",
        "Más de 50 funciones de celda, como =PE_S(4;\"S2\";450)",
        "Manual de instalación en español"
      ],
      capturas: [],
      funciones: [
        ["Metrado E.020", "Cargas muertas y vivas por piso y peso sísmico según el Art. 31 de la E.030."],
        ["Predimensionamiento", "Losas, vigas, columnas, placas y zapatas con los criterios usuales."],
        ["Sismo estático", "Cortante basal, distribución en altura y momentos torsores accidentales."],
        ["Espectro", "Pseudoaceleraciones X, Y y vertical, exportables como .txt a ETABS."],
        ["Verificaciones", "Sistema estructural, irregularidades, derivas, torsión y cortante mínimo."],
        ["Normas internacionales", "Comparación del cortante y del espectro con ASCE 7-22 y Eurocódigo 8."]
      ]
    },
    {
      id: "base-viva", cat: "base-viva", accion: "abrir", enlace: "/cimentaciones/", licencia: false,
      nombre: "Base Viva · Cimentaciones",
      version: "1.0",
      precio: "",
      precioNota: "",
      resumen: "Diseña zapatas aisladas con momentos biaxiales, zapatas combinadas, conectadas y cimientos corridos. " +
               "Calcula dimensiones, peralte y acero, con planta, corte y memoria de cálculo imprimible.",
      versiones: [],
      requisitos: [
        "Funciona en el navegador, sin instalar nada",
        "Presión de contacto real con momentos en X e Y (sin tracción)",
        "Punzonamiento, cortante, flexión, anclaje y aplastamiento (E.060)",
        "Combinaciones de servicio y últimas con sismo (E.030)",
        "Capacidad portante preliminar (Meyerhof y Vesić)",
        "Planos en planta y corte, y memoria de cálculo imprimible"
      ],
      capturas: [],
      funciones: [
        ["Zapata aislada", "Dimensiona B, L y h, y diseña el acero en ambas direcciones con momentos biaxiales."],
        ["Zapata combinada", "Longitud para presión uniforme, diagramas de cortante y momento, y vigas transversales."],
        ["Zapata conectada", "Zapata exterior en el límite de propiedad, viga de conexión y zapata interior."],
        ["Cimiento corrido", "Concreto ciclópeo o armado, para muros de albañilería o de concreto."]
      ]
    },
    { id: "revit-a-medida", cat: "otros", accion: "cotizar", licencia: false,
      nombre: "Complementos de Revit a medida", version: "", precio: "", precioNota: "", versiones: [],
      resumen: "Automatiza las tareas repetitivas de tu oficina: armado, metrados, planos o revisiones.",
      requisitos: [], capturas: [], funciones: [] },
    { id: "calculo-a-medida", cat: "otros", accion: "cotizar", licencia: false,
      nombre: "Herramientas de cálculo a medida", version: "", precio: "", precioNota: "", versiones: [],
      resumen: "Hojas y calculadoras web con la normativa peruana para tu equipo o tu proyecto.",
      requisitos: [], capturas: [], funciones: [] }
  ]
};

// ---------------------------------------------------------------------
//  Normaliza lo guardado (incluido el formato antiguo, sin pestañas).
//  Lo usan la página Servicios, el menú desplegable y el editor.
// ---------------------------------------------------------------------
window.SERVICIOS_NORMALIZAR = function (v) {
  const D = window.SERVICIOS_DEFECTO;
  const clon = o => JSON.parse(JSON.stringify(o));
  const k = clon(v && typeof v === "object" ? v : D);
  const antiguo = !Array.isArray(k.CATEGORIAS);
  k.CORREO = k.CORREO || "";
  k.PRODUCTOS = Array.isArray(k.PRODUCTOS) ? k.PRODUCTOS.filter(p => p && typeof p === "object") : [];
  k.CATEGORIAS = Array.isArray(k.CATEGORIAS) ? k.CATEGORIAS.filter(c => c && c.id) : clon(D.CATEGORIAS);

  if (antiguo) {
    // Formato 1: los productos eran de Revit y los servicios a medida iban aparte
    k.PRODUCTOS.forEach(p => { if (!p.cat) p.cat = "revit"; if (p.licencia === undefined) p.licencia = true });
    const ids = new Set(k.PRODUCTOS.map(p => p.id));
    // agrega lo nuevo por defecto (p. ej. el complemento de Excel) que aún no existía
    D.PRODUCTOS.filter(p => p.cat === "excel" && !ids.has(p.id)).forEach(p => k.PRODUCTOS.push(clon(p)));
    (Array.isArray(k.SERVICIOS) ? k.SERVICIOS : []).forEach(([t, d], i) => {
      if (!String(t || "").trim()) return;
      let id = String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 36) || "servicio-" + (i + 1);
      while (ids.has(id)) id += "-2";
      ids.add(id);
      k.PRODUCTOS.push({ id, cat: "otros", accion: "cotizar", licencia: false, nombre: t, version: "", precio: "", precioNota: "",
        versiones: [], resumen: d || "", requisitos: [], capturas: [], funciones: [] });
    });
  }
  delete k.SERVICIOS;
  // Base Viva: se agrega una sola vez a lo ya guardado; si luego se elimina desde el editor, no vuelve a aparecer
  if (!k.BASE_VIVA) {
    if (!k.CATEGORIAS.some(c => c.id === "base-viva")) k.CATEGORIAS.push(clon(D.CATEGORIAS.find(c => c.id === "base-viva")));
    if (!k.PRODUCTOS.some(p => p.id === "base-viva")) k.PRODUCTOS.push(clon(D.PRODUCTOS.find(p => p.id === "base-viva")));
    k.BASE_VIVA = 1;
  }
  k.VERSION = 2;

  const catIds = new Set(k.CATEGORIAS.map(c => c.id));
  k.CATEGORIAS.forEach(c => {
    ["nombre", "corto", "titulo", "subtitulo", "plataforma", "imagen"].forEach(f => c[f] = String(c[f] ?? ""));
  });
  k.PRODUCTOS.forEach(p => {
    if (!catIds.has(p.cat)) p.cat = k.CATEGORIAS[0] ? k.CATEGORIAS[0].id : "revit";
    p.accion = ["cotizar", "abrir"].includes(p.accion) ? p.accion : "comprar";
    p.enlace = String(p.enlace || "");
    p.licencia = p.licencia === true;
    // "revit" era el nombre antiguo de la lista de versiones compatibles
    p.versiones = Array.isArray(p.versiones) ? p.versiones : (Array.isArray(p.revit) ? p.revit : []);
    delete p.revit;
    p.capturas = Array.isArray(p.capturas) ? p.capturas : [];
    p.funciones = Array.isArray(p.funciones) ? p.funciones : [];
    p.requisitos = Array.isArray(p.requisitos) ? p.requisitos : [];
    ["id", "nombre", "version", "precio", "precioNota", "resumen"].forEach(f => p[f] = String(p[f] ?? ""));
    p.capturas.forEach(c => { c.src = String(c.src || ""); c.nota = String(c.nota || "").replace(/<\/?b>/g, "**").replace(/<\/?em>/g, "") });
  });
  return k;
};
