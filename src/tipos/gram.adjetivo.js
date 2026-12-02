// gram.adjetivo · ¿Cómo es? (Lengua 2.º, lote 4; LENGUA_2.md, bloque 4). Bancos de _gram.js (FRASES_ADJETIVO, NOMBRES_GN, ADJETIVOS_O), hechos a mano.
// Tarea «rodea» (por defecto)  datos: { palabras: ["El", "perro", "negro", "corre."] }  solucion: { huecos: [], rodea: [2] }
//     Frase corta con UN solo adjetivo (la invariante lo comprueba con el léxico): se rodea la palabra que dice cómo es. 1 columna: 8 frases (media 4); «Más ejercicios» las que caben con 46 pt.
// Tarea «concuerda»  datos: { texto: "la casa ____", opciones: ["alto", "alta", "altos"] }  solucion: { huecos: [], rodea: [1] }
//     Nombre con su artículo y tres formas del adjetivo (de las cuatro: alto, alta, altos, altas; la correcta y dos que no): se rodea la que va bien. Un nombre y un adjetivo distintos en cada ejercicio.
//     1 columna: 8 (media 4); «Más ejercicios» las que caben con 50 pt. Opciones: tarea.
// Desde 3.º (`_gram3.js`), tres tareas más:
// Tarea «larga»  datos: { palabras: [7 a 10] }  solucion: { huecos: [], rodea: [k] }   frase de 7 a 10 palabras (FRASES_ADJETIVO_3, 32) con un solo adjetivo, en dos líneas. 1 columna: 8 (media 4); «Más ejercicios» las que caben con 66 pt.
// Tarea «une»    datos: { izq: "las casas", derecha: "rojas" (barajada) }  solucion: { huecos: [], une }   unir cada nombre con su artículo con el adjetivo que concuerda en género y número (ADJ_NEUTROS). Grupos de 4 filas con los cuatro (masculino y femenino, singular y plural) distintos:
//     en cada grupo una sola unión concuerda. 8 filas en dos grupos (media: 4 en uno).
// Tarea «escribe»  datos: { texto: "Las casas son", adj: "alto" }  solucion: { huecos: ["altas"] }   la forma del adjetivo que concuerda con el nombre (es/son); un nombre y un adjetivo distintos en cada ejercicio. 1 columna: 8 (media 4).
import { registrar } from "../nucleo/tipos.js";
import { TOP, M, W, B, T, cuantosRejilla } from "../render/papel.js";
import { unir } from "../lengua/dibujo.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { FRASES_ADJETIVO_3, ADJ_NEUTROS } from "./_gram3.js";
import { FRASES_ADJETIVO, NOMBRES_GN, ADJETIVOS_O, ARTICULOS, formasAdj, partirFrase } from "./_gram.js";
import { textoYOpciones, frasePalabras, fraseLarga } from "./_gram_dibujo.js";

const MIN_ALTO = { rodea: 46, concuerda: 50, larga: 66, escribe: 50, une: 50 };

export default registrar({
  id: "gram.adjetivo",
  version: 2,
  cantidad: true,
  generar(params, azar, ctx) {
    const t = ["concuerda", "larga", "une", "escribe"].includes(params.tarea) ? params.tarea : "rodea";
    const hacer = { rodea: elegirRodea, concuerda: elegirConcuerda, larga: elegirLarga, une: elegirUne, escribe: elegirEscribe }[t];
    if (t === "une") return hacer(azar, cuantas(ctx.tamano, 8));   // grupos de 4 filas: siempre 8 (media 4)
    return conTope(cuantosRejilla(ctx, 1, MIN_ALTO[t], [8, 4]), cuantas(ctx.tamano, 8), (n) => hacer(azar, n));
  },
  dibujar(p, act) {
    const d0 = act.ejercicios[0].datos;
    if (d0.izq !== undefined) {   // une: grupos de 4 filas
      const es = act.ejercicios, h = (TOP - M) * p.parte, w = W - 2 * M, grupos = es.length / 4, hg = h / grupos;
      for (let g = 0; g < grupos; g++) { const gs = es.slice(g * 4, g * 4 + 4); unir(p, M, TOP - (g + 1) * hg + (grupos > 1 ? 4 : 0), w, hg - (grupos > 1 ? 8 : 0), gs.map((e) => e.datos.izq), gs.map((e) => e.datos.derecha), gs.map((e) => e.solucion.une), { fs: 20, ids: gs.map((e) => e.id) }); }
      return;
    }
    const rodea = d0.palabras !== undefined;
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 70);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      if (d.adj !== undefined) { const fs = Math.min(24 * k, ch * 0.45); p.linea(x + 10, y, cw - 10, ch, [T(d.texto, fs), B(Math.min(150 * k, cw * 0.3), Math.min(38 * k, ch * 0.7), e.solucion.huecos[0]), T(`(${d.adj})`, fs)], 14); }
      else if (rodea && act.params?.tarea === "larga") fraseLarga(p, x, y, cw, ch, d.palabras, e.solucion.rodea, k);
      else if (rodea) frasePalabras(p, x, y, cw, ch, d.palabras, e.solucion.rodea, k);
      else textoYOpciones(p, x, y, cw, ch, d.texto, d.opciones, e.solucion.rodea, k);
    }));
  },
});

