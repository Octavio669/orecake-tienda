/* ============================================================
   ORECAKE · Todo lo que el equipo puede editar está aquí.
   ============================================================ */

const CONFIG = {
  whatsapp: "584149127455",          // código de país + número, solo dígitos

  // --- Capacidad y fechas de entrega ---
  diasAnticipacion: 2,               // días mínimos entre el pedido y la entrega
  diasVisibles: 14,                  // cuántas fechas se muestran
  diasCerrados: [0],                 // 0 = domingo, 1 = lunes … 6 = sábado
  fechasBloqueadas: ["2027-01-01"],  // feriados o vacaciones: "AAAA-MM-DD"
  // Días o turnos sin cupo. Día completo: "2027-01-15" · Solo un turno: "2027-01-15|tarde"
  cuposLlenos: [],
  turnos: [
    { id: "manana", nombre: "Mañana" },
    { id: "tarde", nombre: "Tarde" },
  ],
};

const LINEAS = {
  saludable: {
    nombre: "Menú saludable",
    aviso: "Sin gluten, sin lácteos, sin huevo y sin azúcar refinada. Las pavlovas son la única excepción: llevan claras de huevo.",
  },
  normal: {
    nombre: "Menú normal",
    aviso: "Repostería tradicional: no es libre de gluten, lácteos, huevo ni azúcar. Se hornea en una cocina aparte de la saludable.",
  },
};

/* Atajos para tamaños: [etiqueta corta, nombre completo, precio en $].
   Si un precio está por definir, escribe "Consultar" en lugar del número. */
const torta = (p, m, g) => [
  ["P", "Pequeña · 5-7 porciones", p], ["M", "Mediana · 10-15 porciones", m], ["G", "Grande · 20-25 porciones", g]];
const tortaNormal = (p, m, g) => [
  ["P", "Pequeña · 10-12 porciones", p], ["M", "Mediana · 20-22 porciones", m], ["G", "Grande · 30-32 porciones", g]];
const galletaNormal = [["20 und", "20 unidades", 10], ["40 und", "40 unidades", 20]];

const FRUTOS = { nombre: "Nueces y almendras", valores: ["Con nueces y almendras", "Sin nueces ni almendras añadidas"] };
const PONQUE = { nombre: "Ponqué", valores: ["Vainilla", "Chocolate"] };
const COCO = "crema tipo chantilly de coco (no deja sabor a coco)";

/* fotos: archivos en /images. Lista vacía = se muestra el espacio reservado de la marca.
   tipo de foto: "png" (recorte sin fondo) o "foto" (con fondo, llena el recuadro).
   Con varias fotos de distinto tipo se escribe una lista: ["foto", "png"].
   foco: qué parte de una "foto" queda centrada, "horizontal vertical". */
