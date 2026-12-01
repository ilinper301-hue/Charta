// Charta · invariantes de frase.amplia y frase.pregunta (Lengua 2.º, lote 5; ver tests/invariantes.js).
// Corrección abierta: el ejemplo solo sale en pantalla (en rojo), nunca en el papel. Los bancos de _frase2.js se comprueban aparte de los tipos.
import assert from "node:assert/strict";
import { unicos, cuantos } from "./_ayuda.js";
import { sesion } from "./_lengua.js";
import { AMPLIA, PISTAS, PREGUNTAS, pistasDe, cortaDe, alargada, inicioDe } from "../../src/tipos/_frase2.js";
import { filasDe, CAP_MM, mmDe } from "../../src/tipos/_escritura.js";
import { render } from "../../src/render/actividad.js";

const unaVez = (lista, q) => assert.equal(new Set(lista).size, lista.length, `${q}: repetidos`);
const esc = (t) => t.replace(/&/g, "&amp;");
const INTERROG = /^¿(Qué|Quién|Dónde|Cuándo|Cuántos|Cuántas|Cómo)( |\?)/;
const FEMENINOS = new Set(["hermanas", "galletas"]);   // nombres femeninos del banco tras «Cuánt-» (copia hecha a mano)

/** Solo se imprime lo del alumno: el ejemplo (rojo) solo sale en la solución, una vez. */
function soloEnPantalla(act, textos) {
  const papel = render(act, "papel").svg, sol = render(act, "solucion").svg;
  for (const t of textos) {
    assert.ok(!papel.includes(`>${esc(t)}</text>`), `«${t}» se imprime en el papel`);
    assert.equal(sol.split(`>${esc(t)}</text>`).length - 1, 1, `«${t}» no sale una vez en la solución`);
  }
}
const renglonesOk = (act, tam) => {
  const n = act.ejercicios.length, total = Math.floor((CAP_MM[tam] - n * 11) / (3 * mmDe(act.params)) + 1e-9);
  assert.equal(act.ejercicios.reduce((t, e) => t + e.datos.filas, 0), total, "los renglones no llenan la página");
  act.ejercicios.forEach((e) => assert.ok(Number.isInteger(e.datos.filas) && e.datos.filas >= 1, "sin renglón"));
  assert.ok(filasDe(tam, mmDe(act.params)) >= total);
};

/** Banco de frases: cada pista da un ejemplo que usa solo lo pedido; sujeto y verbo concuerdan en número (copia hecha a mano de las terminaciones). */
function bancoAmplia() {
  unaVez(AMPLIA.map(cortaDe), "AMPLIA");
  assert.ok(AMPLIA.length >= 28, "banco de frases corto");
  for (const x of AMPLIA) {
    const q = cortaDe(x), plural = /^(Los|Las)\b/.test(x.s);
    assert.match(x.s, /^(El|La|Los|Las|Mi) [a-záéíóúñ]+$/, `${q}: sujeto`); assert.match(x.v, /^[a-záéíóúñ]+$/, `${q}: verbo`);
    assert.equal(/n$/.test(x.v), plural, `${q}: el verbo no concuerda en número con el sujeto`);
    assert.ok(x.ad && x.lu && x.cu, `${q}: faltan cómo es, dónde o cuándo`);
    // el adjetivo concuerda: plural en -s; femenino en -a / masculino en -o salvo los de una sola forma (tabla a mano)
    assert.equal(/s$/.test(x.ad), plural, `${q}: «${x.ad}» no concuerda en número`);
    const fem = /^(La|Las)\b/.test(x.s) || /^Mi (madre)$/.test(x.s);
    if (/[oa]s?$/.test(x.ad)) assert.equal(/as?$/.test(x.ad), fem, `${q}: «${x.ad}» no concuerda en género`);
    assert.ok(!/[.,;¿?]/.test(x.ad + x.lu + x.cu + (x.qu ?? "")), `${q}: signos sueltos`);
    // un complemento no se repite dentro de otro
    for (const [a, b] of [[x.ad, x.lu], [x.lu, x.cu]]) assert.ok(!a.includes(b) && !b.includes(a), `${q}: «${a}» y «${b}» se solapan`);
    for (const k of pistasDe(x)) { const t = alargada(x, [k]); assert.ok(t.length <= 46, `«${t}» es muy larga`); assert.match(t, /^[A-ZÁÉÍÓÚÑ]/); }
    const todo = alargada(x, pistasDe(x)); assert.ok(todo.endsWith(".") && !todo.includes("  "));
  }
}

