// =====================================================================
//  SERVICIOS Y VENTAS · contenido por defecto
//  Lo que guardes en Panel de administración › Servicios y ventas
//  (tabla "ajustes", clave "servicios") reemplaza a este contenido.
//  Las capturas se suben desde ese editor (no hace falta la carpeta img).
// =====================================================================
window.SERVICIOS_DEFECTO = {
  // Correo para recibir pedidos (vacío = se usa CONFIG.CORREO; si también está vacío, solo WhatsApp)
  CORREO: "",

  PRODUCTOS: [
    {
      id: "acero-estructural",
      nombre: "Acero Estructural para Revit",
      version: "1.2",
      precio: "Consultar",            // p. ej. "S/ 150"
      precioNota: "pago único",
      resumen: "Coloca el acero de refuerzo en vigas, columnas, zapatas, losas aligeradas y macizas con un clic, " +
               "calcula la cuantía mínima y la distribución de estribos según la Norma E.060.",
      revit: ["2023", "2024", "2025", "2026", "2027"],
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
    }
  ],

  SERVICIOS: [
    ["Complementos de Revit a medida", "Automatiza las tareas repetitivas de tu oficina: armado, metrados, planos o revisiones."],
    ["Herramientas de cálculo a medida", "Hojas y calculadoras web con la normativa peruana para tu equipo o tu proyecto."]
  ]
};
