// Charta · invariantes de la familia «escritura» (Lengua 1.º, bloque 8; ver tests/invariantes.js).
// Todo lo que escribe el alumno (modelos, palabras, frases, comienzos) tiene letra de trazo y cabe en una línea de la pauta; el nº de renglones de cada ficha
// cabe en el panel (tabla conservadora filasDe) y llena la página; no hay repeticiones; se respetan las opciones; la lista del dictado va solo en `solucion`
// (y no sale en el SVG del papel, sí en el de la solución); la corrección de los demás tipos está vacía.
import assert from "node:assert/strict";
import { unicos, cuantos } from "./_ayuda.js";
import { enCaso, palabraValida, PALABRAS, sesion } from "./_lengua.js";
import { analiza } from "./frase.js";
import { llevaLetra, sinTildes, REGLAS_ORTO_2, REGLAS_ORTO_3 } from "../../src/lengua/reglas.js";
import { hayTrazo, trazoACurvas } from "../../src/lengua/trazos.js";
import { LEXICO } from "../../src/lengua/lexico.js";
import { frasePorId as frasePorIdCurso } from "../../src/tipos/_frase.js";
import { conCurso } from "../../src/lengua/vistas.js";
import { hayEscolar } from "../../src/lengua/escolar_dibujo.js";
import { FAMILIAS_TRAZO, filasDe, cabeEnLinea, CAP_MM, ETIQUETA_MM } from "../../src/tipos/_escritura.js";
import { renglonesDictado } from "../../src/tipos/escritura.dictado.js";
import { TEMAS } from "../../src/tipos/escritura.libre.js";
import { textoLetra } from "../../src/tipos/escritura.letra.js";
import { huecosBuenos } from "../../src/tipos/orto.elige.js";
import { GUION, cajaMm, filasDescribe } from "../../src/tipos/escritura.describe.js";
import { PARTES, filasCuento } from "../../src/tipos/escritura.cuento.js";
import { TITULOS, FILAS, cajaDe, lineasNota } from "../../src/tipos/escritura.nota.js";
import { render } from "../../src/render/actividad.js";

/** El banco de frases depende del curso de la actividad (desde 2.º, también las de 6 a 8 palabras). */
const frasePorId = (id) => conCurso(sesion.curso, () => frasePorIdCurso(id));
const mmDe = (a) => a.params.pauta ?? 5;
const sinCorreccion = (es) => es.forEach((e) => assert.deepEqual(e.solucion.huecos, [], "este tipo no tiene corrección"));
const trazable = (t, q = "texto", g = null) => assert.ok([...t].every(g === "escolar" ? hayEscolar : hayTrazo), `${q}: «${t}» tiene un carácter sin letra ${g === "escolar" ? "escolar" : "de trazo"}`);
const palabrasDe = (f) => f.toLowerCase().replace(/\.$/, "").split(" ");
/** Renglones totales de los bloques: caben en el panel (filasDe) y llenan la página. */
function renglonesOk(a, tam, guiadas, libres) {
  const total = a.ejercicios.reduce((t, e, i) => t + guiadas(e, i) + e.datos.libres, 0), N = filasDe(tam, mmDe(a));
  a.ejercicios.forEach((e) => assert.ok(Number.isInteger(e.datos.libres) && e.datos.libres >= 1, "no queda ningún renglón libre"));
  assert.ok(total <= N, `${total} renglones no caben (máximo ${N})`);
  assert.equal(total, N, "la página no se llena");
}
/** Puntos (muestreados) de un trazo, para comprobar que no se sale de la pauta. */
function muestras(cmds) {
  const pts = []; let q = null;
  for (const [k, ...v] of cmds) {
    if (k === "C") for (let t = 0.1; t <= 1.0001; t += 0.1) {
      const u = 1 - t, b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t], P = [q, [v[0], v[1]], [v[2], v[3]], [v[4], v[5]]];
      pts.push([0, 1].map((i) => b.reduce((s, bb, j) => s + bb * P[j][i], 0)));
    }
    q = [v.at(-2), v.at(-1)]; pts.push(q);
  }
  return pts;
}
let patronesVistos = false;
function comprobarPatrones() {
  if (patronesVistos) return; patronesVistos = true;
  for (const [f, { variantes }] of Object.entries(FAMILIAS_TRAZO)) {
    assert.ok(variantes.length >= 4, `${f}: menos de 4 variantes`);
    for (const [id, , patron] of variantes) {
      assert.ok(patron.paso > 0.5 && patron.paso < 4, `${f}.${id}: paso raro`);
      const trazos = patron.hacer(0, 4);
      assert.ok(trazos.length >= 1, `${f}.${id}: sin trazos`);
      for (const tr of trazos) for (const [, y] of muestras(trazoACurvas(tr).cmds)) assert.ok(y >= -0.8 - 1e-6 && y <= 1.8 + 1e-6, `${f}.${id}: se sale de la pauta (y = ${y})`);
      // las celdas siguen donde acabó la anterior: hacer(0, 4) = hacer(0, 2) + hacer(2, 4) en el mismo punto
      const x1 = Math.max(...trazos.flatMap((tr) => muestras(trazoACurvas(tr).cmds).map((q) => q[0])));
      assert.ok(x1 >= 3 * patron.paso * 0.7 && x1 <= 4 * patron.paso + 1, `${f}.${id}: 4 celdas miden ${x1}`);
    }
  }
}

