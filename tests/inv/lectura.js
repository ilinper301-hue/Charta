// Charta · invariantes de la familia «lectura» (Lengua 1.º, bloque 7; ver tests/invariantes.js).
// Todo lo que se lee sale del léxico de 1.º (nombres y adjetivos con género y número, verbos en infinitivo o 3.ª persona) más palabras gramaticales (artículos, «en», «por», «qué»…).
// Una frase es válida si todas sus palabras se reconocen, el artículo concuerda con el nombre, el adjetivo con el nombre anterior y el verbo con el sujeto, y no empieza por «I».
import assert from "node:assert/strict";
import { frasePorId } from "../../src/tipos/_frase.js";
import { unicos, cuantos } from "./_ayuda.js";
import { enCaso, PALABRAS, sesion } from "./_lengua.js";
import { analiza as analizaFrase } from "./frase.js";
import { LEXICO } from "../../src/lengua/lexico.js";
import { plural, sinTildes, cabeTipo, silabas, tonica } from "../../src/lengua/reglas.js";
import { SECUENCIAS, ADIVINANZAS, TEMAS_SEC, PINTURAS, FORMAS, COLORES_INSTR, MASCOTAS, PRENDAS, COLORES, LUGARES, CAUSAS } from "../../src/tipos/_lectura.js";
import { NINOS, NINAS } from "../../src/tipos/_orto.js";
import { PLANTILLAS, TIPOS_TEXTO, TEXTOS_3 } from "../../src/tipos/_textos.js";
import { PALABRAS_FLUIDEZ, FRASES_FLUIDEZ, PALABRAS_LINEA } from "../../src/tipos/lectura.fluidez.js";

const N = (tam, c) => (tam === "media" ? c / 2 : c);
const unidades = (m) => m.match(/ch|ll|rr|qu|gu(?=[eéií])|./g);

// ---------------------------------------------------------------- reconocer palabras
/** Palabras gramaticales que no están (todas) en el léxico: artículos, preposiciones, pronombres, interrogativos. */
const FUNCION = new Set("quién quiénes el la los las un una unos unas y o de del al a en con sin por para se su sus lo le les me te no sí qué cómo dónde cuándo que cuando donde si muy mucho mucha muchos muchas ya después antes hoy siempre también todo toda todos todas más menos hacia ella él".split(" "));
/** Tercera persona que el léxico trae mal (tools/lexico.py guarda «dorme», «juga», «cerra»): la forma correcta del verbo. */
const IRREGULAR_V3 = { duerme: "dormir", juega: "jugar", cierra: "cerrar" };
const FORMAS_LEX = new Map();                   // forma sin tildes → [{ cat, g, num, lema }]
const meter = (f, x) => { const k = sinTildes(f); if (!FORMAS_LEX.has(k)) FORMAS_LEX.set(k, []); FORMAS_LEX.get(k).push(x); };
for (const e of LEXICO) {
  if (e.c === "n") { meter(e.p, { cat: "n", g: e.g, num: "s", lema: e.p }); meter(plural(e.p), { cat: "n", g: e.g, num: "p", lema: e.p }); }
  else if (e.c === "a") for (const g of ["m", "f"]) for (const num of ["s", "p"]) { let f = e.p; if (g === "f" && /o$/.test(f)) f = f.slice(0, -1) + "a"; if (num === "p") f = plural(f); meter(f, { cat: "a", g, num, lema: e.p }); }
  else if (e.c === "v") { meter(e.p, { cat: "vi", lema: e.p }); if (e.v3) { meter(e.v3, { cat: "v", num: "s", lema: e.p }); meter(e.v3 + "n", { cat: "v", num: "p", lema: e.p }); } }
  else meter(e.p, { cat: "o", lema: e.p });
}
for (const [f, l] of Object.entries(IRREGULAR_V3)) { assert.ok(PALABRAS.has(l), l); meter(f, { cat: "v", num: "s", lema: l }); meter(f.replace(/e$/, "en"), { cat: "v", num: "p", lema: l }); }
meter("son", { cat: "v", num: "p", lema: "ser" }); meter("están", { cat: "v", num: "p", lema: "estar" });
const ARTICULOS = { el: ["m", "s", false], la: ["f", "s", false], los: ["m", "p", false], las: ["f", "p", false], un: ["m", "s", true], una: ["f", "s", true], unos: ["m", "p", true], unas: ["f", "p", true] };
export const reconoce = (w) => FUNCION.has(w) || FORMAS_LEX.has(sinTildes(w));
const palabrasDe = (t) => t.toLowerCase().match(/[a-záéíóúüñ]+/g) || [];
const formas = (w) => FORMAS_LEX.get(sinTildes(w)) || [];

/** Comprueba una frase (cadena): palabras del léxico, artículo + nombre, adjetivo + nombre, verbo con el sujeto, sin «I» inicial. */
export function analizaTexto(t, q = t) {
  const ws = palabrasDe(t);
  assert.ok(ws.length > 0, `«${q}»: vacía`);
  assert.ok(!/^[iíì]/i.test(t.replace(/^[¿¡]/, "")), `«${q}» empieza por i`);
  for (const w of ws) assert.ok(reconoce(w), `«${q}»: «${w}» no está en el léxico`);
  let ultimo = null;                                         // el último nombre visto: con él concuerda el adjetivo siguiente
  ws.forEach((w, k) => {
    const art = ARTICULOS[w];
    if (art) {
      const sig = formas(ws[k + 1] ?? "").filter((f) => f.cat === "n");
      assert.ok(sig.length, `«${q}»: tras «${w}» no hay un nombre (${ws[k + 1]})`);
      const ok = sig.filter((f) => f.g === art[0] && f.num === art[1]);
      assert.ok(ok.length, `«${q}»: «${w}» no concuerda con «${ws[k + 1]}»`);
      assert.ok(!(art[0] === "f" && art[1] === "s" && /^h?[aá]/.test(ws[k + 1]) && tonica(ws[k + 1]) === 0), `«${q}»: femenino con a/ha tónica (el agua)`);
      ultimo = ok[0];
      return;
    }
    const fs = formas(w);
    if (fs.length && fs.every((f) => f.cat === "n") && !ARTICULOS[ws[k - 1]]) ultimo = fs[0];      // nombre sin artículo («queso», «las orejas»)
    if (fs.length && !FUNCION.has(w) && ws[k - 1] !== "de" && fs.every((f) => f.cat === "a") && ultimo) assert.ok(fs.some((f) => f.num === ultimo.num && f.g === ultimo.g), `«${q}»: el adjetivo «${w}» no concuerda con «${ultimo.lema}»`);
  });
  // sujeto + verbo al principio: «El gato come…», «Por la tarde, el gato corre…», «El huevo se rompe»
  let k = 0;
  if (ws[0] === "por" && ws[1] === "la" && ws.length > 3) k = 3;
  const art = ARTICULOS[ws[k]];
  if (art && !art[2] && ws[k + 1] && !/^(y|e)$/.test(ws[k + 2] ?? "")) {
    let v = k + 2; if (ws[v] === "se") v++;
    const f = formas(ws[v] ?? "");
    if (f.some((x) => x.cat === "v") && !f.some((x) => x.cat === "n" || x.cat === "a")) assert.ok(f.some((x) => x.cat === "v" && x.num === art[1]), `«${q}»: el verbo «${ws[v]}» no concuerda en número con el sujeto «${ws[k]} ${ws[k + 1]}»`);
  }
  return ws;
}

