// palabra.diminutivo · Pequeño y grande (Lengua 2.º, lote 3; LENGUA_2.md, bloque 3).
// Tarea «ito» (por defecto): palabras de los campos de 1.º que acaban en -o/-a → -ito/-ita (gato → gatito); `vale()` de _vocab.js deja fuera los casos con c, g, z, q y los dudosos. datos { palabra } solucion { huecos: [diminutivo] }
// Tarea «azo»: aumentativos en -azo/-aza del banco AUMENTATIVOS (perro → perrazo): se dice el sufijo en el enunciado, así solo hay una respuesta. 8 ejercicios (media 4).
// «ito»: 2 columnas, 16 (media 8); «Más ejercicios» las que caben con 40 pt. Opciones: tarea.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { buscar } from "../lengua/palabras.js";
import { claveLetras } from "../lengua/vistas.js";
import { ajusta, cuantas, conTope } from "./_lengua.js";
import { AUMENTATIVOS, diminutivo, vale } from "./_vocab.js";

const MIN_ALTO = 40, CAMPOS = ["animales", "comida", "ropa", "casa", "escuela", "juguetes"];
const memo = new Map();
const banco = () => {
  const k = claveLetras();
  if (!memo.has(k)) memo.set(k, [...new Set(buscar({ cat: ["n"], tipo: "mixtas", minLetras: 3, maxLetras: 8 }).filter((e) => e.k && e.k.some((c) => CAMPOS.includes(c)) && vale(e)).map((e) => e.p))]);
  return memo.get(k);
};

export default registrar({
  id: "palabra.diminutivo",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    const azo = params.tarea === "azo";
    return azo ? elegir(azar, cuantas(ctx.tamano, 8), true) : conTope(cuantosRejilla(ctx, 2, MIN_ALTO, [16, 8]), cuantas(ctx.tamano, 16), (n) => elegir(azar, n, false));
  },
  dibujar(p, act) {
    const es = act.ejercicios, cols = 2, { cel, cw, ch } = p.rejilla(TOP, cols, Math.ceil(es.length / cols)), wp = 120, bx = 28 + wp + 20;
    es.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], bh = Math.min(36, ch * 0.7);
      p.marco(x, y, cw, ch, i);
      const fs = ajusta(p, (q) => p.ancho(e.datos.palabra, "PB", q), wp, Math.min(26, ch * 0.5), 10);
      p.text(x + 28, y + ch / 2 - fs * 0.35, e.datos.palabra, fs, { f: "PB" });
      p.text(x + bx - 10, y + ch / 2 - 16 * 0.35, "→", 16, { f: "PB", anchor: "middle", gris: 0.4 });
      p.caja(x + bx, y + (ch - bh) / 2, cw - bx - 10, bh, null, 22, e.solucion.huecos[0]);
    }));
  },
});

function elegir(azar, n, azo) {
  if (azo) {
    const ps = azar.barajar(AUMENTATIVOS).slice(0, n);
    if (ps.length < n) throw new Error(`«palabra.diminutivo» necesita más palabras: solo hay ${ps.length} y hacen falta ${n}.`);
    return { enunciado: "Escribe cada palabra en grande,\ncon -azo o -aza.", ejercicios: ps.map(([a, b]) => ({ datos: { palabra: a }, solucion: { huecos: [b] } })) };
  }
  const ps = azar.muestra(banco(), n);
  if (ps.length < n) throw new Error(`«palabra.diminutivo» necesita más palabras: solo hay ${ps.length} y hacen falta ${n}.`);
  return { enunciado: "Escribe cada palabra en pequeño,\ncon -ito o -ita.", ejercicios: ps.map((q) => ({ datos: { palabra: q }, solucion: { huecos: [diminutivo(q)] } })) };
}
