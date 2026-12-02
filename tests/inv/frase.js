// Charta · invariantes de la familia «frase» (Lengua 1.º, bloque 5; ver tests/invariantes.js).
// Una frase es válida si: tiene 3 a 5 palabras; todas están en el léxico (nombres y adjetivos tal cual o en plural/femenino; verbos por su infinitivo;
// artículos y «mucho», «muy», «en», «a»); el artículo concuerda con el nombre y el verbo con el sujeto; el adjetivo concuerda; no empieza por «I»;
// y es una frase del banco de _frase.js (la cosa hace lo que se dice).
import assert from "node:assert/strict";
import { unicos, cuantos } from "./_ayuda.js";
import { unidadesDe, sesion } from "./_lengua.js";
import { LEXICO } from "../../src/lengua/lexico.js";
import { articulo, plural, tonica } from "../../src/lengua/reglas.js";
import { VERBOS, BANCO, INERTES, NO_COMIBLE, todasFrases as todasFrasesCurso, frasePorId as frasePorIdCurso, extraDe } from "../../src/tipos/_frase.js";
import { conCurso } from "../../src/lengua/vistas.js";
import { COMAS, DOSPUNTOS, NUM_ENUM, CAMBIAN, TIPOS_NEGABLES, conjuncion } from "../../src/tipos/_frase3.js";
import { cuantosNegativa, ETIQUETA_MM } from "../../src/tipos/frase.negativa.js";
import { PREGUNTAS, EXCLAMACIONES } from "../../src/tipos/_orto.js";
import { CAP_MM, mmDe } from "../../src/tipos/_escritura.js";
// El banco de frases depende del curso de la actividad (desde 2.º, también las de 6 a 8 palabras): se consulta con el curso de la prueba.
const todasFrases = () => conCurso(sesion.curso, () => todasFrasesCurso());
const frasePorId = (id) => conCurso(sesion.curso, () => frasePorIdCurso(id));

const ENT = new Map(LEXICO.map((e) => [e.p, e]));
const NOMBRE = new Map();            // forma (singular o plural) → { e, num }
for (const e of LEXICO) if (e.c === "n") { NOMBRE.set(e.p, { e, num: "s" }); if (!NOMBRE.has(plural(e.p))) NOMBRE.set(plural(e.p), { e, num: "p" }); }
const ADJ = new Map();               // forma → [{ e, g, num }]
for (const e of LEXICO) if (e.c === "a") for (const g of ["m", "f"]) for (const num of ["s", "p"]) {
  let f = e.p; if (g === "f" && /o$/.test(f)) f = f.slice(0, -1) + "a";
  if (num === "p") f = plural(f);
  if (!ADJ.has(f)) ADJ.set(f, []); ADJ.get(f).push({ e, g, num });
}
const ARTICULOS = new Map();         // forma → { g, num, indef }
for (const g of ["m", "f"]) for (const num of ["s", "p"]) for (const indef of [false, true]) ARTICULOS.set(articulo(g, { plural: num === "p", indefinido: indef }), { g, num, indef });
const SUELTAS = new Set(["mucho", "muy", "en", "a"]);
for (const w of SUELTAS) assert.ok(ENT.has(w) || w === "mucho", `«${w}» no está en el léxico`);

/** Frase libre (primeras letras o «Mis frases»): 3 a 5 palabras de letras; el sujeto es la frase entera (para no repetir). */
function analizaLibre(palabras) {
  const q = palabras.join(" ");
  assert.ok(palabras.length >= 3 && palabras.length <= 5, `«${q}»: ${palabras.length} palabras (3 a 5)`);
  palabras.forEach((w) => assert.match(w, /^[a-záéíóúüñ]+$/i, `«${q}»: «${w}» no es una palabra`));
  return { suj: { lema: q.toLowerCase(), g: null, num: "s" }, verbo: null, forma: null };
}
/** Comprueba una frase (palabras en minúscula) y devuelve { suj: { lema, g, num }, verbo, forma, n }.
 *  2.º: una frase de acción puede acabar con un complemento de frecuencia («a veces», «de vez en cuando»…): se comprueba lo anterior (3 a 5 palabras)
 *  y el total es de 6 a 8; `n` = las palabras de antes del complemento. */