/** Caso de una frase: MAYÚSCULAS, o como se escribe (primera letra mayúscula y el resto en minúscula). */
function ck(t, mayus, q, { inicial = true } = {}) {
  if (mayus) assert.equal(t, t.toUpperCase(), `${q}: «${t}» no está en MAYÚSCULAS`);
  else assert.equal(t, (inicial ? t[0].toUpperCase() : t[0]) + t.slice(1).toLowerCase(), `${q}: «${t}» no está en minúscula`);
}
const sinPunto = (t) => t.replace(/[.¿?]/g, "").trim();
const enTextoComo = (texto, opcion) => { const t = " " + palabrasDe(texto.join(" ")).join(" ") + " ", o = " " + palabrasDe(opcion).join(" ") + " "; return t.includes(o); };
/** Variantes en masculino y femenino de una palabra (negro ≈ negra). */
const variantes = (w) => [w, /a$/.test(w) ? w.slice(0, -1) + "o" : /o$/.test(w) ? w.slice(0, -1) + "a" : w];
/** Palabras distintas entre dos frases (quitando el principio y el final que coinciden). */
function diferencias(a, b) {
  let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i++;
  let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
  return Math.max(a.length - i - j, b.length - i - j);
}

// ---------------------------------------------------------------- bancos (se comprueban una vez)
let bancos = false;
function comprobarBancos() {
  if (bancos) return; bancos = true;
  // secuencias
  assert.ok(SECUENCIAS.length >= 30, "menos de 30 secuencias");
  unicos(SECUENCIAS, (s) => s.frases.join("|"), "secuencias repetidas");
  unicos(SECUENCIAS, (s) => s.id, "ids repetidos");
  const porClase = {};
  for (const s of SECUENCIAS) {
    assert.ok(TEMAS_SEC.includes(s.tema), `tema ${s.tema}`);
    assert.ok(s.frases.length === 3 || s.frases.length === 4 || (s.desde === 2 && s.frases.length === 5), `#${s.id}: ${s.frases.length} frases`);
    unicos(s.frases, (f) => f, `#${s.id}: frases repetidas`);
    porClase[s.tema + s.frases.length] = (porClase[s.tema + s.frases.length] || 0) + 1;
    for (const f of s.frases) {
      assert.match(f, /^[A-ZÁÉÍÓÚÑ][^.]*\.$/, `#${s.id}: «${f}» no es «Mayúscula… punto.»`);
      analizaTexto(f, `secuencia #${s.id}: ${f}`);
    }
  }
  for (const t of TEMAS_SEC) for (const l of [3, 4, 5]) assert.ok((porClase[t + l] || 0) >= 4, `faltan secuencias de ${t} con ${l} frases (${porClase[t + l] || 0}): las opciones «${t}» y «${l} frases» no darían para una ficha`);
  // adivinanzas
  assert.ok(ADIVINANZAS.length >= 30, "menos de 30 adivinanzas");
  assert.equal(ADIVINANZAS.filter((a) => !a.desde).length, 53, "47 + 6 de primeras letras de 1.º"); assert.equal(ADIVINANZAS.filter((a) => a.desde === 2).length, 24, "24 nuevas de 2.º"); assert.equal(ADIVINANZAS.filter((a) => a.desde === 3).length, 20, "20 nuevas de 3.º");
  unicos(ADIVINANZAS, (a) => a.id, "ids repetidos");
  unicos(ADIVINANZAS, (a) => a.respuesta, "respuestas repetidas en el banco");
  unicos(ADIVINANZAS, (a) => a.texto, "adivinanzas repetidas");
  for (const a of ADIVINANZAS) {
    const lex = LEXICO.find((e) => e.p === a.respuesta);   // las de 2.º pueden llevar una palabra de 2.º; las de 1.º, solo del léxico de 1.º
    assert.ok(lex && (a.desde || !lex.n), `«${a.respuesta}» no está en el léxico`);
    assert.ok([...a.respuesta].length <= 9, `«${a.respuesta}» pasa de 9 letras`);
    assert.ok(!/^[iíì]/i.test(a.respuesta));
    const frases = a.texto.split(/(?<=\.) /);
    assert.ok(frases.length >= 2 && frases.length <= 3 || frases.length === 1, `${a.respuesta}: nº de frases`);
    frases.forEach((f) => { assert.match(f, /^[A-ZÁÉÍÓÚÑ][^.]*\.$/, `${a.respuesta}: «${f}»`); analizaTexto(f, `adivinanza «${a.respuesta}»: ${f}`); });
    const ws = palabrasDe(a.texto), r = sinTildes(a.respuesta);
    assert.ok(!ws.some((w) => sinTildes(w) === r || sinTildes(w) === sinTildes(plural(a.respuesta))), `«${a.respuesta}»: la adivinanza dice la respuesta`);
    assert.ok(a.texto.length <= 100, `«${a.respuesta}»: adivinanza larga (${a.texto.length})`);
  }
}

