// palabra.sinonimos · Dicen lo mismo (Lengua 2.º, lote 3; LENGUA_2.md, bloque 3). Como palabra.contrarios, con el banco SINONIMOS de _vocab.js (46 pares; desde 3.º, SINONIMOS_3: 35 más).
// Tarea «une» (8 filas; media 4): datos { izq, derecha } solucion { huecos: [], une } · tarea «escribe» (2 columnas; 24 (media 12)): datos { palabra } solucion { huecos: [el sinónimo] }.
// A cada par se le da la vuelta al azar. Ninguna palabra sale dos veces en la ficha y de cada grupo sale como mucho un par (un solo sinónimo posible entre los de la ficha).
// En «escribe» la respuesta puede ser otra palabra que también diga lo mismo (se corrige en pantalla con la clave). Opciones: tarea (unir / escribir).
import { registrar } from "../nucleo/tipos.js";
import { TOP, M, W, cuantosRejilla } from "../render/papel.js";
import { unir } from "../lengua/dibujo.js";
import { cuantas, ajusta, conTope, desde3 } from "./_lengua.js";
import { SINONIMOS, SINONIMOS_3 } from "./_vocab.js";

/** Pares del curso activo: los 46 de 2.º y, desde 3.º, los 35 más abstractos de SINONIMOS_3. */
export const bancoDe = () => (desde3() ? [...SINONIMOS, ...SINONIMOS_3] : SINONIMOS);

const MIN_ALTO = 40;

export default registrar({
  id: "palabra.sinonimos",
  version: 2,
  cantidad: true,
  generar(params, azar, ctx) {
    const une = params.tarea !== "escribe";
    return une ? pares(azar, cuantas(ctx.tamano, 8), true) : conTope(cuantosRejilla(ctx, 2, MIN_ALTO, [24, 12]), cuantas(ctx.tamano, 12), (n) => pares(azar, n, false));
  },
  dibujar(p, act) {
    const es = act.ejercicios;
    if (es[0].datos.izq !== undefined) {
      const h = (TOP - M) * p.parte;
      unir(p, M, TOP - h, W - 2 * M, h, es.map((e) => e.datos.izq), es.map((e) => e.datos.derecha), es.map((e) => e.solucion.une), { fs: 26, ids: es.map((e) => e.id) });
      return;
    }
    const { cel, cw, ch } = p.rejilla(TOP, 2, Math.ceil(es.length / 2)), wp = 110, bx = 32 + wp + 20;
    es.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], bh = Math.min(36, ch * 0.7);
      p.marco(x, y, cw, ch, i);
      const fs = ajusta(p, (q) => p.ancho(e.datos.palabra, "PB", q), wp, Math.min(26, ch * 0.5), 10);
      p.text(x + 32, y + ch / 2 - fs * 0.35, e.datos.palabra, fs, { f: "PB" });
      p.text(x + bx - 10, y + ch / 2 - 16 * 0.35, "=", 16, { f: "PB", anchor: "middle", gris: 0.4 });
      p.caja(x + bx, y + (ch - bh) / 2, cw - bx - 10, bh, null, 22, e.solucion.huecos[0]);
    }));
  },
});

function pares(azar, n, une) {
  const usadas = new Set(), grupos = new Set(), elegidos = [];
  for (const [a, b, g] of azar.barajar(bancoDe())) {
    if (usadas.has(a) || usadas.has(b) || (g && grupos.has(g))) continue;
    usadas.add(a); usadas.add(b); if (g) grupos.add(g);
    elegidos.push(azar.real() < 0.5 ? [a, b] : [b, a]);
    if (elegidos.length === n) break;
  }
  if (elegidos.length < n) throw new Error(`«palabra.sinonimos» necesita más pares: solo hay ${elegidos.length} y hacen falta ${n}.`);
  if (!une) return { enunciado: "Escribe una palabra que diga lo mismo.", ejercicios: elegidos.map(([a, b]) => ({ datos: { palabra: a }, solucion: { huecos: [b] } })) };
  let der = azar.barajar(elegidos.map(([, b]) => b));
  while (der.every((b, i) => b === elegidos[i][1])) der = azar.barajar(der);
  return { enunciado: "Une las palabras que dicen lo mismo.", ejercicios: elegidos.map(([a, b], i) => ({ datos: { izq: a, derecha: der[i] }, solucion: { huecos: [], une: der.indexOf(b) } })) };
}
