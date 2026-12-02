// Charta · ayudantes de los tipos lectura.* (Lengua 1.º, lote 5; LENGUA_1.md §3, bloque 7). Sin DOM.
// Todo el texto sale del léxico de 1.º (las formas: nombres y adjetivos con género y número, verbos en infinitivo o 3.ª persona) más palabras gramaticales
// (artículos, «en», «de», «por», «qué», «dónde»…). Nunca empieza una palabra de lectura por «I» mayúscula.
//   · TEXTO: crearTexto(azar, nivel) → { frases: [tokens], hechos: [{ kind, vals }] } y preguntas(): elegir entre 3, sí/no y completar, de solución única.
//   · SECUENCIAS (📚 banco de ~45 secuencias de 3–4 frases con orden inequívoco) y ADIVINANZAS (📚 banco de ~50 de 1.º, originales).
//   · INSTRUCCIONES: figuras (círculo, estrella, cuadrado, triángulo), tamaños y colores; figura(p, …) las dibuja.
//   · Dibujo: envolver()/ajustaLineas() para repartir un texto en líneas.
import { LEXICO } from "../lengua/lexico.js";
import { articulo } from "../lengua/reglas.js";
import { formaAdj } from "./_frase.js";
import { permitida, obligada, filtrarVistas, avisoVistas, nivelActivo } from "../lengua/vistas.js";

const fv = (l) => filtrarVistas(l);   // sin letras elegidas devuelve la misma lista

const ENT = new Map(LEXICO.map((e) => [e.p, e]));
export const gen = (n) => {
  const e = ENT.get(n);
  if (!e || e.c !== "n" || !(e.g === "m" || e.g === "f")) throw new Error(`_lectura.js: «${n}» no es un nombre del léxico con género.`);
  return e.g;
};
const def = (n) => articulo(gen(n), {});
const indef = (n) => articulo(gen(n), { indefinido: true });
const adj = (a, n) => formaAdj(a, gen(n), "s");
export const cap = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
/** Aplica «Letra»: null = como se escribe · "mayus" = TODO EN MAYÚSCULAS. */
export const alCaso = (t, caso) => (caso === "mayus" ? t.toUpperCase() : t);

// ---------------------------------------------------------------- dibujo: texto en líneas
/** Reparte el texto en líneas que caben en w (palabra a palabra). */
export function envolver(p, texto, w, fs, f = "PB") {
  const lineas = []; let l = "";
  for (const t of texto.split(" ")) {
    const c = l ? l + " " + t : t;
    if (l && p.ancho(c, f, fs) > w) { lineas.push(l); l = t; } else l = c;
  }
  if (l) lineas.push(l);
  return lineas;
}
/** Mayor tamaño de letra (de fs a min) con el que el texto cabe en w en no más de maxLineas líneas → { fs, lineas }. */
export function ajustaLineas(p, texto, w, fs, maxLineas, min = 14, f = "PB") {
  let q = fs, l = envolver(p, texto, w, q, f);
  while (q > min && l.length > maxLineas) { q -= 1; l = envolver(p, texto, w, q, f); }
  return { fs: q, lineas: l };
}
/** Dibuja líneas centradas en vertical en la caja (x, y, w, h); interlineado k·fs. Devuelve el alto usado. */
export function parrafo(p, x, y, h, lineas, fs, { k = 1.4, anchor = "start", gris } = {}) {
  const lh = fs * k, alto = lh * lineas.length, top = y + h / 2 + alto / 2;
  lineas.forEach((t, i) => p.text(x, top - lh * (i + 0.5) - fs * 0.35, t, fs, { f: "PB", anchor, ...(gris !== undefined && { gris }) }));
  return alto;
}

// ================================================================ TEXTO: personajes, mascotas, lugares, colores, comidas, acciones
export const PERSONAJES = "niño niña hermano hermana amigo amiga".split(" ");
const COL4 = "rojo azul verde amarillo".split(" ");
export const COLORES = "rojo azul verde amarillo negro blanco gris marrón morado".split(" ");
/** Mascotas: colores que tienen sentido y qué comen. */
export const MASCOTAS = {
  gato: { colores: "negro blanco gris marrón".split(" "), come: "pescado carne queso".split(" "), verbos: "juega corre salta camina".split(" ") },
  perro: { colores: "negro blanco marrón gris".split(" "), come: "carne pan galletas".split(" "), verbos: "juega corre salta camina".split(" ") },
  conejo: { colores: "blanco gris marrón negro".split(" "), come: "zanahorias lechuga hierba".split(" "), verbos: "juega corre salta camina".split(" ") },
  pájaro: { colores: "azul amarillo verde rojo".split(" "), come: "semillas fruta pan".split(" "), verbos: "juega salta camina vuela".split(" ") },
  tortuga: { colores: "verde marrón gris".split(" "), come: "lechuga fruta hierba".split(" "), verbos: "juega camina nada".split(" ") },
  hámster: { colores: "marrón blanco gris negro".split(" "), come: "semillas fruta zanahorias".split(" "), verbos: "juega corre salta camina".split(" ") },
};
export const PRENDAS = "camiseta jersey gorro gorra chaqueta bufanda vestido falda pantalón".split(" ");
export const JUGUETES = "pelota globo bicicleta patinete peluche tambor muñeco puzle".split(" ");
export const COMIDAS = "pescado carne pan queso fruta lechuga arroz pasta sopa galletas hierba semillas zanahorias".split(" ");
export const ESTADOS = "contento cansado alegre dormido asustado despierto".split(" ");
export const MOMENTOS = "mañana tarde noche".split(" ");
/** 3.º, nivel 7: cómo está el segundo personaje (sin «dormido» ni «despierto»: también hace cosas en el texto). */
const ESTADOS_PERSONA = "contento cansado alegre asustado".split(" ");
/** 3.º · «¿Qué quiere decir «asustado» en el texto?»: lo que significa cada estado. «contento» y «alegre» se parecen: nunca salen juntos como opciones. */
export const SIGNIFICADOS = { contento: "que está feliz", alegre: "que tiene ganas de reír", cansado: "que necesita descansar", dormido: "que está durmiendo", asustado: "que tiene miedo", despierto: "que ya no duerme" };
const PARECIDOS = { contento: "alegre", alegre: "contento" };
export const LUGARES = { casa: "en casa", jardín: "en el jardín", parque: "en el parque", patio: "en el patio", campo: "en el campo", playa: "en la playa", granja: "en la granja" };
/** Verbo → lugares donde tiene sentido. */
export const VERBO_LUGAR = {
  juega: "casa jardín parque patio campo playa granja".split(" "),
  corre: "jardín parque patio campo playa".split(" "),
  salta: "jardín parque patio campo".split(" "),
  camina: "jardín parque campo playa granja".split(" "),
  vuela: "jardín parque campo playa".split(" "),
  nada: ["playa"],
  duerme: ["casa"],
};
/** Verbos de las personas con lugar («El niño corre en el parque»). */
const VERBOS_LUGAR_PERSONA = "juega corre salta camina".split(" ");
export const VERBOS_PERSONA = "canta baila lee dibuja pinta salta corre escribe camina".split(" ");
/** 2.º · causas para «¿Por qué…?»: lo que hace el personaje (`pre` = «se», `v`, `resto`) y la razón. Cada razón solo vale para su acción (el texto la dice; las otras dos opciones, no). */
export const CAUSAS = [
  { pre: "", v: "abre", resto: "el paraguas", razon: "llueve" },
  { pre: "", v: "lleva", resto: "el abrigo", razon: "hace frío" },
  { pre: "se", v: "acuesta", resto: "", razon: "tiene sueño" },
  { pre: "", v: "enciende", resto: "la luz", razon: "es de noche" },
  { pre: "se", v: "pone", resto: "el bañador", razon: "va a la playa" },
  { pre: "se", v: "pone", resto: "el gorro", razon: "hace sol" },
];
const fraseCausa = (c) => [c.pre, c.v, c.resto].filter(Boolean).join(" ");

