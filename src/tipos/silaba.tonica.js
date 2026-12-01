// silaba.tonica · La sílaba que suena más fuerte (Lengua 3.º, lote 2; LENGUA_3.md, bloque 1).
// datos:    { palabra, modo: "rodea" | "separa", silabas (en «rodea»: las sílabas en fila), n: nº de sílabas }
// solucion: rodea  → { huecos: [], rodea: [índice de la tónica] }
//           separa → { huecos: [las sílabas, una por casilla], rodea: [índice de la tónica] }  (se separa y se rodea la casilla)
// Reglas: nombres y adjetivos del léxico de 2 a 5 sílabas (sin monosílabos); la tónica es la de reglas.js (tonica); agudas, llanas
// y esdrújulas repartidas (con «Solo sin tilde», sin esdrújulas: todas la llevan). Sin repetir.
// Opciones: modo (rodear la sílaba / separar y rodear) · palabras (con y sin tilde / solo sin tilde). Cantidad: 12 tarjetas en 2 columnas (media: 6).
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla, COLOR_SOLUCION } from "../render/papel.js";
import { rodear, casillas } from "../lengua/dibujo.js";
import { claveLetras } from "../lengua/vistas.js";
import { ajusta, dosFilas, crece } from "./_lengua.js";
import { bancoAcento, repartir } from "./_acento.js";

const MIN_ALTO = 56;
const memo = new Map();
function banco(sin) {
  const k = `${sin}|${claveLetras()}`;
  if (!memo.has(k)) memo.set(k, bancoAcento().filter((x) => x.s.length >= 2 && x.s.length <= 5 && !(sin && x.tilde)));
  return memo.get(k);
}

export default registrar({
  id: "silaba.tonica",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    const modo = params.modo === "separa" ? "separa" : "rodea", sin = params.palabras === "sin";
    const n = cuantosRejilla(ctx, 2, MIN_ALTO, [12, 6]);
    const grupos = sin ? ["llana", "aguda"] : ["llana", "aguda", "esdrujula", "llana", "aguda", "esdrujula"];
    const ps = repartir(azar, banco(sin), n, (x) => x.ac, grupos, "silaba.tonica");
    return {
      enunciado: modo === "separa" ? "Separa cada palabra en sílabas y rodea\nla sílaba que suena más fuerte." : "Rodea en cada palabra la sílaba\nque suena más fuerte.",
      ejercicios: ps.map((x) => modo === "separa"
        ? { datos: { palabra: x.p, modo, n: x.s.length }, solucion: { huecos: [...x.s], rodea: [x.t] } }
        : { datos: { palabra: x.p, modo, silabas: [...x.s], n: x.s.length }, solucion: { huecos: [], rodea: [x.t] } }),
    };
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 2, Math.ceil(act.ejercicios.length / 2)), k = crece(ch, 80);
    const x0 = 30, w = cw - x0 - 10;
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      const { arriba, abajo } = dosFilas(y, ch, 0.5);
      const fs = ajusta(p, (q) => p.ancho(d.palabra, "PB", q), w, Math.min(24 * k, arriba.h * 0.62), 12);
      p.text(x + x0 + w / 2, arriba.y + arriba.h / 2 - fs * 0.35, d.palabra, fs, { f: "PB", anchor: "middle" });
      if (d.modo === "rodea") {
        let f2 = Math.min(20 * k, abajo.h * 0.5);
        const gap = () => f2 * 0.5, total = () => d.silabas.reduce((t, s) => t + p.ancho(s, "PB", f2) + f2 * 0.9, 0) + gap() * (d.silabas.length - 1);
        while (f2 > 11 && total() > w) f2 -= 0.5;
        rodear(p, x + x0, abajo.y, w, abajo.h, d.silabas, e.solucion.rodea, { fs: f2, gap: gap(), tarjeta: true });
        return;
      }
      const g = 6, qw = Math.min(54, (w - (d.n - 1) * g) / d.n), qh = Math.min(abajo.h * 0.8, 40 * k);
      casillas(p, x + x0, abajo.y, w, abajo.h, d.n, { sol: e.solucion.huecos, ancho: qw, alto: qh, gap: g, fs: Math.min(18 * k, qh * 0.55) });
      if (p.solucion) {
        const total = d.n * qw + (d.n - 1) * g, cx = x + x0 + (w - total) / 2 + e.solucion.rodea[0] * (qw + g), by = abajo.y + (abajo.h - qh) / 2;
        p.rrect(cx - 4, by - 4, qw + 8, qh + 8, (qh + 8) / 2, { lw: 2.4, stroke: COLOR_SOLUCION });
      }
    }));
  },
});
