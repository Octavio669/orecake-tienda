"use strict";
{
/* ---------- Utilidades ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const esNum = (n) => typeof n === "number";
const dinero = (n) => (esNum(n) ? "$" + (Number.isInteger(n) ? n : n.toFixed(2)) : "Consultar");
const producto = (id) => PRODUCTOS.find((p) => p.id === id);
const plural = (n) => `${n} ${n === 1 ? "producto" : "productos"}`;
const CLAVE = "orecake-pedido-v1";

/* ---------- Estado (se guarda en el teléfono del cliente) ---------- */
const estado = { linea: "saludable", cat: "Todos", items: [], metodo: "", fecha: "", turno: "", direccion: "", nombre: "", nota: "" };
const tamanoElegido = {}; // tamaño marcado en cada tarjeta
let intento = false;      // ya intentó enviar: mostramos lo que falta

try {
  const g = JSON.parse(localStorage.getItem(CLAVE)) || {};
  for (const k of ["metodo", "fecha", "turno", "direccion", "nombre", "nota"]) if (typeof g[k] === "string") estado[k] = g[k];
  estado.items = (Array.isArray(g.items) ? g.items : []).filter((i) => {
    const p = producto(i.id);
    return p && p.tamanos[i.t] && i.n > 0 && (p.opciones || []).every((o, k) => o.valores.includes(i.op?.[k]));
  });
} catch { /* sin almacenamiento: la tienda funciona igual */ }

const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* opcional */ } };

/* ---------- Carrito ---------- */
const claveItem = (i) => [i.id, i.t, ...i.op].join("|");
const precioDe = (i) => producto(i.id).tamanos[i.t][2];
const cuenta = () => estado.items.reduce((s, i) => s + i.n, 0);
function totalTexto() {
  const suma = estado.items.reduce((s, i) => s + (esNum(precioDe(i)) ? precioDe(i) * i.n : 0), 0);
  const pendientes = estado.items.some((i) => !esNum(precioDe(i)));
  return dinero(suma) + (pendientes ? " + por consultar" : "");
}
function sumar(id, t, op, n) {
  const nuevo = { id, t, op, n };
  const ya = estado.items.find((i) => claveItem(i) === claveItem(nuevo));
  if (ya) ya.n += n; else if (n > 0) estado.items.push(nuevo);
  estado.items = estado.items.filter((i) => i.n > 0);
  actualizar();
}
function actualizar() {
  guardar();
  const n = cuenta();
  $$("[data-cuenta]").forEach((e) => (e.textContent = n));
  $$("[data-total]").forEach((e) => (e.textContent = totalTexto()));
  $$("[data-unidades]").forEach((e) => (e.textContent = plural(n)));
  $("#barra").hidden = n === 0;
  document.body.classList.toggle("con-barra", n > 0);
  $$(".tarjeta").forEach(pintarPie);
  pintarCarrito();
}

/* ---------- Imágenes ---------- */
const TONOS = {}; // alterna los tres tonos de marca entre los productos sin foto
PRODUCTOS.filter((p) => !p.fotos.length).forEach((p, i) => (TONOS[p.id] = i % 3));
const AL_BORDE = ["mantecaditas", "zanahoria-con-crema", "torta-fresas-corazones"]; // recortes que llegan al borde de la foto
const img = (f, alt, tipo, foco) =>
  `<img class="${tipo === "foto" ? "llena" : AL_BORDE.includes(f) ? "" : "aire"}" src="images/${f}.webp" alt="${esc(alt)}"${foco ? ` style="object-position:${foco}"` : ""} loading="lazy" decoding="async">`;
const tipoDe = (p, f) => (Array.isArray(p.tipo) ? p.tipo[p.fotos.indexOf(f)] : p.tipo);
const foto = (p, f = p.fotos[0]) => f ? img(f, p.nombre, tipoDe(p, f), tipoDe(p, f) === "foto" && p.foco)
  : `<span class="sinfoto t${TONOS[p.id]}"><svg class="espiral" aria-hidden="true"><use href="#esp"/></svg><span>Foto en camino</span></span>`;