const PRODUCTOS = [
  // ---------- MENÚ SALUDABLE ----------
  { id: "matilda", linea: "saludable", cat: "Tortas", nombre: "Matilda", fotos: ["torta-chocolate-normal", "matilda"], tipo: ["foto", "png"], foco: "50% 50%",
    corta: "Cacao sin azúcar, chocolate sin azúcar y crema de coco.",
    larga: `Preparación con harina de almendras y yuca, cacao sin azúcar, chocolate sin azúcar y ${COCO}.`, tamanos: torta(50, 60, 70) },
  { id: "zanahoria-crema", linea: "saludable", cat: "Tortas", nombre: "Zanahoria con crema", fotos: ["torta-zanahoria-normal", "zanahoria-con-crema"], tipo: ["foto", "png"], foco: "50% 55%",
    corta: "Canela, nueces y crema tipo chantilly de coco.",
    larga: `Preparación con harina de almendras y yuca, canela, nueces y almendras (opcionales) y ${COCO}.`, tamanos: torta(50, 60, 70), opciones: [FRUTOS] },
  { id: "zanahoria-crumble", linea: "saludable", cat: "Tortas", nombre: "Zanahoria Crumble", fotos: ["zanahoria-crumble-porcion"], tipo: "foto", foco: "50% 45%",
    corta: "Harina de almendras y yuca, canela y nueces.",
    larga: "Preparación con harina de almendras y yuca, canela, nueces y almendras (opcionales).", tamanos: torta(40, 50, 60), opciones: [FRUTOS] },
  { id: "pavlova", linea: "saludable", cat: "Tortas", nombre: "Pavlova", fotos: ["pavlova"], tipo: "foto", foco: "35% 50%", huevo: true,
    corta: "Dulce de leche de almendras, crema de coco y fresas.",
    larga: `Preparación con claras de huevo, dulce de leche de almendras, ${COCO} y fresas.`, tamanos: torta(50, 60, 70) },
  { id: "pavlova-parchita", linea: "saludable", cat: "Tortas", nombre: "Pavlova de parchita", fotos: ["pavlova-parchita"], tipo: "foto", foco: "50% 55%", huevo: true,
    corta: "Dulce de leche de almendras y crema de coco.",
    larga: `Preparación con claras de huevo, dulce de leche de almendras y ${COCO}.`, tamanos: torta(45, 55, 65) },
  { id: "cheesecake-chocolate", linea: "saludable", cat: "Tortas", nombre: "Cheesecake chocolate", fotos: ["cheesecake-chocolate"], tipo: "foto", foco: "48% 65%",
    corta: "Relleno de crema de coco, cacao y chocolate sin azúcar.",
    larga: "Base de harina de almendras y yuca, relleno de crema de coco (no tiene sabor a coco), cacao sin azúcar y chocolate sin azúcar.", tamanos: torta(43, 53, 63) },
  { id: "vainilla-choco", linea: "saludable", cat: "Tortas", nombre: "Vainilla/choco con trozos de chocolate", fotos: ["vainilla-choco"], tipo: "foto", foco: "50% 50%",
    corta: "Harina de yuca y arroz con chocolate sin azúcar.",
    larga: "Preparación con harina de yuca y arroz y chocolate sin azúcar. El ponqué puede ser de vainilla o chocolate.", tamanos: torta(35, 45, 55), opciones: [PONQUE] },

  { id: "chip-cookies", linea: "saludable", cat: "Galletas", nombre: "Chip cookies", fotos: ["chip-cookies"], tipo: "foto",
    corta: "Harina de almendras y yuca, chocolate sin azúcar.",
    larga: "Harina de almendras y yuca, aceite de oliva y chocolate sin azúcar.", tamanos: [["12 und", "12 unidades", 13]] },
  { id: "mantecaditas", linea: "saludable", cat: "Galletas", nombre: "Mantecaditas", fotos: ["mantecaditas"],
    corta: "Harina de yuca y arroz con sprinkles saludables.",
    larga: "Harina de yuca y arroz, aceite de oliva y sprinkles saludables.", tamanos: [["12 und", "12 unidades", 8]] },
  { id: "palmeritas", linea: "saludable", cat: "Galletas", nombre: "Palmeritas", fotos: ["palmeritas"], tipo: "foto",
    corta: "Harina de yuca y arroz, aceite de oliva.",
    larga: "Harina de yuca y arroz y aceite de oliva.", tamanos: [["12 und", "12 unidades", 11]] },
  { id: "pavlova-bites", linea: "saludable", cat: "Galletas", nombre: "Pavlova bites", fotos: ["pavlova-bites"], tipo: "foto", foco: "50% 45%", huevo: true,
    corta: "Bocados de pavlova, normales o de parchita.",
    larga: `Preparación con claras de huevo, dulce de leche de almendras, ${COCO}, parchita y fresas.`,
    tamanos: [["40 und", "40 unidades", 25], ["80 und", "80 unidades", 40]], opciones: [{ nombre: "Sabor", valores: ["Normales", "Parchita"] }] },

  { id: "pan-de-jamon", linea: "saludable", cat: "Panadería", nombre: "Pan de jamón", fotos: ["pan-de-jamon", "pan-de-jamon-entero"],
    corta: "Con aceitunas y pasas. Elige tu relleno.",
    larga: "Relleno a elegir: jamón ahumado tradicional, pavo ahumado o pavo normal. Lleva aceitunas y pasas.",
    tamanos: [["24 cm", "24 cm", 22], ["40 cm", "40 cm", 32]], opciones: [{ nombre: "Relleno", valores: ["Jamón ahumado tradicional", "Pavo ahumado", "Pavo normal"] }] },
  { id: "masa-pastelitos", linea: "saludable", cat: "Panadería", nombre: "Masa fácil para pastelitos", fotos: ["masa-pastelitos"], tipo: "foto", foco: "50% 50%",
    corta: "Solo rellena, cierra y cocina.", larga: "Harina de yuca, harina de arroz, aceite de oliva y sal. Mantén los discos congelados, descongélalos antes de rellenar y fríe u hornea hasta dorar.", tamanos: [["10 discos", "10 discos", 10]] },

  { id: "ponche-crema", linea: "saludable", cat: "Otros", nombre: "Ponche crema", fotos: ["ponche-crema"], tipo: "foto", foco: "50% 42%",
    corta: "A base de leche de merey, con o sin alcohol.", larga: "A base de leche de merey. Elige si lo quieres con o sin alcohol.",
    tamanos: [["500 ml", "500 ml", 13], ["1 litro", "1 litro", 26]], opciones: [{ nombre: "Versión", valores: ["Sin alcohol", "Con alcohol"] }] },

  // ---------- MENÚ NORMAL ----------
  { id: "n-fresicream", linea: "normal", cat: "Tortas", nombre: "Fresicream", fotos: ["fresicream"],
    corta: "Dulce de leche, chantilly y fresas.", larga: "Ponqué de vainilla o chocolate, dulce de leche, chantilly y fresas.", tamanos: tortaNormal(40, 50, 60), opciones: [PONQUE] },
  { id: "n-zanahoria", linea: "normal", cat: "Tortas", nombre: "Torta de zanahoria", fotos: ["torta-zanahoria-normal"], tipo: "foto", foco: "50% 55%",
    corta: "Nueces, almendra y buttercream.", larga: "Nueces, almendra y buttercream.", tamanos: tortaNormal(40, 50, 60) },
  { id: "n-nutyarequipe", linea: "normal", cat: "Tortas", nombre: "Torta nutyarequipe", fotos: ["torta-nutyarequipe"], tipo: "foto", foco: "48% 35%",
    corta: "Vainilla con nutella y arequipe.", larga: "Ponqué de vainilla con nutella y arequipe.", tamanos: tortaNormal(45, 55, 65) },
  { id: "n-arequipe", linea: "normal", cat: "Tortas", nombre: "Torta arequipe", fotos: ["torta-arequipe"], tipo: "foto", foco: "50% 50%",
    corta: "Vainilla con arequipe.", larga: "Ponqué de vainilla con arequipe.", tamanos: tortaNormal(40, 50, 60) },
  { id: "n-chocolate", linea: "normal", cat: "Tortas", nombre: "Torta de chocolate", fotos: ["torta-chocolate-normal"], tipo: "foto", foco: "50% 50%",
    corta: "Chocolate con nutella.", larga: "Ponqué de chocolate con nutella.", tamanos: tortaNormal(40, 50, 60) },
  { id: "n-dollies", linea: "normal", cat: "Tortas", nombre: "Torta de dollies", fotos: ["torta-dollies"], tipo: "foto", foco: "50% 60%",
    corta: "Base de dollies y dulce de leche.", larga: "Dollies como base y relleno de dulce de leche.", tamanos: tortaNormal(40, 50, 60) },
  { id: "n-cinamonroll", linea: "normal", cat: "Tortas", nombre: "Cinamonroll cake", fotos: ["cinamonroll-cake"], tipo: "foto", foco: "50% 50%",
    corta: "Canela y glaseado.", larga: "Torta estilo rollo de canela, con canela y glaseado.", tamanos: tortaNormal(40, 50, 60) },

  { id: "n-pavlova", linea: "normal", cat: "Pavlovas", nombre: "Pavlova de dulce de leche", fotos: ["pavlova-dulce-de-leche"], tipo: "foto", foco: "50% 35%", singluten: true,
    corta: "Pavlova sin gluten.", larga: "Pavlova sin gluten de dulce de leche.",
    tamanos: [["P", "Pequeña · 5-6 porciones", 45], ["M", "Mediana · 10-12 porciones", 55], ["G", "Grande · 20-22 porciones", 65]] },

  { id: "n-g-dollies", linea: "normal", cat: "Galletas", nombre: "Dollies", fotos: ["dollies"], tipo: "foto", foco: "50% 70%", corta: "Por 20 o 40 unidades.", larga: "Galletas dollies.", tamanos: galletaNormal },
  { id: "n-g-polvorosas", linea: "normal", cat: "Galletas", nombre: "Polvorosas de almendras", fotos: ["polvorosas-almendras"], tipo: "foto", foco: "50% 50%", corta: "Por 20 o 40 unidades.", larga: "Polvorosas de almendras.", tamanos: galletaNormal },
  { id: "n-g-chips", linea: "normal", cat: "Galletas", nombre: "Chips de chocolate", fotos: ["chips-de-chocolate"], tipo: "foto", foco: "50% 50%", corta: "Por 20 o 40 unidades.", larga: "Galletas con chips de chocolate.", tamanos: galletaNormal },
  { id: "n-g-alfajores", linea: "normal", cat: "Galletas", nombre: "Alfajores", fotos: ["alfajores"], tipo: "foto", foco: "50% 50%", corta: "Por 20 o 40 unidades.", larga: "Alfajores.", tamanos: galletaNormal },
];

/* Galería de tortas personalizadas (sección Eventos) */
const GALERIA = [
  ["torta-granja", "Torta con tema de granja, vaca, caballo y cerca de madera"],
  ["torta-carros", "Torta con tema de carros, pista en llamas y banderas a cuadros"],
  ["torta-pina", "Torta en forma de piña con cara sonriente"],
  ["torta-mundial", "Torta con tema de fútbol, banderas y copa"],
  ["torta-fresas-corazones", "Torta con fresas frescas, corazones rojos y borde dorado"],
  ["torta-chocolate-fresas", "Torta de chocolate cubierta con una flor de fresas"],
];