export function analiza(todas) {
  if (frasePorId(todas.join(" "))?.tipo === "lib") return analizaLibre(todas);
  const extra = extraDe(todas), palabras = extra && todas.length - extra.split(" ").length >= 3 ? todas.slice(0, todas.length - extra.split(" ").length) : todas;
  const q = todas.join(" ");
  if (palabras !== todas) assert.ok(sesion.curso >= 2 && todas.length >= 6 && todas.length <= (sesion.curso >= 3 ? 12 : 8), `«${q}»: complemento «${extra}» fuera de 2.º o de 6 a 8 palabras (3.º: hasta 12)`);
  if (todas.length >= 9) assert.ok(sesion.curso >= 3, `«${q}»: frase de 9 o más palabras fuera de 3.º`);
  assert.ok(palabras.length >= 3 && palabras.length <= 5, `«${q}»: ${palabras.length} palabras (3 a 5)`);
  assert.ok(!/^[iíì]/.test(palabras[0]), `«${q}» empieza por i`);
  // sujeto: artículo definido + nombre
  const a0 = ARTICULOS.get(palabras[0]);
  assert.ok(a0 && !a0.indef, `«${q}»: no empieza por el, la, los, las`);
  const n1 = NOMBRE.get(palabras[1]);
  assert.ok(n1, `«${q}»: «${palabras[1]}» no es un nombre del léxico`);
  assert.equal(n1.e.g, a0.g, `«${q}»: el artículo «${palabras[0]}» no concuerda en género con «${palabras[1]}»`);
  assert.equal(n1.num, a0.num, `«${q}»: el artículo «${palabras[0]}» no concuerda en número con «${palabras[1]}»`);
  assert.ok(!(n1.e.g === "f" && /^h?[aá]/.test(n1.e.p) && tonica(n1.e.p) === 0), `«${q}»: femenino con a/ha tónica (el agua)`);
  // verbo
  const v = palabras[2], pl = a0.num === "p";
  let forma = v;
  if (v === "es" || v === "son") { forma = "es"; assert.equal(v === "son", pl, `«${q}»: «${v}» no concuerda con el sujeto`); }
  else if (v === "está" || v === "están") { forma = "está"; assert.equal(v === "están", pl, `«${q}»: «${v}» no concuerda con el sujeto`); }
  else { assert.equal(v.endsWith("n"), pl, `«${q}»: el verbo «${v}» no concuerda en número con el sujeto`); forma = pl ? v.slice(0, -1) : v; }
  const lema = forma === "es" ? "ser" : forma === "está" ? "estar" : VERBOS[forma];
  assert.ok(lema, `«${q}»: «${v}» no es un verbo del banco`);
  assert.ok(ENT.has(lema) && ENT.get(lema).c === "v", `«${q}»: el verbo «${lema}» no está en el léxico`);
  // el resto
  const resto = palabras.slice(3);
  resto.forEach((w, k) => {
    if (SUELTAS.has(w)) return;
    const art = ARTICULOS.get(w);
    if (art) { const sig = NOMBRE.get(resto[k + 1]); assert.ok(sig, `«${q}»: tras «${w}» no hay un nombre`); assert.equal(sig.e.g, art.g, `«${q}»: «${w}» no concuerda con «${resto[k + 1]}»`); assert.equal(sig.num, art.num, `«${q}»: «${w}» no concuerda en número con «${resto[k + 1]}»`); return; }
    if (k > 0 && ARTICULOS.has(resto[k - 1])) return;          // el nombre del complemento (ya comprobado)
    if (forma === "es" || forma === "está") {
      const as = ADJ.get(w); assert.ok(as, `«${q}»: «${w}» no es un adjetivo del léxico`);
      assert.ok(as.some((x) => x.g === n1.e.g && x.num === a0.num), `«${q}»: el adjetivo «${w}» no concuerda con el sujeto`);
      return;
    }
    assert.ok(NOMBRE.has(w) || ENT.has(w), `«${q}»: «${w}» no está en el léxico`);   // complemento sin artículo: «pan», «zanahorias», «casa»
  });
  return { suj: { lema: n1.e.p, g: n1.e.g, num: a0.num }, verbo: lema, forma, n: palabras.length };
}
const sinPunto = (t) => t.replace(/\.$/, "");
const palabrasDe = (t) => sinPunto(t).toLowerCase().split(" ");
const BANCO_IDS = () => new Set(todasFrases().map((f) => f.id));
const largosOk = (es, p, tam, palabrasDe_, minimo = 0, maximo = 0, maximo3 = 0) => {
  const ns = es.map(palabrasDe_);
  if (Number.isInteger(p.palabras)) { ns.forEach((n) => assert.equal(n, p.palabras, "nº de palabras ≠ el pedido")); assert.ok(p.palabras <= 5 || sesion.curso >= 2, "frases de más de 5 palabras en 1.º"); assert.ok(p.palabras <= 8 || sesion.curso >= 3, "frases de más de 8 palabras antes de 3.º"); }
  else if (p.palabras === "v3") { assert.ok(sesion.curso >= 3); ns.forEach((n) => assert.ok(n >= 5 && n <= (maximo3 || 10), `variadas de 3.º: ${n} palabras`)); }
  else if (p.palabras === "v2") { assert.ok(sesion.curso >= 2); ns.forEach((n) => assert.ok(n >= 4 && n <= (maximo || 8), `variadas de 2.º: ${n} palabras`)); }
  else ns.forEach((n) => assert.ok(n >= 3 && n <= 5));
  if (p.palabras === "v3" && ns.length >= 3 && !minimo) assert.equal(new Set(ns).size, Math.min(ns.length, (maximo3 || 10) - 4), "variadas de 3.º: faltan largos");
  if (p.palabras === "v2" && ns.length >= 3 && !minimo) assert.equal(new Set(ns).size, Math.min(ns.length, (maximo || 8) - 3), "variadas de 2.º: faltan largos");
  if (!p.palabras && ns.length >= 3) assert.equal(new Set(ns).size, minimo === 4 ? 2 : 3, "variadas: faltan largos");
  if (minimo) ns.forEach((n) => assert.ok(n >= minimo, `frase de ${n} palabras: hacen falta ${minimo} o más`));
};
const enCaso = (t, caso, q) => assert.equal(t, caso === "mayus" ? t.toUpperCase() : t, `${q}: no está en MAYÚSCULAS`);
const sinRepetirSujeto = (frases) => {
  // se admite repetir sujeto solo si no queda otro (comprobación suave: nunca más de la mitad de las frases con el mismo sujeto)
  const c = {}; for (const f of frases) c[f.suj.lema] = (c[f.suj.lema] || 0) + 1;
  assert.ok(Math.max(...Object.values(c)) <= Math.ceil(frases.length / 2), "demasiadas frases con el mismo sujeto");
};

