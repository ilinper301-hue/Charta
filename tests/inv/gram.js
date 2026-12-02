// Charta · invariantes de la familia «gram» (Lengua 2.º, lote 4; ver tests/invariantes.js).
// Cada ejercicio tiene UNA sola respuesta válida, comprobada aparte de los tipos: contra las reglas de la lengua (género, concordancia, conjugación regular),
// contra el léxico (una sola palabra de cada clase en las frases) y contra copias hechas a mano en este archivo (verbos irregulares, parejas distintas).
import assert from "node:assert/strict";
import { unicos, cuantos, cuantosEntre } from "./_ayuda.js";
import { sesion } from "./_lengua.js";
import { LEXICO } from "../../src/lengua/lexico.js";
import { plural, sinTildes } from "../../src/lengua/reglas.js";
import {
  COMUNES, PROPIOS, VERBOS_INF, ADJETIVOS, REGULARES, DISTINTAS, NOMBRES_GN, ANIMADOS, ADJETIVOS_O, FRASES_ADJETIVO, FRASES_VERBO, VERBOS, VERBOS_3, ARTICULOS, formasAdj, partirFrase,
} from "../../src/tipos/_gram.js";
import {
  COLECTIVOS, NUMEROS, FRASES_ADJETIVO_3, ADJ_NEUTROS, FAMILIAS_DET, CLASES_DET, FRASES_DET, PRONOMBRES, SUJETOS_PRON, FRASES_PRON, OTROS_PRONOMBRES, VERBOS_P, REGULARES_V, IRREGULARES_V,
  conjuga, PERSONAS, NO_INFINITIVOS, ORACIONES, ORACIONES_DETRAS, partirOracion,
} from "../../src/tipos/_gram3.js";

const limpia = (w) => w.toLowerCase().replace(/[.,;:¿?¡!*]/g, "");
const LEX = new Map(LEXICO.map((e) => [e.p, e]));
const unaVez = (lista, q) => assert.equal(new Set(lista).size, lista.length, `${q}: palabras repetidas`);

// Adjetivos del léxico (con sus cuatro formas) y verbos del léxico (infinitivo, 3.ª persona y su plural): una frase no puede llevar otro que el marcado.
const formas = (a) => (/o$/.test(a) ? formasAdj(a) : /e$/.test(a) ? [a, a + "s"] : [a]);
// Los adjetivos marcados en las frases (copia hecha a mano, aparte del banco) y otros que no pueden aparecer sin marcar.
const COLORES_Y_OTROS = ["grande", "negro", "pequeño", "alto", "rico", "simpático", "nuevo", "rojo", "cansado", "redondo", "rápido", "lento", "alegre", "amarillo", "blanco", "tranquilo", "fresco", "frío", "caliente",
  "feliz", "largo", "viejo", "valiente", "pesado", "lleno", "dulce", "gordo", "bonito", "contento", "gris", "ancho", "azul", "estrecho", "amable", "fuerte", "marrón", "listo", "verde", "travieso", "enorme", "divertido", "mono", "azules", "marrón", "trabajadoras", "bueno", "malo", "feo", "sucio"];
// Los verbos conjugados marcados en las frases (copia hecha a mano).
const MARCADOS_VERBO = ["come", "salta", "corre", "duerme", "lee", "canta", "juegan", "cose", "nada", "vuelan", "abre", "llora", "escribe", "cantan", "dibuja", "pinta", "bebe", "sale", "duermen", "cocina", "explica", "mira", "toma",
  "ríen", "ladra", "camina", "sube", "brilla", "moja", "bailan", "navega", "vuela", "ayuda", "pasea", "aplauden", "leo", "corrige"];
const ADJ_SET = new Set([...LEXICO.filter((e) => e.c === "a").flatMap((e) => formas(e.p)), ...ADJETIVOS.flatMap(formas), ...ADJETIVOS_O.flatMap(formasAdj), ...COLORES_Y_OTROS.flatMap(formas)]);
const VERBO_SET = new Set([...LEXICO.filter((e) => e.c === "v").flatMap((e) => [e.p, e.v3, e.v3 && e.v3 + "n"].filter(Boolean)), ...VERBOS_INF, ...VERBOS.flat(), ...VERBOS_3.flat(),
  ...MARCADOS_VERBO, ...MARCADOS_VERBO.map((v) => v + "n"), "ríe", "va", "es", "está", "hace", "hay", "tiene", "da", "ve", "mueve", "cae", "pasa"]);

/** Los bancos no se contradicen: ningún nombre común es verbo, adjetivo o nombre propio; ningún propio es una palabra común; los verbos y adjetivos no son nombres. */
function bancos() {
  const comunes = new Set(COMUNES), propios = PROPIOS.map((x) => x[0]);
  unaVez(COMUNES, "COMUNES"); unaVez(propios, "PROPIOS"); unaVez(VERBOS_INF, "VERBOS_INF"); unaVez(ADJETIVOS, "ADJETIVOS");
  for (const w of COMUNES) { assert.ok(!VERBO_SET.has(w) && !ADJ_SET.has(w), `«${w}»: nombre común que también es verbo o adjetivo`); }
  for (const w of propios) { assert.ok(/^[A-ZÁÉÍÓÚÑ]/.test(w) && !/^I/.test(w), `«${w}»: mayúscula inicial y sin I`); const m = w.toLowerCase(); assert.ok(!comunes.has(m) && !VERBO_SET.has(m) && !ADJ_SET.has(m), `«${w}» también es una palabra común`); assert.ok(!LEX.has(m), `«${w}» está en el léxico como palabra común`); }
  for (const w of VERBOS_INF) assert.ok(/(ar|er|ir|ír)$/.test(w) && !comunes.has(w), `«${w}» no es un infinitivo`);
  for (const w of ADJETIVOS) { assert.ok(!comunes.has(w) && !VERBO_SET.has(w), `«${w}» es adjetivo y también nombre o verbo`); }
}

/** Las frases de banco: un * y solo uno, y ninguna otra palabra de la clase pedida. */
function frases(banco, esDeLaClase, otra, q) {
  unaVez(banco, q);
  for (const f of banco) {
    assert.equal((f.match(/\*/g) || []).length, 2, `«${f}»: una sola palabra marcada`);
    const { palabras, k } = partirFrase(f), w = limpia(palabras[k]);
    assert.ok(/^[A-ZÁÉÍÓÚÑ]/.test(palabras[0]) && /[.]$/.test(palabras.at(-1)), `«${f}»: mayúscula y punto`);
    assert.ok(esDeLaClase(w), `«${f}»: «${w}» no es de la clase`);
    palabras.forEach((x, j) => { if (j !== k) assert.ok(!otra.has(limpia(x)), `«${f}»: «${x}» también es de la clase (dos respuestas)`); });
    assert.ok(palabras.length >= 3 && palabras.length <= 8, `«${f}»: largo`);
  }
}

