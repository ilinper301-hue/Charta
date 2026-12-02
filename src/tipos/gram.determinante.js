// gram.determinante · Determinantes (Lengua 3.º, lote 5; LENGUA_3.md, bloque 9). Bancos de _gram3.js (FAMILIAS_DET, FRASES_DET, 50 frases) y _gram.js (NOMBRES_GN), hechos a mano. Solo 3.º.
// Tarea «rodea» (por defecto)  datos: { palabras: ["El", "gato", "duerme", "en", "la", "cama."] }  solucion: { huecos: [], rodea: [posiciones] }
//     Frase con 1 a 3 determinantes (artículos el, la, un…; demostrativos este, ese, aquel…; posesivos mi, tu, su, nuestro…). Opción `clase`: todos (por defecto) o solo los artículos, los demostrativos o los posesivos
//     (se eligen frases que lleven alguno de esa clase; los de otra clase no se rodean). 1 columna: 8 (media 4); «Más ejercicios» las que caben con 46 pt.
// Tarea «clasifica»  datos: { texto: "esta flor  →", opciones: ["artículo", "demostrativo", "posesivo"] }  solucion: { huecos: [], rodea: [clase de la primera palabra] }   clases repartidas, determinantes distintos.
// Tarea «completa»   datos: { texto: "____ casa", opciones: ["esta", "este", "estos"] }  solucion: { huecos: [], rodea: [i] }   la forma que concuerda con el nombre en género y número; 3 opciones (o 2 con `opciones: 2`),
//     todas del mismo determinante (las otras formas no concuerdan: una sola vale). Con 3 opciones no salen mi, tu, su (solo tienen dos formas). Un nombre distinto en cada ejercicio; clases repartidas.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { NOMBRES_GN } from "./_gram.js";
import { FAMILIAS_DET, CLASES_DET, FRASES_DET } from "./_gram3.js";
import { textoYOpciones, frasePalabras } from "./_gram_dibujo.js";

const MIN_ALTO = 46;
/** palabra → clase (artículo, demostrativo, posesivo). */
const CLASE_DE = new Map(FAMILIAS_DET.flatMap((f) => f.formas.map((w) => [w, f.clase])));
const SINGLE = { articulo: "artículo", demostrativo: "demostrativo", posesivo: "posesivo" };

export default registrar({
  id: "gram.determinante",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    const t = params.tarea === "clasifica" || params.tarea === "completa" ? params.tarea : "rodea";
    return conTope(cuantosRejilla(ctx, 1, MIN_ALTO, [8, 4]), cuantas(ctx.tamano, 8), (n) => ({ rodea: elegirRodea, clasifica: elegirClasifica, completa: elegirCompleta }[t])(params, azar, n));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 70);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      if (d.palabras) frasePalabras(p, x, y, cw, ch, d.palabras, e.solucion.rodea, k);
      else textoYOpciones(p, x, y, cw, ch, d.texto, d.opciones, e.solucion.rodea, k);
    }));
  },
});

/** Una frase del banco → { palabras, marcadas: [[posición, palabra en minúscula]] }. */
function partir(f) {
  const ps = f.split(" "), marcadas = [];
  const palabras = ps.map((w, i) => { if (w.includes("*")) marcadas.push([i, w.replace(/[*.,]/g, "").toLowerCase()]); return w.replace(/\*/g, ""); });
  return { palabras, marcadas };
}

function elegirRodea(params, azar, n) {
  const clase = SINGLE[params.clase] ?? null;
  const fs = azar.barajar(FRASES_DET).map(partir).filter((f) => !clase || f.marcadas.some(([, w]) => CLASE_DE.get(w) === clase));
  if (fs.length < n) throw new Error(`«gram.determinante» necesita más frases: solo hay ${fs.length} y hacen falta ${n}.`);
  return {
    enunciado: clase ? `Rodea los ${clase === "artículo" ? "artículos" : clase === "demostrativo" ? "demostrativos" : "posesivos"} de la frase.` : "Rodea los determinantes:\nartículos, demostrativos y posesivos.",
    ejercicios: fs.slice(0, n).map(({ palabras, marcadas }) => ({ datos: { palabras }, solucion: { huecos: [], rodea: marcadas.filter(([, w]) => !clase || CLASE_DE.get(w) === clase).map(([i]) => i) } })),
  };
}

/** Género y número del nombre → posición de su forma en las cuatro de un determinante (m s, f s, m p, f p). */
const posicion = (g, num) => (g === "f" ? 1 : 0) + (num === "p" ? 2 : 0);

function elegirClasifica(params, azar, n) {
  const orden = azar.barajar([0, 1, 2]), clases = Array.from({ length: n }, (_, i) => CLASES_DET[orden[i % 3]]), nombres = azar.barajar(NOMBRES_GN), usados = new Set(), ejercicios = [];
  clases.forEach((c, i) => {
    const [sg, pl, g] = nombres[i], num = azar.elegir(["s", "p"]);
    const w = azar.barajar(FAMILIAS_DET.filter((f) => f.clase === c).flatMap((f) => f.dos ? [f.formas[num === "p" ? 1 : 0]] : [f.formas[posicion(g, num)]])).find((x) => !usados.has(x));
    if (!w) throw new Error("«gram.determinante» necesita más determinantes.");
    usados.add(w);
    ejercicios.push({ datos: { texto: `${w} ${num === "p" ? pl : sg}  →`, opciones: CLASES_DET }, solucion: { huecos: [], rodea: [CLASES_DET.indexOf(c)] } });
  });
  return { enunciado: "Rodea de qué clase es la primera palabra:\nartículo, demostrativo o posesivo.", ejercicios: azar.barajar(ejercicios) };
}

function elegirCompleta(params, azar, n) {
  const dos = params.opciones === 2, nombres = azar.barajar(NOMBRES_GN), orden = azar.barajar([0, 1, 2]), ejercicios = [];
  if (nombres.length < n) throw new Error(`«gram.determinante» necesita más nombres: hacen falta ${n}.`);
  for (let i = 0; i < n; i++) {
    const c = CLASES_DET[orden[i % 3]], fams = FAMILIAS_DET.filter((f) => f.clase === c && (dos || !f.dos)), f = azar.elegir(fams), [sg, pl, g] = nombres[i], num = azar.elegir(["s", "p"]);
    const bien = f.dos ? f.formas[num === "p" ? 1 : 0] : f.formas[posicion(g, num)], otras = f.formas.filter((w) => w !== bien), ops = azar.barajar([bien, ...azar.barajar(otras).slice(0, dos ? 1 : 2)]);
    ejercicios.push({ datos: { texto: `____ ${num === "p" ? pl : sg}`, opciones: ops }, solucion: { huecos: [], rodea: [ops.indexOf(bien)] } });
  }
  return { enunciado: "Rodea la palabra que va bien\ncon el nombre.", ejercicios };
}
