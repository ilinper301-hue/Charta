// frase.tipos · ¿Qué dice la oración? (Lengua 3.º, lote 6; LENGUA_3.md, bloque 5; solo 3.º).
// datos:    { texto, modo: "rodea" | "signos", clase: "afirmativa" | "negativa" | "interrogativa" | "exclamativa", opciones: ["Enunciativa", "Interrogativa", "Exclamativa"] | null, etiqueta: "Pregunta" | "Exclamación" | "Enunciativa" | null }
//   «rodea»  texto con sus signos («¿Dónde vives?», «¡Qué frío!», «El gato duerme.», «El gato no duerme.»); se rodea la clase entre `opciones`.
//   «signos» texto sin signos ni punto («Dónde vives») con la clase en gris delante (etiqueta) y una caja gris antes y otra después.
// solucion: «rodea»  { huecos: [], rodea: [índice de la clase en `opciones`] }
//           «signos» { huecos: ["¿", "?"] | ["¡", "!"] | ["", "."] }   la caja inicial de la enunciativa se queda vacía (en la solución no lleva nada)
// Reglas: preguntas y exclamaciones de _orto.js (PREGUNTAS, EXCLAMACIONES); enunciativas = frases de 3 a 5 palabras de _frase.js (las afirmativas) y las mismas con «no» delante del verbo (las negativas; _frase3.js),
//   todas de frases distintas y de sujetos distintos mientras se pueda. Reparto equilibrado de clases (se diferencian en uno como mucho). Con tres cajas, las enunciativas son mitad afirmativas y mitad negativas.
// Opciones: tarea (rodear qué clase es / escribir los signos) · clases (3: enunciativa, interrogativa o exclamativa / 4: afirmativa, negativa, interrogativa o exclamativa).
// Cantidad: «Más grandes» 8 (media: 4); «Más ejercicios» las que caben con 62 pt (rodear) o 52 pt (signos).
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { rodear } from "../lengua/dibujo.js";
import { cuantas, conTope, crece, ajusta } from "./_lengua.js";
import { PREGUNTAS, EXCLAMACIONES } from "./_orto.js";
import { conSignos } from "./orto.signos.js";
import { frasesNegables, negar, escrita } from "./_frase3.js";

const MIN_ALTO = { rodea: 62, signos: 52 };
export const ROTULOS = { afirmativa: "Afirmativa", negativa: "Negativa", interrogativa: "Interrogativa", exclamativa: "Exclamativa", enunciativa: "Enunciativa" };
export const OPCIONES_3 = ["Enunciativa", "Interrogativa", "Exclamativa"];
export const OPCIONES_4 = ["Afirmativa", "Negativa", "Interrogativa", "Exclamativa"];
/** Lo que dice la etiqueta gris de «escribir los signos». */
export const ETIQUETAS = { enunciativa: "Enunciativa", interrogativa: "Pregunta", exclamativa: "Exclamación" };
const GRIS = 0.5;

export default registrar({
  id: "frase.tipos",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    const rodea = params.tarea !== "signos";
    return conTope(cuantosRejilla(ctx, 1, rodea ? MIN_ALTO.rodea : MIN_ALTO.signos, [8, 4]), cuantas(ctx.tamano, 8), (n) => elegir(params, azar, n));
  },
  dibujar(p, act) {
    const rodea = act.params.tarea !== "signos";
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, rodea ? 80 : 60);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      if (rodea) {
        const hb = Math.min(34 * k, ch * 0.42), fsT = Math.min(26 * k, (ch - hb) * 0.5), fs = ajusta(p, (q) => p.ancho(d.texto, "PB", q), cw - 30, fsT, 12);
        p.text(x + cw / 2, y + hb + (ch - hb) / 2 - fs * 0.35, d.texto, fs, { f: "PB", anchor: "middle" });
        let f2 = Math.min(16 * k, hb * 0.55);
        while (f2 > 10 && d.opciones.reduce((t, o) => t + p.ancho(o, "PB", f2) + f2 * 1.4, 0) + 12 * (d.opciones.length - 1) > cw - 20) f2 -= 0.5;
        rodear(p, x + 8, y + 2, cw - 16, hb + 4, d.opciones, e.solucion.rodea, { fs: f2, gap: 12, tarjeta: true });
      } else {
        const bh = Math.min(38 * k, ch * 0.44), bw = bh * 0.9, fl = 11;
        const f = ajusta(p, (q) => p.ancho(d.texto, "PB", q) * 1.08, cw - 40 - 2 * (bw + 10), Math.min(26 * k, ch * 0.34), 12);
        const tw = p.ancho(d.texto, "PB", f) * 1.08, x0 = x + (cw - (tw + 2 * (bw + 10))) / 2, by = y + ch * 0.07;
        p.text(x + 38, y + ch - fl - 6, d.etiqueta, fl, { f: "PB", gris: GRIS });
        p.caja(x0, by, bw, bh, null, 22 * k, e.solucion.huecos[0]);
        p.text(x0 + bw + 10, by + bh / 2 - f * 0.35, d.texto, f, { f: "PB" });
        p.caja(x0 + bw + 20 + tw, by, bw, bh, null, 22 * k, e.solucion.huecos[1]);
      }
    }));
  },
});