/** Banco de preguntas: ¿ … ? con el interrogativo con tilde, 2.ª persona, Cuántos/as concordado y la respuesta sin signos. */
function bancoPregunta() {
  assert.ok(PREGUNTAS.length >= 28, "banco de preguntas corto");
  unaVez(PREGUNTAS.map((x) => x[0]), "respuestas"); unaVez(PREGUNTAS.map((x) => x[1]), "preguntas");
  const por = {};
  for (const [r, q] of PREGUNTAS) {
    assert.match(r, /^[A-ZÁÉÍÓÚÑ][^¿?¡!]*\.$/, `«${r}»: la respuesta es «Mayúscula… punto.»`);
    assert.match(q, INTERROG, `«${q}»: interrogativo sin tilde o mal escrito`); assert.ok(q.startsWith("¿") && q.endsWith("?") && !/[¿?]/.test(q.slice(1, -1)), `«${q}»: signos`);
    assert.ok(!/\b(mi|mis|me|yo|tengo|soy|voy|estoy|vivo)\b/i.test(q), `«${q}»: no está en 2.ª persona`);
    const m = q.match(/^¿(Cuántos|Cuántas) ([a-záéíóúñ]+)/);
    if (m) assert.equal(m[1] === "Cuántas", FEMENINOS.has(m[2]), `«${q}»: «${m[1]}» no concuerda con «${m[2]}»`);
    assert.equal(inicioDe(q), q.split(" ")[0]); assert.ok(!inicioDe(q).endsWith("?"), `«${q}»: el inicio incluye el cierre`);
    const k = inicioDe(q).replace(/[¿]/g, "").replace(/s$/, "").replace(/a$/, "o"); por[k] = (por[k] || 0) + 1;
  }
  assert.ok(Object.keys(por).length >= 6, "faltan interrogativos: " + JSON.stringify(por));
}

export default {
  "frase.amplia"(act, tam) {
    assert.ok(sesion.curso >= 2, "frase.amplia es de 2.º"); bancoAmplia();
    const es = act.ejercicios, p = act.params, n = tam === "media" ? 3 : 6;
    cuantos(es, n); unicos(es, (e) => e.datos.corta, "frases repetidas"); renglonesOk(act, tam);
    const ETI = Object.fromEntries(Object.entries(PISTAS).map(([k, v]) => [v, k]));
    for (const e of es) {
      const { corta, pistas } = e.datos, [ej] = e.solucion.huecos, x = AMPLIA.find((a) => cortaDe(a) === corta);
      assert.ok(x, `«${corta}» no es del banco`); assert.deepEqual(Object.keys(e.solucion), ["huecos"]); assert.equal(e.solucion.huecos.length, 1);
      const ks = pistas.map((t) => ETI[t]); assert.ok(ks.every(Boolean), "pista desconocida");
      assert.equal(ks.length, p.pistas === "mezcla" ? 2 : 1, "nº de pistas"); unaVez(ks, "pistas del ejercicio");
      if (p.pistas !== "mezcla") assert.deepEqual(ks, [p.pistas ?? "como"]);
      ks.forEach((k) => assert.ok(pistasDe(x).includes(k), `«${corta}» no admite ${PISTAS[k]}`));
      assert.equal(ej, alargada(x, ks), "el ejemplo no usa exactamente las pistas pedidas");
      // y nada más: ningún complemento de una pista no pedida
      for (const [k, v] of [["como", x.ad], ["que", x.qu], ["donde", x.lu], ["cuando", x.cu]]) if (v && !ks.includes(k)) assert.ok(!ej.includes(v), `«${ej}» lleva «${v}» sin pedirlo`);
      assert.ok(ej.length > corta.length && ej.startsWith(x.s) && ej.endsWith("."), "el ejemplo no alarga la frase");
    }
    soloEnPantalla(act, es.map((e) => e.solucion.huecos[0]));
  },

  "frase.pregunta"(act, tam) {
    assert.ok(sesion.curso >= 2, "frase.pregunta es de 2.º"); bancoPregunta();
    const es = act.ejercicios, p = act.params, n = tam === "media" ? 3 : 6, sin = p.ayuda === "sin";
    cuantos(es, n); unicos(es, (e) => e.datos.respuesta, "respuestas repetidas"); unicos(es, (e) => e.solucion.huecos[0], "preguntas repetidas"); renglonesOk(act, tam);
    for (const e of es) {
      const { respuesta, inicio } = e.datos, [q] = e.solucion.huecos, par = PREGUNTAS.find((x) => x[0] === respuesta);
      assert.ok(par, `«${respuesta}» no es del banco`); assert.equal(q, par[1]); assert.deepEqual(Object.keys(e.solucion), ["huecos"]); assert.equal(e.solucion.huecos.length, 1);
      assert.match(q, INTERROG); assert.ok(q.startsWith("¿") && q.endsWith("?"));
      if (sin) assert.equal(inicio, null); else { assert.equal(inicio, q.split(" ")[0]); assert.ok(q.startsWith(inicio + " ")); }
    }
    const qs = es.map((e) => e.solucion.huecos[0]);
    soloEnPantalla(act, qs);
    if (!sin) { const papel = render(act, "papel").svg; for (const e of es) assert.ok(papel.includes(`>${esc(e.datos.inicio)}</text>`), `«${e.datos.inicio}» no se ve en la ficha`); }
  },
};