// Cada constructor da { t: tokens (minúscula; «tarde,» lleva la coma pegada), idx: posición de cada hueco posible }.
const CONSTRUCTORES = {
  poseer: (v) => ({ t: [def(v.suj), v.suj, v.verbo, indef(v.item), v.item, adj(v.color, v.item)], idx: { item: 4, color: 5 } }),
  comida: (v) => ({ t: [def(v.suj), v.suj, "come", v.comida], idx: { comida: 3 } }),
  lugar: (v) => {
    const pre = v.momento ? ["por", "la", v.momento + ","] : [], sp = LUGARES[v.lugar].split(" "), t = [...pre, def(v.suj), v.suj, v.verbo, ...sp], o = pre.length;
    return { t, idx: { verbo: o + 2, lugar: t.length - 1, ...(v.momento && { momento: 2 }) } };
  },
  estado: (v) => ({ t: [def(v.suj), v.suj, "está", adj(v.estado, v.suj)], idx: { estado: 3 } }),
  accion: (v) => ({ t: [def(v.suj), v.suj, v.verbo], idx: { verbo: 2 } }),
  causa: (v) => ({ t: [def(v.suj), v.suj, ...v.frase.split(" "), "porque", ...v.razon.split(" ")], idx: {} }),   // 2.º: «El niño abre el paraguas porque llueve.»
};
/** Huecos preguntables de cada tipo de frase. */
const HUECOS = { poseer: ["item", "color"], comida: ["comida"], lugar: ["lugar", "verbo"], estado: ["estado"], accion: ["verbo"], causa: [] };   // la causa solo se pregunta con «¿Por qué…?» (deducir)

export const textoDe = (tokens) => cap(tokens.join(" ")) + ".";
/** Palabras de una frase en tokens (sin las comas pegadas). */
export const palabrasToken = (tokens) => tokens.join(" ").replace(/,/g, "").split(" ");

/**
 * 2.º, niveles 4 y 5: a las seis frases del nivel 3 se suman las de un segundo personaje (lugar distinto; en el nivel 5, también su ropa y un juguete) y una causa
 * («El niño abre el paraguas porque llueve.»). Nivel 4 = 8 frases; nivel 5 = 10.
 */
function masHechos(azar, nivel, { persona, verbo, lugar, hechos, ropa, fv, lugaresDe, verbosOk }) {
  const persona2 = azar.elegir(fv(PERSONAJES).filter((x) => x !== persona));
  const verbo2 = azar.elegir(verbosOk(VERBOS_LUGAR_PERSONA).filter((x) => x !== verbo)), lugar2 = azar.elegir(lugaresDe(verbo2).filter((l) => l !== lugar));
  const out = [{ kind: "lugar", vals: { suj: persona2, verbo: verbo2, lugar: lugar2 } }];   // sin momento: con dos, las preguntas «¿Cuándo…?» se quedarían sin opciones que no salgan
  const c = azar.elegir(CAUSAS.filter((x) => permitida(fraseCausa(x) + " " + x.razon)));
  out.push({ kind: "causa", vals: { suj: persona, frase: fraseCausa(c), razon: c.razon, causa: c } });
  if (nivel >= 5) {
    const prenda1 = hechos[1].vals.item, usados = new Set(hechos.filter((h) => h.vals.color).map((h) => h.vals.color));
    const colores = (n) => { const l = fv(COLORES).filter((x) => !usados.has(x)); return azar.elegir(l.length ? l : fv(COLORES)); };
    const ropa2 = { kind: "poseer", vals: { suj: persona2, verbo: "lleva", item: azar.elegir(fv(PRENDAS).filter((x) => x !== prenda1)), color: colores(), tipo: "ropa" } };
    out.push(ropa2, { kind: "poseer", vals: { suj: persona2, verbo: "tiene", item: azar.elegir(fv(JUGUETES)), color: colores(), tipo: "juguete" } });
  }
  return out;
}

/**
 * Texto de nivel 1 (2 frases), 2 (4 frases) o 3 (cuento corto, 6 frases).
 * Devuelve { hechos: [{ kind, vals, t, idx }] } (una frase por hecho). Cada categoría (animal, color de cada cosa, comida, lugar, estado…) sale una sola vez, así que
 * cada pregunta tiene una sola respuesta.
 */
