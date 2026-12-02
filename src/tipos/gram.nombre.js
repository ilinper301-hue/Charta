// gram.nombre · Nombres comunes y propios (Lengua 2.º, lote 4; LENGUA_2.md, bloque 4). Bancos de _gram.js (COMUNES, PROPIOS, VERBOS_INF, ADJETIVOS), hechos a mano.
// Tarea «rodea» (por defecto)  datos: { palabras: [6] }  solucion: { huecos: [], rodea: [posiciones de los nombres] }
//     Seis palabras por fila: 3 o 4 nombres (1 o 2 propios, el resto comunes) y 2 o 3 que no lo son (verbos en infinitivo y adjetivos). 1 columna: 8 filas (media 4); «Más ejercicios» las que caben con 44 pt.
// Tarea «clasifica»  datos: { palabra, opciones: ["común", "propio"] }  solucion: { huecos: [], rodea: [0 | 1] }   se rodea la caja. Mitad comunes y mitad propios. 2 columnas: 12 (media 6); «Más ejercicios» las que caben con 52 pt.
// Tarea «colectivo» (solo desde 3.º, `_gram3.js` COLECTIVOS: 30 parejas hechas a mano, abeja → enjambre, pino → pinar, lobo → manada, soldado → ejército…)
//     respuesta «une» (por defecto)  datos: { izq: "abeja", derecha: "enjambre" (columna barajada) }  solucion: { huecos: [], une: índice de la fila cuya tarjeta de la derecha es la pareja }. 8 filas (media 4), una sola pareja posible.
//     respuesta «elige»              datos: { palabra: "abeja", opciones: [3 colectivos] }  solucion: { huecos: [], rodea: [i] }   las otras dos opciones son de otra clase (animales, plantas, personas, cosas). 1 columna: 8 (media 4).
//     Ningún individual ni colectivo se repite en la ficha.
// Sin palabras repetidas en la ficha. Si el banco no llega para tantas filas, salen las que haya (mínimo las de siempre). Opciones: tarea.
import { registrar } from "../nucleo/tipos.js";
import { TOP, M, W, cuantosRejilla } from "../render/papel.js";
import { rodear, unir } from "../lengua/dibujo.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { COMUNES, PROPIOS, VERBOS_INF, ADJETIVOS } from "./_gram.js";
import { frasePalabras, textoYOpciones } from "./_gram_dibujo.js";
import { COLECTIVOS } from "./_gram3.js";

const MIN_ALTO = { rodea: 44, clasifica: 52 }, CLASES = ["común", "propio"];

export default registrar({
  id: "gram.nombre",
  version: 2,
  cantidad: true,
  generar(params, azar, ctx) {
    if (params.tarea === "colectivo") return conTope(cuantosRejilla(ctx, 1, 52, [8, 4]), cuantas(ctx.tamano, 8), (n) => elegirColectivo(params, azar, n));
    const rodea = params.tarea !== "clasifica", t = rodea ? "rodea" : "clasifica", doble = rodea ? 1 : 2;
    return conTope(cuantosRejilla(ctx, doble, MIN_ALTO[t], rodea ? [8, 4] : [12, 6]), cuantas(ctx.tamano, rodea ? 8 : 12), (n) => (rodea ? elegirRodea(azar, n) : elegirClasifica(azar, n)));
  },
  dibujar(p, act) {
    if (act.ejercicios[0].datos.izq !== undefined) {   // colectivo: unir
      const es = act.ejercicios, h = (TOP - M) * p.parte, w = W - 2 * M;
      unir(p, M, TOP - h, w, h, es.map((e) => e.datos.izq), es.map((e) => e.datos.derecha), es.map((e) => e.solucion.une), { fs: 22, ids: es.map((e) => e.id) });
      return;
    }
    if (act.ejercicios[0].datos.opciones?.length === 3) {   // colectivo: elige
      const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 70);
      act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => { const [x, y] = cel[i]; p.marco(x, y, cw, ch, i); textoYOpciones(p, x, y, cw, ch, e.datos.palabra + "  →", e.datos.opciones, e.solucion.rodea, k); }));
      return;
    }
    const rodea = act.ejercicios[0].datos.palabras !== undefined, cols = rodea ? 1 : 2;
    const { cel, cw, ch } = p.rejilla(TOP, cols, Math.ceil(act.ejercicios.length / cols)), k = crece(ch, rodea ? 60 : 80);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      if (rodea) frasePalabras(p, x, y, cw, ch, d.palabras, e.solucion.rodea, k);
      else {
        const hb = Math.min(32 * k, ch * 0.42);
        let fs = Math.min(26 * k, (ch - hb) * 0.5); while (fs > 14 && p.ancho(d.palabra, "PB", fs) > cw - 30) fs -= 1;
        p.text(x + cw / 2, y + hb + (ch - hb) / 2 - fs * 0.35, d.palabra, fs, { f: "PB", anchor: "middle" });
        rodear(p, x + 8, y + 2, cw - 16, hb + 4, d.opciones, e.solucion.rodea, { fs: Math.min(16 * k, hb * 0.55), gap: 14, tarjeta: true });
      }
    }));
  },
});