export default {
  "lectura.texto"(act, tam) {
    comprobarBancos();
    const es = act.ejercicios, p = act.params, nivel = p.nivel ?? 1, mayus = p.caso === "mayus", dos = sesion.curso >= 2;
    if (tam === "media") assert.equal(nivel, 1, "media página solo con el nivel 1");
    if (nivel > 3) assert.ok(dos, "niveles 4 y 5 solo desde 2.º"); if (nivel > 5) assert.ok(sesion.curso >= 3, "niveles 6 y 7 solo en 3.º");
    cuantos(es, tam === "media" ? 2 : { 1: 3, 2: 4, 3: 5, 4: 6, 5: 6, 6: 6, 7: 7 }[nivel]);
    const texto = es[0].datos.texto;
    es.forEach((e) => assert.deepEqual(e.datos.texto, texto, "el texto cambia entre ejercicios"));
    assert.equal(texto.length, { 1: 2, 2: 4, 3: 6, 4: 8, 5: 10, 6: 10, 7: 12 }[nivel], "nº de frases del texto");
    es.forEach((e) => assert.deepEqual(e.datos.parrafos, nivel === 6 ? [6, 4] : nivel === 7 ? [4, 3, 5] : undefined, "párrafos"));
    texto.forEach((f) => ck(f, mayus, "frase"));
    const bajo = texto.map((f) => f.toLowerCase());
    const normal = bajo.map((f) => f[0].toUpperCase() + f.slice(1));
    normal.forEach((f) => { assert.match(f, /^[A-ZÁÉÍÓÚÑ][^.]*\.$/); analizaTexto(f, f); });
    const palabrasTexto = new Set(bajo.flatMap((f) => palabrasDe(f)));
    // cada categoría una sola vez: dos animales, dos colores del mismo objeto, dos comidas… no salen
    const todo = bajo.join(" ");
    assert.ok(Object.keys(MASCOTAS).filter((m) => new RegExp(`\\b${m}\\b`).test(todo)).length <= 1, "animales distintos en el texto");
    assert.ok(COLORES.every((c) => bajo.every((f) => (f.match(new RegExp(`\\b(${variantes(c).join("|")})\\b`, "g")) || []).length <= 1)), "un color dicho dos veces en la misma frase");
    // preguntas
    const tipos = es.filter((e) => !e.datos.sub).map((e) => e.datos.tipo);   // las de «¿Por qué…?» y título (sub) son de elegir
    tipos.forEach((t) => assert.ok(["elegir", "sino", "completar"].includes(t)));
    if (["elegir", "sino", "completar"].includes(p.preguntas)) tipos.forEach((t) => assert.equal(t, p.preguntas));
    else if (p.preguntas === "vf") tipos.forEach((t) => assert.equal(t, "sino"));
    else if (tipos.length >= 3) assert.ok(new Set(tipos).size >= 2, "variadas: todas del mismo tipo");
    es.filter((e) => e.datos.tipo === "sino").forEach((e) => assert.equal(!!e.datos.vf, dos && p.preguntas !== "sino", "Verdadero/Falso solo en 2.º (con «sí o no», Sí/No)"));
    assert.equal(es.filter((e) => e.datos.sub === "deducir").length, dos && nivel >= 4 && p.preguntas == null ? 1 : 0, "pregunta «¿Por qué…?»");
    assert.equal(es.filter((e) => e.datos.sub === "titulo").length, dos && p.titulo === "elige" ? 1 : 0, "pregunta del título");
    const especiales = nivel >= 6 && p.preguntas == null;
    assert.equal(es.filter((e) => e.datos.sub === "vocab").length, especiales ? 1 : 0, "vocabulario en contexto");
    assert.equal(es.filter((e) => e.datos.sub === "idea").length, especiales && p.titulo !== "elige" ? 1 : 0, "idea principal");
    if (!dos) es.forEach((e) => assert.ok(!e.datos.sub && !e.datos.vf, "preguntas de 2.º en 1.º"));
    const claves = new Set();
    es.forEach((e, i) => {
      const { tipo, fuente } = e.datos, s = e.solucion;
      assert.ok(Number.isInteger(fuente) && fuente >= 0 && fuente < texto.length);
      if (tipo === "elegir") {
        const { pregunta, opciones } = e.datos; assert.deepEqual(s.huecos, []);
        if (e.datos.sub === "idea" || e.datos.sub === "vocab") { especial3(e, bajo, palabrasTexto, mayus); claves.add(pregunta.toLowerCase()); return; }
        assert.match(pregunta, mayus ? /^¿[A-ZÁÉÍÓÚÑ ]+\?$/ : /^¿[A-ZÁÉÍÓÚÑ][a-záéíóúüñ ]+\?$/, "la pregunta no es «¿…?»"); if (e.datos.sub !== "titulo") analizaTexto(pregunta, pregunta);
        ck(pregunta.replace(/^¿/, "").replace(/\?$/, ""), mayus, "pregunta");
        assert.equal(opciones.length, 3); assert.equal(new Set(opciones.map((o) => o.toLowerCase())).size, 3, "opciones repetidas");
        assert.ok(Number.isInteger(s.rodea) && s.rodea >= 0 && s.rodea < 3);
        opciones.forEach((o) => { ck(o, mayus, "opción", { inicial: false }); analizaTexto(o.toLowerCase(), o); });
        if (e.datos.sub === "titulo") {   // el título: el animal del texto y su color; los otros dos, otros animales que no salen
          assert.equal(fuente, 0);
          const ws = palabrasDe(opciones[s.rodea]), m = ws[1], c = ws[2], ps = palabrasDe(bajo[0]);
          assert.ok(MASCOTAS[m], `título: «${m}» no es una mascota`); assert.ok(ps.includes(m) && variantes(c).some((v) => ps.includes(v)), "el título no dice el animal y el color del texto");
          opciones.forEach((o, k) => { analizaTexto(o.toLowerCase(), o); if (k !== s.rodea) assert.ok(!variantes(palabrasDe(o)[1]).some((v) => palabrasTexto.has(v)), `título «${o}»: ese animal sale en el texto`); });
        } else {
        // la correcta sale en la frase de la que sale la respuesta; las otras no están en ningún sitio del texto (ni en masculino ni en femenino)
        assert.ok(enTextoComo([bajo[fuente]], opciones[s.rodea].toLowerCase()), `«${pregunta}»: la respuesta «${opciones[s.rodea]}» no está en la frase ${fuente}`);
        opciones.forEach((o, k) => {
          if (k === s.rodea) return;
          const ult = palabrasDe(o).pop();
          assert.ok(!variantes(ult).some((v) => palabrasTexto.has(v)), `«${pregunta}»: la opción «${o}» también sale en el texto`);
          assert.ok(!enTextoComo(bajo, o.toLowerCase()), `«${pregunta}»: la opción «${o}» sale en el texto`);
        });
        if (e.datos.sub === "deducir") assert.ok(CAUSAS.some((c) => opciones[s.rodea].toLowerCase() === "porque " + c.razon && bajo[fuente].includes(`${c.v}${c.resto ? " " + c.resto : ""} porque ${c.razon}`)), "«¿Por qué…?»: la razón no es la de la frase");
        }
        claves.add(pregunta.toLowerCase());
      } else if (tipo === "sino") {
        const { frase } = e.datos; assert.deepEqual(s.huecos, []); assert.ok(s.rodea === 0 || s.rodea === 1);
        ck(frase, mayus, "frase"); const fb = frase.toLowerCase();
        analizaTexto(fb, frase);
        if (s.rodea === 0) assert.ok(bajo.includes(fb), `«${frase}» es Sí pero no es una frase del texto`);
        else {
          assert.ok(!bajo.includes(fb), `«${frase}» es No pero está en el texto`);
          const pf = palabrasDe(fb), pt = palabrasDe(bajo[fuente]);
          const d = diferencias(pf, pt);
          assert.ok(d >= 1 && d <= 2, `«${frase}» se parece a la frase ${fuente} en ${d} diferencias (1 o 2)`);
          pf.filter((w, j) => w !== pt[j] && !["un", "una", "el", "la"].includes(w)).forEach((w) => assert.ok(!variantes(w).some((v) => palabrasTexto.has(v)), `«${frase}»: «${w}» (lo que cambia) sale en el texto`));
        }
        claves.add(fb);
      } else {
        const { antes, despues } = e.datos, resp = s.huecos[0]; assert.equal(s.huecos.length, 1); assert.equal(e.datos.pregunta, undefined);
        if (mayus) assert.equal(antes + resp + despues, (antes + resp + despues).toUpperCase());
        else { assert.equal(resp, resp.toLowerCase()); assert.equal(despues, despues.toLowerCase()); if (antes) assert.equal(antes[0], antes[0].toUpperCase()); else assert.equal(resp[0], resp[0].toUpperCase()); }
        const junta = `${antes} ${resp} ${despues}`.replace(/^ /, "").replace(/ ([,.])/g, "$1").toLowerCase();
        assert.equal(junta, bajo[fuente], "antes + palabra + después no es la frase del texto");
        assert.equal(palabrasDe(resp).length, 1); assert.match(despues, /[.]$/);
        assert.ok(!/^[iíì]/i.test(resp));
        claves.add(junta + "|" + resp);
      }
    });
    assert.equal(claves.size, es.length, "preguntas repetidas");
    // solo «sí o no»: mitad Sí y mitad No
    const sinos = es.filter((e) => e.datos.tipo === "sino");   // (las de «¿Por qué…?» y título son de elegir)
    if ((p.preguntas === "sino" || p.preguntas === "vf") && sinos.length >= 2) assert.ok(Math.abs(sinos.filter((e) => e.solucion.rodea === 0).length - sinos.length / 2) <= 0.5, "no hay mitad Sí y mitad No");
  },

  "lectura.ordena"(act, tam) {
    comprobarBanco_();
    const es = act.ejercicios, p = act.params, mayus = p.caso === "mayus";
    cuantos(es, N(tam, 4));
    unicos(es, (e) => e.datos.id, "secuencias repetidas");
    for (const e of es) {
      const { frases, tema, id } = e.datos, orig = SECUENCIAS.find((s) => s.id === id), hs = e.solucion.huecos;
      assert.ok(orig, "secuencia fuera del banco"); assert.equal(tema, orig.tema);
      if (p.tema) assert.equal(tema, p.tema); if (p.frases === "45") assert.ok(frases.length === 4 || frases.length === 5); else if (p.frases) assert.equal(frases.length, p.frases); else assert.ok(frases.length === 3 || frases.length === 4);
      assert.ok(!orig.desde || sesion.curso >= orig.desde, "secuencia de 2.º en 1.º");
      assert.equal(frases.length, orig.frases.length); assert.equal(hs.length, frases.length);
      frases.forEach((f, j) => { if (mayus) assert.equal(f, f.toUpperCase()); assert.equal(f.toLowerCase(), orig.frases[hs[j] - 1].toLowerCase(), `el número ${hs[j]} no es el de «${f}»`); if (!mayus) assert.equal(f, orig.frases[hs[j] - 1]); });
      assert.deepEqual([...hs].sort(), orig.frases.map((_, i) => i + 1), "los números no son una permutación");
      assert.notDeepEqual(hs, orig.frases.map((_, i) => i + 1), "las frases ya están en orden");
    }
    if (!p.tema && es.length >= 3) assert.ok(new Set(es.map((e) => e.datos.tema)).size >= 2, "todos los temas son iguales");
  },

  "lectura.instrucciones"(act, tam) {
    comprobarBanco_();
    if (act.params.ordenes === "posicion") return posicion(act, tam);
    const es = act.ejercicios, p = act.params, mayus = p.caso === "mayus", modo = p.ordenes === "figura" ? "figura" : p.ordenes === "dos" ? "dos" : "tamano";
    const filas = modo === "dos" ? 5 : 6, colores = COLORES_INSTR(p.colores === "todos");
    cuantos(es, tam === "media" ? Math.floor(filas / 2) : filas);
    const vistas = new Set();
    for (const e of es) {
      const { texto, ordenes, figuras } = e.datos, s = e.solucion; assert.deepEqual(s.huecos, []);
      ck(texto, mayus, "orden");
      const t = texto[0] + texto.slice(1).toLowerCase();
      assert.match(t, /^Colorea (de [a-zñó]+ (el|la) [a-zéíóáú]+( [a-zñáéíóú]+)?)( y de [a-zñó]+ (el|la) [a-zéíóáú]+( [a-zñáéíóú]+)?)*\.$/i, "la orden no es «Colorea de … la …»");
      analizaTexto(t[0] + texto.slice(1).toLowerCase(), texto);
      assert.equal(ordenes.length, modo === "dos" ? 2 : 1); assert.equal(s.colorea.length, ordenes.length); assert.equal(s.colores.length, ordenes.length);
      // las palabras de la orden: color (en el léxico), figura (nombre del léxico con su artículo), tamaño (concordando)
      const partes = texto.toLowerCase().replace(/\.$/, "").split(" y ").map((x) => x.replace(/^colorea /, ""));
      assert.equal(partes.length, ordenes.length);
      ordenes.forEach((o, k) => {
        assert.ok(colores.includes(o.color), `color «${o.color}» fuera de los permitidos`); assert.ok(PALABRAS.has(o.color) && PINTURAS[o.color]);
        assert.ok(PINTURAS[o.color].c.toLowerCase() !== "#c62828", "el relleno es el rojo de las respuestas");
        assert.ok(FORMAS[o.forma]); assert.ok(PALABRAS.has(FORMAS[o.forma].n));
        assert.equal(o.tam === null, modo === "figura"); if (o.tam !== null) assert.ok(o.tam === "g" || o.tam === "p");
        const g = LEXICO.find((x) => x.p === FORMAS[o.forma].n).g, art = g === "f" ? "la" : "el", tamano = o.tam ? " " + (o.tam === "g" ? "grande" : g === "f" ? "pequeña" : "pequeño") : "";
        assert.equal(partes[k], `de ${o.color} ${art} ${FORMAS[o.forma].n}${tamano}`, "la orden no dice lo que hay en ordenes");
        // UNA sola figura cumple la orden
        const ok = figuras.map((f, i) => (f.forma === o.forma && (o.tam === null || f.tam === o.tam) ? i : -1)).filter((i) => i >= 0);
        assert.deepEqual(ok, [s.colorea[k]], "no hay una única figura que cumpla la orden");
        assert.equal(s.colores[k], o.color);
        const clave = `${o.forma}|${o.tam}|${o.color}`; assert.ok(!vistas.has(clave), "orden repetida en la ficha"); vistas.add(clave);
      });
      unicos(figuras, (f) => f.forma + f.tam, "figuras repetidas (forma y tamaño)");
      assert.equal(figuras.length, modo === "figura" ? 4 : 6); figuras.forEach((f) => { assert.ok(FORMAS[f.forma]); assert.ok(f.tam === "g" || f.tam === "p"); });
      if (modo === "figura") assert.equal(new Set(figuras.map((f) => f.forma)).size, 4, "faltan figuras");
      if (modo === "dos") { assert.notEqual(ordenes[0].forma + ordenes[0].tam, ordenes[1].forma + ordenes[1].tam, "las dos órdenes piden la misma figura"); assert.notEqual(ordenes[0].color, ordenes[1].color); }
    }
  },

  "lectura.adivinanza"(act, tam) {
    comprobarBanco_();
    const es = act.ejercicios, p = act.params, letras = p.ayuda === "letras", mayus = p.caso === "mayus";
    cuantos(es, N(tam, 4));
    unicos(es, (e) => e.datos.id, "adivinanzas repetidas");
    const resp = es.map((e) => ADIVINANZAS.find((a) => a.id === e.datos.id).respuesta);
    unicos(resp, (r) => r, "respuestas repetidas en la ficha");
    es.forEach((e, i) => {
      const { texto, n, ayuda, id } = e.datos, orig = ADIVINANZAS.find((a) => a.id === id), s = e.solucion;
      if (mayus) assert.equal(texto, texto.toUpperCase()); else assert.equal(texto, orig.texto); assert.equal(texto.toLowerCase(), orig.texto.toLowerCase());
      assert.equal(ayuda, letras ? "letras" : "sin");
      assert.ok(PALABRAS.has(orig.respuesta)); assert.ok([...orig.respuesta].length <= 9); assert.ok(!orig.desde || sesion.curso >= orig.desde, "adivinanza de un curso mayor");
      if (letras) {
        assert.equal(s.huecos.length, n); assert.equal(n, unidades(orig.respuesta).length);
        assert.equal(s.huecos.join("").toLowerCase(), orig.respuesta); s.huecos.forEach((h) => assert.equal(h, mayus ? h.toUpperCase() : h.toLowerCase()));
      } else { assert.deepEqual(s.huecos.map((h) => h.toLowerCase()), [orig.respuesta]); assert.equal(s.huecos[0], mayus ? s.huecos[0].toUpperCase() : s.huecos[0]); }
      // ninguna adivinanza de la ficha dice la respuesta de otra
      resp.forEach((r, j) => { if (j !== i) assert.ok(!palabrasDe(orig.texto).includes(r), `«${orig.respuesta}» nombra la respuesta «${r}» de otra de la ficha`); });
    });
  },

  "lectura.fluidez"(act, tam) {
    comprobarBanco_();
    assert.equal(tam, "completa", "la lectura rápida solo es de página completa");
    const e = act.ejercicios[0], p = act.params, frases = p.contenido === "frases", mayus = p.caso === "mayus";
    cuantos(act.ejercicios, 1);
    const { items, contenido, total } = e.datos;
    assert.equal(contenido, p.contenido === "texto" ? "texto" : frases ? "frases" : "palabras"); assert.deepEqual(e.solucion.huecos, [total]);
    unicos(items, (x) => x.toLowerCase(), "elementos repetidos");
    if (p.contenido === "texto") {   // 2.º: texto de 10 frases en líneas de 7 palabras con el recuento acumulado al final de cada línea
      assert.ok(sesion.curso >= 2, "texto de lectura rápida solo desde 2.º");
      const { cuentas } = e.datos; assert.equal(cuentas.length, items.length); let n = 0;
      items.forEach((l, i) => { const k = l.split(" ").length; assert.ok(k === PALABRAS_LINEA || (i === items.length - 1 && k <= PALABRAS_LINEA), `línea ${i + 1}: ${k} palabras`); n += k; assert.equal(cuentas[i], n, `recuento de la línea ${i + 1}`); });
      assert.equal(n, total);
      const frasesT = items.join(" ").split(/(?<=\.) /); assert.equal(frasesT.length, sesion.curso >= 3 ? 12 : 10);
      frasesT.forEach((f) => { if (mayus) assert.equal(f, f.toUpperCase()); const sc = f[0] + f.slice(1).toLowerCase(); assert.match(sc, /^[A-ZÁÉÍÓÚÑ][^.]*\.$/); analizaTexto(sc, f); });
    } else if (frases) {
      assert.equal(items.length, FRASES_FLUIDEZ);
      let t = 0; items.forEach((f) => {
        const ws = palabrasDe(f); t += ws.length;
        if (frasePorId(ws.join(" "))?.tipo === "lib") { assert.match(f, mayus ? /^[A-ZÁÉÍÓÚÜÑ ]+\.$/ : /^[A-ZÁÉÍÓÚÑ][A-Za-záéíóúüñÁÉÍÓÚÑ ]+\.$/); return; }   // frase libre (primeras letras, «Mis frases»)
        ck(f, mayus, "frase"); analizaFrase(ws); assert.match(f, mayus ? /^[A-ZÁÉÍÓÚÜÑ ]+\.$/ : /^[A-ZÁÉÍÓÚÑ][a-záéíóúüñ ]+\.$/);
      });
      assert.equal(t, total, "el total no cuenta las palabras de las frases");
    } else {
      assert.equal(items.length, PALABRAS_FLUIDEZ); assert.equal(total, items.length);
      items.forEach((w) => {
        const m = enCaso(w, p.caso || null, "palabra"); assert.ok(PALABRAS.has(m), `«${m}» no está en el léxico`);
        const c = LEXICO.find((x) => x.p === m).c; assert.ok(["n", "a", "v"].includes(c), `«${m}»: categoría ${c}`);
        assert.ok(cabeTipo(m, p.tipo || "directas"), `«${m}» no es de sílabas ${p.tipo || "directas"}`); assert.ok([...m].length <= 8);
        if (Number.isInteger(p.largo)) assert.equal(silabas(m).length, p.largo);
        if (p.caso === "inicial") assert.ok(!/^[iíì]/.test(m), "I mayúscula inicial");
      });
      if (!Number.isInteger(p.largo)) assert.ok(new Set(items.map((w) => silabas(w.toLowerCase()).length)).size >= 2, "variadas: todas del mismo largo");
    }
  },
};