export function crearTexto(azar, nivel) {
  const lugaresDe = (v) => filtrarVistas(VERBO_LUGAR[v], (l) => LUGARES[l]);
  const verbosOk = (vs) => filtrarVistas(vs).filter((v) => lugaresDe(v).length);
  const mascotas = Object.keys(MASCOTAS).filter((k) => permitida(k) && fv(MASCOTAS[k].colores).length && fv(MASCOTAS[k].come).length && verbosOk(MASCOTAS[k].verbos).length);
  if (!mascotas.length || !fv(PERSONAJES).length) throw new Error("«lectura.texto» necesita más letras para montar el texto." + avisoVistas());
  const persona = azar.elegir(fv(PERSONAJES)), mascota = azar.elegir(mascotas), M = MASCOTAS[mascota];
  const color = azar.elegir(fv(M.colores)), verbo = azar.elegir(verbosOk(M.verbos)), lugar = azar.elegir(lugaresDe(verbo));
  const tieneMascota = { kind: "poseer", vals: { suj: persona, verbo: "tiene", item: mascota, color, tipo: "mascota" } };
  const lugarMascota = (momento) => ({ kind: "lugar", vals: { suj: mascota, verbo, lugar, ...(momento && { momento }) } });
  const comida = { kind: "comida", vals: { suj: mascota, comida: azar.elegir(fv(M.come)) } };
  const estado = { kind: "estado", vals: { suj: mascota, estado: azar.elegir(fv(ESTADOS)) } };
  const ropa = (colorPrenda) => ({ kind: "poseer", vals: { suj: persona, verbo: "lleva", item: azar.elegir(fv(PRENDAS)), color: colorPrenda, tipo: "ropa" } });
  let hechos;
  if (nivel === 1) {
    const v = azar.entero(1, 4);
    if (v === 1) hechos = [tieneMascota, comida];
    else if (v === 2) hechos = [tieneMascota, lugarMascota()];
    else if (v === 3) hechos = [tieneMascota, estado];
    else {
      const verboP = azar.elegir(verbosOk(VERBOS_LUGAR_PERSONA)), lugarP = azar.elegir(lugaresDe(verboP));
      hechos = [ropa(azar.elegir(fv(COLORES))), { kind: "lugar", vals: { suj: persona, verbo: verboP, lugar: lugarP } }];
    }
  } else if (nivel === 2) hechos = [tieneMascota, lugarMascota(), comida, estado];
  else {
    const otros = fv(COLORES).filter((c) => c !== color);
    const verboP = azar.elegir(fv(VERBOS_PERSONA).filter((x) => x !== verbo));
    hechos = [tieneMascota, ropa(azar.elegir(otros)), lugarMascota(azar.elegir(fv(MOMENTOS))), { kind: "accion", vals: { suj: persona, verbo: verboP } }, comida, estado];
    if (nivel >= 4) hechos.push(...masHechos(azar, Math.min(nivel, 5), { persona, verbo, lugar, hechos, ropa, fv, lugaresDe, verbosOk }));
  }
  // 3.º, niveles 6 y 7: el texto del nivel 5 en párrafos; el 7 suma lo que hace el segundo personaje y cómo está (12 frases)
  let parrafos = null;
  if (nivel >= 6) {
    const [base, [lugar2, causa, ropa2, juguete2]] = [hechos.slice(0, 6), hechos.slice(6)], persona2 = lugar2.vals.suj;
    if (nivel === 6) { hechos = [...base, causa, lugar2, ropa2, juguete2]; parrafos = [6, 4]; }
    else {
      const usados = new Set([verbo, lugar2.vals.verbo, base[3].vals.verbo]);
      const accion2 = { kind: "accion", vals: { suj: persona2, verbo: azar.elegir(fv(VERBOS_PERSONA).filter((x) => !usados.has(x))) } };
      const estado2 = { kind: "estado", vals: { suj: persona2, estado: azar.elegir(fv(ESTADOS_PERSONA).filter((x) => x !== base[5].vals.estado)) } };
      hechos = [...base.slice(0, 4), base[4], base[5], causa, lugar2, ropa2, juguete2, accion2, estado2]; parrafos = [4, 3, 5];
    }
  }
  return { hechos: hechos.map((h) => ({ ...h, ...CONSTRUCTORES[h.kind](h.vals) })), parrafos };
}

// ---------------------------------------------------------------- preguntas
const sujDef = (v) => `${def(v.suj)} ${v.suj}`;
/** Opciones posibles de un hueco: { correcta, pool } (cadenas tal como se ven). */
function valoresDe(h, hueco) {
  const v = h.vals;
  switch (`${h.kind}.${hueco}`) {
    case "poseer.item": {
      const lista = v.tipo === "mascota" ? Object.keys(MASCOTAS) : v.tipo === "ropa" ? PRENDAS : JUGUETES;
      return { correcta: `${indef(v.item)} ${v.item}`, pool: lista.map((n) => `${indef(n)} ${n}`), q: `¿Qué ${v.verbo} ${sujDef(v)}?` };
    }
    case "poseer.color": {
      const plaus = v.tipo === "mascota" ? MASCOTAS[v.item].colores : COLORES;
      return { correcta: adj(v.color, v.item), pool: [...new Set([...plaus, ...COLORES])].map((c) => adj(c, v.item)), q: `¿De qué color es ${def(v.item)} ${v.item}?`, plaus: plaus.map((c) => adj(c, v.item)) };
    }
    case "comida.comida": return { correcta: v.comida, pool: COMIDAS, q: `¿Qué come ${sujDef(v)}?` };
    case "lugar.lugar": return { correcta: LUGARES[v.lugar], pool: Object.values(LUGARES), q: `¿Dónde ${v.verbo} ${sujDef(v)}?` };
    case "lugar.verbo": return { correcta: v.verbo, pool: [...(MASCOTAS[v.suj]?.verbos ?? VERBOS_LUGAR_PERSONA), "duerme"], q: `¿Qué hace ${sujDef(v)} ${LUGARES[v.lugar]}?` };
    case "lugar.momento": return { correcta: `por la ${v.momento}`, pool: MOMENTOS.map((m) => `por la ${m}`), q: `¿Cuándo ${v.verbo} ${sujDef(v)} ${LUGARES[v.lugar]}?` };
    case "estado.estado": return { correcta: adj(v.estado, v.suj), pool: ESTADOS.map((e) => adj(e, v.suj)), q: `¿Cómo está ${sujDef(v)}?` };
    case "accion.verbo": return { correcta: v.verbo, pool: VERBOS_PERSONA, q: `¿Qué hace ${sujDef(v)}?` };
    default: throw new Error(`_lectura.js: hueco desconocido ${h.kind}.${hueco}`);
  }
}
const clave = (s) => s.split(" ").pop();             // la palabra que distingue la opción («un gato» → gato; «en el parque» → parque)
/** Valores de un hueco que cambian el hecho (no son el verdadero ni aparecen en el texto). */
function alternativas(h, hueco, enTexto, cuales) {
  const { correcta, pool, plaus } = valoresDe(h, hueco);
  let ok = pool.filter((o) => o !== correcta && !enTexto.has(clave(o)) && permitida(o));
  if (cuales === "plausibles" && plaus) { const p = ok.filter((o) => plaus.includes(o)); if (p.length) ok = p; }
  return ok;
}

/** Valor «interno» (el de vals) de una opción vista: «un perro» → «perro», «en el parque» → «parque», «por la tarde» → «tarde», «negra» → «negro». */
function interno(h, hueco, visto) {
  const w = visto.split(" ").pop();
  if (hueco === "color" || hueco === "estado") return /a$/.test(w) && gen(h.vals.item ?? h.vals.suj) === "f" && (COLORES.includes(w.slice(0, -1) + "o") || ESTADOS.includes(w.slice(0, -1) + "o")) ? w.slice(0, -1) + "o" : w;
  return w;
}
const HUECO_VALS = { "poseer.item": "item", "poseer.color": "color", "comida.comida": "comida", "lugar.lugar": "lugar", "lugar.verbo": "verbo", "lugar.momento": "momento", "estado.estado": "estado", "accion.verbo": "verbo" };