const toma = (banco, k, q) => {
  if (banco.length < k) throw new Error(`«gram.nombre» necesita más palabras (${q}).`);
  return banco.splice(0, k);
};

function elegirRodea(azar, n) {
  const com = azar.barajar(COMUNES), pro = azar.barajar(PROPIOS.map((x) => x[0])), ver = azar.barajar(VERBOS_INF), adj = azar.barajar(ADJETIVOS);
  const ejercicios = Array.from({ length: n }, () => {
    const nn = azar.elegir([3, 4]), np = azar.elegir([1, 2]), nv = nn === 3 ? azar.elegir([1, 2]) : 1, na = 6 - nn - nv;
    const ps = [...toma(pro, np, "propios").map((w) => ({ w, nombre: true })), ...toma(com, nn - np, "comunes").map((w) => ({ w, nombre: true })),
      ...toma(ver, nv, "verbos").map((w) => ({ w, nombre: false })), ...toma(adj, na, "adjetivos").map((w) => ({ w, nombre: false }))];
    const fila = azar.barajar(ps);
    return { datos: { palabras: fila.map((x) => x.w) }, solucion: { huecos: [], rodea: fila.flatMap((x, j) => (x.nombre ? [j] : [])) } };
  });
  return { enunciado: "Rodea en cada fila las palabras\nque son nombres.", ejercicios };
}

function elegirClasifica(azar, n) {
  const np = Math.floor(n / 2), pro = azar.barajar(PROPIOS.map((x) => x[0])), com = azar.barajar(COMUNES);
  const fichas = [...toma(com, n - np, "comunes").map((w) => ({ w, c: 0 })), ...toma(pro, np, "propios").map((w) => ({ w, c: 1 }))];
  return {
    enunciado: "Rodea si es un nombre común\no un nombre propio.",
    ejercicios: azar.barajar(fichas).map(({ w, c }) => ({ datos: { palabra: w, opciones: CLASES }, solucion: { huecos: [], rodea: [c] } })),
  };
}

/** «colectivo» (3.º): cada individual con su colectivo, sin repetir ninguno; al elegir, las otras opciones son de otra clase (una sola vale). */
function elegirColectivo(params, azar, n) {
  const banco = azar.barajar(COLECTIVOS), elige = params.respuesta === "elige";
  if (banco.length < n) throw new Error(`«gram.nombre» necesita más parejas: solo hay ${banco.length} y hacen falta ${n}.`);
  const es = banco.slice(0, n);
  if (elige) {
    return {
      enunciado: "Rodea el nombre colectivo:\nuna palabra para muchos.",
      ejercicios: es.map(([ind, col, g]) => {
        const otras = azar.barajar(COLECTIVOS.filter((x) => x[2] !== g)).slice(0, 2).map((x) => x[1]), ops = azar.barajar([col, ...otras]);
        return { datos: { palabra: ind, opciones: ops }, solucion: { huecos: [], rodea: [ops.indexOf(col)] } };
      }),
    };
  }
  let der = azar.barajar(es.map((x) => x[1]));
  while (der.every((c, i) => c === es[i][1])) der = azar.barajar(der);
  return {
    enunciado: "Une cada nombre con el nombre colectivo\nque dice muchos.",
    ejercicios: es.map(([ind, col], i) => ({ datos: { izq: ind, derecha: der[i] }, solucion: { huecos: [], une: der.indexOf(col) } })),
  };
}