function comprobarBanco_() { comprobarBancos(); }

/** 2.º · «Colorea de rojo lo que está encima del cuadrado.»: cuatro figuras en 2 × 2 (arriba-izquierda, arriba-derecha, abajo-izquierda, abajo-derecha); se colorea la que está en la misma columna que la de referencia. */
function posicion(act, tam) {
  assert.ok(sesion.curso >= 2, "órdenes de posición solo desde 2.º");
  const es = act.ejercicios, p = act.params, mayus = p.caso === "mayus", colores = COLORES_INSTR(p.colores === "todos"), vistas = new Set();
  cuantos(es, tam === "media" ? 3 : 6);
  for (const e of es) {
    const { texto, ordenes, figuras } = e.datos, s = e.solucion; assert.deepEqual(s.huecos, []);
    ck(texto, mayus, "orden"); const t = texto[0] + texto.slice(1).toLowerCase();
    assert.match(t, /^Colorea de [a-zñó]+ lo que está (encima|debajo) (del|de la) [a-zéíóáú]+\.$/, "la orden no es «Colorea de … lo que está encima del …»");
    analizaTexto(t, texto);
    assert.equal(ordenes.length, 1); const [o] = ordenes;
    assert.ok(colores.includes(o.color) && PINTURAS[o.color]); assert.ok(FORMAS[o.ref]);
    const g = LEXICO.find((x) => x.p === FORMAS[o.ref].n).g;
    assert.equal(t.toLowerCase(), `colorea de ${o.color} lo que está ${o.rel} ${g === "f" ? "de la" : "del"} ${FORMAS[o.ref].n}.`, "la orden no dice lo que hay en ordenes");
    assert.equal(figuras.length, 4); assert.equal(new Set(figuras.map((f) => f.forma)).size, 4, "figuras repetidas"); figuras.forEach((f) => { assert.ok(FORMAS[f.forma]); assert.equal(f.tam, "g"); });
    const ref = figuras.findIndex((f) => f.forma === o.ref);
    assert.equal(o.rel, ref < 2 ? "debajo" : "encima", "encima/debajo no corresponde a la casilla de la referencia");
    assert.deepEqual(s.colorea, [ref < 2 ? ref + 2 : ref - 2], "no se colorea lo que está en la misma columna"); assert.deepEqual(s.colores, [o.color]);
    const clave = `${o.ref}|${o.rel}|${o.color}`; assert.ok(!vistas.has(clave), "orden repetida en la ficha"); vistas.add(clave);
  }
}

