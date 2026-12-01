// Charta · invariantes de la familia «gram» (Lengua 2.º, lote 4; ver tests/invariantes.js).
// Cada ejercicio tiene UNA sola respuesta válida, comprobada aparte de los tipos: contra las reglas de la lengua (género, concordancia, conjugación regular),
// contra el léxico (una sola palabra de cada clase en las frases) y contra copias hechas a mano en este archivo (verbos irregulares, parejas distintas).
import assert from "node:assert/strict";
import { unicos, cuantos } from "./_ayuda.js";
import { sesion } from "./_lengua.js";
import { LEXICO } from "../../src/lengua/lexico.js";
import { plural, sinTildes } from "../../src/lengua/reglas.js";
import {
  COMUNES, PROPIOS, VERBOS_INF, ADJETIVOS, REGULARES, DISTINTAS, NOMBRES_GN, ANIMADOS, ADJETIVOS_O, FRASES_ADJETIVO, FRASES_VERBO, VERBOS, VERBOS_3, ARTICULOS, formasAdj, partirFrase,
} from "../../src/tipos/_gram.js";

const limpia = (w) => w.toLowerCase().replace(/[.,;:¿?¡!]/g, "");
const LEX = new Map(LEXICO.map((e) => [e.p, e]));
const unaVez = (lista, q) => assert.equal(new Set(lista).size, lista.length, `${q}: palabras repetidas`);

// Adjetivos del léxico (con sus cuatro formas) y verbos del léxico (infinitivo, 3.ª persona y su plural): una frase no puede llevar otro que el marcado.
const formas = (a) => (/o$/.test(a) ? formasAdj(a) : /e$/.test(a) ? [a, a + "s"] : [a]);
// Los adjetivos marcados en las frases (copia hecha a mano, aparte del banco) y otros que no pueden aparecer sin marcar.
const COLORES_Y_OTROS = ["grande", "negro", "pequeño", "alto", "rico", "simpático", "nuevo", "rojo", "cansado", "redondo", "rápido", "lento", "alegre", "amarillo", "blanco", "tranquilo", "fresco", "frío", "caliente",
  "feliz", "largo", "viejo", "valiente", "pesado", "lleno", "dulce", "gordo", "bonito", "contento", "gris", "ancho", "azul", "estrecho", "amable", "fuerte", "marrón", "listo", "verde", "travieso", "enorme", "divertido", "mono", "bueno", "malo", "feo", "sucio"];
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

export default {
  "gram.nombre"(act, tam) {
    assert.ok(sesion.curso >= 2, "gram.nombre es de 2.º"); bancos();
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