/**
 * Elige n (hecho, hueco) distintos: primero uno por frase (frases al azar), después los que falten; en el orden del texto.
 * Devuelve [{ i: frase, h: hecho, hueco }].
 */
export function elegirHuecos(azar, hechos, n) {
  const todos = hechos.flatMap((h, i) => [...HUECOS[h.kind], ...(h.kind === "lugar" && h.vals.momento ? ["momento"] : [])].map((hueco) => ({ i, h, hueco })));
  const out = [], usado = new Set();
  const porFrase = azar.barajar(hechos.map((_, i) => i));
  for (const i of porFrase) {
    if (out.length >= n) break;
    const delaFrase = todos.filter((x) => x.i === i);
    if (!delaFrase.length) continue;   // la causa no se pregunta aquí
    const c = azar.elegir(delaFrase); out.push(c); usado.add(c);
  }
  for (const c of azar.barajar(todos)) { if (out.length >= n) break; if (!usado.has(c)) { out.push(c); usado.add(c); } }
  return out.sort((a, b) => a.i - b.i || todos.indexOf(a) - todos.indexOf(b));
}

/**
 * Pregunta de un tipo ("elegir" | "sino" | "completar") sobre un hueco. verdad = para «sino» (true: la frase del texto; false: con el hueco cambiado).
 * → { datos: { tipo, fuente, … }, solucion }, sin el caso aplicado (el tipo lo aplica).
 */
export function pregunta(azar, tipo, c, hechos, textoPal, verdad = true) {
  const h = c.h, { correcta, q } = valoresDe(h, c.hueco);
  if (tipo === "elegir") {
    const malas = azar.muestra(alternativas(h, c.hueco, textoPal), 2);
    if (malas.length < 2) throw new Error("«lectura.texto» necesita más opciones para las preguntas de elegir." + avisoVistas());
    const ops = azar.barajar([correcta, ...malas]);
    return { datos: { tipo, fuente: c.i, pregunta: q, opciones: ops }, solucion: { huecos: [], rodea: ops.indexOf(correcta) } };
  }
  if (tipo === "sino") {
    if (verdad) return { datos: { tipo, fuente: c.i, frase: textoDe(h.t) }, solucion: { huecos: [], rodea: 0 } };
    const clavVals = HUECO_VALS[`${h.kind}.${c.hueco}`], alts = alternativas(h, c.hueco, textoPal, "plausibles");
    if (!alts.length) throw new Error("«lectura.texto» necesita más opciones para las preguntas de sí o no." + avisoVistas());
    let candidatas = alts.map((a) => interno(h, c.hueco, a));
    if (h.kind === "poseer" && clavVals === "item") {   // el mismo género (un gato → un perro, una falda → una bufanda): solo cambia una palabra; y, si se puede, un animal que tenga ese color
      const mismo = candidatas.filter((a) => gen(a) === gen(h.vals.item));
      if (mismo.length) candidatas = mismo;
      if (h.vals.tipo === "mascota") { const buenas = candidatas.filter((a) => MASCOTAS[a].colores.includes(h.vals.color)); if (buenas.length) candidatas = buenas; }
    }
    const alt = azar.elegir(candidatas), vals = { ...h.vals, [clavVals]: alt };
    return { datos: { tipo, fuente: c.i, frase: textoDe(CONSTRUCTORES[h.kind](vals).t) }, solucion: { huecos: [], rodea: 1 } };
  }
  // completar: la frase del texto con una palabra en hueco
  const i = h.idx[c.hueco], t = h.t.slice(), hoy = t[i], coma = hoy.endsWith(",");
  const resp = coma ? hoy.slice(0, -1) : hoy;
  const antes = cap(t.slice(0, i).join(" ")) || "";
  let despues = t.slice(i + 1).join(" ");
  despues = (coma ? "," + (despues ? " " + despues : "") : despues) + ".";
  return { datos: { tipo, fuente: c.i, antes: i === 0 ? "" : antes, despues }, solucion: { huecos: [resp] } };
}

/**
 * 2.º · «¿Por qué…?»: la razón está en la frase del texto (la causa); las otras dos opciones son razones de otras acciones que el texto no dice.
 * → { datos: { tipo: "elegir", sub: "deducir", fuente, pregunta, opciones }, solucion: { huecos: [], rodea } } (sin el caso aplicado).
 */
export function preguntaDeducir(azar, hechos, textoPal) {
  const i = hechos.findIndex((h) => h.kind === "causa");
  if (i < 0) throw new Error("«lectura.texto» necesita el nivel 4 o 5 para las preguntas «¿Por qué…?».");
  const { suj, razon, causa } = hechos[i].vals;
  // la palabra que distingue cada razón («llueve», «frío», «sueño», «noche», «playa», «sol») no puede salir en el texto
  const malas = azar.muestra(CAUSAS.filter((c) => c.razon !== razon && permitida("porque " + c.razon) && !textoPal.has(c.razon.split(" ").pop())).map((c) => c.razon), 2);
  if (malas.length < 2) throw new Error("«lectura.texto» necesita más opciones para las preguntas «¿Por qué…?»." + avisoVistas());
  const ops = azar.barajar([razon, ...malas].map((r) => "porque " + r));
  const q = `¿Por qué ${[causa.pre, causa.v].filter(Boolean).join(" ")} ${def(suj)} ${suj}${causa.resto ? " " + causa.resto : ""}?`;
  return { datos: { tipo: "elegir", sub: "deducir", fuente: i, pregunta: q, opciones: ops }, solucion: { huecos: [], rodea: ops.indexOf("porque " + razon) } };
}

/** El título del texto de 2.º: «El gato negro» (la mascota y su color, que el texto nombra); las otras dos son otros animales que no salen. */
export function preguntaTitulo(azar, hechos, textoPal) {
  const h = hechos[0], { item, color } = h.vals, de = (m, c) => `${cap(def(m))} ${m} ${adj(c, m)}`;
  const otros = Object.keys(MASCOTAS).filter((m) => m !== item && !textoPal.has(m) && permitida(m));
  if (otros.length < 2) throw new Error("«lectura.texto» necesita más animales para el título." + avisoVistas());
  const [a, b] = azar.muestra(otros, 2), col = (m, mismo) => (mismo && MASCOTAS[m].colores.includes(color) ? color : azar.elegir(fv(MASCOTAS[m].colores).filter((c) => c !== color)));
  const ops = azar.barajar([de(item, color), de(a, col(a, true)), de(b, col(b, false))]);
  return { datos: { tipo: "elegir", sub: "titulo", fuente: 0, pregunta: "¿Qué título le va mejor al texto?", opciones: ops }, solucion: { huecos: [], rodea: ops.indexOf(de(item, color)) } };
}

