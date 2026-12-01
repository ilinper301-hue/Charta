// orto.signos · ¿? y ¡! (Lengua 2.º, lote 2; LENGUA_2.md, bloque 5).
// Tarea «tipo»      datos: { texto: "¿Dónde vives?", opciones: ["pregunta", "exclamación"] }  solucion: { huecos: [], rodea: [0] }   se rodea qué es.
// Tarea «pregunta» / «exclama»  datos: { texto: "Dónde vives", signos: "pregunta" | "exclamacion" }  dos cajas grises, una antes y otra después de la frase;
//                   solucion: { huecos: ["¿", "?"] } (o ["¡", "!"]). En cada ficha solo hay frases de ese tipo (sin los signos puestos, «Qué bonito» puede ser pregunta o exclamación).
// Banco: PREGUNTAS y EXCLAMACIONES de src/tipos/_orto.js (24 de cada; sin repetir). Opciones: tarea.
// Cantidad: «tipo» 12 tarjetas en 2 columnas (media: 6); «pon» 8 filas (media: 4); «Más ejercicios» las que caben con 52 pt (tipo) o 44 pt (pon).
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { rodear } from "../lengua/dibujo.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { PREGUNTAS, EXCLAMACIONES } from "./_orto.js";

const MIN_ALTO = { tipo: 52, pon: 44 };
const CLASES = ["pregunta", "exclamación"];
export const conSignos = (t, exclama) => (exclama ? `¡${t}!` : `¿${t}?`);

export default registrar({
  id: "orto.signos",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    const tipo = !params.tarea || params.tarea === "tipo";
    return conTope(cuantosRejilla(ctx, tipo ? 2 : 1, tipo ? MIN_ALTO.tipo : MIN_ALTO.pon, tipo ? [12, 6] : [8, 4]), cuantas(ctx.tamano, tipo ? 12 : 8), (n) => elegir(params, azar, n));
  },
  dibujar(p, act) {
    const tipo = !act.params.tarea || act.params.tarea === "tipo", cols = tipo ? 2 : 1;
    const { cel, cw, ch } = p.rejilla(TOP, cols, Math.ceil(act.ejercicios.length / cols)), k = crece(ch, tipo ? 80 : 56);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      if (tipo) {
        const hb = Math.min(34 * k, ch * 0.4), fsT = Math.min(26 * k, (ch - hb) * 0.5);
        let fs = fsT; while (fs > 14 && p.ancho(d.texto, "PB", fs) > cw - 30) fs -= 1;
        p.text(x + cw / 2, y + hb + (ch - hb) / 2 - fs * 0.35, d.texto, fs, { f: "PB", anchor: "middle" });
        let f2 = Math.min(16 * k, hb * 0.55);
        while (f2 > 10 && d.opciones.reduce((t, o) => t + p.ancho(o, "PB", f2) + f2 * 0.9, 0) + 12 > cw - 20) f2 -= 0.5;
        rodear(p, x + 8, y + 2, cw - 16, hb + 4, d.opciones, e.solucion.rodea, { fs: f2, gap: 12, tarjeta: true });
      } else {
        const bh = Math.min(38 * k, ch * 0.7), bw = bh * 0.9, fs = Math.min(26 * k, ch * 0.5);
        let f = fs; while (f > 14 && p.ancho(d.texto, "PB", f) * 1.08 > cw - 40 - 2 * (bw + 10)) f -= 1;
        const tw = p.ancho(d.texto, "PB", f) * 1.08, x0 = x + (cw - (tw + 2 * (bw + 10))) / 2;
        p.caja(x0, y + (ch - bh) / 2, bw, bh, null, 22 * k, e.solucion.huecos[0]);
        p.text(x0 + bw + 10, y + ch / 2 - f * 0.35, d.texto, f, { f: "PB" });
        p.caja(x0 + bw + 20 + tw, y + (ch - bh) / 2, bw, bh, null, 22 * k, e.solucion.huecos[1]);
      }
    }));
  },
});

function elegir(params, azar, n) {
  const tarea = params.tarea || "tipo";
  if (tarea === "tipo") {
    const ps = azar.barajar(PREGUNTAS).slice(0, Math.ceil(n / 2)), es = azar.barajar(EXCLAMACIONES).slice(0, Math.floor(n / 2));
    if (ps.length + es.length < n) throw new Error(`«orto.signos» necesita más frases: solo hay ${ps.length + es.length} y hacen falta ${n}.`);
    return {
      enunciado: "Rodea si es una pregunta\no una exclamación.",
      ejercicios: azar.barajar([...ps.map((t) => ({ t, ex: false })), ...es.map((t) => ({ t, ex: true }))]).map(({ t, ex }) => ({
        datos: { texto: conSignos(t, ex), opciones: CLASES }, solucion: { huecos: [], rodea: [ex ? 1 : 0] },
      })),
    };
  }
  const ex = tarea === "exclama", banco = azar.barajar(ex ? EXCLAMACIONES : PREGUNTAS);
  if (banco.length < n) throw new Error(`«orto.signos» necesita más frases: solo hay ${banco.length} y hacen falta ${n}.`);
  return {
    enunciado: ex ? "Escribe los signos de exclamación\nque faltan." : "Escribe los signos de interrogación\nque faltan.",
    ejercicios: banco.slice(0, n).map((t) => ({ datos: { texto: t, signos: ex ? "exclamacion" : "pregunta" }, solucion: { huecos: ex ? ["¡", "!"] : ["¿", "?"] } })),
  };
}