// Verbos: las tres formas de los regulares salen de las reglas; los irregulares, de esta copia aparte (hecha a mano).
const IRREGULARES = {
  ser: ["fui", "soy", "seré"], ir: ["fui", "voy", "iré"], tener: ["tuve", "tengo", "tendré"], hacer: ["hice", "hago", "haré"], poder: ["pude", "puedo", "podré"],
  decir: ["dije", "digo", "diré"], venir: ["vine", "vengo", "vendré"], poner: ["puse", "pongo", "pondré"], estar: ["estuve", "estoy", "estaré"], ver: ["vi", "veo", "veré"],
};
const regular = (inf) => { const r = inf.slice(0, -2), t = inf.slice(-2); return [r + (t === "ar" ? "é" : "í"), r + "o", inf + "é"]; };
function tablaVerbos() {
  assert.equal(VERBOS.length, 26); unaVez(VERBOS.map((v) => v[0]), "VERBOS");
  for (const [inf, ayer, hoy, manana] of VERBOS) {
    assert.deepEqual([ayer, hoy, manana], IRREGULARES[inf] || regular(inf), `conjugación de «${inf}»`);
    assert.equal(new Set([ayer, hoy, manana]).size, 3, `«${inf}»: formas repetidas`);
    if (!IRREGULARES[inf]) assert.ok(/(ar|er|ir)$/.test(inf), inf);
    assert.ok(/[éí]$/.test(ayer) || IRREGULARES[inf], `«${inf}»: pretérito de regular acaba en tilde`);
  }
  assert.equal(VERBOS.filter((v) => !IRREGULARES[v[0]]).length, 16); assert.equal(Object.keys(IRREGULARES).length, 10);
}

const PARES_DISTINTAS = [["caballo", "yegua"], ["toro", "vaca"], ["padre", "madre"], ["papá", "mamá"], ["hombre", "mujer"], ["rey", "reina"], ["gallo", "gallina"], ["príncipe", "princesa"]];
const femRegular = (m) => (/o$/.test(m) ? m.slice(0, -1) + "a" : sinTildes(m) === m || /[nr]$/.test(m) ? sinTildes(m) + "a" : null);

const NG = new Map(); for (const [sg, pl, g] of NOMBRES_GN) { NG.set(sg, { n: "s", g, sg, pl }); NG.set(pl, { n: "p", g, sg, pl }); }
const ART = new Map(); for (const g of ["m", "f"]) for (const n of ["s", "p"]) ART.set(ARTICULOS[g][n], { g, n });
const ADJ_FORMA = new Map(); for (const a of ADJETIVOS_O) formasAdj(a).forEach((f, j) => ADJ_FORMA.set(f, { a, g: j % 2 ? "f" : "m", n: j > 1 ? "p" : "s" }));

function nombresBanco() {
  unaVez(NOMBRES_GN.map((x) => x[0]), "NOMBRES_GN"); unaVez([...NG.keys()], "NOMBRES_GN (con plurales)");
  for (const [sg, pl, g] of NOMBRES_GN) {
    assert.equal(plural(sg), pl, `plural de «${sg}»`);
    const e = LEX.get(sg); if (e) assert.equal(e.g, g, `género de «${sg}»`);
    if (g === "f") assert.ok(!/^(agua|hada|águila|hacha|alma|arma|área|aula|hambre|ave)$/.test(sg), `«${sg}»: femenino con a tónica (el agua)`);
  }
  for (const a of ANIMADOS) assert.ok(NG.has(a), `animado «${a}»`);
  unaVez(ADJETIVOS_O.flatMap(formasAdj), "ADJETIVOS_O"); for (const a of ADJETIVOS_O) assert.ok(/o$/.test(a), a);
  for (const [s, p] of VERBOS_3) assert.ok(s + "n" === p || (s === "ríe" && p === "ríen"), `verbo ${s}/${p}`);
}

// ================================================================ Lengua 3.º, lote 5
const EN_MEDIA = (tam, completa) => (tam === "media" ? completa / 2 : completa);
const sinMarca = (f) => f.replace(/\*/g, "");
const sets = (a) => new Set(a);

/** gram.nombre · colectivo: copias aparte de las parejas (hechas a mano en este archivo) y comprobación de la ficha. */
const PAREJAS_COL = "abeja enjambre, lobo manada, oveja rebaño, pez banco, pájaro bandada, perro jauría, cerdo piara, pino pinar, olivo olivar, naranjo naranjal, manzano manzanar, álamo alameda, palmera palmeral, encina encinar, castaño castañar, soldado ejército, marinero tripulación, músico orquesta, cantante coro, jugador equipo, profesor claustro, persona multitud, isla archipiélago, estrella constelación, uva racimo, flor ramo, llave llavero, barco flota, montaña cordillera, libro biblioteca";
function colectivo(act, tam) {
  const es = act.ejercicios, elige = act.params.respuesta === "elige", copia = new Map(PAREJAS_COL.split(", ").map((x) => x.split(" ")));
  assert.ok(COLECTIVOS.length >= 25 && COLECTIVOS.length === copia.size, "banco de colectivos");
  unaVez(COLECTIVOS.map((x) => x[0]), "individuales"); unaVez(COLECTIVOS.map((x) => x[1]), "colectivos (una sola pareja por colectivo)");
  for (const [i, c, g] of COLECTIVOS) { assert.equal(copia.get(i), c, `«${i}»`); assert.ok(["a", "p", "h", "o"].includes(g), g); }
  cuantos(es, EN_MEDIA(tam, 8));
  if (elige) {
    unaVez(es.map((e) => e.datos.palabra), "individuales repetidos");
    for (const e of es) {
      const d = e.datos, par = COLECTIVOS.find((x) => x[0] === d.palabra); assert.ok(par, d.palabra);
      assert.equal(d.opciones.length, 3); assert.equal(new Set(d.opciones).size, 3); assert.deepEqual(e.solucion.huecos, []);
      const buenas = d.opciones.flatMap((o, j) => (o === par[1] ? [j] : [])); assert.deepEqual(buenas, e.solucion.rodea, "una sola opción vale");
      for (const o of d.opciones) if (o !== par[1]) { const q = COLECTIVOS.find((x) => x[1] === o); assert.ok(q && q[2] !== par[2], `«${o}» es de la misma clase que «${par[0]}»`); }
    }
  } else {
    const izq = es.map((e) => e.datos.izq), der = es.map((e) => e.datos.derecha);
    unaVez(izq, "individuales repetidos"); unaVez(der, "colectivos repetidos");
    assert.deepEqual(es.map((e) => e.solucion.une).sort(), es.map((_, i) => i), "une no es una permutación"); assert.notDeepEqual(es.map((e) => e.solucion.une), es.map((_, i) => i), "columnas sin mezclar");
    for (const e of es) { assert.equal(es[e.solucion.une].datos.derecha, copia.get(e.datos.izq), `«${e.datos.izq}»`); assert.deepEqual(e.solucion.huecos, []); assert.deepEqual(Object.keys(e.datos), ["izq", "derecha"]); }
  }
}