// ---------------------------------------------------------------- 2.º · textos de la vida diaria (lote 6)
const lecturaTextos = (act, tam) => {
  comprobarBancos();
  assert.equal(tam, "completa", "los textos de la vida diaria solo en página completa"); assert.ok(sesion.curso >= 2, "textos de la vida diaria solo desde 2.º");
  const es = act.ejercicios, p = act.params, mayus = p.caso === "mayus";
  cuantos(es, 4);
  const { texto, titulo, clase } = es[0].datos;
  assert.ok([...TIPOS_TEXTO, ...TEXTOS_3].includes(clase)); if ([...TIPOS_TEXTO, ...TEXTOS_3].includes(p.texto)) assert.equal(clase, p.texto);
  if (TEXTOS_3.includes(clase)) assert.ok(sesion.curso >= 3, `«${clase}» es de 3.º`);   // el «variado» de 2.º no saca los de 3.º
  // 3.º: palabras que no están en el léxico y se admiten solo donde corresponde: el género «noticia» en su título; «querido/querida» en el saludo de la carta; y los nombres de pila de la firma (y de sus preguntas)
  const extra = new Set(clase === "carta" ? ["querido", "querida", ...[...NINOS, ...NINAS].map((x) => x.n.toLowerCase())] : clase === "noticia" ? ["noticia"] : []);
  const rec = (w) => reconoce(w) || extra.has(w);
  es.forEach((e) => { assert.deepEqual(e.datos.texto, texto); assert.equal(e.datos.titulo, titulo); assert.equal(e.datos.clase, clase); });
  [titulo, ...texto].forEach((l) => { if (mayus) assert.equal(l, l.toUpperCase()); palabrasDe(l).forEach((w) => assert.ok(rec(w), `«${l}»: «${w}» no está en el léxico`)); });
  const bajo = texto.map((l) => l.toLowerCase());
  // Saludo y despedida de la carta («Querida abuela:», «Hasta pronto,») no son frases con verbo: no pasan por analizaTexto, pero el saludo debe concordar en género («Querido abuelo», «Querida tía»)
  bajo.forEach((l) => { if (/[:,]$/.test(l) && clase === "carta") { if (l.endsWith(":")) assert.match(l, /^(querido (abuelo|tío)|querida (abuela|tía)):$/, `saludo «${l}» sin concordancia`); return; } });
  bajo.forEach((l) => { const sc = l[0].toUpperCase() + l.slice(1); if (clase === "carta" && /[:,]$/.test(l)) return; if (!/^[A-ZÁÉÍÓÚÑ][a-záéíóúüñ]+$/.test(sc)) analizaTexto(sc.replace(/ a las \d+/, ""), sc); });   // la firma («Mamá») no es una frase
  const todo = bajo.join(" "), claves = new Set();
  const ocurrencias = (o, t) => { const tk = (x) => x.toLowerCase().match(/[a-záéíóúüñ0-9]+/g) || [], ws = " " + tk(t).join(" ") + " ", k = " " + tk(o).join(" ") + " "; let n = 0; for (let i = ws.indexOf(k); i >= 0; i = ws.indexOf(k, i + 1)) n++; return n; };
  assert.equal(es.filter((e) => e.datos.tipo === "elegir").length, 2); assert.equal(es.filter((e) => e.datos.tipo === "sino").length, 2);
  const vf = es.filter((e) => e.datos.tipo === "sino"); assert.deepEqual(vf.map((e) => e.solucion.rodea).sort(), [0, 1], "una verdadera y una falsa");
  es.forEach((e) => {
    const { tipo, fuente } = e.datos, s = e.solucion; assert.ok(Number.isInteger(fuente) && fuente >= 0 && fuente < texto.length); assert.deepEqual(s.huecos, []);
    if (tipo === "elegir") {
      const { pregunta, opciones, sub } = e.datos;
      assert.match(pregunta, mayus ? /^¿[A-ZÁÉÍÓÚÑ ]+\?$/ : /^¿[A-ZÁÉÍÓÚÑ][a-záéíóúüñ ]+\?$/); palabrasDe(pregunta).forEach((w) => assert.ok(rec(w), `«${pregunta}»: «${w}»`));
      assert.equal(opciones.length, 3); assert.equal(new Set(opciones.map((o) => o.toLowerCase())).size, 3, "opciones repetidas"); assert.ok(s.rodea >= 0 && s.rodea < 3);
      const ok = opciones[s.rodea].toLowerCase(), otras = opciones.filter((_, k) => k !== s.rodea).map((o) => o.toLowerCase());
      opciones.forEach((o) => { if (mayus) assert.equal(o, o.toUpperCase()); palabrasDe(o).forEach((w) => assert.ok(rec(w), `«${o}»: «${w}»`)); });
      const toks = (t) => t.toLowerCase().match(/[a-záéíóúüñ0-9]+/g) || [], en = (o, t) => (" " + toks(t).join(" ") + " ").includes(" " + toks(o).join(" ") + " ");   // con las cifras: «a las 5» ≠ «a las 4»
      if (sub === "titulo") { assert.equal(ok, titulo.toLowerCase()); otras.forEach((o) => assert.notEqual(o, ok)); }
      else if (sub === "no") { assert.ok(!en(ok, todo), `«${pregunta}»: «${ok}» sí sale en el texto`); otras.forEach((o) => assert.ok(en(o, todo), `«${pregunta}»: «${o}» no sale en el texto`)); }
      else {
        assert.ok(en(ok, bajo[fuente]), `«${pregunta}»: «${ok}» no está en la línea ${fuente}`);
        if (clase !== "receta") assert.equal(ocurrencias(ok, todo), 1, `«${pregunta}»: «${ok}» sale más de una vez en el texto`);   // cada dato sale una sola vez
        otras.forEach((o) => { assert.ok(!en(o, bajo[fuente]), `«${pregunta}»: «${o}» sale en la línea de la respuesta`); if (clase !== "receta") assert.ok(!en(o, todo), `«${pregunta}»: «${o}» sale en el texto`); });
      }
      claves.add(pregunta.toLowerCase());
    } else {
      const { frase } = e.datos; assert.equal(e.datos.vf, true); assert.ok(s.rodea === 0 || s.rodea === 1);
      assert.match(frase, mayus ? /^[A-ZÁÉÍÓÚÑ0-9 ,.]+$/ : /^[A-ZÁÉÍÓÚÑ][A-Za-záéíóúüñ0-9 ,.]+\.$/); palabrasDe(frase).forEach((w) => assert.ok(rec(w), `«${frase}»: «${w}»`));
      claves.add(frase.toLowerCase());
    }
  });
  assert.equal(claves.size, es.length, "preguntas repetidas");
};
export const INV_TEXTOS = { "lectura.textos": lecturaTextos };

