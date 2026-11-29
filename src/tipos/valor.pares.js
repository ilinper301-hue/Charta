// valor.pares · Pares e impares (port de _v_pares() del motor).
// Modo null («rodear»):  datos { n }  → solucion { huecos: [], rodea: "par" | "impar" }   (n = 1..min(R, 20); se cuentan los puntos y se rodea)
//   Completa: 12 casillas (4 filas × 3), 6 pares y 6 impares barajados; media: 6. Cantidad (rejilla elástica, p.rejilla): «Más grandes» = 12 y 6 (tarjetas que llenan el panel, puntos hasta 22 pt);
//   «Más ejercicios» = las filas de 3 que caben con tarjetas ≥ 104 pt (18 y 8: pares e impares a partes iguales, así que siempre un número par, y sin pasar de los números distintos del banco).
// Modo "clasifica" (solo completa): UN ejercicio  datos { numeros: [..], pares: k, impares: k' }  (k, k' = min(6, nº de pares/impares ≤ R))
//   solucion { huecos: [pares ordenados…, impares ordenados…] }   (primero los cuadros de la columna PARES, de arriba abajo; luego los de IMPARES)
import { registrar } from "../nucleo/tipos.js";
import { TOP, M, W, INK, COLOR_SOLUCION } from "../render/papel.js";
import { cuantos } from "./_elastica.js";
import { muestra } from "./valor.canje.js";

const orden = (l) => l.slice().sort((a, b) => a - b);

export default registrar({
  id: "valor.pares",
  version: 4,
  cantidad: true,
  generar(params, azar, ctx) {
    const { tamano } = ctx;
    const R = params.rango ?? 10;
    const desde = Math.max(1, Math.min(params.desde || 1, Math.min(R, 20) - 11));   // «Desde el número»: se baja para que queden 6 pares y 6 impares
    if (params.modo === "clasifica") {
      if (tamano === "media") throw new Error("Clasificar pares e impares solo en página completa.");
      const ev = [], od = [];
      for (let v = desde; v <= R; v++) (v % 2 ? od : ev).push(v);
      const E = azar.muestra(ev, Math.min(6, ev.length)), O = azar.muestra(od, Math.min(6, od.length));
      return {
        enunciado: "Escribe cada número en su columna: pares o impares.",
        ejercicios: [{ datos: { numeros: azar.barajar([...E, ...O]), pares: E.length, impares: O.length }, solucion: { huecos: [...orden(E), ...orden(O)] } }],
      };
    }
    const cap = Math.min(R, 20), ev = [], od = [];
    for (let v = desde; v <= cap; v++) (v % 2 ? od : ev).push(v);
    let cnt = cuantos(ctx, 3, 104, [12, 6], 2 * Math.min(ev.length, od.length));
    cnt -= cnt % 2;   // mitad pares y mitad impares (una tarjeta menos si la rejilla sale impar)
    const nums = azar.barajar([...muestra(ev, cnt / 2, azar), ...muestra(od, cnt / 2, azar)]);
    return {
      enunciado: "Cuenta los puntos de cada casilla y rodea si el número es par o impar.",
      ejercicios: nums.map((n) => ({ datos: { n }, solucion: { huecos: [], rodea: n % 2 ? "impar" : "par" } })),
    };
  },
  dibujar(p, act) {
    if (act.ejercicios[0]?.datos.numeros) return clasifica(p, act);
    const { cel, cw, ch } = p.rejilla(TOP, 3, Math.ceil(act.ejercicios.length / 3));
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], { n } = e.datos;
      p.marco(x, y, cw, ch, i);
      const cols = Math.ceil(n / 2), pitch = Math.min(22, (cw - 36) / cols), r = Math.min(6, pitch * 0.32);
      const x0 = x + cw / 2 - (cols - 1) * pitch / 2, yc = y + 52 + (ch - 52 - 24) / 2;   // los puntos, entre las casillas PAR/IMPAR y el borde de arriba
      for (let k = 0; k < n; k++) p.circle(x0 + Math.floor(k / 2) * pitch, yc + pitch / 2 - (k % 2) * pitch, r, { fill: INK, stroke: null });
      ["PAR", "IMPAR"].forEach((lab, j) => {
        const bx = x + cw / 2 + (j - 1) * 70 + 3;
        p.rrect(bx, y + 14, 64, 30, 8);
        p.text(bx + 32, y + 25, lab, 11, { f: "PB", anchor: "middle" });
        if (p.solucion && e.solucion.rodea === lab.toLowerCase()) p.rrect(bx - 4, y + 10, 72, 38, 11, { lw: 2.4, stroke: COLOR_SOLUCION });   // solución: rodeada en rojo
      });
    }));
  },
});

function clasifica(p, act) {
  const e = act.ejercicios[0], { numeros, pares, impares } = e.datos, sol = e.solucion.huecos;
  p.ejercicio(e.id, () => {
    const bw = 56, bh = 46, g = 12, ph = 132;
    p.marco(M, TOP - ph, W - 2 * M, ph);
    numeros.forEach((v, j) => {
      const r_ = Math.floor(j / 6), k = j % 6, m = Math.min(6, numeros.length - 6 * r_);
      const bx = M + (W - 2 * M - (m * bw + (m - 1) * g)) / 2;
      p.caja(bx + k * (bw + g), TOP - 14 - bh - r_ * (bh + 10), bw, bh, v, 20);
    });
    const t2 = TOP - ph - 12, pw = (W - 2 * M - 12) / 2;
    [["PARES", pares, 0], ["IMPARES", impares, pares]].forEach(([tit, cnt, off], j) => {
      const px = M + j * (pw + 12);
      p.marco(px, M, pw, t2 - M);
      p.text(px + pw / 2, t2 - 30, tit, 15, { f: "PB", anchor: "middle" });
      for (let k = 0; k < cnt; k++) p.caja(px + (pw - 120) / 2, t2 - 50 - 60 - k * 74, 120, 60, null, 22, sol[off + k]);
    });
  });
}
