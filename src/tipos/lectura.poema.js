// lectura.poema · Leo un poema (Lengua 3.º, lote 7; LENGUA_3.md, bloque 6; solo 3.º y solo página completa).
// datos:    { texto: [los versos, seguidos], estrofas: [versos de cada estrofa], titulo, autor (null si es inventado), poema: id del banco, tipo: "elegir" | "sino", sub,
//             elegir → pregunta, opciones: [3] · sino → frase, vf: true }    (igual que lectura.texto: lo dibuja dibujarTextoPreguntas, con el poema en verso)
//   sub: "contenido" (lo que dice el poema) · "versos" · "estrofas" · "estrofa1" (versos de la primera estrofa) · "rima" (¿qué palabra rima con «plata»?) · "autor"
// solucion: elegir → { huecos: [], rodea } · sino → { huecos: [], rodea: 0 (Verdadero) | 1 (Falso) }
// Reglas: poemas de _poemas.js (de autores en dominio público, publicados antes de 1929, con su nombre al pie, y otros inventados). 5 preguntas sin repetir:
//   · de contenido: las de elegir y verdadero o falso del banco, literales (la respuesta está en el poema y las otras dos opciones no);
//   · de forma, solas: nº de versos, de estrofas y de versos de la primera estrofa (la correcta y dos números cercanos), «¿Qué palabra rima con «X»?» (X y la correcta son finales de verso
//     con la misma rima —consonante o asonante, la del poema— y las otras dos opciones son finales que no riman con X de ninguna manera) y «¿Quién escribió el poema?».
// Opciones: poema (cualquiera / de autores / inventados / uno en concreto) · preguntas (variadas: 3 de contenido y 2 de forma / solo de contenido / solo de forma).
import { registrar } from "../nucleo/tipos.js";
import { POEMAS, AUTORES, finalDe, rimanEn, rimanAlgo, versosDe } from "./_poemas.js";
import { dibujarTextoPreguntas } from "./lectura.texto.js";

const N = 5;
const plural = (n, s, pl) => `${n} ${n === 1 ? s : pl}`;

/** Número correcto n y dos cercanos (sin bajar de 1). */
function numeros(azar, n, s, pl) {
  const malas = azar.muestra([n - 2, n - 1, n + 1, n + 2].filter((k) => k >= 1), 2);
  const ops = azar.barajar([n, ...malas]);
  return { opciones: ops.map((k) => plural(k, s, pl)), rodea: ops.indexOf(n) };
}

/** Preguntas de rima posibles: [{ x, ok: [que riman], malas: [que no riman nada] }] con dos malas como mínimo. */
export function rimasDe(poema) {
  const fin = [...new Map(versosDe(poema).map(finalDe).map((w) => [w.toLowerCase(), w])).values()];
  return fin.map((x) => ({ x, ok: fin.filter((y) => rimanEn(x, y, poema.rima)), malas: fin.filter((y) => y !== x && !rimanAlgo(x, y)) })).filter((r) => r.ok.length && r.malas.length >= 2);
}

function forma(azar, poema, sub, usadas) {
  const vs = versosDe(poema), elegir = (pregunta, { opciones, rodea }) => ({ datos: { tipo: "elegir", sub, pregunta, opciones }, solucion: { huecos: [], rodea } });
  if (sub === "versos") return elegir("¿Cuántos versos tiene el poema?", numeros(azar, vs.length, "verso", "versos"));
  if (sub === "estrofas") return elegir("¿Cuántas estrofas tiene el poema?", numeros(azar, poema.estrofas.length, "estrofa", "estrofas"));
  if (sub === "estrofa1") return elegir("¿Cuántos versos tiene la primera estrofa?", numeros(azar, poema.estrofas[0].length, "verso", "versos"));
  if (sub === "autor") {
    const ops = azar.barajar([poema.autor, ...azar.muestra(AUTORES.filter((a) => a !== poema.autor), 2)]);
    return elegir("¿Quién escribió el poema?", { opciones: ops, rodea: ops.indexOf(poema.autor) });
  }
  // rima: X sin repetir rima con otra pregunta de rima de la ficha
  const cand = rimasDe(poema).filter((r) => !usadas.some((u) => u === r.x || rimanAlgo(u, r.x)));
  if (!cand.length) return null;
  const r = azar.elegir(cand), ok = azar.elegir(r.ok), ops = azar.barajar([ok, ...azar.muestra(r.malas, 2)]);
  usadas.push(r.x);
  return { datos: { tipo: "elegir", sub, pregunta: `¿Qué palabra rima con «${r.x}»?`, opciones: ops }, solucion: { huecos: [], rodea: ops.indexOf(ok) } };
}

function contenido(azar, poema, nEl, nVf) {
  const el = azar.muestra(poema.elegir, nEl).map(([pregunta, ok, ...malas]) => {
    const ops = azar.barajar([ok, ...malas]);
    return { datos: { tipo: "elegir", sub: "contenido", pregunta, opciones: ops }, solucion: { huecos: [], rodea: ops.indexOf(ok) } };
  });
  const verdad = nVf === 2 ? azar.barajar([true, false]) : [azar.elegir([true, false])];
  const vf = azar.muestra(poema.vf, nVf).map(([v, f], i) => ({ datos: { tipo: "sino", sub: "contenido", frase: verdad[i] ? v : f, vf: true }, solucion: { huecos: [], rodea: verdad[i] ? 0 : 1 } }));
  return [...el, ...vf];
}

export const poemasDe = (sel) => (sel === "autores" ? POEMAS.filter((p) => p.autor) : sel === "inventados" ? POEMAS.filter((p) => !p.autor) : sel ? POEMAS.filter((p) => p.id === sel) : POEMAS);

export default registrar({
  id: "lectura.poema",
  version: 1,
  generar(params, azar, { tamano }) {
    if (tamano === "media") throw new Error("«Leo un poema» solo en página completa.");
    const lista = poemasDe(params.poema);
    if (!lista.length) throw new Error("No hay ningún poema con esa opción.");
    const poema = azar.elegir(lista), modo = params.preguntas ?? null, usadas = [];
    let rows;
    if (modo === "contenido") rows = contenido(azar, poema, 3, 2);
    else {
      // de forma: la rima siempre; después el autor (si lo hay), otra rima y los recuentos
      const orden = modo === "forma" ? ["versos", "estrofas", "rima", ...(poema.autor ? ["autor"] : []), "rima", "estrofa1"] : ["rima", poema.autor ? "autor" : azar.elegir(["versos", "estrofas"])];
      const fs = [];
      for (const sub of orden) { if (fs.length >= (modo === "forma" ? N : 2)) break; const q = forma(azar, poema, sub, usadas); if (q) fs.push(q); }
      if (modo !== "forma" && fs.length < 2) fs.push(forma(azar, poema, "versos", usadas));
      rows = modo === "forma" ? fs : [...contenido(azar, poema, 2, 1), ...fs];
    }
    const datosComunes = { texto: versosDe(poema), estrofas: poema.estrofas.map((e) => e.length), titulo: poema.titulo, autor: poema.autor, poema: poema.id };
    return {
      enunciado: "Lee el poema y contesta.\nRodea la respuesta correcta.",
      ejercicios: rows.map(({ datos, solucion }) => ({ datos: { ...datosComunes, ...datos }, solucion })),
    };
  },
  dibujar(p, act) { dibujarTextoPreguntas(p, act); },
});