// ---------------------------------------------------------------- 3.º · Leo un poema (lote 7)
import { POEMAS, AUTORES, finalDe, rimanEn, rimanAlgo, versosDe } from "../../src/tipos/_poemas.js";
import { rimasDe, poemasDe } from "../../src/tipos/lectura.poema.js";
const VACIAS = new Set("el la los las un una unos unas de del al a en con su sus tu mi y o que como por para muy".split(" "));
const llenas = (t) => (t.toLowerCase().match(/[a-záéíóúüñ]+/g) || []).filter((w) => !VACIAS.has(w));
let poemasVistos = false;
/** El banco: 3 de elegir y 2 de verdadero o falso por poema; la respuesta sale en el poema y las otras opciones no; la frase falsa no es la verdadera; rimas para dos preguntas. */
function bancoPoemas() {
  if (poemasVistos) return; poemasVistos = true;
  assert.equal(new Set(POEMAS.map((p) => p.id)).size, POEMAS.length, "ids de poemas repetidos");
  for (const p of POEMAS) {
    const q = `poema «${p.id}»`, texto = new Set(versosDe(p).flatMap(llenas));
    assert.ok(p.titulo && Array.isArray(p.estrofas) && p.estrofas.length >= 1 && p.estrofas.every((e) => e.length >= 1), q);
    assert.ok(p.autor === null || AUTORES.includes(p.autor), `${q}: autor`); assert.ok(["consonante", "asonante"].includes(p.rima), q);
    assert.ok(!p.autor || !/Fuertes|Juan Ramón/.test(p.autor), `${q}: autor protegido`);
    assert.equal(p.elegir.length, 3, q); assert.equal(p.vf.length, 2, q);
    for (const [preg, ok, ...malas] of p.elegir) {
      assert.match(preg, /^¿[A-ZÁÉÍÓÚ].*\?$/, `${q}: «${preg}»`); assert.equal(malas.length, 2); assert.equal(new Set([ok, ...malas]).size, 3, `${q}: «${preg}» opciones repetidas`);
      assert.ok(llenas(ok).some((w) => texto.has(w)), `${q}: «${ok}» no sale en el poema`);
      malas.forEach((m) => assert.ok(!llenas(m).some((w) => texto.has(w) && !llenas(ok).includes(w)), `${q}: «${m}» sale en el poema`));
    }
    for (const [v, f] of p.vf) { assert.notEqual(v, f); [v, f].forEach((t) => assert.match(t, /^[A-ZÁÉÍÓÚ].*\.$/, `${q}: «${t}»`)); }
    const r = rimasDe(p); assert.ok(r.length >= 1, `${q}: sin pregunta de rima`);
    if (!p.autor) assert.ok(r.some((a) => r.some((b) => !rimanAlgo(a.x, b.x) && a.x !== b.x)), `${q}: no da para dos preguntas de rima distintas (las de «Solo forma» sin autor)`);
  }
}
const lecturaPoema = (act, tam) => {
  bancoPoemas();
  assert.equal(tam, "completa", "«Leo un poema» solo en página completa"); assert.ok(sesion.curso >= 3, "«Leo un poema» es de 3.º");
  const es = act.ejercicios, pr = act.params, modo = pr.preguntas ?? null; cuantos(es, 5);
  const d0 = es[0].datos, poema = POEMAS.find((p) => p.id === d0.poema); assert.ok(poema, "poema que no está en el banco");
  assert.ok(poemasDe(pr.poema).includes(poema), "el poema no es de la clase elegida");
  assert.deepEqual(d0.texto, versosDe(poema)); assert.deepEqual(d0.estrofas, poema.estrofas.map((e) => e.length)); assert.equal(d0.titulo, poema.titulo); assert.equal(d0.autor, poema.autor);
  es.forEach((e) => ["texto", "estrofas", "titulo", "autor", "poema"].forEach((k) => assert.deepEqual(e.datos[k], d0[k])));
  const finales = versosDe(poema).map(finalDe), claves = new Set(), cont = es.filter((e) => e.datos.sub === "contenido");
  assert.equal(cont.length, modo === "contenido" ? 5 : modo === "forma" ? 0 : 3, "nº de preguntas de contenido");
  const vf = es.filter((e) => e.datos.tipo === "sino"); assert.equal(vf.length, modo === "contenido" ? 2 : modo === "forma" ? 0 : 1);
  if (vf.length === 2) assert.deepEqual(vf.map((e) => e.solucion.rodea).sort(), [0, 1], "una verdadera y una falsa");
  const rimas = [];
  for (const e of es) {
    const d = e.datos, s = e.solucion; assert.deepEqual(s.huecos, []);
    if (d.tipo === "sino") {
      const par = poema.vf.find(([v, f]) => v === d.frase || f === d.frase); assert.ok(par, `«${d.frase}» no es del banco`); assert.equal(d.vf, true);
      assert.equal(s.rodea, par[0] === d.frase ? 0 : 1, `«${d.frase}»: verdadero o falso al revés`); claves.add(d.frase); continue;
    }
    assert.equal(d.tipo, "elegir"); assert.equal(d.opciones.length, 3); assert.equal(new Set(d.opciones).size, 3, "opciones repetidas"); assert.ok(s.rodea >= 0 && s.rodea < 3);
    const ok = d.opciones[s.rodea], malas = d.opciones.filter((_, k) => k !== s.rodea); claves.add(d.pregunta);
    const n = (t) => +t.split(" ")[0];
    if (d.sub === "contenido") { const b = poema.elegir.find((x) => x[0] === d.pregunta); assert.ok(b, d.pregunta); assert.equal(ok, b[1]); assert.deepEqual([...malas].sort(), b.slice(2).sort()); }
    else if (d.sub === "versos") assert.equal(n(ok), finales.length);
    else if (d.sub === "estrofas") assert.equal(n(ok), poema.estrofas.length);
    else if (d.sub === "estrofa1") assert.equal(n(ok), poema.estrofas[0].length);
    else if (d.sub === "autor") { assert.ok(poema.autor); assert.equal(ok, poema.autor); malas.forEach((m) => assert.ok(AUTORES.includes(m))); }
    else if (d.sub === "rima") {
      const x = d.pregunta.match(/«(.+)»/)[1]; assert.ok(finales.includes(x) && finales.includes(ok), `rima: «${x}» o «${ok}» no acaban verso`);
      assert.ok(rimanEn(x, ok, poema.rima), `«${x}» y «${ok}» no riman`); malas.forEach((m) => { assert.ok(finales.includes(m)); assert.ok(!rimanAlgo(x, m), `«${m}» rima con «${x}»`); });
      rimas.forEach((y) => assert.ok(!rimanAlgo(x, y), "dos preguntas de rima con la misma rima")); rimas.push(x);
    } else assert.fail(`sub desconocido: ${d.sub}`);
    if (["versos", "estrofas", "estrofa1"].includes(d.sub)) { assert.ok(d.opciones.every((o) => n(o) >= 1)); assert.equal(new Set(d.opciones.map(n)).size, 3); }
  }
  assert.equal(claves.size, 5, "preguntas repetidas");
};
INV_TEXTOS["lectura.poema"] = lecturaPoema;