/** Reparte n entre las clases (se diferencian en uno como mucho; la que tenga una de más se elige al azar). */
function reparto(azar, n, clases) {
  const base = Math.floor(n / clases.length), extra = new Set(azar.muestra(clases, n % clases.length));
  return Object.fromEntries(clases.map((c) => [c, base + (extra.has(c) ? 1 : 0)]));
}

function elegir(params, azar, n) {
  const rodea = params.tarea !== "signos", cuatro = params.clases === "cuatro";
  const clases = cuatro ? ["afirmativa", "negativa", "interrogativa", "exclamativa"] : ["enunciativa", "interrogativa", "exclamativa"];
  const cuenta = reparto(azar, n, clases);
  const nPre = cuenta.interrogativa, nEx = cuenta.exclamativa, nEnun = n - nPre - nEx;
  if (PREGUNTAS.length < nPre || EXCLAMACIONES.length < nEx) throw new Error(`«frase.tipos» necesita más frases: hacen falta ${nPre} preguntas y ${nEx} exclamaciones.`);
  // enunciativas: afirmativas y negativas de frases distintas (con tres cajas, mitad y mitad)
  const nNeg = cuatro ? cuenta.negativa : Math.floor(nEnun / 2) + (nEnun % 2 && azar.entero(0, 1) ? 1 : 0);
  const base = frasesNegables(azar, nEnun, "frase.tipos"), neg = new Set(azar.muestra(base.map((_, i) => i), nNeg));
  const items = [
    ...azar.muestra(PREGUNTAS, nPre).map((t) => ({ clase: "interrogativa", sin: t, con: conSignos(t, false) })),
    ...azar.muestra(EXCLAMACIONES, nEx).map((t) => ({ clase: "exclamativa", sin: t, con: conSignos(t, true) })),
    ...base.map((f, i) => {
      const negativa = neg.has(i), pal = negativa ? negar(f.palabras) : f.palabras, t = escrita(pal);
      return { clase: negativa ? "negativa" : "afirmativa", sin: t.slice(0, -1), con: t };
    }),
  ];
  const opciones = cuatro ? OPCIONES_4 : OPCIONES_3, clave = (c) => (cuatro || c === "interrogativa" || c === "exclamativa" ? c : "enunciativa");
  return {
    enunciado: rodea ? (cuatro ? "Rodea qué clase de oración es:\nafirmativa, negativa, interrogativa o exclamativa." : "Rodea qué clase de oración es:\nenunciativa, interrogativa o exclamativa.") : "Escribe los signos que faltan:\n¿ ?, ¡ ! o el punto final.",
    ejercicios: azar.barajar(items).map(({ clase, sin, con }) => {
      const c3 = clase === "interrogativa" || clase === "exclamativa" ? clase : "enunciativa";
      if (rodea) return { datos: { texto: con, modo: "rodea", clase, opciones, etiqueta: null }, solucion: { huecos: [], rodea: [opciones.indexOf(ROTULOS[clave(clase)])] } };
      return { datos: { texto: sin, modo: "signos", clase, opciones: null, etiqueta: ETIQUETAS[c3] }, solucion: { huecos: c3 === "interrogativa" ? ["¿", "?"] : c3 === "exclamativa" ? ["¡", "!"] : ["", "."] } };
    }),
  };
}