/** 3.º · idea principal: «¿De quién habla sobre todo el texto?» → «el niño y su gato» (el personaje y la mascota del principio); las otras, con animales que no salen. */
export function preguntaIdea(azar, hechos, textoPal) {
  const { suj, item } = hechos[0].vals, de = (m) => `${def(suj)} ${suj} y su ${m}`;
  const otros = Object.keys(MASCOTAS).filter((m) => m !== item && !textoPal.has(m) && permitida(m));
  if (otros.length < 2) throw new Error("«lectura.texto» necesita más animales para la idea principal." + avisoVistas());
  const ok = de(item), ops = azar.barajar([ok, ...azar.muestra(otros, 2).map(de)]);
  return { datos: { tipo: "elegir", sub: "idea", fuente: 0, pregunta: "¿De quién habla sobre todo el texto?", opciones: ops }, solucion: { huecos: [], rodea: ops.indexOf(ok) } };
}
/** 3.º · vocabulario en contexto: «¿Qué quiere decir «asustada» en el texto?» con el significado de un estado del texto y dos de estados que no salen. */
export function preguntaVocab(azar, hechos, textoPal) {
  const est = azar.elegir(hechos.filter((h) => h.kind === "estado")), e = est.vals.estado, palabra = est.t[est.idx.estado];
  const enTexto = new Set(hechos.filter((h) => h.kind === "estado").map((h) => h.vals.estado));
  const malas = azar.muestra(Object.keys(SIGNIFICADOS).filter((x) => !enTexto.has(x) && x !== PARECIDOS[e]), 2).map((x) => SIGNIFICADOS[x]);
  const ops = azar.barajar([SIGNIFICADOS[e], ...malas]);
  return { datos: { tipo: "elegir", sub: "vocab", fuente: hechos.indexOf(est), pregunta: `¿Qué quiere decir «${palabra}» en el texto?`, opciones: ops }, solucion: { huecos: [], rodea: ops.indexOf(SIGNIFICADOS[e]) } };
}

// ================================================================ ORDENA: secuencias (📚)
/** Secuencias de 3–4 frases con un solo orden posible: lo que ocurre antes tiene que ocurrir antes (abrir antes de cerrar, romper antes de freír…). */
const SEC = [
  ["rutina", "El niño sale de casa.|El niño llega al colegio.|El niño entra en clase."],
  ["rutina", "La niña abre la puerta.|La niña entra en casa.|La niña cierra la puerta."],
  ["rutina", "La niña abre el grifo.|La niña se baña.|La niña se seca con la toalla."],
  ["rutina", "La niña se pone los calcetines.|La niña se pone los zapatos.|La niña ata los cordones."],
  ["rutina", "El niño se sienta a la mesa.|El niño come la sopa.|El niño se limpia la boca."],
  ["rutina", "La niña moja las manos.|La niña pone jabón.|La niña se seca las manos."],
  ["rutina", "Por la mañana, el niño desayuna.|Por la tarde, el niño merienda.|Por la noche, el niño cena."],
  ["rutina", "Por la mañana, la niña va al colegio.|Por la tarde, la niña juega en el parque.|Por la noche, la niña duerme."],
  ["rutina", "Es de noche.|El niño se acuesta.|El niño duerme.|Por la mañana, el niño se despierta."],
  ["rutina", "El niño se acuesta en la cama.|El niño cierra los ojos.|El niño sueña.|Por la mañana, el niño se levanta."],
  ["rutina", "El niño llega a casa.|El niño abre la mochila.|El niño saca el cuaderno.|El niño hace la tarea."],
  ["rutina", "La madre llama a la niña.|La niña se levanta de la cama.|La niña se viste.|La niña sale de casa."],
  ["rutina", "La niña llega al parque.|La niña juega en el tobogán.|La niña está cansada.|La niña se sienta en la hierba."],
  ["receta", "La madre coge el pan.|La madre corta el pan.|La madre pone queso.|El niño come el pan."],
  ["receta", "El niño echa la leche en un vaso.|El niño moja la galleta.|El niño se come la galleta."],
  ["receta", "El padre lava el tomate.|El padre corta el tomate.|El padre pone el tomate en el plato."],
  ["receta", "La madre coge una naranja.|La madre corta la naranja.|La madre echa el zumo en un vaso.|El niño bebe el zumo."],
  ["receta", "El cocinero rompe el huevo.|El cocinero fríe el huevo.|El cocinero pone el huevo en el plato."],
  ["receta", "La abuela hace la tarta.|La abuela mete la tarta en el horno.|La abuela saca la tarta del horno.|La niña come la tarta."],
  ["receta", "El padre cocina la sopa.|El padre echa la sopa en el plato.|El padre sopla la sopa.|El padre come la sopa."],
  ["receta", "La niña cava la tierra.|La niña pone la semilla.|La niña riega la semilla.|La flor crece."],
  ["receta", "La madre coge un yogur.|La madre abre el yogur.|El niño come el yogur."],
  ["receta", "El niño coge la plastilina.|El niño amasa la plastilina.|El niño hace un muñeco."],
  ["receta", "La abuela lava la fruta.|La abuela corta la fruta.|La abuela pone la fruta en un plato."],
  ["cuento", "La gallina pone un huevo.|El huevo se rompe.|Sale un pollo."],
  ["cuento", "El pájaro hace un nido.|El pájaro pone un huevo.|El huevo se rompe.|Sale un pájaro."],
  ["cuento", "El ratón ve el queso.|El ratón corre hacia el queso.|El ratón come el queso.|El ratón duerme."],
  ["cuento", "El niño lanza la pelota.|El perro corre.|El perro coge la pelota.|El perro lleva la pelota al niño."],
  ["cuento", "El cielo se pone gris.|Llueve.|Sale el sol.|Sale el arcoíris."],
  ["cuento", "El pescador sube al barco.|El barco sale del puerto.|El pescador pesca un pez.|El pescador llega al puerto."],
  ["cuento", "El niño coge el billete.|El tren llega a la estación.|El niño sube al tren.|El tren sale de la estación."],
  ["cuento", "El lobo ve una casa.|El lobo sopla.|La casa cae."],
  ["cuento", "El mono ve un plátano.|El mono trepa al árbol.|El mono coge el plátano.|El mono se come el plátano."],
  ["cuento", "La niña ve una flor.|La niña coge la flor.|La niña huele la flor."],
  ["cuento", "El pato ve el pan.|El pato nada hacia el pan.|El pato come el pan."],
  ["cuento", "El niño planta un árbol.|El niño riega el árbol.|El árbol crece."],
  // Primeras letras (29-11-2026): solo con a e i o u l m s n h d f p t (y la «y»), para fichas con el mapa de letras desde el primer trimestre.
  ["receta", "Mamá pela la patata.|Mamá pone sal en la patata.|Papá se toma la patata."],
  ["receta", "Papá pone pan en el plato.|Papá pone tomate en el pan.|Papá se toma el pan."],
  ["receta", "Mamá pela el plátano.|Mamá pone el plátano en el plato.|Mamá pone nata en el plátano.|Mamá se toma el plátano."],
  ["receta", "Papá pone la sopa en el plato.|Papá sopla la sopa.|Papá toma la sopa."],
  ["receta", "Mamá destapa la lata.|Mamá pone el atún en el pan.|Papá se toma el pan."],
  ["rutina", "Mamá limpia la mesa.|Mamá pone los platos en la mesa.|Papá se sienta a la mesa."],
  ["cuento", "El oso huele la miel.|El oso mete la pata en la miel.|El oso se lame la pata."],
  ["cuento", "El mono pide un plátano.|Mamá da un plátano al mono.|El mono pela el plátano.|El mono se toma el plátano."],
  ["cuento", "Papá infla la pelota.|Papá suelta la pelota.|La pelota salta."],
];
// 2.º (LENGUA_2.md, lote 6): historias de 5 frases (12) y 4 más; mismas reglas (un solo orden posible, palabras del léxico). Solo desde 2.º; ids detrás de los de 1.º.
const SEC_2 = [
  ["rutina", "Suena el reloj.|El niño se levanta.|El niño se lava los dientes.|El niño desayuna.|El niño va al colegio."],
  ["rutina", "La niña llega al colegio.|La niña entra en clase.|La niña saca el cuaderno.|La niña escribe una frase.|La niña guarda el cuaderno."],
  ["rutina", "El niño llega a casa.|El niño se lava las manos.|El niño se sienta a la mesa.|El niño cena.|El niño se acuesta."],
  ["rutina", "La niña abre la mochila.|La niña saca el estuche.|La niña coge el lápiz.|La niña dibuja una casa.|La niña guarda el lápiz."],
  ["rutina", "Es de noche.|La niña se baña.|La niña se lava los dientes.|La niña se acuesta.|La niña duerme."],
  ["receta", "La madre coge un huevo.|La madre rompe el huevo.|La madre fríe el huevo.|La madre pone el huevo en el plato.|El niño come el huevo."],
  ["receta", "El padre lava el tomate.|El padre corta el tomate.|El padre echa el tomate en el plato.|El padre echa sal.|El niño come la ensalada."],
  ["receta", "La niña coge el pan.|La niña corta el pan.|La niña pone queso en el pan.|La niña cierra el pan.|La niña come el bocadillo."],
  ["receta", "El niño abre la caja.|El niño saca una galleta.|El niño moja la galleta en la leche.|El niño se come la galleta.|El niño se limpia la boca."],
  ["receta", "La abuela pela las patatas.|La abuela corta las patatas.|La abuela fríe las patatas.|La abuela pone las patatas en el plato.|La niña come las patatas."],
  ["cuento", "El niño planta una semilla.|El niño riega la semilla.|Sale una flor pequeña.|La flor crece.|La flor es grande."],
  ["cuento", "El pájaro hace un nido.|El pájaro pone un huevo.|El huevo se rompe.|Sale un pájaro.|El pájaro vuela."],
  ["cuento", "El cielo se pone gris.|Llueve.|El niño abre el paraguas.|Sale el sol.|Sale el arcoíris."],
  ["cuento", "El mono ve un plátano.|El mono trepa al árbol.|El mono coge el plátano.|El mono pela el plátano.|El mono se come el plátano."],
  ["rutina", "La niña llega al parque.|La niña juega en el tobogán.|La niña está cansada.|La niña vuelve a casa."],
  ["rutina", "El niño abre el grifo.|El niño se lava las manos.|El niño cierra el grifo.|El niño se seca las manos."],
  ["receta", "La madre lava la fruta.|La madre corta la fruta.|La madre pone la fruta en un plato.|El niño come la fruta."],
  ["cuento", "El pato ve el río.|El pato nada en el río.|El pato sale del río.|El pato se seca."],
];
export const SECUENCIAS = [...SEC.map(([tema, f], i) => ({ id: i + 1, tema, frases: f.split("|") })), ...SEC_2.map(([tema, f], i) => ({ id: SEC.length + i + 1, tema, frases: f.split("|"), desde: 2 }))];
export const TEMAS_SEC = ["rutina", "receta", "cuento"];