// ---------------------------------------------------------------- 3.º · Leo teatro (lote 7)
import { ESCENAS, dice, lineaTexto } from "../../src/tipos/_teatro.js";
import { ACOTACION, citasDe } from "../../src/tipos/lectura.teatro.js";
let escenasVistas = false;
function bancoEscenas() {
  if (escenasVistas) return; escenasVistas = true;
  assert.equal(new Set(ESCENAS.map((e) => e.id)).size, ESCENAS.length, "ids de escenas repetidos");
  for (const e of ESCENAS) {
    const q = `escena «${e.id}»`, texto = new Set(e.lineas.map((l) => l.texto).flatMap(llenas)), ints = e.lineas.filter((l) => l.quien);
    assert.equal(e.personajes.length, 3, q); assert.equal(new Set(e.personajes).size, 3, q);
    assert.equal(e.lineas[0].quien, null, `${q}: empieza con la acotación inicial`); assert.match(e.lineas[0].texto, /^\([A-ZÁÉÍÓÚ][^()]*\.\)$/, q);
    assert.equal(ints.length, 7, `${q}: 7 intervenciones`); e.personajes.forEach((p) => assert.ok(ints.some((l) => l.quien === p), `${q}: ${p} no habla`));
    ints.forEach((l) => { assert.ok(e.personajes.includes(l.quien), `${q}: ${l.quien}`); assert.ok(dice(l.texto).length > 0, `${q}: intervención vacía`);
      (l.texto.match(/\([^)]*\)/g) || []).forEach((a) => assert.match(a, /^\([A-ZÁÉÍÓÚ][^()]*[.!?]\)$/, `${q}: acotación «${a}»`)); assert.ok(!/[()]/.test(dice(l.texto)), `${q}: paréntesis sin cerrar`); });
    assert.ok(citasDe(e).length >= 2, `${q}: pocas frases para «¿Quién dice…?»`);
    assert.equal(e.elegir.length, 3, q); assert.equal(e.elegir[0][0], "¿Dónde ocurre la escena?", q); assert.equal(e.vf.length, 2, q);
    for (const [preg, ok, ...malas] of e.elegir) {
      assert.match(preg, /^¿[A-ZÁÉÍÓÚ].*\?$/); assert.equal(malas.length, 2); assert.equal(new Set([ok, ...malas]).size, 3, `${q}: «${preg}»`);
      assert.ok(llenas(ok).every((w) => texto.has(w)), `${q}: «${ok}» no sale en la escena`);
      malas.forEach((m) => assert.ok(!llenas(m).some((w) => texto.has(w) && !llenas(ok).includes(w)), `${q}: «${m}» sale en la escena`));
    }
    for (const [v, f] of e.vf) { assert.notEqual(v, f); [v, f].forEach((t) => assert.match(t, /^[A-ZÁÉÍÓÚ].*\.$/, `${q}: «${t}»`)); }
  }
}
const lecturaTeatro = (act, tam) => {
  bancoEscenas();
  assert.equal(tam, "completa", "«Leo teatro» solo en página completa"); assert.ok(sesion.curso >= 3, "«Leo teatro» es de 3.º");
  const es = act.ejercicios; cuantos(es, 5);
  const d0 = es[0].datos, esc = ESCENAS.find((e) => e.id === d0.escena); assert.ok(esc); if (act.params.escena) assert.equal(esc.id, act.params.escena);
  assert.deepEqual(d0.texto, esc.lineas.map(lineaTexto)); assert.equal(d0.titulo, esc.titulo);
  es.forEach((e) => ["texto", "titulo", "escena"].forEach((k) => assert.deepEqual(e.datos[k], d0[k])));
  assert.deepEqual(es.map((e) => e.datos.sub).slice(0, 3), ["contenido", "contenido", "quien"]); assert.ok(["primero", "acotacion"].includes(es[3].datos.sub)); assert.equal(es[4].datos.tipo, "sino");
  assert.equal(es[0].datos.pregunta, "¿Dónde ocurre la escena?");
  for (const e of es) {
    const d = e.datos, s = e.solucion; assert.deepEqual(s.huecos, []);
    if (d.tipo === "sino") { const par = esc.vf.find(([v, f]) => v === d.frase || f === d.frase); assert.ok(par); assert.equal(s.rodea, par[0] === d.frase ? 0 : 1); assert.equal(d.vf, true); continue; }
    assert.equal(d.opciones.length, 3); assert.equal(new Set(d.opciones).size, 3); const ok = d.opciones[s.rodea];
    if (d.sub === "contenido") { const b = esc.elegir.find((x) => x[0] === d.pregunta); assert.ok(b); assert.equal(ok, b[1]); assert.deepEqual([...d.opciones].sort(), b.slice(1).sort()); }
    else if (d.sub === "quien") {
      const cita = d.pregunta.match(/^¿Quién dice «(.+)»\?$/)[1], ls = esc.lineas.filter((l) => l.quien && dice(l.texto) === cita);
      assert.equal(ls.length, 1, `«${cita}» no lo dice una sola persona`); assert.equal(ok, ls[0].quien); assert.ok(cita.length <= 36);
      assert.notEqual(ls[0], esc.lineas.find((l) => l.quien), "la cita es la primera intervención"); assert.deepEqual([...d.opciones].sort(), [...esc.personajes].sort());
    } else if (d.sub === "primero") { assert.equal(ok, esc.lineas.find((l) => l.quien).quien); assert.deepEqual([...d.opciones].sort(), [...esc.personajes].sort()); }
    else if (d.sub === "acotacion") { assert.equal(ok, ACOTACION[0]); assert.deepEqual([...d.opciones].sort(), [...ACOTACION].sort()); }
    else assert.fail(d.sub);
  }
};
INV_TEXTOS["lectura.teatro"] = lecturaTeatro;

