// Charta · dibujo común de los tipos gram.* (Lengua 2.º, lote 4). Sin DOM.
import { rodear } from "../lengua/dibujo.js";
import { COLOR_SOLUCION } from "../render/papel.js";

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

/** Una frase larga en dos líneas (las palabras se reparten por letras) con sus palabras para rodear. La letra baja hasta que cabe (mínimo 12); el signo final queda fuera del círculo. */
export function fraseLarga(p, x, y, w, ch, palabras, rodeadas, k = 1) {
  const ancho = w - 40, total = palabras.reduce((t, q) => t + q.length + 1, 0);
  let corte = 1, acum = 0;
  for (let i = 0; i < palabras.length; i++) { acum += palabras[i].length + 1; if (acum >= total / 2) { corte = i + 1; break; } }
  if (corte >= palabras.length) corte = palabras.length - 1;
  const lineas = [palabras.slice(0, corte), palabras.slice(corte)], inicios = [0, corte];
  const anchoDe = (ps, fs) => ps.reduce((t, q) => t + p.ancho(q, "PB", fs) + fs * 0.9, 0) + 14 * (ps.length - 1);
  let fs = Math.min(21 * k, ch * 0.27); while (fs > 12 && Math.max(...lineas.map((l) => anchoDe(l, fs))) > ancho) fs -= 0.5;
  const hl = ch / 2, ok = new Set(rodeadas);
  lineas.forEach((ps, li) => {
    const yl = y + (li === 0 ? hl : 0), ult = ps.length - 1, final = li === 1, m = final ? ps[ult].match(/^(.*?)([.,!?¡¿…]+)$/) : null;
    const limpias = m ? [...ps.slice(0, ult), m[1]] : ps;
    const cajas = rodear(p, x + 30, yl, ancho, hl, limpias, ps.flatMap((_, j) => (ok.has(inicios[li] + j) ? [j] : [])), { fs, gap: 14 });
    if (m) { const c = cajas[ult]; p.text(c.x + c.w + 2, yl + hl / 2 - fs * 0.35, m[2], fs, { f: "PB" }); }
  });
}

/** Una frase en una fila con el sujeto y/o el predicado marcados en la solución: sujeto = [primera, última] palabra (se rodea en rojo), predicado (se rodea o, con `subraya`, se subraya en rojo).
 *  `pista`: texto gris debajo (¿Quién llega?). La letra baja hasta que cabe (mínimo 12). */
export function fraseSpans(p, x, y, w, ch, palabras, { sujeto = null, predicado = null, subraya = false, pista = null, k = 1 } = {}) {
  const ancho = w - 40, gapDe = (fs) => fs * 0.95;
  const anchoDe = (fs) => palabras.reduce((t, q) => t + p.ancho(q, "PB", fs), 0) + gapDe(fs) * (palabras.length - 1) + 16;
  let fs = Math.min(24 * k, ch * (pista ? 0.3 : 0.38)); while (fs > 12 && anchoDe(fs) > ancho) fs -= 0.5;
  const yb = y + (pista ? ch * 0.52 : ch / 2) - fs * 0.35, bh = fs * 1.55, gap = gapDe(fs), xs = [];
  let cx = x + (w - anchoDe(fs)) / 2 + 8;
  palabras.forEach((q, i) => { xs.push(cx); p.text(cx, yb, q, fs, { f: "PB" }); cx += p.ancho(q, "PB", fs) + gap; });
  const caja = ([a, b]) => ({ x: xs[a] - 6, w: xs[b] + p.ancho(palabras[b], "PB", fs) - xs[a] + 12 });
  if (p.solucion) {
    if (sujeto) { const c = caja(sujeto); p.rrect(c.x, yb + fs * 0.35 - bh / 2 + 1, c.w, bh, bh / 2, { lw: 2.4, stroke: COLOR_SOLUCION }); }
    if (predicado) {
      const c = caja(predicado);
      if (subraya) p.line(c.x + 4, yb - fs * 0.22, c.x + c.w - 4, yb - fs * 0.22, { lw: 2.4, gris: COLOR_SOLUCION });
      else p.rrect(c.x, yb + fs * 0.35 - bh / 2 + 1, c.w, bh, bh / 2, { lw: 2.4, stroke: COLOR_SOLUCION });
    }
  }
  if (pista) p.text(x + w / 2, y + ch * 0.13, pista, Math.max(12, fs * 0.62), { f: "PB", anchor: "middle", gris: 0.5 });
}

/** Una fila con unas opciones para rodear y, a su derecha, el resto de la frase («→ [Ellos] [Ellas] [Él] juegan en el patio.»). La letra baja hasta que cabe (mínimo 12). */
export function opcionesYTexto(p, x, y, w, ch, opciones, rodea, texto, k = 1) {
  let fs = Math.min(20 * k, ch * 0.4);
  const anchoOp = (f) => opciones.reduce((t, o) => t + (p.ancho(o, "PB", f) + f * 0.9) * X, 0) + 10 * (opciones.length - 1);
  while (fs > 12 && 22 + anchoOp(fs) + 14 + p.ancho(texto, "PB", fs) * X > w - 20) fs -= 0.5;
  const x0 = x + 14, ao = anchoOp(fs);
  p.text(x0, y + ch / 2 - fs * 0.35, "→", fs, { f: "PB", gris: 0.4 });
  rodear(p, x0 + 22, y, ao, ch, opciones, rodea, { fs, gap: 10, tarjeta: true });
  p.text(x0 + 22 + ao + 14, y + ch / 2 - fs * 0.35, texto, fs, { f: "PB" });
}
