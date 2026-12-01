// gram.adjetivo · ¿Cómo es? (Lengua 2.º, lote 4; LENGUA_2.md, bloque 4). Bancos de _gram.js (FRASES_ADJETIVO, NOMBRES_GN, ADJETIVOS_O), hechos a mano.
// Tarea «rodea» (por defecto)  datos: { palabras: ["El", "perro", "negro", "corre."] }  solucion: { huecos: [], rodea: [2] }
//     Frase corta con UN solo adjetivo (la invariante lo comprueba con el léxico): se rodea la palabra que dice cómo es. 1 columna: 8 frases (media 4); «Más ejercicios» las que caben con 46 pt.
// Tarea «concuerda»  datos: { texto: "la casa ____", opciones: ["alto", "alta", "altos"] }  solucion: { huecos: [], rodea: [1] }
//     Nombre con su artículo y tres formas del adjetivo (de las cuatro: alto, alta, altos, altas; la correcta y dos que no): se rodea la que va bien. Un nombre y un adjetivo distintos en cada ejercicio.
//     1 columna: 8 (media 4); «Más ejercicios» las que caben con 50 pt. Opciones: tarea.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { FRASES_ADJETIVO, NOMBRES_GN, ADJETIVOS_O, ARTICULOS, formasAdj, partirFrase } from "./_gram.js";
import { textoYOpciones, frasePalabras } from "./_gram_dibujo.js";

const MIN_ALTO = { rodea: 46, concuerda: 50 };

export default registrar({
  id: "gram.adjetivo",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    const rodea = params.tarea !== "concuerda";
    return conTope(cuantosRejilla(ctx, 1, MIN_ALTO[rodea ? "rodea" : "concuerda"], [8, 4]), cuantas(ctx.tamano, 8), (n) => (rodea ? elegirRodea(azar, n) : elegirConcuerda(azar, n)));
  },
  dibujar(p, act) {
    const rodea = act.ejercicios[0].datos.palabras !== undefined;
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 70);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      if (rodea) frasePalabras(p, x, y, cw, ch, d.palabras, e.solucion.rodea, k);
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