const marca = (p) => p.huevo ? `<span class="marca ojo">Contiene huevo</span>` : p.singluten ? `<span class="marca">Sin gluten</span>` : "";

/* ---------- Menú ---------- */
function pintarMenu() {
  const lista = PRODUCTOS.filter((p) => p.linea === estado.linea);
  const cats = [...new Set(lista.map((p) => p.cat))];
  $$("#lineas button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.linea === estado.linea));
  $("#aviso").textContent = LINEAS[estado.linea].aviso;
  $("#aviso").classList.toggle("normal", estado.linea === "normal");
  $("#filtros").innerHTML = ["Todos", ...cats].map((c) =>
    `<button class="pildora" type="button" data-cat="${c}" aria-pressed="${c === estado.cat}">${c}</button>`).join("");
  $("#productos").innerHTML = cats.filter((c) => estado.cat === "Todos" || c === estado.cat).map((c) =>
    `<section class="grupo"><h3>${c}</h3><div class="rejilla">${lista.filter((p) => p.cat === c).map(tarjeta).join("")}</div></section>`).join("");
  $$(".tarjeta").forEach(pintarPie);
}
const tarjeta = (p) => `<article class="tarjeta" data-id="${p.id}">
  <button class="ver" type="button" data-ver aria-label="Ver detalle de ${esc(p.nombre)}"><span class="foto">${foto(p)}${marca(p)}</span>
  <span class="datos" style="display:block"><b>${p.nombre}</b><i>${p.corta}</i></span></button><div class="pie"></div></article>`;

function pintarPie(el) {
  const p = producto(el.dataset.id), t = tamanoElegido[p.id] || 0, [, largo, precio] = p.tamanos[t];
  const enCarrito = estado.items.filter((i) => i.id === p.id);
  const unidades = enCarrito.reduce((s, i) => s + i.n, 0);
  const directo = !p.opciones && enCarrito.find((i) => i.t === t);
  el.classList.toggle("puesta", unidades > 0);
  const foco = el.contains(document.activeElement) ? document.activeElement.dataset.k : null;
  $(".pie", el).innerHTML = `<div class="precio">${dinero(precio)}<small>${largo.replace(" · ", "<br>")}</small></div>` +
    (p.tamanos.length > 1 ? `<div class="tams" role="group" aria-label="Tamaño">${p.tamanos.map((x, i) =>
      `<button type="button" data-t="${i}" data-k="t${i}" aria-pressed="${i === t}" aria-label="${x[1]}">${x[0]}</button>`).join("")}</div>` : "") +
    (directo ? `<div class="paso"><button type="button" data-menos data-k="menos" aria-label="Quitar uno">−</button><span aria-live="polite">${directo.n}</span><button type="button" data-mas data-k="mas" aria-label="Agregar uno">+</button></div>`
      : `<button class="agregar" type="button" data-agregar data-k="mas">${p.opciones && unidades ? `Agregar otro (${unidades})` : "Agregar"}</button>`);
  if (foco) ($(`[data-k="${foco}"]`, el) || $('[data-k="mas"]', el))?.focus({ preventScroll: true });
}

$("#lineas").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  estado.linea = b.dataset.linea; estado.cat = "Todos"; pintarMenu();
});
$("#filtros").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const x = $("#filtros").scrollLeft;
  estado.cat = b.dataset.cat; pintarMenu();
  $("#filtros").scrollLeft = x;
  const nuevo = $(`#filtros [data-cat="${estado.cat}"]`);
  nuevo.focus({ preventScroll: true });
  nuevo.scrollIntoView({ inline: "center", block: "nearest" });
  // Si la barra de filtros está fija arriba, volvemos al inicio de la lista
  const tope = $("#productos").getBoundingClientRect().top, alto = $("#filtros").getBoundingClientRect().bottom;
  if (tope < alto - 4) scrollTo({ top: scrollY + tope - alto, behavior: "instant" });
});
$("#productos").addEventListener("click", (e) => {
  const b = e.target.closest("button"), el = e.target.closest(".tarjeta"); if (!b || !el) return;
  const p = producto(el.dataset.id), t = tamanoElegido[p.id] || 0;
  if ("t" in b.dataset) { tamanoElegido[p.id] = +b.dataset.t; pintarPie(el); }
  else if ("ver" in b.dataset || ("agregar" in b.dataset && p.opciones)) abrirDetalle(p, t);
  else if ("menos" in b.dataset) sumar(p.id, t, [], -1);
  else { sumar(p.id, t, [], 1); if ("agregar" in b.dataset) avisar(`${p.nombre} está en tu pedido`); }
});