// El banco entero (se comprueba una vez): todas las frases son válidas y no hay inertes dentro.
const bancoComprobado = new Set();   // por curso: desde 2.º el banco incluye las frases de 6 a 8 palabras y desde 3.º las de 9 a 12
function comprobarBanco() {
  if (bancoComprobado.has(sesion.curso)) return; bancoComprobado.add(sesion.curso);
  const ns = new Set(todasFrases().filter((x) => x.tipo !== "lib").map((f) => f.n));
  assert.deepEqual([...ns].sort((a, b) => a - b), sesion.curso >= 3 ? [3, 4, 5, 6, 7, 8, 9, 10, 11, 12] : sesion.curso >= 2 ? [3, 4, 5, 6, 7, 8] : [3, 4, 5], "largos del banco");
  for (const f of todasFrases().filter((x) => x.tipo !== "lib")) { analiza(f.palabras); assert.ok(!f.palabras.some((w) => INERTES.some((i) => w === i || w === plural(i))), `«${f.id}»: lleva un objeto inerte`); }
  for (const s of BANCO) assert.ok(NOMBRE.has(s.s), `«${s.s}» no está en el léxico`);
}


// ---- Lengua 3.º, lote 6 · enumeraciones (frase.puntua con coma / dospuntos), frase.negativa y frase.tipos
const unaVez3 = (lista, q) => assert.equal(new Set(lista).size, lista.length, `${q}: repetidos`);
const HAY_I = /^h?[iíÍ]/i;
let bancoEnumOk = false;
const GEN_EXTRA = { bar: "m", cine: "m", loro: "m", banco: "m", flotador: "m", calcetines: "m", pista: "f", huerto: "m", guantes: "m", faro: "m", tijeras: "f", damas: "f", ceras: "f", zapatillas: "f", galletas: "f", lápiz: "m", sacapuntas: "m", compás: "m", pez: "m", dominó: "m", ajedrez: "m", puzle: "m", hámster: "m", jersey: "m", pantalón: "m", microondas: "m", tobogán: "m", búho: "m", jabalí: "m", violín: "m", rojo: "m", azul: "m", verde: "m", amarillo: "m", "el naranja": "m", "una naranja": "f", "el rosa": "m" };
/** Bancos de enumeraciones: marcos distintos, 6 a 8 elementos (5 en algún marco de dos puntos), sin repetir, sin «i»/«hi» al principio, y el artículo de cada elemento concuerda con el nombre (tabla a mano). */
function bancoEnum() {
  if (bancoEnumOk) return; bancoEnumOk = true;
  assert.ok(COMAS.length >= 25 && DOSPUNTOS.length >= 15, "pocos marcos");
  unaVez3(COMAS.map((x) => x[0]), "marcos de comas"); unaVez3(DOSPUNTOS.map((x) => x[0]), "marcos de dos puntos");
  for (const [m, items] of [...COMAS, ...DOSPUNTOS]) {
    assert.match(m, /^[A-ZÁÉÍÓÚÑ][^.,:;¿?¡!]*$/, `«${m}»: marco mal escrito`);
    assert.ok(items.length >= (DOSPUNTOS.some((x) => x[0] === m) ? 5 : 6) && items.length <= 8, `«${m}»: ${items.length} elementos`);
    unaVez3(items, `elementos de «${m}»`);
    for (const it of items) {
      assert.ok(!/[.,:;¿?¡!]/.test(it) && (!HAY_I.test(it) || it === "inglés") && it === it.trim(), `«${it}»: elemento mal escrito o empieza por i/hi`);
      const [w, n] = it.split(" ");   // artículo + nombre («un lápiz», «unas tijeras», «la pala»): género y número concuerdan (género: léxico o tabla a mano GEN_EXTRA)
      if (/^(un|una|unos|unas|el|la|los|las)$/.test(w)) {
        const plural = /^(unos|unas|los|las)$/.test(w), fem = /^(una|unas|la|las)$/.test(w), sing = plural ? n.replace(/(es|s)$/, (m) => (m === "es" && !/[^aeiou]es$/.test(n) ? "e" : "")) : n;
        const g = GEN_EXTRA[it] ?? GEN_EXTRA[n] ?? GEN_EXTRA[sing] ?? ENT.get(sing)?.g ?? ENT.get(n)?.g; assert.ok(g, `«${it}»: género de «${n}» desconocido (añádelo a GEN_EXTRA)`);
        assert.equal(g === "f", fem, `«${it}»: el artículo no concuerda en género`); assert.equal(/s$/.test(n) && !/^(sacapuntas|microondas|compás)$/.test(n), plural, `«${it}»: número`);
      }
    }
  }
}
/** Cada ejercicio: «Marco elementos y último» (sin comas ni punto) → solución con comas = elementos − 2 y punto (con dos puntos, tras el número escrito: un solo «:»). */
function enumeraciones(es, falta) {
  bancoEnum(); const dos = falta === "dospuntos", banco = dos ? DOSPUNTOS : COMAS, marcos = [];
  for (const e of es) {
    const { frase, falta: fe, modo } = e.datos, s = e.solucion; assert.equal(fe, falta); assert.equal(modo, "escribe"); assert.equal(s.huecos.length, 1); assert.deepEqual(s.rodea, undefined);
    assert.match(frase, /^[A-ZÁÉÍÓÚÑ][^.,:;¿?¡!]*$/, "la frase lleva signos"); const sol = s.huecos[0]; assert.ok(sol.length <= 86, `«${sol}»: demasiado larga`);
    let marco = null, ini = null;
    for (const m of banco) for (const num of dos ? Object.values(NUM_ENUM) : [""]) { const t = m[0].replace("{n}", num); if (frase.startsWith(t + " ")) { marco = m; ini = t; } }
    assert.ok(marco, `«${frase}»: marco fuera del banco`); marcos.push(marco[0]);
    assert.ok(sol.startsWith(dos ? ini + ": " : ini + " "), `«${sol}»: ${dos ? "faltan los dos puntos tras el número" : "marco distinto"}`);
    const cuerpo = sol.slice(ini.length + (dos ? 2 : 1)); assert.ok(cuerpo.endsWith(".") && cuerpo.indexOf(".") === cuerpo.length - 1, "un solo punto, al final");
    const sinPunto = cuerpo.slice(0, -1), partes = sinPunto.split(/, | y | e /), k = partes.length;   // los elementos de los bancos no llevan «y» ni «e»
    assert.ok(k === 3 || k === 4, `«${sol}»: ${k} elementos`); assert.equal((sinPunto.match(/,/g) || []).length, k - 2, "comas = elementos − 2"); assert.equal((sol.match(/:/g) || []).length, dos ? 1 : 0, "dos puntos");
    if (dos) assert.ok(ini.split(" ").includes(NUM_ENUM[k]), `«${ini}»: el número escrito no es ${NUM_ENUM[k]} (${k} elementos)`);
    partes.forEach((x) => assert.ok(marco[1].includes(x), `«${x}» no es del marco`)); unaVez3(partes, "elementos repetidos");
    const ultimo = partes.at(-1);
    assert.ok(sinPunto.endsWith(` ${/^[iíÍ]/.test(ultimo) ? "e" : "y"} ${ultimo}`) && conjuncion(ultimo) === (/^[iíÍ]/.test(ultimo) ? "e" : "y"), "«y» o «e»");
    assert.equal(frase, `${ini} ${partes.slice(0, -1).join(" ")} ${conjuncion(ultimo)} ${ultimo}`, "la frase no es la solución sin signos");
  }
  unaVez3(marcos, "marcos repetidos en la ficha");
}