export default {
  "escritura.trazos"(act, tam) {
    comprobarPatrones();
    const es = act.ejercicios, t = act.params.trazo;
    cuantos(es, tam === "media" ? 2 : 4);
    unicos(es, (e) => e.datos.familia + "." + e.datos.variante, "trazos repetidos");
    if (t) assert.ok(es.every((e) => e.datos.familia === t), "no son todos de la familia pedida");
    else unicos(es, (e) => e.datos.familia, "con «variados» cada bloque es de una familia distinta");
    for (const { datos: d } of es) {
      const v = FAMILIAS_TRAZO[d.familia]?.variantes.find((x) => x[0] === d.variante);
      assert.ok(v, `trazo desconocido ${d.familia}.${d.variante}`); assert.equal(d.nombre, v[1]);
    }
    sinCorreccion(es); renglonesOk(act, tam, () => 2);
  },

  "escritura.letra"(act, tam) {
    const es = act.ejercicios, p = act.params, caso = p.caso || null, N = filasDe(tam, mmDe(act)), pedidas = p.filas ?? 2;
    const B = es.length;
    for (const { datos: d } of es) {
      assert.match(d.letra, /^[a-zñ]$/); assert.equal(d.texto, textoLetra(d.letra, caso)); trazable(d.texto, "modelo", p.grafia);
      assert.ok(["sueltas", "juntas"].includes(d.forma));
      assert.ok(d.repaso >= 0 && d.repaso <= pedidas, "más repaso del pedido");
    }
    if (p.letra === "palabra") {
      cuantos(es, tam === "media" ? 2 : 4);
      const pal = act.enunciado.match(/«(.+?)»/)[1];
      assert.ok(PALABRAS.has(pal), `«${pal}» no está en el léxico`);
      assert.deepEqual(es.map((e) => e.datos.letra), [...new Set([...sinTildes(pal)])].slice(0, B), "las letras no son las de la palabra");
      unicos(es, (e) => e.datos.letra, "letras repetidas");
    } else {
      cuantos(es, tam === "media" ? 1 : 2);
      if (p.letra) assert.ok(es.every((e) => e.datos.letra === p.letra), "no es la letra pedida");
      unicos(es, (e) => e.datos.forma, "bloques repetidos");
    }
    assert.ok(es.every((e) => e.datos.repaso === Math.min(pedidas, Math.floor(N / B) - 2)), "filas de repaso: ni las pedidas ni las que caben");
    if (p.letra !== "palabra") assert.ok(es.every((e) => e.datos.repaso === pedidas), "no se respetan las filas de repaso");
    sinCorreccion(es); renglonesOk(act, tam, (e) => 1 + e.datos.repaso);
    assert.ok(es.every((e) => e.datos.libres >= 1));
  },

  "escritura.palabras"(act, tam) {
    const es = act.ejercicios, p = act.params;
    cuantos(es, tam === "media" ? 2 : 4);
    unicos(es, (e) => e.datos.palabra, "palabras repetidas");
    for (const { datos: d } of es) {
      const m = enCaso(d.palabra, p.caso, "palabra");
      palabraValida(m, { ...p, largo: null }, { largos: [1, 2, 3] }); trazable(d.palabra, "palabra", p.grafia);
      if (p.letra) assert.ok(llevaLetra(m, p.letra), `«${m}» no lleva la «${p.letra}»`);
      assert.ok(cabeEnLinea(d.palabra, tam, mmDe(act), p.grafia), `«${d.palabra}» no cabe en una línea`);
    }
    sinCorreccion(es); renglonesOk(act, tam, () => 2);
  },

  "escritura.frase"(act, tam) {
    const es = act.ejercicios, p = act.params;
    if (p.copia === "texto") {   // 2.º, lote 7: «Copia el texto»
      assert.ok(sesion.curso >= 2, "«Copia el texto» es de 2.º");
      const n = tam === "media" ? 1 : 2, N = filasDe(tam, mmDe(act)), k = Math.min(4, Math.max(3, Math.floor(N / (2 * n))));
      cuantos(es, n); unicos(es.flatMap((e) => e.datos.frases), (t) => t, "frases repetidas");
      for (const { datos: d } of es) {
        assert.deepEqual(Object.keys(d), ["frases", "libres"]); assert.equal(d.frases.length, k, "frases por texto");
        assert.ok(d.libres >= k, "menos renglones libres que frases");
        for (const fr of d.frases) {
          assert.match(fr, /^[A-ZÁÉÍÓÚÑ][A-Za-záéíóúüñÁÉÍÓÚÑ ]+\.$/, "no es «Mayúscula… punto.»"); trazable(fr, "frase", p.grafia);
          assert.ok(cabeEnLinea(fr, tam, mmDe(act), p.grafia), `«${fr}» no cabe en una línea`);
        }
      }
      assert.equal(es.reduce((t, e) => t + e.datos.frases.length + e.datos.libres, 0), N, "la página no se llena");
      sinCorreccion(es); return;
    }
    cuantos(es, tam === "media" ? 2 : 4);
    unicos(es, (e) => e.datos.frase, "frases repetidas");
    for (const { datos: d } of es) {
      assert.match(d.frase, /^[A-ZÁÉÍÓÚÑ][A-Za-záéíóúüñÁÉÍÓÚÑ ]+\.$/, "no es «Mayúscula… punto.»"); trazable(d.frase, "frase", p.grafia);
      const ws = palabrasDe(d.frase); analiza(ws); assert.ok(frasePorId(ws.join(" ")), `«${d.frase}» no es una frase del banco`);
      if (Number.isInteger(p.palabras)) assert.equal(ws.length, p.palabras, "palabras de la frase");
      else if (p.palabras === "v2") assert.ok(sesion.curso >= 2 && ws.length >= 4 && ws.length <= 8, "palabras de la frase (v2: 4 a 8)");
      else if (p.palabras === "v3") assert.ok(sesion.curso >= 3 && ws.length >= 5 && ws.length <= 10, "palabras de la frase (v3: 5 a 10)");
      else assert.ok(ws.length >= 3 && ws.length <= 5);
      assert.ok(cabeEnLinea(d.frase, tam, mmDe(act), p.grafia), `«${d.frase}» no cabe en una línea`);
    }
    sinCorreccion(es); renglonesOk(act, tam, () => 2);
  },

  // Miro y escribo (petición de Iván, 12-11-2026): palabras dibujables de 3 a 6 letras, letras desordenadas, palabra solo en `solucion` (no se imprime).
  "escritura.ordena"(act, tam) {
    const es = act.ejercicios, p = act.params, ent = new Map(LEXICO.map((x) => [x.p, x]));
    cuantos(es, tam === "media" ? 4 : 8);
    unicos(es, (e) => e.datos.palabra.toLowerCase(), "palabras repetidas");
    for (const e of es) {
      const { letras, palabra } = e.datos, m = palabra.toLowerCase();
      assert.deepEqual(Object.keys(e.datos), ["letras", "palabra"]); assert.deepEqual(e.solucion, { huecos: [palabra] }, "la solución es la palabra");
      assert.equal(palabra, p.caso === "mayus" ? m.toUpperCase() : m, "caso de la palabra");
      palabraValida(m, { ...p, largo: null, caso: null }, { maxLetras: 9 });
      assert.ok(ent.get(m).d && ent.get(m).c === "n", `«${m}» no es un nombre dibujable`);
      const cas = m.match(/qu|ch|ll|rr|gu(?=[eiéí])|./g);
      assert.ok(cas.length >= 3 && cas.length <= 6, "3 a 6 casillas"); if (Number.isInteger(p.letras)) assert.equal(cas.length, p.letras);
      assert.ok(!/[áéíóúü]/.test(m), `«${m}»: tilde`);
      assert.deepEqual(letras.map((l) => l.toLowerCase()).sort(), [...cas].sort(), "las casillas no son las de la palabra (qu, ch, ll, rr y gu juntas)");
      if (p.obligatorias) assert.ok([...p.obligatorias].some((o) => m.includes(o)), `«${m}» no lleva la obligatoria`);
      assert.notEqual(letras.join("").toLowerCase(), m, "letras ya ordenadas");
      if (p.caso === "mayus") letras.forEach((l) => assert.equal(l, l.toUpperCase()));
    }
    // la palabra solo sale en el SVG de la solución (una vez cada una, en rojo); en el papel no se imprime
    const papel = render(act, "papel").svg, sol = render(act, "solucion").svg;
    // con letra escolar la palabra de la solución es un relleno rojo (path), no un <text>: la solución tiene tantos rellenos rojos más como palabras
    if (p.grafia === "escolar") assert.equal((sol.match(/<path d="[^"]*" fill="#C62828"/g) || []).length - (papel.match(/<path d="[^"]*" fill="#C62828"/g) || []).length, es.length, "la solución no lleva una palabra roja por ejercicio");
    for (const e of es) {
      assert.ok(!papel.includes(`>${e.datos.palabra}</text>`), `«${e.datos.palabra}» se imprime en el papel`);
      if (p.grafia !== "escolar") assert.ok(sol.includes(`>${e.datos.palabra}</text>`), `«${e.datos.palabra}» no sale en la solución`);
    }
  },

  "escritura.dictado"(act, tam) {
    const es = act.ejercicios, p = act.params, frases = p.modo === "frases", lista = es.map((e) => e.solucion.huecos[0]);
    cuantos(es, renglonesDictado(p, tam));
    assert.ok(es.length >= 3 && es.length <= 10);
    assert.ok(filasDe(tam, mmDe(act)) >= es.length, "los renglones no caben");
    es.forEach((e, i) => {
      assert.deepEqual(e.datos, { numero: i + 1, modo: frases ? "frases" : "palabras" }, "los datos solo llevan el número de renglón");
      assert.equal(e.solucion.huecos.length, 1); assert.equal(typeof lista[i], "string");
    });
    unicos(lista, (t) => t, "dictado repetido"); trazable(lista.join(" "), "dictado");
    for (const t of lista) {
      if (frases) { assert.match(t, /^[A-ZÁÉÍÓÚÑ][A-Za-záéíóúüñÁÉÍÓÚÑ ]+\.$/); const ws = palabrasDe(t); analiza(ws); assert.ok(frasePorId(ws.join(" ")), `«${t}» no es del banco`); if (p.letra) assert.ok(llevaLetra(ws.join(""), p.letra), `«${t}» no lleva la «${p.letra}»`); }
      else { palabraValida(t, { ...p, largo: null, caso: null, ...(p.regla && { tipo: "mixtas" }) }, { largos: [1, 2, 3, 4] }); if (p.letra) assert.ok(llevaLetra(t, p.letra), `«${t}» no lleva la «${p.letra}»`); }
    }
    if (p.regla) {   // 2.º, lote 7: todo lo dictado lleva la regla
      assert.ok(sesion.curso >= (REGLAS_ORTO_3.includes(p.regla) && !REGLAS_ORTO_2.includes(p.regla) ? 3 : 2), "la regla es de 2.º o de 3.º (lote 3)");
      for (const t of lista) assert.ok(palabrasDe(t).some((w) => huecosBuenos(w, p.regla).length), `«${t}» no lleva la regla «${p.regla}»`);
    }
    // la lista no se imprime: ni en los datos, ni en el SVG del papel; sí en el de la solución (una vez cada una, en rojo)
    const papel = render(act, "papel").svg, sol = render(act, "solucion").svg, esc = (t) => t.replace(/&/g, "&amp;");
    for (const t of lista) {
      assert.ok(!papel.includes(`>${esc(t)}</text>`), `«${t}» se imprime en el papel`);
      assert.equal(sol.split(`>${esc(t)}</text>`).length - 1, 1, `«${t}» no sale una vez en la solución`);
    }
  },

  "escritura.libre"(act, tam) {
    const es = act.ejercicios, p = act.params, tema = p.inicio === "tema", n = tam === "media" ? 2 : 4;
    cuantos(es, n);
    unicos(es, (e) => e.datos.pregunta, "preguntas repetidas");
    const total = Math.floor((CAP_MM[tam] - n * ETIQUETA_MM) / (3 * mmDe(act)) + 1e-9);
    assert.equal(es.reduce((t, e) => t + e.datos.filas, 0), total, "los renglones no llenan la página");
    for (const { datos: d, solucion: s } of es) {
      assert.ok(Number.isInteger(d.filas) && d.filas >= 2, "menos de 2 renglones"); assert.deepEqual(s, { huecos: [] }); assert.equal(typeof d.ejemplo, "string");
      if (tema) { assert.equal(d.inicio, null); assert.ok(TEMAS.some(([t, q, e]) => d.pregunta === `${t}: ${q}` && d.ejemplo === e), "tema desconocido"); }
      else {
        assert.match(d.inicio, /^(El|La|Los|Las) [a-záéíóúüñ]+$/); trazable(d.inicio, "inicio", act.params.grafia);
        assert.ok(d.ejemplo.startsWith(d.inicio + " "), "el ejemplo no empieza por el comienzo"); const ws = palabrasDe(d.ejemplo); analiza(ws);
        assert.ok(frasePorId(ws.join(" ")), "el ejemplo no es una frase del banco");
        assert.match(d.pregunta, /^¿Qué hacen? (el|la|los|las) [a-záéíóúüñ]+\?$/); assert.equal(/^Los|^Las/.test(d.inicio), /hacen/.test(d.pregunta), "hace / hacen");
      }
    }
  },

  // ---------------------------------------------------------------- Lengua 2.º, lote 7 (corrección abierta: no hay nada rojo en la hoja)
  "escritura.describe"(act, tam) {
    assert.ok(sesion.curso >= 2, "escritura.describe es de 2.º"); assert.equal(tam, "completa");
    const es = act.ejercicios, [e] = es, n = act.params.preguntas === 2 ? 2 : 4, mm = mmDe(act);
    cuantos(es, 1); sinCorreccion(es); assert.deepEqual(Object.keys(e.datos), ["preguntas", "filas", "caja"]);
    assert.deepEqual(e.datos.preguntas, GUION.slice(0, n), "guion"); assert.equal(e.datos.caja, cajaMm(n)); assert.deepEqual(e.datos.filas, filasDescribe(n, mm));
    assert.ok(e.datos.filas.every((f) => Number.isInteger(f) && f >= 2), "menos de 2 renglones");
    assert.equal(e.datos.filas.reduce((a, b) => a + b, 0), Math.floor((CAP_MM.completa - cajaMm(n) - n * ETIQUETA_MM) / (3 * mm) + 1e-9), "los renglones no llenan la página");
    const papel = render(act, "papel").svg;
    for (const q of e.datos.preguntas) assert.equal(papel.split(`>${q}</text>`).length - 1, 1, `«${q}» no sale una vez`);
    assert.ok(papel.includes(">Pega aquí el dibujo</text>"), "falta el recuadro del dibujo");
  },

  "escritura.cuento"(act, tam) {
    assert.ok(sesion.curso >= 2, "escritura.cuento es de 2.º"); assert.equal(tam, "completa");
    const es = act.ejercicios, mm = mmDe(act);
    cuantos(es, 3); sinCorreccion(es);
    es.forEach((e, i) => {
      assert.deepEqual(Object.keys(e.datos), ["inicio", "filas"]); assert.equal(e.datos.inicio, PARTES[i]); assert.equal(e.datos.filas, filasCuento(mm)); assert.ok(e.datos.filas >= 2);
    });
    assert.ok(es.length * (ETIQUETA_MM + e0(es) * 3 * mm) <= CAP_MM.completa + 1e-6, "las partes no caben");
    const papel = render(act, "papel").svg;
    assert.equal(papel.split(">Pega aquí el dibujo</text>").length - 1, 3, "una viñeta por parte");
    for (const t of PARTES) assert.equal(papel.split(`>${t}</text>`).length - 1, 1, `«${t}» no sale una vez`);
  },

  "escritura.nota"(act, tam) {
    assert.ok(sesion.curso >= 2, "escritura.nota es de 2.º");
    const es = act.ejercicios, p = act.params, n = tam === "media" ? 1 : 2, mm = mmDe(act);
    cuantos(es, n); sinCorreccion(es); unicos(es, (e) => e.datos.titulo, "títulos repetidos");
    if (p.clase) assert.ok(es.every((e) => e.datos.clase === p.clase), "no son de la clase pedida");
    else { unicos(es, (e) => e.datos.clase, "con «variadas» cada tarjeta es de una clase distinta"); if (tam === "media") assert.ok(["nota", "invitacion"].includes(es[0].datos.clase)); }
    for (const { datos: d } of es) {
      assert.deepEqual(Object.keys(d), ["clase", "titulo", "lineas", "caja"]); assert.ok(TITULOS[d.clase].includes(d.titulo), "título del banco");
      assert.equal(d.lineas, lineasNota(d.clase, tam, mm)); assert.ok(d.lineas >= 2, "menos de 2 renglones de mensaje"); assert.equal(d.caja, cajaDe(d.clase, tam));
      assert.equal(FILAS[d.clase], { nota: 2, postal: 2, invitacion: 3 }[d.clase]);
    }
    const papel = render(act, "papel").svg, veces = (t) => papel.split(`>${t}</text>`).length - 1;
    for (const { datos: d } of es) assert.equal(veces(d.titulo), 1, `«${d.titulo}» no sale una vez`);
    for (const [r, f] of [["Para:", () => true], ["Mensaje:", () => true], ["De:", () => true], ["Día:", (d) => d.clase === "invitacion"], ["Lugar:", (d) => d.clase === "invitacion"], ["Pega aquí el dibujo", (d) => d.clase === "postal"]])
      assert.equal(veces(r), es.filter((e) => f(e.datos)).length, `«${r}»: veces en la hoja`);
  },
};
const e0 = (es) => es[0].datos.filas;