/* ---------- Diálogos ---------- */
function abrir(d) { if (!d.open) d.showModal(); document.documentElement.classList.add("fijo"); }
$$("dialog").forEach((d) => {
  d.addEventListener("close", () => { if (!$("dialog[open]")) document.documentElement.classList.remove("fijo"); });
  d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-cerrar]")) d.close(); });
});
let reloj;
function avisar(texto) {
  const t = $("#toast"); t.textContent = texto;
  try { t.hidePopover(); } catch { /* ya estaba oculto */ }
  try { t.showPopover(); } catch { t.style.display = "block"; }
  clearTimeout(reloj);
  reloj = setTimeout(() => { try { t.hidePopover(); } catch { t.style.display = ""; } }, 2200);
}

/* ---------- Detalle de producto ---------- */
let det = null;
function abrirDetalle(p, t) {
  det = { p, t, n: 1, op: (p.opciones || []).map(() => null), falta: false };
  const saludable = p.linea === "saludable";
  const etiquetas = saludable
    ? ["Sin gluten", "Sin lácteos", p.huevo ? "!Contiene huevo" : "Sin huevo", "Sin azúcar refinada", "Bajo pedido"]
    : ["!Menú normal", ...(p.singluten ? ["Sin gluten"] : []), "Bajo pedido"];
  $("#detalle").innerHTML = `<button class="cerrar" type="button" data-cerrar aria-label="Cerrar">×</button>
    <div class="rueda"><div class="fotos">${(p.fotos.length ? p.fotos : [undefined]).map((f) => `<div class="foto">${foto(p, f)}</div>`).join("")}</div>
    <div class="cuerpo"><div><h2 id="detalle-titulo">${p.nombre}</h2><p>${p.larga}</p>
      <div class="etiquetas">${etiquetas.map((e) => `<span class="marca ${e[0] === "!" ? "ojo" : ""}">${e.replace("!", "")}</span>`).join("")}</div></div>
      <div><div class="rotulo">${p.tamanos.length > 1 ? "Elige el tamaño" : "Presentación"}</div><div class="filas">${p.tamanos.map((x, i) => `<button type="button" data-t="${i}"><span>${x[1]}</span><b>${dinero(x[2])}</b></button>`).join("")}</div></div>
      ${(p.opciones || []).map((o, k) => `<div data-grupo="${k}"><div class="rotulo">${o.nombre}</div><div class="chips">${o.valores.map((v, i) => `<button type="button" data-o="${k}" data-v="${i}">${v}</button>`).join("")}</div><p class="falta" role="alert" hidden>Elige una opción para continuar.</p></div>`).join("")}
    </div></div>
    <div class="accion"><div class="paso"><button type="button" data-n="-1" aria-label="Quitar uno">−</button><span id="det-n" aria-live="polite"></span><button type="button" data-n="1" aria-label="Agregar uno">+</button></div><button class="btn" type="button" id="det-ok"></button></div>`;
  pintarDetalle(); abrir($("#detalle"));
}
function pintarDetalle() {
  const { p, t, n, op, falta } = det, d = $("#detalle"), precio = p.tamanos[t][2];
  $$("[data-t]", d).forEach((b) => b.setAttribute("aria-pressed", +b.dataset.t === t));
  $$("[data-o]", d).forEach((b) => b.setAttribute("aria-pressed", op[b.dataset.o] === p.opciones[b.dataset.o].valores[b.dataset.v]));
  $$("[data-grupo]", d).forEach((g) => ($(".falta", g).hidden = !(falta && !op[g.dataset.grupo])));
  $("#det-n").textContent = n;
  $("#det-ok").textContent = `Agregar · ${esNum(precio) ? dinero(precio * n) : "Consultar"}`;
}
$("#detalle").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b || !det) return;
  if (b.id === "det-ok") {
    if (det.op.includes(null)) {
      det.falta = true; pintarDetalle();
      $(`#detalle [data-grupo="${det.op.indexOf(null)}"]`).scrollIntoView({ block: "center" });
      return;
    }
    tamanoElegido[det.p.id] = det.t;
    sumar(det.p.id, det.t, det.op, det.n);
    $("#detalle").close(); avisar(`${det.p.nombre} está en tu pedido`);
    return;
  }
  if ("t" in b.dataset) det.t = +b.dataset.t;
  if ("o" in b.dataset) det.op[b.dataset.o] = det.p.opciones[b.dataset.o].valores[b.dataset.v];
  if ("n" in b.dataset) det.n = Math.max(1, det.n + +b.dataset.n);
  pintarDetalle();
});

