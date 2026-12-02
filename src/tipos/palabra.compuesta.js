// palabra.compuesta · Palabras compuestas (Lengua 2.º, lote 3; LENGUA_2.md, bloque 3). Banco COMPUESTAS de _vocab.js (verbo + nombre: saca + puntas = sacapuntas).
// Tarea «une»      (a + b = ☐): datos { a, b }  solucion { huecos: [la compuesta] }
// Tarea «separa»   (compuesta = ☐ + ☐): datos { compuesta }  solucion { huecos: [a, b] }
// 1 columna: 8 filas (media 4); «Más ejercicios» las que caben con 44 pt. Sin repetir. Opciones: tarea.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { cuantas, conTope, crece, desde3 } from "./_lengua.js";
import { COMPUESTAS, COMPUESTAS_3 } from "./_vocab.js";

/** Compuestas del curso activo: las 23 de 2.º y, desde 3.º, las de COMPUESTAS_3. */
export const compuestasDe = () => (desde3() ? [...COMPUESTAS, ...COMPUESTAS_3] : COMPUESTAS);

const MIN_ALTO = 44;

export default registrar({
  id: "palabra.compuesta",
  version: 2,
  cantidad: true,
  generar(params, azar, ctx) {
    return conTope(cuantosRejilla(ctx, 1, MIN_ALTO, [8, 4]), cuantas(ctx.tamano, 8), (n) => elegir(params, azar, n));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 60), bh = Math.min(38 * k, ch * 0.7), fs = Math.min(22 * k, ch * 0.42);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos, anch = (t) => p.ancho(t, "PB", fs) * 1.1, yb = y + (ch - bh) / 2, ty = y + ch / 2 - fs * 0.35, s = e.solucion.huecos;
      p.marco(x, y, cw, ch, i);
      if (d.compuesta === undefined) {
        const wa = anch(d.a), wb = anch(d.b), tot = 28, resto = cw - 40 - wa - wb - 3 * tot;
        p.text(x + 24, ty, d.a, fs, { f: "PB" }); p.text(x + 24 + wa + tot / 2, ty, "+", fs, { f: "PB", anchor: "middle", gris: 0.4 });
        p.text(x + 24 + wa + tot, ty, d.b, fs, { f: "PB" }); p.text(x + 24 + wa + wb + tot * 1.5, ty, "=", fs, { f: "PB", anchor: "middle", gris: 0.4 });
        p.caja(x + 24 + wa + wb + 2 * tot, yb, Math.max(120, resto + tot), bh, null, 22 * k, s[0]);
      } else {
        const wc = anch(d.compuesta), cj = (cw - 48 - wc - 2 * 28) / 2;
        p.text(x + 24, ty, d.compuesta, fs, { f: "PB" }); p.text(x + 24 + wc + 14, ty, "=", fs, { f: "PB", anchor: "middle", gris: 0.4 });
        p.caja(x + 24 + wc + 28, yb, cj - 14, bh, null, 22 * k, s[0]); p.text(x + 24 + wc + 28 + cj, ty, "+", fs, { f: "PB", anchor: "middle", gris: 0.4 });
        p.caja(x + 24 + wc + 28 + cj + 14, yb, cj - 14, bh, null, 22 * k, s[1]);
      }
    }));
  },
});

function elegir(params, azar, n) {
  const separa = params.tarea === "separa", ps = azar.barajar(compuestasDe()).slice(0, n);
  if (ps.length < n) throw new Error(`«palabra.compuesta» necesita más palabras: solo hay ${ps.length} y hacen falta ${n}.`);
  return {
    enunciado: separa ? "Separa cada palabra compuesta\nen las dos palabras que la forman." : "Junta las dos palabras\npara formar una palabra compuesta.",
    ejercicios: ps.map(([a, b, c]) => (separa ? { datos: { compuesta: c }, solucion: { huecos: [a, b] } } : { datos: { a, b }, solucion: { huecos: [c] } })),
  };
}