/** gram.genero · singular y plural con el artículo (-s, -es, -z → -ces y los que no cambian). */
const Z_COPIA = "pez peces, luz luces, lápiz lápices, nuez nueces, voz voces, nariz narices, raíz raíces, juez jueces, perdiz perdices, disfraz disfraces, actriz actrices, lombriz lombrices, avestruz avestruces, cicatriz cicatrices, antifaz antifaces, codorniz codornices, vez veces, cruz cruces";
const IGUAL_COPIA = "lunes martes miércoles jueves viernes cumpleaños sacapuntas microondas paraguas saltamontes rompecabezas rascacielos trabalenguas abrelatas lavaplatos cortaúñas arcoíris cactus";
let numerosOk = false;
function bancoNumeros() {
  if (numerosOk) return; numerosOk = true;
  unaVez(NUMEROS.map((x) => x.sg), "NUMEROS");
  const z = new Map(Z_COPIA.split(", ").map((x) => x.split(" "))), ig = IGUAL_COPIA.split(" ");
  assert.deepEqual(NUMEROS.filter((x) => x.tipo === "z").map((x) => [x.sg, x.pl]), [...z.entries()], "-z → -ces"); assert.deepEqual(NUMEROS.filter((x) => x.tipo === "igual").map((x) => x.sg), ig, "los que no cambian");
  assert.ok(["s", "es", "z", "igual"].every((t) => NUMEROS.filter((x) => x.tipo === t).length >= 12), "al menos 12 de cada clase");
  for (const { tipo, sg, pl, g } of NUMEROS) {
    assert.equal(plural(sg), pl, `plural de «${sg}»`); assert.ok(g === "m" || g === "f");
    if (tipo === "s") assert.equal(pl, sg + "s"); if (tipo === "es") assert.equal(sinTildes(pl), sinTildes(sg) + "es"); if (tipo === "es") assert.ok(!/[aeiou]$/.test(sg));
    if (tipo === "z") { assert.ok(sg.endsWith("z") && pl === sg.slice(0, -1) + "ces", sg); } if (tipo === "igual") { assert.equal(pl, sg); assert.ok(/s$/.test(sg)); }
    const e = LEX.get(sg); if (e && e.g) assert.equal(e.g, g, `género de «${sg}»`);
  }
}
function numero(act, tam) {
  bancoNumeros();
  const es = act.ejercicios, pl = act.params.plurales, n = es.length;
  cuantosEntre(es, EN_MEDIA(tam, 12) * 2, EN_MEDIA(tam, 12));
  unaVez(es.map((e) => e.datos.de), "ficha"); const tipos = { s: 0, es: 0, z: 0, igual: 0 };
  for (const e of es) {
    const d = e.datos, [art, ...r] = d.de.split(" "), sg = r.join(" "), x = NUMEROS.find((y) => y.sg === sg); assert.ok(x, sg);
    assert.equal(art, { m: "el", f: "la" }[x.g]); assert.equal(d.art, { m: "los", f: "las" }[x.g]); assert.equal(d.sentido, "plural"); assert.deepEqual(Object.keys(d).sort(), ["art", "de", "sentido"]);
    assert.deepEqual(e.solucion.huecos, [x.pl]); tipos[x.tipo]++;
    if (pl === "z") assert.equal(x.tipo, "z"); if (pl === "igual") assert.equal(x.tipo, "igual"); if (pl === "ses") assert.ok(x.tipo === "s" || x.tipo === "es");
  }
  if (!pl) { assert.ok(tipos.s + tipos.es >= Math.floor(n / 3) - 1 && tipos.z >= 1 && tipos.igual >= 1, "variados: " + JSON.stringify(tipos)); assert.ok(Math.abs(tipos.z - tipos.igual) <= 1, "-ces y los que no cambian repartidos"); }
}

/** gram.adjetivo · larga, une y escribe. */
const NEUTROS_COPIA = "bonito pequeño nuevo viejo blanco negro rojo amarillo sucio feo largo redondo";
function adjetivo3(act, tam) {
  const es = act.ejercicios, t = act.params.tarea;
  cuantos(es, EN_MEDIA(tam, 8));
  if (t === "larga") {
    unaVez(FRASES_ADJETIVO_3, "FRASES_ADJETIVO_3"); assert.ok(FRASES_ADJETIVO_3.length >= 30);
    for (const f of FRASES_ADJETIVO_3) {
      assert.equal((f.match(/\*/g) || []).length, 2, `«${f}»: una sola palabra marcada`);
      const { palabras, k } = partirFrase(f), w = limpia(palabras[k]);
      assert.ok(/^[A-ZÁÉÍÓÚÑ]/.test(palabras[0]) && /[.]$/.test(palabras.at(-1)), `«${f}»: mayúscula y punto`); assert.ok(palabras.length >= 7 && palabras.length <= 10, `«${f}»: de 7 a 10 palabras`);
      assert.ok(ADJ_SET.has(w), `«${f}»: «${w}» no es adjetivo`);
      palabras.forEach((x, j) => { if (j !== k) assert.ok(!ADJ_SET.has(limpia(x)), `«${f}»: «${x}» también es adjetivo (dos respuestas)`); });
    }
    unaVez(es.map((e) => e.datos.palabras.join(" ")), "frases repetidas");
    for (const e of es) { const f = FRASES_ADJETIVO_3.find((x) => partirFrase(x).palabras.join(" ") === e.datos.palabras.join(" ")); assert.ok(f, "frase fuera del banco"); assert.deepEqual(e.solucion.rodea, [partirFrase(f).k]); assert.deepEqual(e.solucion.huecos, []); }
  } else if (t === "une") {
    assert.deepEqual(ADJ_NEUTROS, NEUTROS_COPIA.split(" ")); assert.ok(ADJ_NEUTROS.every((a) => ADJETIVOS_O.includes(a)));
    unaVez(es.map((e) => e.datos.izq.split(" ")[1]), "nombres repetidos"); unaVez(es.map((e) => ADJ_FORMA.get(e.datos.derecha).a), "adjetivos repetidos");
    for (let g = 0; g < es.length; g += 4) {
      const gs = es.slice(g, g + 4), cl = (o) => o.g + o.n, nombres = gs.map((e) => { const [art, nom] = e.datos.izq.split(" "), a = ART.get(art), n = NG.get(nom); assert.ok(a && n && a.g === n.g && a.n === n.n, `«${e.datos.izq}»`); return n; });
      const adjs = gs.map((e) => ADJ_FORMA.get(e.datos.derecha)); adjs.forEach((a) => assert.ok(a, "adjetivo fuera del banco"));
      assert.equal(new Set(nombres.map(cl)).size, 4, "los cuatro nombres del grupo, de géneros y números distintos"); assert.equal(new Set(adjs.map(cl)).size, 4, "las cuatro formas del grupo, distintas");
      assert.deepEqual(gs.map((e) => e.solucion.une).sort(), [0, 1, 2, 3], "une no es una permutación del grupo");
      gs.forEach((e, i) => { const buenas = adjs.flatMap((a, j) => (cl(a) === cl(nombres[i]) ? [j] : [])); assert.deepEqual(buenas, [e.solucion.une], "una sola unión concuerda"); assert.deepEqual(e.solucion.huecos, []); assert.deepEqual(Object.keys(e.datos), ["izq", "derecha"]); });
    }
  } else {
    unicos(es, (e) => e.datos.texto.split(" ")[1], "nombres repetidos"); unicos(es, (e) => e.datos.adj, "adjetivos repetidos");
    for (const e of es) {
      const [art, nom, cop] = e.datos.texto.split(" "), a = ART.get(art.toLowerCase()), n = NG.get(nom); assert.ok(/^[A-ZÁÉÍÓÚ]/.test(art), "mayúscula inicial"); assert.ok(a && n && a.g === n.g && a.n === n.n, `«${e.datos.texto}»`);
      assert.equal(cop, n.n === "p" ? "son" : "es"); assert.ok(ADJETIVOS_O.includes(e.datos.adj) && e.datos.adj.length <= 9);
      assert.deepEqual(e.solucion.huecos, [formasAdj(e.datos.adj)[(n.g === "f" ? 1 : 0) + (n.n === "p" ? 2 : 0)]]); assert.deepEqual(Object.keys(e.datos).sort(), ["adj", "texto"]);
    }
  }
}