/* ---------- Fechas y cupos (hora de Caracas) ---------- */
const hoy = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Caracas", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const aFecha = (iso) => new Date(iso + "T12:00:00Z");
const masDias = (iso, n) => { const d = aFecha(iso); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const formato = (iso, o) => new Intl.DateTimeFormat("es-VE", { timeZone: "UTC", ...o }).format(aFecha(iso));
const fechaLarga = (iso) => formato(iso, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const turnoLibre = (f, t) => !CONFIG.cuposLlenos.includes(f) && !CONFIG.cuposLlenos.includes(`${f}|${t}`);
const diaLibre = (f) => CONFIG.turnos.some((t) => turnoLibre(f, t.id));
function fechas() {
  const lista = [];
  for (let i = CONFIG.diasAnticipacion; lista.length < CONFIG.diasVisibles && i < 120; i++) {
    const f = masDias(hoy(), i);
    if (!CONFIG.diasCerrados.includes(aFecha(f).getUTCDay()) && !CONFIG.fechasBloqueadas.includes(f)) lista.push(f);
  }
  return lista;
}
function validarFecha() { // descarta una fecha guardada que ya venció o se llenó
  if (estado.fecha && !(fechas().includes(estado.fecha) && diaLibre(estado.fecha))) estado.fecha = "";
  if (estado.turno && !(CONFIG.turnos.some((t) => t.id === estado.turno) && (!estado.fecha || turnoLibre(estado.fecha, estado.turno)))) estado.turno = "";
}

/* ---------- Carrito: vista ---------- */
function pintarCarrito() {
  const hay = estado.items.length > 0;
  $("#vacio").hidden = hay; $("#lleno").hidden = !hay; $("#cierre").hidden = !hay;
  $("#items").innerHTML = estado.items.map((i, k) => {
    const p = producto(i.id), precio = precioDe(i);
    return `<div class="item" data-i="${k}"><div class="foto">${foto(p)}</div>
      <div><b class="n">${p.nombre}</b><p>${[p.tamanos[i.t][1], ...i.op, LINEAS[p.linea].nombre].map(esc).join("<br>")}</p></div>
      <span class="monto">${esNum(precio) ? dinero(precio * i.n) : "Consultar"}</span>
      <div class="ctrl"><div class="paso"><button type="button" data-q="-1" aria-label="Quitar uno">−</button><span>${i.n}</span><button type="button" data-q="1" aria-label="Agregar uno">+</button></div>
      <button class="enlace" type="button" data-quitar aria-label="Eliminar ${esc(p.nombre)}">Eliminar</button></div></div>`;
  }).join("");
  pintarEntrega();
}
function pintarEntrega() {
  validarFecha();
  $$("#metodos button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.metodo === estado.metodo));
  $("#bloque-direccion").hidden = estado.metodo !== "Delivery";
  const x = $("#dias").scrollLeft;
  $("#dias").innerHTML = fechas().map((f) => {
    const libre = diaLibre(f);
    return `<button type="button" data-f="${f}" ${libre ? "" : "disabled"} aria-pressed="${f === estado.fecha}" aria-label="${fechaLarga(f)}${libre ? "" : ", sin cupo"}">${formato(f, { weekday: "short" }).replace(".", "")}<b>${formato(f, { day: "numeric" })}</b>${libre ? formato(f, { month: "short" }).replace(".", "") : "Lleno"}</button>`;
  }).join("");
  $("#dias").scrollLeft = x;
  $("#turnos").innerHTML = CONFIG.turnos.map((t) =>
    `<button type="button" data-turno="${t.id}" ${estado.fecha && !turnoLibre(estado.fecha, t.id) ? "disabled" : ""} aria-pressed="${t.id === estado.turno}">${t.nombre}</button>`).join("");
  const f = faltantes();
  for (const k of ["metodo", "direccion", "fecha", "turno"]) $(`#falta-${k}`).hidden = !(intento && f.includes(k));
}
const faltantes = () => [
  !estado.metodo && "metodo", estado.metodo === "Delivery" && !estado.direccion.trim() && "direccion",
  !estado.fecha && "fecha", !estado.turno && "turno"].filter(Boolean);

$("#items").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const k = +b.closest("[data-i]").dataset.i, i = estado.items[k];
  i.n = "quitar" in b.dataset ? 0 : i.n + +b.dataset.q;
  const sigue = i.n > 0;
  estado.items = estado.items.filter((x) => x.n > 0); actualizar();
  if (sigue) $(`[data-i="${k}"] [data-q="${b.dataset.q}"]`)?.focus({ preventScroll: true });
});
$("#metodos").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { estado.metodo = b.dataset.metodo; guardar(); pintarEntrega(); } });
$("#dias").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  estado.fecha = b.dataset.f; pintarEntrega(); guardar(); $(`[data-f="${estado.fecha}"]`)?.focus({ preventScroll: true });
});
$("#turnos").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  estado.turno = b.dataset.turno; guardar(); pintarEntrega(); $(`[data-turno="${estado.turno}"]`)?.focus({ preventScroll: true });
});
for (const k of ["direccion", "nombre", "nota"]) {
  $("#" + k).value = estado[k];
  $("#" + k).addEventListener("input", (e) => { estado[k] = e.target.value; guardar(); if (k === "direccion" && intento) $("#falta-direccion").hidden = !!estado[k].trim(); });
}
let armado; // "Vaciar" pide un segundo toque para confirmar
$("#vaciar").addEventListener("click", (e) => {
  if (!armado) { e.target.textContent = "Toca otra vez para vaciar"; armado = setTimeout(() => { armado = 0; e.target.textContent = "Vaciar pedido"; }, 3000); return; }
  clearTimeout(armado); armado = 0; e.target.textContent = "Vaciar pedido";
  estado.items = []; estado.nota = $("#nota").value = ""; intento = false; actualizar();
});
$$("[data-abrir-carrito]").forEach((b) => b.addEventListener("click", () => { pintarCarrito(); abrir($("#carrito")); $("#carrito-rueda").scrollTop = 0; }));
$("[data-ir-menu]").addEventListener("click", () => { $("#carrito").close(); $("#menu").scrollIntoView(); });

