// silaba.clasifica · Agudas, llanas y esdrújulas (Lengua 3.º, lote 2; LENGUA_3.md, bloque 1).
// datos:    { palabra, tarea: "acento" | "silabas", opciones: ["aguda", "llana", "esdrújula"] | ["1", "2", "3", "4"] }
// solucion: { huecos: [], rodea: [índice de la caja] }
// Reglas: nombres y adjetivos del léxico (sin repetir). «acento»: de 2 a 5 sílabas, tantas agudas como llanas y esdrújulas
// (acentuacion de reglas.js; con «Solo sin tilde», sin esdrújulas); «silabas»: de 1 a 4 sílabas repartidas (silabas de reglas.js).
// Opciones: tarea · palabras (con y sin tilde / solo sin tilde). Cantidad: 12 tarjetas en 2 columnas (media: 6).
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { rodear } from "../lengua/dibujo.js";
import { claveLetras } from "../lengua/vistas.js";
import { crece } from "./_lengua.js";
import { bancoAcento, repartir, ACENTOS, OPCIONES_ACENTO } from "./_acento.js";

const MIN_ALTO = 52;
const NUMEROS = ["1", "2", "3", "4"];
const memo = new Map();
function banco(tarea, sin) {
  const k = `${tarea}|${sin}|${claveLetras()}`;
  if (!memo.has(k)) memo.set(k, bancoAcento().filter((x) => (tarea === "silabas" ? x.s.length <= 4 : x.s.length >= 2 && x.s.length <= 5) && !(sin && x.tilde)));
  return memo.get(k);
}

export default registrar({
  id: "silaba.clasifica",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    const tarea = params.tarea === "silabas" ? "silabas" : "acento", sin = params.palabras === "sin";
    const n = cuantosRejilla(ctx, 2, MIN_ALTO, [12, 6]);
    if (tarea === "silabas") {
      const ps = repartir(azar, banco(tarea, sin), n, (x) => x.s.length, [2, 3, 1, 4, 2, 3], "silaba.clasifica");
      return {
        enunciado: "¿Cuántas sílabas tiene cada palabra?\nRodea el número.",
        ejercicios: ps.map((x) => ({ datos: { palabra: x.p, tarea, opciones: NUMEROS }, solucion: { huecos: [], rodea: [x.s.length - 1] } })),
      };
    }
    const ps = repartir(azar, banco(tarea, sin), n, (x) => x.ac, sin ? ["llana", "aguda"] : ACENTOS, "silaba.clasifica");
    return {
      enunciado: "¿Es aguda, llana o esdrújula?\nRodea lo que es cada palabra.",
      ejercicios: ps.map((x) => ({ datos: { palabra: x.p, tarea, opciones: OPCIONES_ACENTO }, solucion: { huecos: [], rodea: [ACENTOS.indexOf(x.ac)] } })),
    };
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 2, Math.ceil(act.ejercicios.length / 2)), k = crece(ch, 80);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      const hb = Math.min(32 * k, ch * 0.42);
      let fs = Math.min(26 * k, (ch - hb) * 0.5); while (fs > 14 && p.ancho(d.palabra, "PB", fs) > cw - 40) fs -= 1;
      p.text(x + cw / 2, y + hb + (ch - hb) / 2 - fs * 0.35, d.palabra, fs, { f: "PB", anchor: "middle" });
      let f2 = Math.min(15 * k, hb * 0.55);
      const gap = d.tarea === "silabas" ? 16 : 10;
      while (f2 > 10 && d.opciones.reduce((t, o) => t + p.ancho(o, "PB", f2) + f2 * 0.9 + gap, 0) > cw - 16) f2 -= 0.5;
      rodear(p, x + 8, y + 2, cw - 16, hb + 4, d.opciones, e.solucion.rodea, { fs: f2, gap, tarjeta: true });
    }));
  },
});
