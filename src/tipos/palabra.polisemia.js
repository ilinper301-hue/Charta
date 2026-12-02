// palabra.polisemia · Una palabra, varios significados (Lengua 3.º, lote 4; LENGUA_3.md, bloque 3). Banco POLISEMIA de _vocab3.js (41 palabras con 2 o 3 significados claros; hecho a mano).
// Tarea «une» (tarjetas de una palabra; 5 (media 2) con 2 significados, 4 (media 2) con 3): datos { palabra, frases: [k frases], significados: [k significados, barajados] }
//   solucion { huecos: [], une: [para cada frase, índice de su significado] }  (cada frase solo encaja con uno).
// Tarea «elige» (8 (media 4)): datos { palabra, frase, opciones: [2 significados de la palabra, barajados] }  solucion { huecos: [], rodea: [índice del que va en la frase] }.
// Ninguna palabra sale dos veces en la ficha. Opciones: tarea · significados (2 o 3, solo al unir; con 3 solo entran las palabras que tienen tres).
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla, COLOR_SOLUCION, INK } from "../render/papel.js";
import { rodear, ajustaLineas } from "../lengua/dibujo.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { POLISEMIA } from "./_vocab3.js";

const MIN_ALTO = { une2: 120, une3: 156, elige: 64 };

export default registrar({
  id: "palabra.polisemia",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    if (params.tarea === "elige") return conTope(cuantosRejilla(ctx, 1, MIN_ALTO.elige, [8, 4]), cuantas(ctx.tamano, 8), (n) => elige(azar, n));
    const k = Number(params.significados) === 3 ? 3 : 2;
    return conTope(cuantosRejilla(ctx, 1, MIN_ALTO["une" + k], k === 3 ? [4, 2] : [5, 2]), k === 3 ? cuantas(ctx.tamano, 4) : ctx.tamano === "media" ? 2 : 5, (n) => une(azar, n, k));
  },
  dibujar(p, act) {
    const es = act.ejercicios, elige = es[0].datos.frase !== undefined;
    const { cel, cw, ch } = p.rejilla(TOP, 1, es.length), k = crece(ch, elige ? 70 : 125);
    es.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      if (elige) {
        const fs = Math.min(19 * k, ch * 0.28);
        let { f, l } = ajustaLineas(p, d.frase, cw - 70, fs, 10, 1);
        p.text(x + 36, y + ch - 18 - f * 0.85, d.frase, f, { f: "PB" });
        let fo = Math.min(16 * k, ch * 0.22); while (fo > 10 && d.opciones.reduce((t, q) => t + p.ancho(q, "PB", fo) + fo * 0.9 + 14, 0) > cw - 56) fo -= 0.5;
        rodear(p, x + 14, y + 4, cw - 28, ch * 0.5, d.opciones, e.solucion.rodea, { fs: fo, gap: 14, tarjeta: true, relleno: 0.4 });
        return;
      }
      const n = d.frases.length, tit = Math.min(22 * k, 24), fa = y + 6, ha = ch - tit - 16, rh = ha / n, bh = Math.min(rh - 6, 52 * k), wL = cw * 0.46, wR = cw * 0.40, xL = x + 16, xR = x + cw - 16 - wR;
      p.text(x + 34, y + ch - 12 - tit * 0.8, d.palabra, tit, { f: "PB" });
      const fila = (j) => fa + ha - (j + 1) * rh + (rh - bh) / 2;
      const texto = (t, cx, cy, w) => {
        const { f, l } = ajustaLineas(p, t, w - 22, Math.min(15 * k, 17), 10, 3, bh - 4), lh = f * 1.2, top = cy + (l.length - 1) * lh / 2;
        l.forEach((s, j) => p.text(cx, top - j * lh - f * 0.35, s, f, { f: "PB", anchor: "middle" }));
      };
      d.significados.forEach((t, j) => { p.tarjeta(xR, fila(j), wR, bh); texto(t, xR + wR / 2, fila(j) + bh / 2, wR); p.circle(xR - 10, fila(j) + bh / 2, 4, { fill: INK, stroke: null }); });
      d.frases.forEach((t, j) => {
        p.tarjeta(xL, fila(j), wL, bh); texto(t, xL + wL / 2, fila(j) + bh / 2, wL); p.circle(xL + wL + 10, fila(j) + bh / 2, 4, { fill: INK, stroke: null });
        if (p.solucion) p.line(xL + wL + 10, fila(j) + bh / 2, xR - 10, fila(e.solucion.une[j]) + bh / 2, { lw: 2.4, gris: COLOR_SOLUCION });
      });
    }));
  },
});

function une(azar, n, k) {
  const ws = azar.barajar(POLISEMIA.filter(([, ss]) => ss.length >= k));
  if (ws.length < n) throw new Error(`«palabra.polisemia» necesita más palabras: solo hay ${ws.length} con ${k} significados y hacen falta ${n}.`);
  const ejercicios = ws.slice(0, n).map(([palabra, ss], i) => {
    const dos = azar.muestra(ss, k); let sig = azar.barajar(dos.map(([s]) => s));
    while (i === 0 && sig.every((s, j) => s === dos[j][0])) sig = azar.barajar(sig);   // la primera tarjeta nunca sale con las dos columnas en el mismo orden
    return { datos: { palabra, frases: dos.map(([, f]) => f), significados: sig }, solucion: { huecos: [], une: dos.map(([s]) => sig.indexOf(s)) } };
  });
  return { enunciado: "Une cada frase con el significado\nque tiene la palabra de la tarjeta.", ejercicios };
}

function elige(azar, n) {
  const ws = azar.barajar(POLISEMIA);
  if (ws.length < n) throw new Error(`«palabra.polisemia» necesita más palabras: solo hay ${ws.length} y hacen falta ${n}.`);
  const ejercicios = ws.slice(0, n).map(([palabra, ss]) => {
    const [a, b] = azar.muestra(ss, 2), orden = azar.barajar([a, b]), c = azar.real() < 0.5 ? a : b;   // la frase es de uno de los dos
    return { datos: { palabra, frase: c[1], opciones: orden.map(([s]) => s) }, solucion: { huecos: [], rodea: [orden.indexOf(c)] } };
  });
  return { enunciado: "Rodea lo que quiere decir la palabra\nen cada frase.", ejercicios };
}