/**
 * n secuencias distintas (de `tema` o de todos los temas, de `frases` frases (3, 4 o 5; «45» = 4 o 5) o de 3 y 4). Con todos los temas se reparten por turnos. Error con «necesita» si no hay bastantes.
 */
export function elegirSecuencias(azar, n, { tema = null, frases = null } = {}) {
  const cuantas = frases === "45" ? [4, 5] : frases ? [frases] : [3, 4];   // 2.º: «4 o 5» frases
  const ok = filtrarVistas(SECUENCIAS, (s) => s.frases.join(" ")).filter((s) => obligada(s.frases.join(" ")) && (!tema || s.tema === tema) && cuantas.includes(s.frases.length) && (!s.desde || nivelActivo() >= s.desde));
  const temas = tema ? [tema] : azar.barajar(TEMAS_SEC), out = [], usadas = new Set();
  for (let k = 0; out.length < n; k++) {
    const t = temas[k % temas.length], libres = ok.filter((s) => s.tema === t && !usadas.has(s.id));
    if (!libres.length) {
      const otras = ok.filter((s) => !usadas.has(s.id));
      if (!otras.length) throw new Error(`«lectura.ordena» necesita más secuencias: con esas opciones solo hay ${out.length} y hacen falta ${n}.${avisoVistas()}`);
      const s = azar.elegir(otras); usadas.add(s.id); out.push(s); continue;
    }
    const s = azar.elegir(libres); usadas.add(s.id); out.push(s);
  }
  return out;
}

/** Orden en que se ven las frases (índices de la secuencia): nunca el orden correcto. */
export function desordenarIdx(azar, k) {
  const base = [...Array(k).keys()];
  for (let i = 0; i < 30; i++) { const b = azar.barajar(base); if (b.some((v, j) => v !== j)) return b; }
  return base.slice().reverse();
}