// ---------------------------------------------------------------- 3.º · lectura.texto, niveles 6 y 7: idea principal y vocabulario en contexto
import { SIGNIFICADOS } from "../../src/tipos/_lectura.js";
function especial3(e, bajo, palabrasTexto, mayus) {
  const { pregunta, opciones, sub, fuente } = e.datos, s = e.solucion, b = (t) => t.toLowerCase();
  assert.equal(opciones.length, 3); assert.equal(new Set(opciones.map(b)).size, 3); assert.ok(s.rodea >= 0 && s.rodea < 3);
  if (mayus) [pregunta, ...opciones].forEach((t) => assert.equal(t, t.toUpperCase()));
  const ok = b(opciones[s.rodea]), malas = opciones.filter((_, k) => k !== s.rodea).map(b);
  if (sub === "idea") {
    assert.equal(b(pregunta), "¿de quién habla sobre todo el texto?"); assert.equal(fuente, 0);
    const [art, persona, , , animal] = palabrasDe(ok), ps = palabrasDe(bajo[0]);
    assert.equal(ok, `${art} ${persona} y su ${animal}`); assert.ok(["el", "la"].includes(art)); assert.ok(ps.includes(persona) && ps.includes(animal) && MASCOTAS[animal], "la idea no es el personaje y la mascota del principio");
    malas.forEach((m) => { const a = palabrasDe(m).pop(); assert.ok(MASCOTAS[a] && !palabrasTexto.has(a), `idea: «${m}» sale en el texto`); assert.equal(m.replace(/ \S+$/, ""), ok.replace(/ \S+$/, "")); });
  } else {
    const w = b(pregunta).match(/^¿qué quiere decir «(.+)» en el texto\?$/)[1], lema = w.replace(/a$/, "o");
    assert.ok(SIGNIFICADOS[lema] || SIGNIFICADOS[w], `vocabulario: «${w}»`); const L = SIGNIFICADOS[lema] ? lema : w;
    assert.ok(palabrasDe(bajo[fuente]).includes(w), `«${w}» no está en la frase ${fuente}`); assert.equal(ok, SIGNIFICADOS[L]);
    const enTexto = Object.keys(SIGNIFICADOS).filter((x) => palabrasTexto.has(x) || palabrasTexto.has(x.replace(/o$/, "a")));
    malas.forEach((m) => { const k = Object.keys(SIGNIFICADOS).find((x) => SIGNIFICADOS[x] === m); assert.ok(k && !enTexto.includes(k), `vocabulario: «${m}» es de un estado del texto`); assert.ok(!(["contento", "alegre"].includes(k) && ["contento", "alegre"].includes(L)), "contento y alegre juntos"); });
  }
}