/* ---------- WhatsApp ---------- */
const enlace = (texto) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
function mensajePedido() {
  const lineas = estado.items.map((i, k) => {
    const p = producto(i.id), precio = precioDe(i);
    return `${k + 1}. *${i.n}x ${p.nombre}* (${LINEAS[p.linea].nombre})\n   ${[p.tamanos[i.t][1], ...i.op].join(" / ")}\n   ` +
      (esNum(precio) ? `${dinero(precio)} c/u · Subtotal: ${dinero(precio * i.n)}` : "Precio: por consultar");
  });
  const entrega = [
    `*Entrega:* ${estado.metodo}`,
    estado.metodo === "Delivery" && `*Dirección:* ${estado.direccion.trim()}`,
    `*Fecha:* ${fechaLarga(estado.fecha)}`,
    `*Turno:* ${CONFIG.turnos.find((t) => t.id === estado.turno).nombre}`,
    estado.nombre.trim() && `*A nombre de:* ${estado.nombre.trim()}`,
    estado.nota.trim() && `*Nota:* ${estado.nota.trim()}`,
  ].filter(Boolean);
  return ["Hola equipo de Orecake, me gustaría realizar el siguiente pedido:", lineas.join("\n\n"),
    `*Total estimado: ${totalTexto()}*`, entrega.join("\n"),
    "Quedo atento a su confirmación de disponibilidad y datos de pago. ¡Gracias!"].join("\n\n");
}
$("#enviar").addEventListener("click", (e) => {
  if (!estado.items.length) { e.preventDefault(); avisar("Agrega al menos un producto primero"); return; }
  intento = true; pintarEntrega();
  const f = faltantes();
  if (f.length) { e.preventDefault(); $(`#falta-${f[0]}`).scrollIntoView({ block: "center" }); return; }
  e.currentTarget.href = enlace(mensajePedido()); // el enlace se abre con el mensaje ya armado
});