// ================================================================ ADIVINANZA (📚): originales, una palabra del léxico como respuesta
const ADIV = [
  ["gato", "Maúlla, trepa y duerme mucho. Le gusta el pescado y la leche."],
  ["perro", "Ladra y corre. Es amigo de los niños y cuida la casa."],
  ["pez", "Vive en una pecera y nada sin parar. Se pesca en el río."],
  ["vaca", "Es blanca y negra. Da leche y come hierba en el campo."],
  ["gallina", "Vive en la granja y pone huevos. Come semillas."],
  ["caballo", "Corre muy rápido y se monta en él. Come hierba en el campo."],
  ["cerdo", "Vive en la granja y es rosa. Le gusta el barro."],
  ["conejo", "Tiene las orejas largas y salta mucho. Le gusta la zanahoria."],
  ["elefante", "Es enorme y tiene la nariz muy larga. Sus orejas son grandes."],
  ["jirafa", "Tiene el cuello muy largo. Come hojas de los árboles altos."],
  ["mono", "Salta de rama en rama y trepa a los árboles. Le gustan los plátanos."],
  ["oso", "Es grande y fuerte, tiene el pelo marrón y duerme todo el invierno."],
  ["araña", "Hace una tela en la pared o en el techo y vive en ella."],
  ["rana", "Es verde, salta y nada en el lago."],
  ["sol", "Sale por la mañana y brilla en el cielo. Es grande, amarillo y redondo."],
  ["luna", "Brilla en el cielo por la noche. Es redonda o delgada, pero no es una estrella."],
  ["nube", "Es blanca o gris y está en el cielo. De ella cae la lluvia."],
  ["nieve", "Es blanca y cae en invierno. Con ella se hacen muñecos."],
  ["árbol", "Tiene tronco, ramas y hojas. Los pájaros hacen el nido en él."],
  ["flor", "Tiene pétalos de colores y huele muy bien. Crece en el jardín."],
  ["mesa", "Se come en ella. Encima ponen el plato, el vaso y la cuchara."],
  ["silla", "El niño se sienta en ella para comer. Está al lado de la mesa."],
  ["cama", "Es grande y blanda. Con almohada, sábana y manta, se duerme en ella por la noche."],
  ["puerta", "Se abre y se cierra. Por ella se entra en casa."],
  ["casa", "Tiene puertas, ventanas y tejado. En ella vive la familia."],
  ["llave", "Es pequeña. Abre la puerta de casa y se guarda en el bolsillo."],
  ["lápiz", "Escribe y dibuja y se guarda en el estuche. Se borra con la goma."],
  ["goma", "Es pequeña y blanda. Borra lo que escribe el lápiz."],
  ["tijera", "Tiene dos hojas, corta el papel y se usa con la mano."],
  ["libro", "Tiene hojas, letras y dibujos. Se abre para leer un cuento."],
  ["mochila", "Se lleva en la espalda al colegio. Dentro se guarda el estuche y el cuaderno."],
  ["zapato", "Se lleva en el pie. Tiene suela y cordones."],
  ["calcetín", "Va dentro del zapato. Se lleva en el pie y es de lana."],
  ["reloj", "Se lleva en la muñeca. Tiene números y dice la hora."],
  ["toalla", "Es suave y se seca el cuerpo con ella después del baño."],
  ["escoba", "Se usa para barrer el suelo. Es larga y delgada."],
  ["peine", "Se usa para peinar el pelo. Tiene muchos dientes."],
  ["cuchara", "Con ella se come la sopa y el yogur."],
  ["manzana", "Es una fruta roja o verde. Es redonda y tiene semillas dentro."],
  ["plátano", "Es amarillo y largo. Se quita la piel antes de comer."],
  ["limón", "Es amarillo, redondo y muy ácido. Es una fruta."],
  ["fresa", "Es roja, pequeña y dulce. Tiene las semillas por fuera."],
  ["pan", "El panadero lo hace en el horno. Se come con queso o con jamón."],
  ["leche", "Es blanca y se bebe en un vaso. Sale de la vaca."],
  ["helado", "Es frío, dulce y de muchos sabores. Se come en verano."],
  ["payaso", "Está en el circo y hace reír a los niños. Lleva la nariz roja."],
  ["cartero", "Lleva las cartas a las casas y llama a la puerta."],
];
// Adivinanzas de 2.º (LENGUA_2.md, lote 1): ORIGINALES, sencillas, con una sola respuesta (palabra del léxico de hasta 9 letras); solo desde 2.º.
const ADIV_2 = [
  ["cangrejo", "Vive en el mar y en la playa. Camina de lado y es rojo."],
  ["ballena", "Es el animal más grande del mar. Es enorme y no es un pez."],
  ["caracol", "Es lento y muy pequeño. Sale cuando llueve y lleva la casa en la espalda."],
  ["paraguas", "Se abre cuando llueve. Se lleva en la mano y protege la cabeza."],
  ["bicicleta", "Tiene dos ruedas y una cadena, pero no tiene motor. Se sube a ella para pasear."],
  ["tiburón", "Vive en el mar y tiene muchos dientes. Es grande y da miedo."],
  ["cebolla", "Huele fuerte y tiene muchas capas. Si se corta, los ojos lloran."],
  ["almohada", "Se pone en la cama. La cabeza descansa en ella por la noche."],
  ["semáforo", "Está en la calle. Tiene una luz roja, otra amarilla y otra verde."],
  ["autobús", "Es grande y para en las paradas. En él viajan muchas personas."],
  ["pingüino", "Es un pájaro que no vuela. Nada muy bien y vive en el hielo."],
  ["mariposa", "Sale de una oruga y vuela de flor en flor. Tiene muchos colores."],
  ["volcán", "Es una montaña que echa fuego y humo por arriba."],
  ["arcoíris", "Sale en el cielo cuando llueve y brilla el sol. Tiene siete colores."],
  ["ardilla", "Es pequeña y trepa a los árboles. Le gustan las nueces."],
  ["zanahoria", "Es naranja y larga. Crece bajo la tierra y le gusta al conejo."],
  ["tenedor", "Se usa en la mesa para comer. Tiene cuatro dientes."],
  ["bañador", "Se lleva en la piscina y en la playa para nadar."],
  ["tortilla", "Se hace con huevos y patatas. Se hace en la sartén."],
  ["guitarra", "Tiene cuerdas y se toca con los dedos. Con ella se canta y se baila."],
  ["sandía", "Es verde por fuera y roja por dentro. Es una fruta grande y fresca."],
  ["velero", "Es un barco que va por el mar. Lleva velas y el viento lo mueve."],
  ["castillo", "Es una casa enorme con torres. En él vive el rey."],
  ["tren", "Va por las vías y para en la estación. Es largo y muy rápido."],
];
// Primeras letras (29-11-2026): de 1.º, solo con a e i o u l m s n h d f p t (y la «y»); ids detrás de las de 2.º para no mover las demás.
const ADIV_P = [
  ["mano", "Tiene una palma y dedos. Aplaude y saluda."],
  ["dado", "Tiene seis lados. En todos tiene puntos."],
  ["pie", "Tiene dedos y un talón."],
  ["sopa", "Se toma en el plato. Antes, se sopla."],
  ["pato", "Tiene dos patas y plumas. Nada todo el día."],
  ["pluma", "Está en la paloma y no pesa nada."],
];
// Adivinanzas de 3.º (LENGUA_3.md, lote 1): ORIGINALES, con una sola respuesta (palabra del léxico de hasta 9 letras, también las de 2.º y 3.º); solo desde 3.º; ids detrás de las de primeras letras.
const ADIV_3 = [
  ["camaleón", "Cambia de color en el bosque. Tiene la lengua larga y los ojos grandes."],
  ["cocodrilo", "Vive en el río y tiene la boca muy grande. Tiene muchos dientes y la piel dura."],
  ["mariquita", "Es pequeña, roja y con puntos negros. Vuela de planta en planta."],
  ["águila", "Es un pájaro grande que vuela muy alto. Tiene garras fuertes y ve muy bien."],
  ["cisne", "Es un pájaro blanco con el cuello largo. Nada en el lago."],
  ["tucán", "Es un pájaro de colores. Vive en la selva y tiene la boca enorme."],
  ["martillo", "Es de hierro. Con él se mete un clavo en la pared."],
  ["tijeras", "Tienen dos hojas y sirven para cortar el papel."],
  ["cubo", "Se llena en el grifo y se usa con la fregona. Es redondo y no tiene tapa."],
  ["calabaza", "Es naranja y muy grande. Se usa en la fiesta de miedo con una luz dentro."],
  ["violín", "Tiene cuatro cuerdas y se pone en el hombro. Suena muy bien."],
  ["capitán", "Manda en el barco. Lleva gorra y mira el mar."],
  ["castaña", "Es marrón por fuera. Se asa en otoño y se come caliente."],
  ["buzón", "Es una caja de la calle. Se echan en él las cartas."],
  ["chimenea", "Está en el tejado. Sube el humo y en invierno hay fuego dentro."],
  ["persiana", "Sube y baja en la ventana. Cuando baja, no entra la luz."],
  ["cactus", "Vive en el desierto y casi no bebe. Es verde y no se toca."],
  ["mosca", "Es pequeña y negra. Vuela por la cocina y se pone en el queso."],
  ["ladrillo", "Es de barro y es rojo. Con muchos se hace una pared."],
  ["fotógrafo", "Hace fotos con una cámara. Trabaja en las fiestas."],
];
/** Las 47 + 6 de 1.º (`desde` sin poner), las 24 de 2.º (`desde: 2`, ids a continuación de las 47; las 6 de primeras letras, después) y las 20 de 3.º (`desde: 3`, al final). */
export const ADIVINANZAS = [...ADIV.map(([r, t], i) => ({ id: i + 1, respuesta: r, texto: t })), ...ADIV_2.map(([r, t], i) => ({ id: ADIV.length + i + 1, respuesta: r, texto: t, desde: 2 })),
  ...ADIV_P.map(([r, t], i) => ({ id: ADIV.length + ADIV_2.length + i + 1, respuesta: r, texto: t })),
  ...ADIV_3.map(([r, t], i) => ({ id: ADIV.length + ADIV_2.length + ADIV_P.length + i + 1, respuesta: r, texto: t, desde: 3 }))];