/** frase.negativa y frase.tipos: la frase del banco (3 a 5 palabras) con «no» delante del verbo. */
function frasesNegables(ws, q) {
  const f = frasePorId(ws.join(" ")); assert.ok(f, `«${q}»: no es una frase del banco`); analiza(ws);
  assert.ok(TIPOS_NEGABLES.has(f.tipo) && ws.length >= 3 && ws.length <= 5, `«${q}»: tipo ${f.tipo} / ${ws.length} palabras`);
  ws.forEach((w) => assert.ok(!CAMBIAN.has(w), `«${q}»: «${w}» cambia al negar`));
  assert.ok(!extraDe(ws), `«${q}»: lleva un complemento de EXTRAS`); return f;
}
const conMayus = (ws) => ws.join(" ").replace(/^./, (c) => c.toUpperCase()) + ".";
/** Una frase escrita («El gato no duerme.») → palabras en minúscula; devuelve { palabras, negada }. */
function desescribe(t) {
  assert.match(t, /^[A-ZÁÉÍÓÚÑ][a-záéíóúüñ ]+\.$/, `«${t}»: no es «Mayúscula… punto.»`);
  const ws = t.slice(0, -1).toLowerCase().split(" "), negada = ws[2] === "no"; return { ws, negada, afirmada: negada ? [...ws.slice(0, 2), ...ws.slice(3)] : ws };
}