/** gram.verbo · conjugación con todas las personas: copia aparte, escrita a mano, de tres regulares y de los irregulares. */
const PERS = ["yo", "tú", "él / ella", "nosotros", "vosotros", "ellos / ellas"];
const COPIA_P = {
  cantar: { pasado: ["canté", "cantaste", "cantó", "cantamos", "cantasteis", "cantaron"], presente: ["canto", "cantas", "canta", "cantamos", "cantáis", "cantan"], futuro: ["cantaré", "cantarás", "cantará", "cantaremos", "cantaréis", "cantarán"] },
  comer: { pasado: ["comí", "comiste", "comió", "comimos", "comisteis", "comieron"], presente: ["como", "comes", "come", "comemos", "coméis", "comen"], futuro: ["comeré", "comerás", "comerá", "comeremos", "comeréis", "comerán"] },
  vivir: { pasado: ["viví", "viviste", "vivió", "vivimos", "vivisteis", "vivieron"], presente: ["vivo", "vives", "vive", "vivimos", "vivís", "viven"], futuro: ["viviré", "vivirás", "vivirá", "viviremos", "viviréis", "vivirán"] },
  ser: { pasado: ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"], presente: ["soy", "eres", "es", "somos", "sois", "son"], futuro: ["seré", "serás", "será", "seremos", "seréis", "serán"] },
  ir: { pasado: ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"], presente: ["voy", "vas", "va", "vamos", "vais", "van"], futuro: ["iré", "irás", "irá", "iremos", "iréis", "irán"] },
  tener: { pasado: ["tuve", "tuviste", "tuvo", "tuvimos", "tuvisteis", "tuvieron"], presente: ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"], futuro: ["tendré", "tendrás", "tendrá", "tendremos", "tendréis", "tendrán"] },
  hacer: { pasado: ["hice", "hiciste", "hizo", "hicimos", "hicisteis", "hicieron"], presente: ["hago", "haces", "hace", "hacemos", "hacéis", "hacen"], futuro: ["haré", "harás", "hará", "haremos", "haréis", "harán"] },
};
let tablaPOk = false;
function tablaVerbosP() {
  if (tablaPOk) return; tablaPOk = true;
  assert.deepEqual(PERSONAS, PERS); assert.deepEqual(VERBOS_P, [...REGULARES_V, "ser", "ir", "tener", "hacer"]); assert.equal(REGULARES_V.length, 15); assert.ok(!REGULARES_V.includes("leer"), "leer cambia i por y (leyó)");
  unaVez(VERBOS_P, "VERBOS_P"); assert.deepEqual(IRREGULARES_V, Object.fromEntries(["ser", "ir", "tener", "hacer"].map((v) => [v, COPIA_P[v]])), "irregulares");
  for (const [v, c] of Object.entries(COPIA_P)) assert.deepEqual(conjuga(v), c, `conjugación de «${v}»`);
  for (const inf of VERBOS_P) {
    const c = conjuga(inf), r = inf.slice(0, -2), fin = inf.slice(-2);
    for (const t of ["pasado", "presente", "futuro"]) { assert.equal(c[t].length, 6, `${inf} ${t}`); assert.equal(new Set(c[t]).size, t === "pasado" && /^(ser|ir)$/.test(inf) ? 6 : 6, `${inf} ${t}: formas repetidas`); }
    if (!IRREGULARES_V[inf]) {
      assert.ok(/^(ar|er|ir)$/.test(fin)); assert.ok(c.pasado.every((f) => f.startsWith(r)) && c.presente.every((f) => f.startsWith(r)) && c.futuro.every((f) => f.startsWith(inf)));
      assert.ok(/[éí]$/.test(c.pasado[0]) && /ó$/.test(c.pasado[2]) || /ió$/.test(c.pasado[2]), `tildes del pasado de «${inf}»`);   // cantó, comió, vivió
      assert.deepEqual([c.futuro[0], c.futuro[1], c.futuro[2], c.futuro[4], c.futuro[5]].map((f) => f.slice(inf.length)), ["é", "ás", "á", "éis", "án"], `tildes del futuro de «${inf}»`);   // comeré, comerás…
      assert.equal(c.presente[0], r + "o"); assert.equal(c.futuro[3], inf + "emos");
    }
  }
}
const SUJ = { yo: 0, tú: 1, él: 2, ella: 2, nosotros: 3, nosotras: 3, vosotros: 4, vosotras: 4, ellos: 5, ellas: 5 };
const TIEMPO_DE = { Ayer: "pasado", Hoy: "presente", Mañana: "futuro" };
function verbo3(act, tam) {
  const es = act.ejercicios, p = act.params, t = p.tarea; cuantos(es, EN_MEDIA(tam, 8));
  if (t === "infinitivo") {
    const todas = es.flatMap((e) => e.datos.palabras); unaVez(todas, "palabras repetidas en la ficha"); sets(NO_INFINITIVOS);
    for (const e of es) {
      const ps = e.datos.palabras, r = e.solucion.rodea; assert.equal(ps.length, 6); assert.deepEqual(e.solucion.huecos, []);
      const infs = ps.flatMap((w, j) => (VERBOS_P.includes(w) ? [j] : [])); assert.deepEqual(r, infs, "se rodean los infinitivos y solo ellos"); assert.ok(r.length === 2 || r.length === 3);
      ps.forEach((w, j) => { if (!r.includes(j)) { assert.ok(!/(ar|er|ir)$/.test(w), `«${w}» acaba como un infinitivo`); assert.ok(VERBOS_P.some((v) => Object.values(conjuga(v)).some((fs) => fs.includes(w))), `«${w}» no es una forma de la tabla`); } });
      const verbosInf = new Set(r.map((j) => ps[j])); ps.forEach((w, j) => { if (!r.includes(j)) assert.ok(!VERBOS_P.some((v) => verbosInf.has(v) && Object.values(conjuga(v)).some((fs) => fs.includes(w))), `«${w}»: forma de un verbo que también está en infinitivo`); });
    }
  } else if (t === "conjugacion") {
    unaVez(es.map((e) => e.datos.texto), "verbos repetidos"); const c = [0, 0, 0];
    for (const e of es) {
      const v = e.datos.texto.replace(/\s+→$/, ""); assert.ok(VERBOS_P.includes(v), v); assert.deepEqual(e.datos.opciones, ["1.ª (-ar)", "2.ª (-er)", "3.ª (-ir)"]); assert.deepEqual(e.solucion.huecos, []);
      const k = { ar: 0, er: 1, ir: 2 }[v.slice(-2)]; assert.deepEqual(e.solucion.rodea, [k]); c[k]++;
    }
    assert.ok(Math.max(...c) - Math.min(...c) <= 1, "conjugaciones repartidas: " + c);
  } else if (t === "persona") {
    unaVez(es.map((e) => e.datos.texto), "textos repetidos");
    for (const e of es) {
      const [adv, forma] = e.datos.texto.split(" "), tiempo = TIEMPO_DE[adv]; assert.ok(tiempo, adv); assert.deepEqual(e.datos.opciones, PERS); assert.deepEqual(e.solucion.huecos, []);
      const personas = new Set(), tiempos = new Set(); for (const v of VERBOS_P) for (const [tt, fs] of Object.entries(conjuga(v))) fs.forEach((f, j) => { if (f === forma) { personas.add(j); tiempos.add(tt); } });
      assert.ok(tiempos.has(tiempo), `«${e.datos.texto}»: la forma no es de ese tiempo`);
      assert.deepEqual([...personas], e.solucion.rodea, `«${e.datos.texto}»: una sola persona`);
    }
    if (es.length >= 6) assert.equal(new Set(es.map((e) => e.solucion.rodea[0])).size, 6, "las seis personas");
  } else {
    const escribe = p.respuesta === "escribe", cuenta = { Ayer: 0, Hoy: 0, Mañana: 0 }, infs = es.map((e) => e.datos.verbo ?? /\((.+)\)$/.exec(e.datos.texto)[1]);
    unaVez(infs, "verbos repetidos"); assert.ok(!(infs.includes("ser") && infs.includes("ir")), "ser e ir juntos"); const pers = [];
    for (const e of es) {
      const d = e.datos, inf = d.verbo ?? /\((.+)\)$/.exec(d.texto)[1]; assert.ok(VERBOS_P.includes(inf));
      if (escribe) {
        assert.deepEqual(Object.keys(d).sort(), ["sujeto", "tiempo", "verbo"]); cuenta[d.tiempo]++; const j = SUJ[d.sujeto]; assert.ok(j !== undefined, d.sujeto); pers.push(j);
        assert.deepEqual(e.solucion.huecos, [COPIA_P[inf] ? COPIA_P[inf][TIEMPO_DE[d.tiempo]][j] : conjuga(inf)[TIEMPO_DE[d.tiempo]][j]]);
      } else {
        const m = /^(Ayer|Hoy|Mañana) (\S+) ____ \((.+)\)$/.exec(d.texto); assert.ok(m, d.texto); cuenta[m[1]]++; const j = SUJ[m[2]]; assert.ok(j !== undefined); pers.push(j);
        const c = conjuga(inf), tres = [c.pasado[j], c.presente[j], c.futuro[j]]; assert.equal(new Set(tres).size, 3, `«${inf}»: formas iguales (${tres})`); assert.deepEqual([...d.opciones].sort(), [...tres].sort(), "las tres formas de la misma persona");
        const buena = c[TIEMPO_DE[m[1]]][j]; assert.deepEqual(e.solucion.rodea, [d.opciones.indexOf(buena)]); assert.equal(d.opciones.filter((o) => o === buena).length, 1); assert.deepEqual(e.solucion.huecos, []);
      }
    }
    const c = Object.values(cuenta); assert.ok(Math.max(...c) - Math.min(...c) <= 1, "tiempos repartidos"); if (es.length >= 4) assert.ok(new Set(pers).size >= 3, "personas variadas");
  }
}

/** gram.determinante */
const DET_LISTA = "el la los las un una unos unas este esta estos estas ese esa esos esas aquel aquella aquellos aquellas mi mis tu tus su sus nuestro nuestra nuestros nuestras vuestro vuestra vuestros vuestras".split(" ");
const OTROS_DET = sets("al del lo se uno todo toda todos todas mucho mucha muchos muchas poco poca pocos pocas otro otra otros otras algún alguno alguna algunos algunas ningún ninguno ninguna cada varios varias tres dos cuatro cinco seis siete ocho nueve diez primer primero primera tanto tanta tantos tantas mismo misma bastante demás".split(" "));
const CLASE_COPIA = (w) => (/^(el|la|los|las|un|una|unos|unas)$/.test(w) ? "artículo" : /^(est|es|aquel)/.test(w) ? "demostrativo" : "posesivo");
let detOk = false;
function bancoDet() {
  if (detOk) return; detOk = true;
  assert.deepEqual(FAMILIAS_DET.flatMap((f) => f.formas).sort(), [...DET_LISTA].sort()); assert.deepEqual(CLASES_DET, ["artículo", "demostrativo", "posesivo"]);
  for (const f of FAMILIAS_DET) f.formas.forEach((w) => assert.equal(CLASE_COPIA(w), f.clase, w));
  assert.ok(FRASES_DET.length >= 40); unaVez(FRASES_DET, "FRASES_DET"); const cuenta = { artículo: 0, demostrativo: 0, posesivo: 0 };
  for (const f of FRASES_DET) {
    const ps = f.split(" "), marc = ps.filter((w) => w.includes("*")).map((w) => w.replace(/[*.,]/g, "").toLowerCase()); assert.ok(marc.length >= 1 && marc.length <= 3, f);
    assert.ok(/^\*?[A-ZÁÉÍÓÚÑ]/.test(ps[0]) && /\.$/.test(ps.at(-1)), `«${f}»: mayúscula y punto`); assert.ok(ps.length >= 4 && ps.length <= 8, `«${f}»: largo`);
    ps.forEach((w) => { const l = limpia(w); if (w.includes("*")) assert.ok(DET_LISTA.includes(l), `«${f}»: «${l}» marcada y no es determinante`); else assert.ok(!DET_LISTA.includes(l) && !OTROS_DET.has(l), `«${f}»: «${l}» también es (o puede ser) un determinante sin marcar`); });
    new Set(marc.map(CLASE_COPIA)).forEach((c) => cuenta[c]++);
  }
  assert.ok(Object.values(cuenta).every((n) => n >= 12), "al menos 12 frases con cada clase: " + JSON.stringify(cuenta));
}
function determinante(act, tam) {
  bancoDet(); nombresBanco();
  const es = act.ejercicios, p = act.params, t = p.tarea === "clasifica" || p.tarea === "completa" ? p.tarea : "rodea"; cuantos(es, EN_MEDIA(tam, 8));
  const pos = (n) => (n.g === "f" ? 1 : 0) + (n.n === "p" ? 2 : 0);
  if (t === "rodea") {
    const cl = { articulo: "artículo", demostrativo: "demostrativo", posesivo: "posesivo" }[p.clase] ?? null; unaVez(es.map((e) => e.datos.palabras.join(" ")), "frases repetidas");
    for (const e of es) {
      const ps = e.datos.palabras; assert.ok(FRASES_DET.some((f) => sinMarca(f) === ps.join(" ")), "frase fuera del banco"); assert.deepEqual(e.solucion.huecos, []);
      const r = ps.flatMap((w, j) => (DET_LISTA.includes(limpia(w)) && (!cl || CLASE_COPIA(limpia(w)) === cl) ? [j] : [])); assert.deepEqual(e.solucion.rodea, r, "se rodean los determinantes pedidos y solo ellos"); assert.ok(r.length >= 1);
    }
  } else if (t === "clasifica") {
    unaVez(es.map((e) => e.datos.texto.split(" ")[0]), "determinantes repetidos"); const c = [0, 0, 0];
    for (const e of es) {
      const [w, nom] = e.datos.texto.split(" "), n = NG.get(nom); assert.equal(e.datos.texto, `${w} ${nom}  →`); assert.ok(DET_LISTA.includes(w) && n, e.datos.texto); assert.deepEqual(e.datos.opciones, CLASES_DET);
      const f = FAMILIAS_DET.find((x) => x.formas.includes(w)); assert.equal(f.formas[f.dos ? (n.n === "p" ? 1 : 0) : pos(n)], w, `«${w} ${nom}» no concuerda`);
      assert.deepEqual(e.solucion.rodea, [CLASES_DET.indexOf(CLASE_COPIA(w))]); assert.deepEqual(e.solucion.huecos, []); c[e.solucion.rodea[0]]++;
    }
    assert.ok(Math.max(...c) - Math.min(...c) <= 1, "clases repartidas: " + c);
  } else {
    const dos = p.opciones === 2; unaVez(es.map((e) => e.datos.texto), "nombres repetidos"); const c = [0, 0, 0];
    for (const e of es) {
      const [hueco, nom] = e.datos.texto.split(" "), n = NG.get(nom), ops = e.datos.opciones; assert.equal(hueco, "____"); assert.ok(n); assert.equal(ops.length, dos ? 2 : 3); assert.equal(new Set(ops).size, ops.length);
      const f = FAMILIAS_DET.find((x) => x.formas.includes(ops[0])); assert.ok(ops.every((o) => f.formas.includes(o)), "las opciones son del mismo determinante"); if (!dos) assert.ok(!f.dos);
      const buenas = ops.flatMap((o, j) => (f.formas[f.dos ? (n.n === "p" ? 1 : 0) : pos(n)] === o ? [j] : [])); assert.deepEqual(buenas, e.solucion.rodea, "una sola opción concuerda"); assert.deepEqual(e.solucion.huecos, []); c[CLASES_DET.indexOf(f.clase)]++;
    }
    assert.ok(Math.max(...c) - Math.min(...c) <= 1, "clases repartidas: " + c);
  }
}

/** gram.pronombre */
const FEM = sets("Ana Lucía Sara Carmen madre abuela prima primas maestra maestras niña niñas vaca vacas flores abejas amigas hermana tía".split(" "));
const MASC = sets("Luis Pablo Hugo Diego padre abuelo abuelos primo primos maestro maestros niño niños perro gato pájaros hermano".split(" "));
const PLURAL_DET = sets(["los", "las", "mis"]);
/** El pronombre que corresponde a un sujeto, por reglas (copia aparte de la columna del banco). */
function pronombreDe(sujeto) {
  const partes = sujeto.split(" y ");
  if (partes.some((x) => /(^| )yo$/.test(x))) return "Nosotros"; if (partes.some((x) => /^tú$/i.test(x))) return "Vosotros";
  const gen = partes.map((x) => { const w = x.split(" ").at(-1); assert.ok(FEM.has(w) || MASC.has(w), `«${w}»: género sin clasificar`); return FEM.has(w) ? "f" : "m"; });
  const plu = partes.length > 1 || PLURAL_DET.has(sujeto.split(" ")[0].toLowerCase());
  return gen.includes("m") ? (plu ? "Ellos" : "Él") : (plu ? "Ellas" : "Ella");
}
const FRASES_PRON_OK = sets(["yo", "tú", "él", "ella", "nosotros", "nosotras", "vosotros", "vosotras", "ellos", "ellas"]);
let pronOk = false;
function bancoPron() {
  if (pronOk) return; pronOk = true;
  assert.deepEqual(PRONOMBRES, [...FRASES_PRON_OK]); assert.ok(SUJETOS_PRON.length >= 40); unaVez(SUJETOS_PRON.map((x) => x[0]), "sujetos");
  const cuenta = {};
  for (const [suj, pron, resto] of SUJETOS_PRON) {
    assert.equal(pron, pronombreDe(suj), `«${suj}» → «${pron}»`); assert.ok(!/nosotras|vosotras/i.test(pron), "nosotras y vosotras no son respuesta"); cuenta[pron] = (cuenta[pron] || 0) + 1;
    const v = resto.split(" ")[0]; assert.ok(/^[a-záéíóúñ]+$/.test(v) && /\.$/.test(resto), resto);
    const plu = pron === "Ellos" || pron === "Ellas"; assert.equal(/n$/.test(v), plu, `«${suj} ${resto}»: el verbo no concuerda`);
    assert.equal(/mos$/.test(v), pron === "Nosotros", `«${suj} ${resto}»`); assert.equal(/is$/.test(v), pron === "Vosotros", `«${suj} ${resto}»`);
  }
  assert.ok(Object.values(cuenta).every((n) => n >= 5) && Object.keys(cuenta).length === 6, JSON.stringify(cuenta));
  assert.ok(FRASES_PRON.length >= 20); unaVez(FRASES_PRON, "FRASES_PRON");
  for (const f of FRASES_PRON) {
    const ps = f.split(" "); assert.ok(/^\*?[A-ZÁÉÍÓÚÑ]/.test(ps[0]) && /\.$/.test(ps.at(-1)), f); assert.ok(ps.length >= 4 && ps.length <= 9, f);
    assert.ok(ps.some((w) => w.includes("*")), f);
    ps.forEach((w) => { const l = limpia(w); if (w.includes("*")) assert.ok(FRASES_PRON_OK.has(l), `«${f}»: «${l}» marcada y no es pronombre`); else assert.ok(!FRASES_PRON_OK.has(l) && !OTROS_PRONOMBRES.includes(l) && !/^tus?$/.test(l), `«${f}»: «${l}» es otro pronombre (dos respuestas)`); });
  }
}
function pronombre(act, tam) {
  bancoPron(); const es = act.ejercicios, p = act.params; cuantos(es, EN_MEDIA(tam, 8));
  if (p.tarea === "rodea") {
    unaVez(es.map((e) => e.datos.palabras.join(" ")), "frases repetidas");
    for (const e of es) { const ps = e.datos.palabras; assert.ok(FRASES_PRON.some((f) => sinMarca(f) === ps.join(" ")), "fuera del banco"); assert.deepEqual(e.solucion.rodea, ps.flatMap((w, j) => (FRASES_PRON_OK.has(limpia(w)) ? [j] : []))); assert.deepEqual(e.solucion.huecos, []); }
    return;
  }
  const elige = p.respuesta === "elige"; unaVez(es.map((e) => e.datos.frase), "sujetos repetidos");
  for (const e of es) {
    const d = e.datos, s = SUJETOS_PRON.find((x) => `${x[0]} ${x[2]}` === d.frase); assert.ok(s, "frase fuera del banco"); assert.equal(d.resto, s[2]); assert.equal(s[1], pronombreDe(s[0]));
    if (!elige) { assert.deepEqual(Object.keys(d).sort(), ["frase", "resto"]); assert.deepEqual(e.solucion.huecos, [s[1]]); }
    else {
      assert.deepEqual(Object.keys(d).sort(), ["frase", "opciones", "resto"]); assert.equal(d.opciones.length, 3); assert.equal(new Set(d.opciones).size, 3);
      assert.deepEqual(e.solucion.rodea, [d.opciones.indexOf(s[1])]); assert.equal(d.opciones.filter((o) => o === s[1]).length, 1); assert.deepEqual(e.solucion.huecos, []);
    }
  }
  assert.equal(new Set(es.map((e) => (e.solucion.huecos[0] ?? e.datos.opciones[e.solucion.rodea[0]]))).size, Math.min(es.length, 6), "pronombres repartidos");
}

/** gram.oracion */
const PL_DET = sets(["los", "las", "mis", "tus", "sus", "unos", "unas"]);
let oraOk = false;
function bancoOra() {
  if (oraOk) return; oraOk = true;
  assert.ok(ORACIONES.length >= 50 && ORACIONES_DETRAS.length >= 16); unaVez(ORACIONES, "ORACIONES"); unaVez(ORACIONES_DETRAS, "ORACIONES_DETRAS"); unaVez([...ORACIONES, ...ORACIONES_DETRAS].map((f) => sinMarca(f).replace("|", "")), "oraciones repetidas");
  for (const [banco, detras] of [[ORACIONES, false], [ORACIONES_DETRAS, true]]) for (const f of banco) {
    const [a, b] = f.split("|").map((x) => x.trim()), suj = detras ? b : a, pred = detras ? a : b, o = partirOracion(f, detras);
    assert.ok(a && b && (f.match(/\|/g) || []).length === 1 && (f.match(/\*/g) || []).length === 2, f);
    assert.ok(/^[A-ZÁÉÍÓÚÑ]/.test(o.palabras[0]) && /\.$/.test(o.palabras.at(-1)) && o.palabras.length >= 4 && o.palabras.length <= 7, `«${f}»: largo`);
    const sw = suj.replace(/\.$/, "").split(" ").map((w) => w.toLowerCase()), plural = sw.includes("y") || PL_DET.has(sw[0]);
    assert.ok(!/^(él|ella|ellos|ellas|yo|tú|nosotros|vosotros)$/.test(sw[0]), `«${f}»: sujeto pronombre`); assert.ok(/^(el|la|los|las|mi|mis|un|una|[A-ZÁÉÍÓÚÑ])/i.test(suj));
    assert.equal(o.plural, plural, `«${f}»: el verbo «${o.verbo}» no concuerda con el sujeto`);
    const marcado = pred.split(" ").find((w) => w.includes("*")); assert.ok(marcado, `«${f}»: verbo en el predicado`);
    assert.equal(o.sujeto[1] - o.sujeto[0] + 1, suj.split(" ").length); assert.equal(o.predicado[1] - o.predicado[0] + 1, pred.split(" ").length);
    assert.equal(detras ? o.sujeto[1] : o.sujeto[0], detras ? o.palabras.length - 1 : 0); assert.ok(!/^(al|del)$/.test(o.palabras[0].toLowerCase()));
  }
}
function oracion(act, tam) {
  bancoOra(); const es = act.ejercicios, p = act.params, tarea = p.tarea === "predicado" || p.tarea === "ambos" ? p.tarea : "sujeto", orden = p.orden; cuantos(es, EN_MEDIA(tam, 8));
  unaVez(es.map((e) => e.datos.palabras.join(" ")), "oraciones repetidas"); let detras = 0;
  for (const e of es) {
    const txt = e.datos.palabras.join(" "), d1 = ORACIONES.find((f) => sinMarca(f).replace(" | ", " ") === txt), d2 = ORACIONES_DETRAS.find((f) => sinMarca(f).replace(" | ", " ") === txt); assert.ok(d1 || d2, "oración fuera del banco");
    const o = partirOracion(d1 ?? d2, !!d2); if (d2) detras++;
    const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), s = seq(...o.sujeto), pr = seq(...o.predicado);
    assert.deepEqual([...s, ...pr].sort((a, b) => a - b), o.palabras.map((_, i) => i), "sujeto y predicado cubren la oración");
    assert.deepEqual(e.solucion, tarea === "sujeto" ? { huecos: [], rodea: s } : tarea === "predicado" ? { huecos: [], rodea: pr } : { huecos: [], rodea: s, subraya: pr });
    assert.equal(e.datos.pista, p.pista === "quien" ? `¿${o.plural ? "Quiénes" : "Quién"} ${o.verbo}?` : null); assert.equal(e.datos.tarea, tarea);
  }
  if (orden === "detras") assert.equal(detras, es.length); else if (orden === "mezcla") assert.equal(detras, Math.floor(es.length / 2), "mitad con el sujeto detrás"); else assert.equal(detras, 0);
}

/** palabra.plural lo usa también: bancoNumeros(). */
export { bancoNumeros };

export default {
  "gram.nombre"(act, tam) {
    assert.ok(sesion.curso >= 2, "gram.nombre es de 2.º"); bancos();
    if (act.params.tarea === "colectivo") return colectivo(act, tam);
    const es = act.ejercicios, rodea = act.params.tarea !== "clasifica", comunes = new Set(COMUNES), propios = new Set(PROPIOS.map((x) => x[0]));
    if (rodea) {
      cuantos(es, tam === "media" ? 4 : 8);
      const todas = es.flatMap((e) => e.datos.palabras); unaVez(todas, "ficha");
      for (const e of es) {
        const ps = e.datos.palabras, r = e.solucion.rodea; assert.equal(ps.length, 6); assert.deepEqual(e.solucion.huecos, []);
        const nombres = ps.flatMap((w, j) => (comunes.has(w) || propios.has(w) ? [j] : []));
        ps.forEach((w) => assert.ok(comunes.has(w) || propios.has(w) || VERBOS_INF.includes(w) || ADJETIVOS.includes(w), `«${w}» no está en ningún banco`));
        assert.deepEqual(r, nombres, "se rodean los nombres y solo ellos");
        assert.ok(r.length >= 3 && r.length <= 4 && ps.filter((w) => propios.has(w)).length >= 1, "3 o 4 nombres, con algún propio");
        assert.ok(ps.some((w) => VERBOS_INF.includes(w)) && ps.some((w) => ADJETIVOS.includes(w)), "algún verbo y algún adjetivo");
      }
    } else {
      cuantos(es, tam === "media" ? 6 : 12); unaVez(es.map((e) => e.datos.palabra), "ficha");
      assert.equal(es.filter((e) => propios.has(e.datos.palabra)).length, Math.floor(es.length / 2), "mitad de propios");
      for (const e of es) {
        const w = e.datos.palabra; assert.deepEqual(e.datos.opciones, ["común", "propio"]); assert.deepEqual(e.solucion.huecos, []);
        assert.ok(comunes.has(w) !== propios.has(w), `«${w}»`); assert.deepEqual(e.solucion.rodea, [propios.has(w) ? 1 : 0]);
      }
    }
  },

  "gram.genero"(act, tam) {
    assert.ok(sesion.curso >= 2, "gram.genero es de 2.º");
    if (act.params.tarea === "numero") { assert.ok(sesion.curso >= 3, "«numero» es de 3.º"); return numero(act, tam); }
    const es = act.ejercicios, p = act.params, dis = p.pares === "distintas", fem = p.sentido !== "masculino", banco = dis ? DISTINTAS : REGULARES;
    assert.deepEqual(DISTINTAS, PARES_DISTINTAS, "parejas distintas");
    unaVez(REGULARES.flat(), "REGULARES"); unaVez(DISTINTAS.flat(), "DISTINTAS"); assert.equal(new Set([...REGULARES.flat(), ...DISTINTAS.flat()]).size, REGULARES.length * 2 + DISTINTAS.length * 2, "una palabra en las dos listas");
    for (const [m, f] of REGULARES) assert.equal(f, femRegular(m), `«${m}» → «${f}» no es regular`);
    cuantos(es, dis ? (tam === "media" ? 4 : 8) : (tam === "media" ? 6 : 12));
    const dadas = es.map((e) => e.datos.de); unaVez(dadas, "ficha");
    for (const e of es) {
      const d = e.datos, [art, ...resto] = d.de.split(" "), pal = resto.join(" "), r = e.solucion.huecos;
      assert.equal(r.length, 1); assert.deepEqual(Object.keys(d).sort(), ["art", "de", "sentido"]);
      const par = banco.find(([m, f]) => (fem ? m === pal : f === pal)); assert.ok(par, `«${pal}» no está en el banco`);
      if (fem) { assert.equal(art, "el"); assert.equal(d.art, "la"); assert.equal(r[0], par[1]); } else { assert.equal(art, "la"); assert.equal(d.art, "el"); assert.equal(r[0], par[0]); }
      assert.equal(d.sentido, fem ? "femenino" : "masculino");
      if (!dis && fem) assert.equal(r[0], femRegular(pal), "femenino regular");
    }
  },

  "gram.adjetivo"(act, tam) {
    assert.ok(sesion.curso >= 2, "gram.adjetivo es de 2.º"); nombresBanco();
    if (["larga", "une", "escribe"].includes(act.params.tarea)) { assert.ok(sesion.curso >= 3, "tarea de 3.º"); return adjetivo3(act, tam); }
    const es = act.ejercicios, rodea = act.params.tarea !== "concuerda";
    cuantos(es, tam === "media" ? 4 : 8);
    if (rodea) {
      frases(FRASES_ADJETIVO, (w) => ADJ_SET.has(w), ADJ_SET, "FRASES_ADJETIVO");
      unaVez(es.map((e) => e.datos.palabras.join(" ")), "frases repetidas");
      for (const e of es) {
        const ps = e.datos.palabras, f = FRASES_ADJETIVO.find((x) => partirFrase(x).palabras.join(" ") === ps.join(" ")); assert.ok(f, "frase fuera del banco");
        assert.deepEqual(e.solucion.rodea, [partirFrase(f).k]); assert.deepEqual(e.solucion.huecos, []);
        // el adjetivo de la frase no es la forma de ninguna otra palabra de la frase
        ps.forEach((w, j) => { if (j !== e.solucion.rodea[0]) assert.ok(!ADJ_SET.has(limpia(w)), `«${w}» también es adjetivo`); });
      }
    } else {
      unicos(es, (e) => e.datos.texto.split(" ")[1], "nombres repetidos");
      for (const e of es) {
        const [art, nom, hueco] = e.datos.texto.split(" "), ops = e.datos.opciones; assert.equal(hueco, "____"); assert.equal(ops.length, 3); assert.equal(new Set(ops).size, 3);
        const a = ART.get(art), n = NG.get(nom); assert.ok(a && n && a.g === n.g && a.n === n.n, `«${art} ${nom}»: artículo y nombre no concuerdan`);
        const fs = ops.map((o) => ADJ_FORMA.get(o)); fs.forEach((f) => assert.ok(f, "opción fuera del banco")); assert.equal(new Set(fs.map((f) => f.a)).size, 1, "las tres opciones son del mismo adjetivo");
        const buenas = fs.flatMap((f, j) => (f.g === n.g && f.n === n.n ? [j] : []));
        assert.deepEqual(buenas, e.solucion.rodea, "una sola opción concuerda, y es la rodeada"); assert.deepEqual(e.solucion.huecos, []);
      }
      unicos(es, (e) => ADJ_FORMA.get(e.datos.opciones[0]).a, "adjetivos repetidos");
    }
  },

  "gram.verbo"(act, tam) {
    assert.ok(sesion.curso >= 2, "gram.verbo es de 2.º"); tablaVerbos();
    if (["infinitivo", "conjugacion", "persona"].includes(act.params.tarea) || (act.params.tarea === "tiempo" && act.params.personas === "todas")) { assert.ok(sesion.curso >= 3, "tarea de 3.º"); tablaVerbosP(); return verbo3(act, tam); }
    const es = act.ejercicios, p = act.params;
    cuantos(es, tam === "media" ? 4 : 8);
    if (p.tarea !== "tiempo") {
      frases(FRASES_VERBO, (w) => MARCADOS_VERBO.includes(w), VERBO_SET, "FRASES_VERBO");
      unaVez(es.map((e) => e.datos.palabras.join(" ")), "frases repetidas");
      for (const e of es) {
        const ps = e.datos.palabras, f = FRASES_VERBO.find((x) => partirFrase(x).palabras.join(" ") === ps.join(" ")); assert.ok(f, "frase fuera del banco");
        assert.deepEqual(e.solucion.rodea, [partirFrase(f).k]); assert.deepEqual(e.solucion.huecos, []);
      }
    } else {
      const infs = es.map((e) => (e.datos.verbo ?? /\((.+)\)$/.exec(e.datos.texto)[1])); unaVez(infs, "verbos repetidos");
      assert.ok(!(infs.includes("ser") && infs.includes("ir")), "«ser» e «ir» juntos (los dos hacen «fui»)");
      const cuenta = { Ayer: 0, Hoy: 0, Mañana: 0 };
      for (const e of es) {
        const d = e.datos, inf = d.verbo ?? /\((.+)\)$/.exec(d.texto)[1], tiempo = d.tiempo ?? d.texto.split(" ")[0], v = IRREGULARES[inf] || regular(inf);
        assert.ok(VERBOS.some((x) => x[0] === inf), `«${inf}» fuera de la tabla`); cuenta[tiempo]++;
        const buena = v[{ Ayer: 0, Hoy: 1, Mañana: 2 }[tiempo]];
        if (p.respuesta === "escribe") { assert.deepEqual(Object.keys(d).sort(), ["tiempo", "verbo"]); assert.deepEqual(e.solucion.huecos, [buena]); }
        else {
          assert.equal(d.texto, `${tiempo} yo ____ (${inf})`); assert.deepEqual([...d.opciones].sort(), [...v].sort(), "las tres formas del mismo verbo");
          assert.deepEqual(e.solucion.rodea, [d.opciones.indexOf(buena)]); assert.deepEqual(e.solucion.huecos, []);
          assert.equal(d.opciones.filter((o) => o === buena).length, 1, "una sola forma vale");
        }
      }
      const c = Object.values(cuenta); assert.ok(Math.max(...c) - Math.min(...c) <= 1, "tiempos repartidos: " + JSON.stringify(cuenta));
    }
  },

  "gram.determinante"(act, tam) { assert.ok(sesion.curso >= 3, "gram.determinante es de 3.º"); determinante(act, tam); },
  "gram.pronombre"(act, tam) { assert.ok(sesion.curso >= 3, "gram.pronombre es de 3.º"); pronombre(act, tam); },
  "gram.oracion"(act, tam) { assert.ok(sesion.curso >= 3, "gram.oracion es de 3.º"); oracion(act, tam); },

  "gram.concordancia"(act, tam) {
    assert.ok(sesion.curso >= 2, "gram.concordancia es de 2.º"); nombresBanco();
    const es = act.ejercicios, p = act.params, clases = es.map((e) => e.datos.clase);
    cuantos(es, tam === "media" ? 4 : 8);
    if (p.clase) assert.ok(clases.every((c) => c === p.clase)); else { const c = ["articulo", "adjetivo", "verbo"].map((k) => clases.filter((x) => x === k).length); assert.ok(Math.max(...c) - Math.min(...c) <= 1, "mezcla repartida: " + c); }
    const nombres = [];
    for (const e of es) {
      const { clase, opciones: ops } = e.datos; assert.equal(ops.length, 2); assert.notEqual(ops[0], ops[1]); assert.deepEqual(e.solucion.huecos, []);
      // una opción concuerda y la otra no, comprobado con las tablas de nombres, artículos y adjetivos
      const bien = ops.map((o) => {
        const ps = o.split(" ");
        if (clase === "articulo") { const a = ART.get(ps[0]), n = NG.get(ps[1]); nombres.push(n.sg); return ps.length === 2 && a.g === n.g && a.n === n.n; }
        if (clase === "adjetivo") { const n = NG.get(ps[0]), a = ADJ_FORMA.get(ps[1]); nombres.push(n.sg); return ps.length === 2 && a.g === n.g && a.n === n.n; }
        const a = ART.get(ps[0]), n = NG.get(ps[1]), v = VERBOS_3.find((x) => x.includes(ps[2])); nombres.push(n.sg);
        assert.ok(ps.length === 3 && ANIMADOS.includes(n.sg) && a.g === n.g && a.n === n.n, `«${o}»: sujeto mal formado`);
        return v[a.n === "s" ? 0 : 1] === ps[2];
      });
      assert.equal(bien.filter(Boolean).length, 1, `«${ops.join("» y «")}»: ${bien.filter(Boolean).length} opciones concuerdan`);
      assert.deepEqual(e.solucion.rodea, [bien.indexOf(true)]);
      if (clase === "articulo") { const [a, b] = ops.map((o) => o.split(" ")); assert.ok(a[0] !== b[0] || a[1] !== b[1]); }
    }
    unaVez(nombres.filter((_, i) => i % 2 === 0), "nombres repetidos");
  },
};