/* ---------- Eventos ---------- */
$("#galeria").innerHTML = GALERIA.map(([f, alt]) => `<div class="foto">${img(f, alt)}</div>`).join("");
$$("[data-mover]").forEach((b) => b.addEventListener("click", () => $("#galeria").scrollBy({ left: b.dataset.mover * 332, behavior: "smooth" })));
const evento = {};
$("#ev-fecha").min = masDias(hoy(), CONFIG.diasAnticipacion);
$$("[data-evento]").forEach((g) => g.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  evento[g.dataset.evento] = b.textContent;
  $$("button", g).forEach((x) => x.setAttribute("aria-pressed", x === b));
}));
$("#form-evento").addEventListener("submit", (e) => e.preventDefault());
$("#ev-enviar").addEventListener("click", (e) => {
  const tema = $("#ev-tema").value.trim(), inv = $("#ev-invitados").value.trim(), fecha = $("#ev-fecha").value;
  const falta = [!tema && "el tema", !inv && "la cantidad de invitados", !fecha && "la fecha", !evento.requiere && "qué necesitas", !evento.tipo && "el tipo de repostería"].filter(Boolean);
  const aviso = $("#ev-falta"), pasada = fecha && fecha < hoy();
  aviso.hidden = !falta.length && !pasada;
  if (falta.length || pasada) { e.preventDefault(); aviso.textContent = falta.length ? `Falta indicar ${new Intl.ListFormat("es").format(falta)}.` : "Elige una fecha futura."; return; }
  e.currentTarget.href = enlace(["Hola equipo de Orecake, me gustaría un presupuesto para un evento:",
    `*Motivo o tema:* ${tema}\n*Invitados:* ${inv}\n*Fecha del evento:* ${fechaLarga(fecha)}\n*Requiere:* ${evento.requiere}\n*Tipo de repostería:* ${evento.tipo}`,
    "Quedo atento a su respuesta. ¡Gracias!"].join("\n\n"));
});

/* ---------- Video de portada ---------- */
{
  const v = $("#video"), ancho = matchMedia("(min-width:760px) and (orientation:landscape)");
  const quieto = matchMedia("(prefers-reduced-motion:reduce)");
  const cargar = () => {
    if (quieto.matches) { v.hidden = true; return; } // queda la imagen fija
    v.muted = true; v.src = `video/hero-${ancho.matches ? "d" : "m"}.mp4`;
    v.play().catch(() => addEventListener("pointerdown", () => v.play().catch(() => {}), { once: true })); // modo ahorro de batería
  };
  cargar(); ancho.addEventListener("change", cargar);
}

pintarMenu();
actualizar();
}