export default {
  "frase.ordena"(act, tam) {
    comprobarBanco();
    const es = act.ejercicios, p = act.params, mayus = p.caso === "mayus", marca = p.marca !== "sin" && !mayus, V = BANCO_IDS();
    cuantos(es, tam === "media" ? 4 : 8);
    unicos(es, (e) => e.solucion.huecos[0], "frases repetidas");
    largosOk(es, p, tam, (e) => palabrasDe(e.solucion.huecos[0]).length, 0, 7, 9);   // 2.º: de 4 a 7 palabras; 3.º: de 5 a 9
    sinRepetirSujeto(es.map((e) => analiza(palabrasDe(e.solucion.huecos[0]))));
    const clave = (ws) => [...ws].sort().join(" "), porPalabras = new Map();   // frases del banco con las mismas palabras (en cualquier orden)
    for (const id of V) { const k = clave(id.split(" ")); if (!porPalabras.has(k)) porPalabras.set(k, []); porPalabras.get(k).push(id); }
    for (const e of es) {
      const sol = e.solucion.huecos[0], ws = palabrasDe(sol), { palabras: ts } = e.datos;
      assert.deepEqual(e.solucion.huecos.length, 1);
      assert.match(sol, mayus ? /^[A-ZÁÉÍÓÚÜÑ ]+\.$/ : /^[A-ZÁÉÍÓÚÑ][a-záéíóúüñ ]+\.$/, "la solución no es «Mayúscula… punto.»");
      analiza(ws); assert.ok(V.has(ws.join(" ")), `«${sol}» no es una frase del banco`);
      assert.equal(ts.length, ws.length); assert.equal(e.datos.marca, marca);
      assert.deepEqual(ts.map((w) => w.toLowerCase()).sort(), [...ws].sort(), "las palabras no son las de la frase");
      assert.notDeepEqual(ts.map((w) => w.toLowerCase()), ws, "las palabras ya están en orden");
      if (marca) { const caps = ts.filter((w) => w !== w.toLowerCase()); assert.deepEqual(caps, [ws[0][0].toUpperCase() + ws[0].slice(1)], "la primera palabra debe ser la única con mayúscula"); }
      else if (mayus) ts.forEach((w) => enCaso(w, "mayus", "palabra"));
      else ts.forEach((w) => assert.equal(w, w.toLowerCase(), "palabra con mayúscula sin marca"));
      // solución única: ningún otro orden de las palabras es otra frase del banco
      for (const t of porPalabras.get(clave(ws))) if (t !== ws.join(" ") && (!marca || t.split(" ")[0] === ws[0])) assert.fail(`«${sol}»: «${t}» también es una frase`);   // (= probar todos los órdenes, sin las 40 320 permutaciones de 8 palabras)
    }
  },

  "frase.separa"(act, tam) {
    comprobarBanco();
    const es = act.ejercicios, p = act.params, rayas = p.tarea !== "escribe", V = BANCO_IDS();
    cuantos(es, tam === "media" ? (rayas ? 5 : 4) : rayas ? 10 : 8);
    unicos(es, (e) => e.datos.junta.toLowerCase(), "frases repetidas");
    const unidas = new Map(); for (const f of todasFrases()) unidas.set(f.palabras.join(""), (unidas.get(f.palabras.join("")) || 0) + 1);
    const frases = es.map((e) => {
      const { junta, modo, n } = e.datos; assert.equal(modo, rayas ? "rayas" : "escribe"); enCaso(junta, p.caso, "junta");
      assert.ok(!/ /.test(junta), "la frase junta lleva espacios");
      let ws;
      if (rayas) {
        const rs = e.solucion.rayas; assert.deepEqual(e.solucion.huecos, []);
        assert.equal(rs.length, n - 1); rs.forEach((r, k) => { assert.ok(r > 0 && r < junta.length); if (k) assert.ok(r > rs[k - 1]); });
        ws = [...rs, junta.length].map((r, k) => junta.slice(k ? rs[k - 1] : 0, r).toLowerCase());
        // ninguna raya parte «ll», «rr», «ch», «qu», «gu»
        const finales = new Set(); let pos = 0; for (const u of unidadesDe(junta.toLowerCase())) { pos += u.length; finales.add(pos); }
        rs.forEach((r) => assert.ok(finales.has(r), `«${junta}»: la raya en ${r} parte una letra doble`));
      } else {
        assert.equal(e.solucion.huecos.length, 1); const sol = e.solucion.huecos[0]; enCaso(sol, p.caso, "solución");
        ws = sol.toLowerCase().split(" "); assert.equal(ws.join("").toLowerCase(), junta.toLowerCase()); assert.equal(ws.length, n);
      }
      const f = analiza(ws); assert.ok(V.has(ws.join(" ")), `«${ws.join(" ")}» no es una frase del banco`);
      assert.equal(unidas.get(ws.join("")), 1, `«${junta}» se puede separar de otra manera`);
      return f;
    });
    largosOk(es, p, tam, (e) => e.datos.n); sinRepetirSujeto(frases);
  },

  "frase.completa"(act, tam) {
    comprobarBanco();
    const es = act.ejercicios, p = act.params, falta = p.falta || "sujeto", sin = p.ayuda === "sin", V = BANCO_IDS(), ACCION = ["comer", "beber", "leer"];
    cuantos(es, tam === "media" ? 4 : 8);
    const completas = [];
    for (const e of es) {
      const { antes, despues, opciones, falta: fe } = e.datos, resp = e.solucion.huecos[0];
      assert.equal(e.solucion.huecos.length, 1);
      if (falta === "mezcla") assert.ok(["sujeto", "objeto"].includes(fe)); else assert.equal(fe, falta);
      enCaso(antes, p.caso, "antes"); enCaso(despues, p.caso, "después"); enCaso(resp, p.caso, "solución");
      assert.match(despues, /\.$/); assert.ok(antes.length > 0);
      const hacer = (palabra) => (antes + " " + palabra + " " + despues).replace(/ \.$/, ".").toLowerCase();
      const ws = palabrasDe(hacer(resp));
      const f = analiza(ws); assert.ok(V.has(ws.join(" ")), `«${ws.join(" ")}» no es una frase del banco`);
      const hecho = todasFrases().find((x) => x.id === ws.join(" "));
      assert.ok(["i", "im", "ob", "od", "lug"].includes(hecho.tipo), "la frase no es de acción");
      if (fe === "sujeto") { assert.equal(antes.split(" ").length, 1); assert.equal(resp.toLowerCase(), ws[1]); }
      else { assert.ok(ACCION.includes(f.verbo), `objeto: el verbo «${f.verbo}» no admite distractoras`); assert.equal(resp.toLowerCase(), ws[f.n - 1]); }   // el nombre del final de la frase de siempre (con complemento de frecuencia, antes de él)
      completas.push(hecho);
      if (sin) { assert.equal(opciones, null); continue; }
      assert.equal(opciones.length, 3); assert.equal(new Set(opciones).size, 3); assert.ok(opciones.includes(resp), "falta la correcta entre las opciones");
      opciones.forEach((o) => enCaso(o, p.caso, "opción"));
      for (const o of opciones.filter((x) => x !== resp)) {
        const m = o.toLowerCase(), pal = hacer(o).split(" ");
        const n = NOMBRE.get(m); assert.ok(n && INERTES.includes(n.e.p), `distractora «${m}»: no es un objeto inerte`);
        assert.ok(!V.has(palabrasDe(hacer(o)).join(" ")), `«${hacer(o)}» también es una frase válida`);
        analiza(palabrasDe(hacer(o)));          // concuerda igual que la correcta: la gramática no delata la respuesta
        assert.equal(n.num, NOMBRE.get(resp.toLowerCase()).num, "distractora de otro número");
        if (fe === "sujeto" || /\b(un|una|unos|unas|el|la|los|las)$/.test(antes.toLowerCase())) assert.equal(n.e.g, NOMBRE.get(resp.toLowerCase()).e.g, "distractora de otro género");
      }
    }
    unicos(es, (e) => e.datos.antes + "|" + e.solucion.huecos[0] + "|" + e.datos.despues, "frases repetidas");
    largosOk(es, p, tam, (e) => (e.datos.antes + " _ " + e.datos.despues.replace(/\.$/, "")).trim().split(/\s+/).length, falta === "objeto" ? 4 : 0);   // (v2: 4 a 8)
    if (falta === "mezcla") { assert.equal(es.filter((e) => e.datos.falta === "objeto").length, es.length / 2); es.filter((e) => e.datos.falta === "objeto").forEach((e) => assert.ok((e.datos.antes + " _ " + e.datos.despues).split(/\s+/).length >= 4, "objeto en frase de 3 palabras")); }
    sinRepetirSujeto(completas.map((f) => f));
  },

  "frase.verdad"(act, tam) {
    comprobarBanco();
    const es = act.ejercicios, p = act.params, V = BANCO_IDS(), mayus = p.caso === "mayus";
    cuantos(es, tam === "media" ? 6 : 12);
    unicos(es, (e) => e.datos.frase, "frases repetidas");
    assert.equal(es.filter((e) => e.solucion.rodea === 0).length, es.length / 2, "no hay mitad Sí y mitad No");
    const orden = es.map((e) => e.solucion.rodea).join(""); assert.ok(!/^0+1+$|^1+0+$/.test(orden), "no están mezcladas");
    for (const e of es) {
      const { frase } = e.datos, r = e.solucion.rodea; assert.deepEqual(e.solucion.huecos, []); assert.ok(r === 0 || r === 1);
      assert.match(frase, mayus ? /^[A-ZÁÉÍÓÚÜÑ ]+\.$/ : /^[A-ZÁÉÍÓÚÑ][a-záéíóúüñ ]+\.$/); enCaso(frase, p.caso, "frase");
      const ws = palabrasDe(frase), f = analiza(ws), id = ws.join(" ");
      if (r === 0) {
        assert.ok(V.has(id), `«${frase}» es Sí pero no está en el banco de lo que es verdad`);
        assert.ok(todasFrases().find((x) => x.id === id).universal, `«${frase}»: un hecho no universal no puede ser un Sí`);
      } else {
        assert.ok(!V.has(id), `«${frase}» es No pero está en el banco de lo que es verdad`);
        // el sujeto no hace nunca eso: ni el verbo ni el adjetivo ni el complemento salen en su ficha del banco
        const s = BANCO.find((x) => x.s === f.suj.lema);
        if (s) {
          const dichos = new Set([...s.i, ...s.ob.map((o) => o[0]), ...s.od.map((o) => o[0]), ...s.lug.map((o) => o[0])]);
          if (["come", "bebe"].includes(f.forma) && f.n === 5) assert.ok(NO_COMIBLE.includes(NOMBRE.get(ws[4]).e.p), `«${frase}»: lo que se come no es un objeto inerte`);
          else if (f.forma !== "es" && f.forma !== "está") assert.ok(!dichos.has(f.forma), `«${frase}» es falso pero ${f.suj.lema} sí hace «${f.forma}»`);
          else for (const a of [...s.ser, ...s.serP, ...s.est]) assert.ok(!ws.some((w) => ADJ.get(w)?.some((x) => x.e.p === a)), `«${frase}»: ${f.suj.lema} sí puede ser «${a}»`);
        }
      }
    }
    sinRepetirSujeto(es.map((e) => analiza(palabrasDe(e.datos.frase))));
  },

  "frase.puntua"(act, tam) {
    comprobarBanco();
    const es = act.ejercicios, p = act.params, falta = p.falta || "ambos", escribe = p.tarea === "escribe", V = BANCO_IDS();
    cuantos(es, tam === "media" ? 4 : 8);
    unicos(es, (e) => e.datos.frase.toLowerCase().replace(/\.$/, ""), "frases repetidas");
    if (falta !== "dos" && falta !== "coma" && falta !== "dospuntos") largosOk(es, p, tam, (e) => e.datos.frase.split(" ").length);
    const fs = [];
    if (falta === "dos") {   // 2.º: dos frases seguidas, sin mayúsculas ni puntos; se escriben bien (siempre «escribirla bien»)
      assert.ok(sesion.curso >= 2);
      const sujs = [];
      for (const e of es) {
        const { frase, falta: fe, modo } = e.datos, s = e.solucion; assert.equal(fe, "dos"); assert.equal(modo, "escribe"); assert.equal(s.huecos.length, 1); assert.deepEqual(s.rodea, undefined);
        assert.match(frase, /^[a-záéíóúüñ ]+$/, "la pareja lleva mayúsculas o puntos");
        assert.match(s.huecos[0], /^[A-ZÁÉÍÓÚÑ][a-záéíóúüñ ]+\. [A-ZÁÉÍÓÚÑ][a-záéíóúüñ ]+\.$/, "la solución no es «Mayúscula… punto. Mayúscula… punto.»");
        const [a, b] = s.huecos[0].split(". ").map((t) => palabrasDe(t)), ws = frase.split(" ");
        assert.deepEqual([...a, ...b], ws, "las dos frases no son la pareja"); assert.ok(a.length >= 3 && a.length <= 5 && b.length >= 3 && b.length <= 5 && ws.length <= 8, "largo de las frases");
        const fa = analiza(a), fb = analiza(b); assert.ok(V.has(a.join(" ")) && V.has(b.join(" ")), "no son frases del banco");
        assert.notEqual(fa.suj.lema, fb.suj.lema, "mismo sujeto en las dos frases");
        let cortes = 0; for (let j = 3; j <= ws.length - 3; j++) if (V.has(ws.slice(0, j).join(" ")) && V.has(ws.slice(j).join(" "))) cortes++;
        assert.equal(cortes, 1, `«${frase}» se puede partir de otra manera`);
        sujs.push(fa);
      }
      sinRepetirSujeto(sujs);
      return;
    }
    if (falta === "coma" || falta === "dospuntos") { enumeraciones(es, falta); return; }   // 3.º (lote 6): comas de una enumeración y dos puntos antes de la lista
    for (const e of es) {
      const { frase, falta: fe, modo } = e.datos, s = e.solucion; assert.equal(fe, falta); assert.equal(modo, escribe ? "escribe" : "rodea");
      const buena = escribe ? s.huecos[0] : (falta === "punto" ? frase + "." : frase[0].toUpperCase() + frase.slice(1).replace(/\.?$/, "."));
      assert.match(buena, /^[A-ZÁÉÍÓÚÑ][a-záéíóúüñ ]+\.$/, "la frase bien escrita no es «Mayúscula… punto.»");
      assert.ok(!/^I/.test(buena));
      const ws = palabrasDe(buena); fs.push(analiza(ws)); assert.ok(V.has(ws.join(" ")), `«${buena}» no es una frase del banco`);
      // lo que falta es solo lo que se dijo
      const tienePunto = frase.endsWith("."), tieneMayus = frase[0] === frase[0].toUpperCase();
      assert.equal(tienePunto, falta === "mayus", "punto presente/ausente mal"); assert.equal(tieneMayus, falta === "punto", "mayúscula presente/ausente mal");
      assert.ok(!/[A-ZÁÉÍÓÚÑ]/.test(frase.slice(1)), "mayúsculas de más");
      if (escribe) { assert.equal(s.huecos.length, 1); assert.deepEqual(s.rodea, undefined); }
      else { assert.deepEqual(s.huecos, falta === "mayus" ? [] : ["."]); assert.deepEqual(s.rodea, falta === "punto" ? [] : [0]); }
    }
    sinRepetirSujeto(fs);
  },

  "frase.negativa"(act, tam) {
    assert.ok(sesion.curso >= 3, "frase.negativa es de 3.º"); comprobarBanco();
    const es = act.ejercicios, p = act.params, sentido = p.sentido || null, mm = mmDe(p);
    cuantos(es, cuantosNegativa(tam, mm)); assert.ok(es.length * (ETIQUETA_MM + 3 * mm) <= CAP_MM[tam], "no caben con la pauta");
    assert.ok(es.length >= (tam === "media" ? 3 : 6), "pocos ejercicios");
    unicos(es, (e) => desescribe(e.datos.modelo).afirmada.join(" "), "frases repetidas"); sinRepetirSujeto(es.map((e) => analiza(desescribe(e.datos.modelo).afirmada)));
    let aNeg = 0;
    for (const e of es) {
      const { modelo, pista, filas } = e.datos, { ws, negada, afirmada } = desescribe(modelo); assert.equal(filas, 1); assert.equal(e.solucion.huecos.length, 1); assert.deepEqual(e.solucion.rodea, undefined);
      frasesNegables(afirmada, modelo);
      const alReves = negada ? afirmada : [...afirmada.slice(0, 2), "no", ...afirmada.slice(2)];   // negar = «no» justo delante del verbo (la 3.ª palabra)
      assert.equal(e.solucion.huecos[0], conMayus(alReves), "la solución no es la frase al revés");
      assert.equal(modelo, conMayus(negada ? [...afirmada.slice(0, 2), "no", ...afirmada.slice(2)] : afirmada), "el modelo no es la frase del banco");
      if (!negada) aNeg++;
      assert.equal(pista, sentido === "mezcla" ? (negada ? "Afírmala" : "Niégala") : null, "pista");
    }
    if (sentido === "afirma") assert.equal(aNeg, 0, "afirma: hay frases afirmativas"); else if (sentido === "mezcla") assert.equal(aNeg, Math.ceil(es.length / 2), "mezcla: mitad y mitad"); else assert.equal(aNeg, es.length, "por defecto todas van a negativa");
  },

  "frase.tipos"(act, tam) {
    assert.ok(sesion.curso >= 3, "frase.tipos es de 3.º"); comprobarBanco();
    const es = act.ejercicios, p = act.params, rodea = p.tarea !== "signos", cuatro = p.clases === "cuatro", n = es.length;
    cuantos(es, tam === "media" ? 4 : 8);
    unicos(es, (e) => e.datos.texto, "frases repetidas");
    const OPC = cuatro ? ["Afirmativa", "Negativa", "Interrogativa", "Exclamativa"] : ["Enunciativa", "Interrogativa", "Exclamativa"], cuenta = {}, afir = [];
    for (const e of es) {
      const { texto, modo, clase, opciones, etiqueta } = e.datos, s = e.solucion; assert.equal(modo, rodea ? "rodea" : "signos"); cuenta[clase] = (cuenta[clase] || 0) + 1;
      const sin = rodea ? texto.replace(/^[¿¡]/, "").replace(/[?!.]$/, "") : texto;
      assert.ok(!/[¿?¡!.]/.test(sin), `«${texto}»: signos de más`);
      if (clase === "interrogativa") { assert.ok(PREGUNTAS.includes(sin)); if (rodea) assert.match(texto, /^¿.+\?$/); }
      else if (clase === "exclamativa") { assert.ok(EXCLAMACIONES.includes(sin)); if (rodea) assert.match(texto, /^¡.+!$/); }
      else {
        assert.ok(clase === "afirmativa" || clase === "negativa", clase); if (rodea) assert.match(texto, /\.$/);
        const ws = sin.toLowerCase().split(" "), neg = ws[2] === "no", base = neg ? [...ws.slice(0, 2), ...ws.slice(3)] : ws; assert.equal(neg, clase === "negativa", "la clase no es la de la frase");
        frasesNegables(base, texto); afir.push(base.join(" "));
      }
      if (rodea) { assert.deepEqual(opciones, OPC); const c = clase === "afirmativa" || clase === "negativa" ? (cuatro ? clase : "enunciativa") : clase; assert.deepEqual(s.huecos, []); assert.deepEqual(s.rodea, [OPC.findIndex((o) => o.toLowerCase() === c)]); assert.equal(etiqueta, null); }
      else {
        assert.equal(opciones, null); const gr = clase === "interrogativa" ? ["¿", "?"] : clase === "exclamativa" ? ["¡", "!"] : ["", "."];
        assert.deepEqual(s.huecos, gr, "huecos"); assert.equal(etiqueta, clase === "interrogativa" ? "Pregunta" : clase === "exclamativa" ? "Exclamación" : "Enunciativa");
        if (clase !== "interrogativa" && clase !== "exclamativa") assert.match(texto, /^[A-ZÁÉÍÓÚÑ][a-záéíóúüñ ]+$/);
      }
    }
    unicos(afir.map((t) => ({ id: t })), (x) => x.id, "la misma frase afirmada y negada");
    const reparto = OPC.map((o) => cuenta[o.toLowerCase()] || 0); if (cuatro) { assert.ok(Math.max(...reparto) - Math.min(...reparto) <= 1, "clases equilibradas: " + reparto); }
    else { const c3 = [(cuenta.afirmativa || 0) + (cuenta.negativa || 0), cuenta.interrogativa || 0, cuenta.exclamativa || 0]; assert.ok(Math.max(...c3) - Math.min(...c3) <= 1, "clases equilibradas: " + c3); assert.ok(Math.abs((cuenta.afirmativa || 0) - (cuenta.negativa || 0)) <= 1, "enunciativas: mitad afirmativas y mitad negativas"); }
  },
};
