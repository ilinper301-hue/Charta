// Charta · dibujo común de los tipos gram.* (Lengua 2.º, lote 4). Sin DOM.
import { rodear } from "../lengua/dibujo.js";

const X = 1.1;   // los textos junto a otros elementos se miden ×1,1 (los PNG de prueba usan otra letra y se pisaban)

/** Un texto a la izquierda («la casa ____», «Ayer yo ____ (comer)») y a su derecha las opciones para rodear, todo en una fila centrada en la tarjeta (x, y, w, ch).
 *  La letra baja hasta que cabe (mínimo 12); las opciones van un poco más pequeñas que el texto. */
export function textoYOpciones(p, x, y, w, ch, texto, opciones, rodea, k = 1) {
  let fs = Math.min(22 * k, ch * 0.4);
  const anchoOp = (f) => opciones.reduce((t, o) => t + (p.ancho(o, "PB", f) + f * 0.9) * X, 0) + 12 * (opciones.length - 1);
  while (fs > 12 && p.ancho(texto, "PB", fs) * X + anchoOp(fs * 0.85) + 50 > w) fs -= 0.5;
  const tw = p.ancho(texto, "PB", fs) * X, x0 = x + 18;
  p.text(x0, y + ch / 2 - fs * 0.35, texto, fs, { f: "PB" });
  rodear(p, x0 + tw + 8, y, w - (x0 - x) - tw - 8 - 6, ch, opciones, rodea, { fs: fs * 0.85, gap: 12, tarjeta: true });
}

/** Una frase con sus palabras para rodear (una fila centrada; la letra baja hasta que cabe, mínimo 12). */
export function frasePalabras(p, x, y, w, ch, palabras, rodeadas, k = 1) {
  const ancho = w - 40, anchoDe = (fs) => palabras.reduce((t, q) => t + p.ancho(q, "PB", fs) + fs * 0.9, 0) + 14 * (palabras.length - 1);
  let fs = Math.min(24 * k, ch * 0.42); while (fs > 12 && anchoDe(fs) > ancho) fs -= 0.5;
  // El signo final se dibuja fuera del círculo («grande» rodeada y el punto detrás).
  const ult = palabras.length - 1, m = palabras[ult].match(/^(.*?)([.,!?¡¿…]+)$/);
  const limpias = m ? [...palabras.slice(0, ult), m[1]] : palabras;
  const cajas = rodear(p, x + 30, y, ancho, ch, limpias, rodeadas, { fs, gap: 14 });
  if (m) { const c = cajas[ult]; p.text(c.x + c.w + 2, y + ch / 2 - fs * 0.35, m[2], fs, { f: "PB" }); }
}