const PALABRAS_DE = (t) => t.toLowerCase().match(/[a-záéíóúüñ]+/g) || [];

/** n adivinanzas con respuestas distintas; ninguna menciona la respuesta de otra de la misma ficha (se evita si se puede). */
export function elegirAdivinanzas(azar, n, { maxLetras = 9 } = {}) {
  const sinI = filtrarVistas(ADIVINANZAS, (a) => a.texto + " " + a.respuesta).filter((a) => obligada(a.respuesta) && a.respuesta.length <= maxLetras && (!a.desde || nivelActivo() >= a.desde));   // las de 2.º y 3.º solo desde su curso
  for (let intento = 0; intento < 40; intento++) {
    const out = [];
    for (const a of azar.barajar(sinI)) {
      if (out.length >= n) break;
      const m = new Set(PALABRAS_DE(a.texto));
      if (out.some((o) => m.has(o.respuesta) || PALABRAS_DE(o.texto).includes(a.respuesta))) continue;
      out.push(a);
    }
    if (out.length === n) return out;
  }
  throw new Error(`«lectura.adivinanza» necesita más adivinanzas: hacen falta ${n}.${avisoVistas()}`);
}

// ================================================================ INSTRUCCIONES: figuras, tamaños y colores
export const FORMAS = { c: { n: "círculo" }, s: { n: "estrella" }, q: { n: "cuadrado" }, t: { n: "triángulo" } };
/** Color → { c: relleno en pantalla (nunca el rojo de las respuestas), basico } */
export const PINTURAS = {
  rojo: { c: "#E45B5B", basico: true }, azul: { c: "#4F8FD9", basico: true }, verde: { c: "#5DB56A", basico: true }, amarillo: { c: "#F5D547", basico: true },
  naranja: { c: "#F59E42", basico: false }, rosa: { c: "#F4A6C6", basico: false }, morado: { c: "#9D74CE", basico: false }, marrón: { c: "#A67B5B", basico: false },
};
export const COLORES_INSTR = (todos) => Object.keys(PINTURAS).filter((c) => todos || PINTURAS[c].basico);
export const TAMANOS = { g: "grande", p: "pequeño" };
/** «el círculo grande», «la estrella pequeña» */
export function sintagma({ forma, tam }) {
  const n = FORMAS[forma].n, t = tam ? " " + formaAdj(TAMANOS[tam], gen(n), "s") : "";
  return `${def(n)} ${n}${t}`;
}
/** «Colorea de rojo la estrella grande.» o con dos órdenes: «Colorea de rojo el círculo grande y de azul la estrella pequeña.» */
export const textoInstruccion = (ordenes) => "Colorea " + ordenes.map((o) => `de ${o.color} ${sintagma(o)}`).join(" y ") + ".";

/** Dibuja una figura centrada en (x, y); r = radio (círculo y mitad del lado del cuadrado). estilo = { fill, stroke, lw } (shape() del motor). */
export function figura(p, forma, x, y, r, { fill = 1, stroke = 0.12, lw = 2.2 } = {}) {
  if (forma === "c") p.circle(x, y, r, { fill, stroke, lw });
  else if (forma === "s") {
    const R = r * 1.2, cm = [];
    for (let j = 0; j < 10; j++) {
      const ang = Math.PI / 2 + j * Math.PI / 5, rr = j % 2 === 0 ? R : R * 0.42;
      cm.push([j ? "L" : "M", x + rr * Math.cos(ang), y + rr * Math.sin(ang)]);
    }
    p.path([...cm, ["Z"]], { fill, stroke, lw });
  } else if (forma === "q") p.rrect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8, 0, { fill, stroke, lw });
  else p.path([["M", x, y + r * 1.05], ["L", x - r * 1.05, y - r * 0.8], ["L", x + r * 1.05, y - r * 0.8], ["Z"]], { fill, stroke, lw });
}