function elegirRodea(azar, n) {
  const fs = azar.barajar(FRASES_ADJETIVO);
  if (fs.length < n) throw new Error(`«gram.adjetivo» necesita más frases: solo hay ${fs.length} y hacen falta ${n}.`);
  return {
    enunciado: "Rodea la palabra que dice cómo es.",
    ejercicios: fs.slice(0, n).map((f) => { const { palabras, k } = partirFrase(f); return { datos: { palabras }, solucion: { huecos: [], rodea: [k] } }; }),
  };
}

function elegirConcuerda(azar, n) {
  const nombres = azar.barajar(NOMBRES_GN), adjs = azar.barajar(ADJETIVOS_O.filter((a) => a.length <= 9));
  if (nombres.length < n || adjs.length < n) throw new Error(`«gram.adjetivo» necesita más palabras: hacen falta ${n}.`);
  return {
    enunciado: "Rodea la palabra que va bien\ncon el nombre.",
    ejercicios: nombres.slice(0, n).map(([sg, pl, g], i) => {
      const num = azar.elegir(["s", "p"]), formas = formasAdj(adjs[i]), bien = (g === "f" ? 1 : 0) + (num === "p" ? 2 : 0);
      const otras = azar.barajar([0, 1, 2, 3].filter((j) => j !== bien)).slice(0, 2), idx = azar.barajar([bien, ...otras]);
      return { datos: { texto: `${ARTICULOS[g][num]} ${num === "p" ? pl : sg} ____`, opciones: idx.map((j) => formas[j]) }, solucion: { huecos: [], rodea: [idx.indexOf(bien)] } };
    }),
  };
}

/** «larga» (3.º): frases de 7 a 10 palabras con un solo adjetivo. */
function elegirLarga(azar, n) {
  const fs = azar.barajar(FRASES_ADJETIVO_3);
  if (fs.length < n) throw new Error(`«gram.adjetivo» necesita más frases: solo hay ${fs.length} y hacen falta ${n}.`);
  return {
    enunciado: "Rodea la palabra que dice cómo es.",
    ejercicios: fs.slice(0, n).map((f) => { const { palabras, k } = partirFrase(f); return { datos: { palabras }, solucion: { huecos: [], rodea: [k] } }; }),
  };
}

/** «une» (3.º): grupos de cuatro nombres de los cuatro géneros y números, con adjetivos distintos en las cuatro formas. */
function elegirUne(azar, n) {
  const nombres = azar.barajar(NOMBRES_GN), adjs = azar.barajar(ADJ_NEUTROS), grupos = n / 4;
  if (nombres.length < n || adjs.length < n) throw new Error(`«gram.adjetivo» necesita más palabras: hacen falta ${n}.`);
  const ejercicios = [];
  for (let g = 0; g < grupos; g++) {
    const clases = azar.barajar([0, 1, 2, 3]);   // el nombre de la fila i es de la clase clases[i]: 0 m s, 1 f s, 2 m p, 3 f p
    const filas = clases.map((c, i) => {
      const gen = c % 2 ? "f" : "m", plu = c > 1, e = nombres.filter((x) => x[2] === gen)[0];
      nombres.splice(nombres.indexOf(e), 1);
      return { c, izq: `${ARTICULOS[gen][plu ? "p" : "s"]} ${plu ? e[1] : e[0]}`, adj: adjs[g * 4 + i] };
    });
    const clasesAdj = azar.barajar([0, 1, 2, 3]);   // la forma que lleva cada adjetivo: una de cada clase
    const derecha = filas.map((f, i) => formasAdj(f.adj)[clasesAdj[i]]);
    let orden = azar.barajar([0, 1, 2, 3]);
    while (orden.every((o, i) => o === i)) orden = azar.barajar(orden);
    const der = orden.map((o) => derecha[o]);
    filas.forEach((f, i) => { const bien = derecha.findIndex((_, j) => clasesAdj[j] === f.c); ejercicios.push({ datos: { izq: f.izq, derecha: der[i] }, solucion: { huecos: [], une: der.indexOf(derecha[bien]) } }); });
  }
  return { enunciado: "Une cada nombre con la palabra\nque dice cómo es: tienen que concordar.", ejercicios };
}

/** «escribe» (3.º): «Las casas son ____ (alto)» → altas. */
function elegirEscribe(azar, n) {
  const nombres = azar.barajar(NOMBRES_GN), adjs = azar.barajar(ADJETIVOS_O.filter((a) => a.length <= 9));
  if (nombres.length < n || adjs.length < n) throw new Error(`«gram.adjetivo» necesita más palabras: hacen falta ${n}.`);
  return {
    enunciado: "Escribe cómo es, con la forma que va bien\ncon el nombre.",
    ejercicios: nombres.slice(0, n).map(([sg, pl, g], i) => {
      const num = azar.elegir(["s", "p"]), art = ARTICULOS[g][num], cap = art[0].toUpperCase() + art.slice(1), bien = formasAdj(adjs[i])[(g === "f" ? 1 : 0) + (num === "p" ? 2 : 0)];
      return { datos: { texto: `${cap} ${num === "p" ? pl : sg} ${num === "p" ? "son" : "es"}`, adj: adjs[i] }, solucion: { huecos: [bien] } };
    }),
  };
}
