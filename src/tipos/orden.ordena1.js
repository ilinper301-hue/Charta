// orden.ordena1 · Ordena de menor a mayor (port de _o_ordena() del motor). Con `tipoOrdena` lo reutiliza orden.ordena2.
// datos:    { valores: [n números distintos, desordenados], desc: false }      (n = opción «n», 3–5, por defecto 4)
// solucion: { huecos: [valores ordenados de menor a mayor] }   (con desc = true, de mayor a menor)
// Opciones: n (3–5); desde (número mínimo, vacío = 1; si no caben n números, se baja a R − n + 1); cerca (si_no): números de la misma decena (desde rango 20).
// Cantidad: «Más grandes» = 6 filas a lo ancho (3 en media), el diseño de siempre; «Más ejercicios» = dos columnas
// con las filas que caben con tarjetas ≥ MIN_ALTO (12 y 6), sin las etiquetas «Números» / «De menor a mayor».
import { registrar } from "../nucleo/tipos.js";
import { TOP, M, W, cuantosRejilla } from "../render/papel.js";

const MIN_ALTO = 100;   // alto mínimo de tarjeta en dos columnas
import { grupo } from "./orden.signos.js";

export function tipoOrdena(id, desc) {
  return registrar({
    id,
    version: 2,
    cantidad: true,
    generar(params, azar, ctx) {
      const R = params.rango ?? 10, n = Math.max(3, Math.min(5, params.n || 4)), cnt = cuantosRejilla(ctx, 2, MIN_ALTO, [6, 3]);
      const desde = Math.max(1, Math.min(R - n + 1, params.desde || 1));
      const ejercicios = [];
      for (let i = 0; i < cnt; i++) {
        let gr = grupo(n, R, azar, !!params.cerca, desde);
        const meta = gr.slice().sort((a, b) => desc ? b - a : a - b);
        while (gr.join() === meta.join()) gr = azar.barajar(gr);
        ejercicios.push({ datos: { valores: gr, desc }, solucion: { huecos: meta } });
      }
      return { enunciado: `Escribe los números ordenados de ${desc ? "mayor a menor" : "menor a mayor"} en los cuadros grises.`, ejercicios };
    },
    dibujar(p, act) {
      if (act.ejercicios.length > (p.parte < 1 ? 3 : 6)) return dosColumnas(p, act, desc);
      const rows = 6, GY = 10, rh = (TOP - M - (rows - 1) * GY) / rows, bw = 44, bh = 36, g = 16, lw = 132;
      act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
        const gr = e.datos.valores, n = gr.length, y = TOP - (i + 1) * rh - i * GY;
        p.marco(M, y, W - 2 * M, rh);
        const bx = M + 16 + lw + (W - 2 * M - 32 - lw - (n * bw + (n - 1) * g)) / 2;
        p.text(M + 16, y + rh - 14 - bh / 2 - 3, "Números", 10, { f: "PM", gris: 0.3 });
        p.text(M + 16, y + 14 + bh / 2 - 3, desc ? "De mayor a menor" : "De menor a mayor", 10, { f: "PM", gris: 0.3 });
        for (let j = 0; j < n; j++) {
          p.caja(bx + j * (bw + g), y + rh - 14 - bh, bw, bh, gr[j], 18);
          p.caja(bx + j * (bw + g), y + 14, bw, bh, null, 18, e.solucion.huecos[j]);
          if (j < n - 1) p.text(bx + j * (bw + g) + bw + g / 2, y + 14 + bh / 2 - 6, desc ? ">" : "<", 17, { f: "PB", anchor: "middle" });
        }
      }));
    },
  });
}

/** «Más ejercicios»: rejilla elástica de 2 columnas; las cajas crecen con la tarjeta (máx. las de siempre). */
function dosColumnas(p, act, desc) {
  const { cel, cw, ch } = p.rejilla(TOP, 2, Math.ceil(act.ejercicios.length / 2));
  const n = act.ejercicios[0].datos.valores.length, g = 14;
  const bw = Math.min(44, (cw - 24 - (n - 1) * g) / n), bh = Math.min(36, (ch - 34) / 2, bw * 0.85), fs = Math.min(18, 0.5 * bh);
  act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
    const [x, y] = cel[i], gr = e.datos.valores, bx = x + (cw - (n * bw + (n - 1) * g)) / 2, gap = (ch - 2 * bh) / 3;
    p.marco(x, y, cw, ch);
    for (let j = 0; j < n; j++) {
      p.caja(bx + j * (bw + g), y + 2 * gap + bh, bw, bh, gr[j], fs);
      p.caja(bx + j * (bw + g), y + gap, bw, bh, null, fs, e.solucion.huecos[j]);
      if (j < n - 1) p.text(bx + j * (bw + g) + bw + g / 2, y + gap + bh / 2 - 0.33 * fs, desc ? ">" : "<", fs * 1.15, { f: "PB", anchor: "middle" });
    }
  }));
}

export default tipoOrdena("orden.ordena1", false);
