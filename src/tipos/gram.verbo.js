// gram.verbo · Palabras que dicen acciones (Lengua 2.º, lote 4; LENGUA_2.md, bloque 4). Bancos de _gram.js (FRASES_VERBO, VERBOS), hechos a mano.
// Tarea «rodea» (por defecto)  datos: { palabras: ["El", "niño", "come", "pan."] }  solucion: { huecos: [], rodea: [2] }
//     Frase corta con UN solo verbo conjugado (la invariante lo comprueba con el léxico): se rodea la acción. 1 columna: 8 frases (media 4); «Más ejercicios» las que caben con 46 pt.
// Tarea «tiempo» («Ayer, hoy, mañana»): verbo en 1.ª persona del singular, de la tabla VERBOS de _gram.js (26: regulares en -ar, -er, -ir y los irregulares más usados),
//     pretérito perfecto simple (comí), presente (como) y futuro (comeré). Un tercio de cada tiempo; ningún verbo repetido (ni «ser» e «ir» juntos: los dos hacen «fui»).
//     respuesta «elige» (por defecto)  datos: { texto: "Ayer yo ____ (comer)", opciones: ["como", "comí", "comeré"] }  solucion: { huecos: [], rodea: [1] }   las tres formas del mismo verbo, en otro orden.
//     respuesta «escribe»              datos: { tiempo: "Ayer", verbo: "comer" }  solucion: { huecos: ["comí"] }
//     1 columna: 8 (media 4); «Más ejercicios» las que caben con 46 pt. Opciones: tarea · respuesta (solo con «Ayer, hoy, mañana»).
import { registrar } from "../nucleo/tipos.js";
import { TOP, B, T, cuantosRejilla } from "../render/papel.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { FRASES_VERBO, VERBOS, TIEMPOS, partirFrase } from "./_gram.js";
import { textoYOpciones, frasePalabras } from "./_gram_dibujo.js";

const MIN_ALTO = 46;

export default registrar({
  id: "gram.verbo",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    return conTope(cuantosRejilla(ctx, 1, MIN_ALTO, [8, 4]), cuantas(ctx.tamano, 8), (n) => (params.tarea === "tiempo" ? elegirTiempo(params, azar, n) : elegirRodea(azar, n)));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 70);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      if (d.palabras) frasePalabras(p, x, y, cw, ch, d.palabras, e.solucion.rodea, k);
      else if (d.opciones) textoYOpciones(p, x, y, cw, ch, d.texto, d.opciones, e.solucion.rodea, k);
      else {
        const fs = Math.min(24 * k, ch * 0.45);
        p.linea(x + 10, y, cw - 10, ch, [T(`${d.tiempo} yo`, fs), B(Math.min(150 * k, cw * 0.35), Math.min(38 * k, ch * 0.7), e.solucion.huecos[0]), T(`(${d.verbo})`, fs)], 14);
      }
    }));
  },
});

function elegirRodea(azar, n) {
  const fs = azar.barajar(FRASES_VERBO);
  if (fs.length < n) throw new Error(`«gram.verbo» necesita más frases: solo hay ${fs.length} y hacen falta ${n}.`);
  return {
    enunciado: "Rodea la palabra que dice\nqué hace.",
    ejercicios: fs.slice(0, n).map((f) => { const { palabras, k } = partirFrase(f); return { datos: { palabras }, solucion: { huecos: [], rodea: [k] } }; }),
  };
}

function elegirTiempo(params, azar, n) {
  const escribe = params.respuesta === "escribe", vs = [];
  for (const v of azar.barajar(VERBOS)) {
    if (vs.length === n) break;
    if ((v[0] === "ser" && vs.some((x) => x[0] === "ir")) || (v[0] === "ir" && vs.some((x) => x[0] === "ser"))) continue;
    vs.push(v);
  }
  if (vs.length < n) throw new Error(`«gram.verbo» necesita más verbos: solo hay ${vs.length} y hacen falta ${n}.`);
  const tiempos = azar.barajar(Array.from({ length: n }, (_, i) => TIEMPOS[i % 3]));
  return {
    enunciado: escribe ? "Escribe el verbo en el tiempo que va bien\ncon ayer, hoy o mañana." : "Rodea la palabra que va bien\ncon ayer, hoy o mañana.",
    ejercicios: vs.map((v, i) => {
      const [tiempo, j] = tiempos[i];
      if (escribe) return { datos: { tiempo, verbo: v[0] }, solucion: { huecos: [v[j]] } };
      const ops = azar.barajar([1, 2, 3]);
      return { datos: { texto: `${tiempo} yo ____ (${v[0]})`, opciones: ops.map((o) => v[o]) }, solucion: { huecos: [], rodea: [ops.indexOf(j)] } };
    }),
  };
}
