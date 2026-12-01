// orto.tilde · ¿Lleva tilde? (Lengua 3.º, lote 2; LENGUA_3.md, bloque 1).
// datos:    { palabra: "arbol" (sin tilde), articulo: "el", tarea: "escribe" | "pon", opciones: ["aguda", "llana", "esdrújula"] }
// solucion: escribe → { huecos: ["árbol"], rodea: [1] }       (se escribe la palabra bien y se rodea qué es)
//           pon     → { huecos: [], rodea: [1], tilde: 1 }      (se pone la tilde encima, si la lleva; `tilde` = posición de la vocal o -1)
// Reglas generales completas (llevaTilde en _acento.js): agudas en n, s o vocal; llanas en otra letra; esdrújulas siempre.
// Solo nombres del léxico (con su artículo, que deshace «el circulo / circulo») cuya tilde explica la regla; sin monosílabos,
// hiatos con tilde (día, maíz, baúl) ni tilde diacrítica; fuera las que sin tilde son otra palabra (papá, sábana).
// Mezcla: la mitad con tilde (agudas, llanas y esdrújulas) y la mitad sin (agudas y llanas). Opción `clase`: solo agudas, llanas o esdrújulas.
// Cantidad: 12 tarjetas en 2 columnas (media: 6).
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla, COLOR_SOLUCION } from "../render/papel.js";
import { rodear } from "../lengua/dibujo.js";
import { crece } from "./_lengua.js";
import { bancoTilde, repartir, ACENTOS, OPCIONES_ACENTO, posTilde, quitarTilde } from "./_acento.js";

const MIN_ALTO = 64;
const GRUPOS = {
  mezcla: ["agudaT", "llana", "esdrujulaT", "aguda", "llanaT", "llana", "agudaT", "aguda"],
  aguda: ["agudaT", "aguda"], llana: ["llanaT", "llana"], esdrujula: ["esdrujulaT"],
};

export default registrar({
  id: "orto.tilde",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    const tarea = params.tarea === "pon" ? "pon" : "escribe", clase = GRUPOS[params.clase] ? params.clase : "mezcla";
    const n = cuantosRejilla(ctx, 2, MIN_ALTO, [12, 6]);
    const ps = repartir(azar, bancoTilde(), n, (x) => x.ac + (x.tilde ? "T" : ""), GRUPOS[clase], "orto.tilde");
    return {
      enunciado: tarea === "pon" ? "Pon la tilde a las palabras que la llevan\ny rodea si son agudas, llanas o esdrújulas." : "Escribe cada palabra, con tilde si la lleva,\ny rodea si es aguda, llana o esdrújula.",
      ejercicios: ps.map((x) => {
        const datos = { palabra: quitarTilde(x.p), articulo: x.art, tarea, opciones: OPCIONES_ACENTO }, rodea = [ACENTOS.indexOf(x.ac)];
        return { datos, solucion: tarea === "pon" ? { huecos: [], rodea, tilde: posTilde(x.p) } : { huecos: [x.p], rodea } };
      }),
    };
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 2, Math.ceil(act.ejercicios.length / 2)), k = crece(ch, 90);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos, x0 = x + 28, w = cw - 38;
      p.marco(x, y, cw, ch, i);
      const hb = Math.min(30 * k, ch * 0.4), ya = y + hb + 4, ha = ch - hb - 8;       // abajo: aguda · llana · esdrújula; arriba: la palabra
      const art = d.articulo + " ";
      if (d.tarea === "escribe") {
        const wc = Math.min(w * 0.48, 150), hc = Math.min(ha * 0.8, 40 * k), wt = (w - wc - 12) * 0.92;
        let fs = Math.min(22 * k, ha * 0.5); while (fs > 10 && p.ancho(art, "PM", fs) + p.ancho(d.palabra, "PB", fs) > wt) fs -= 0.5;
        const by = ya + ha / 2 - fs * 0.35;
        p.text(x0, by, art, fs, { f: "PM", gris: 0.35 });
        p.text(x0 + p.ancho(art, "PM", fs), by, d.palabra, fs, { f: "PB" });
        p.caja(x0 + w - wc, ya + (ha - hc) / 2, wc, hc, null, Math.min(20 * k, hc * 0.55), e.solucion.huecos[0]);
      } else {
        let fs = Math.min(30 * k, ha * 0.6); while (fs > 14 && p.ancho(art, "PM", fs) + p.ancho(d.palabra, "PB", fs) > w * 0.9) fs -= 0.5;
        const wa = p.ancho(art, "PM", fs), tot = wa + p.ancho(d.palabra, "PB", fs), bx = x0 + (w - tot) / 2 + wa, by = ya + ha / 2 - fs * 0.45;
        p.text(bx - wa, by, art, fs, { f: "PM", gris: 0.35 });
        p.text(bx, by, d.palabra, fs, { f: "PB" });
        const t = e.solucion.tilde;
        if (p.solucion && t >= 0) {   // la tilde, en rojo, sobre la vocal
          const vx = bx + p.ancho(d.palabra.slice(0, t), "PB", fs) + p.ancho(d.palabra[t], "PB", fs) / 2;
          p.line(vx - fs * 0.05, by + fs * 0.64, vx + fs * 0.13, by + fs * 0.86, { lw: Math.max(1.6, fs * 0.09), gris: COLOR_SOLUCION });
        }
      }
      let f2 = Math.min(14 * k, hb * 0.55);
      while (f2 > 10 && d.opciones.reduce((t, o) => t + p.ancho(o, "PB", f2) + f2 * 0.9 + 10, 0) > cw - 16) f2 -= 0.5;
      rodear(p, x + 8, y + 2, cw - 16, hb, d.opciones, e.solucion.rodea, { fs: f2, gap: 10, tarjeta: true });
    }));
  },
});
