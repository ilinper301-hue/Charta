// palabra.prefijos · Prefijos y sufijos (Lengua 3.º, lote 4; LENGUA_3.md, bloque 3). Banco AFIJOS de _vocab3.js, hecho a mano.
// Afijos: des-, in-/im-, re-, pre-, sub- (prefijos) y -ero/-era, -ería, -dor/-dora, -oso/-osa, -al (sufijos); ≥ 12 palabras de cada uno.
// Tarea «forma» (prefijo + base = ☐; base + sufijo = ☐): datos { afijo: "des-", lado: "pre" | "suf", base: "hacer" }  solucion { huecos: ["deshacer"] }
//   (con -dor el infinitivo pierde la -r: jugar + -dor = jugador; con -ero, -oso, -al, la vocal final: zapato + -ero = zapatero).
// Tarea «rodea» (rodear la parte añadida): datos { palabra, lado }  solucion { huecos: [], rodea: [índices de las letras del afijo] }; el dibujo rodea esas letras en rojo en la solución.
//   Al mezclar prefijos y sufijos no entran las palabras que pueden confundirse (inicial empieza por «in», informal acaba en «al»): el afijo es uno solo.
// 1 columna: 8 ejercicios (media: 4); «Más ejercicios» los que caben con 44 pt. Ninguna base ni palabra sale dos veces en la ficha. Opciones: tarea · afijo.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { COLOR_SOLUCION } from "../render/papel.js";
import { sinTildes } from "../lengua/reglas.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { AFIJOS, FORMAS_PRE, FORMAS_SUF } from "./_vocab3.js";

const MIN_ALTO = 44;
const PRE = Object.keys(AFIJOS).filter((k) => AFIJOS[k].tipo === "pre"), SUF = Object.keys(AFIJOS).filter((k) => AFIJOS[k].tipo === "suf");

/** ¿Se confunde el afijo de esta palabra con el del otro lado? (para «rodea» con prefijos y sufijos mezclados) */
export const confusa = (lado, palabra) => {
  const q = sinTildes(palabra.toLowerCase());
  return lado === "suf" ? FORMAS_PRE.some((f) => q.startsWith(f)) : FORMAS_SUF.some((f) => q.endsWith(f));
};
/** Letras del afijo en la palabra (índices). */
export const partes = (lado, forma, palabra) => {
  const n = forma.replace("-", "").length;
  return Array.from({ length: n }, (_, i) => (lado === "pre" ? i : palabra.length - n + i));
};

export default registrar({
  id: "palabra.prefijos",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    return conTope(cuantosRejilla(ctx, 1, MIN_ALTO, [8, 4]), cuantas(ctx.tamano, 8), (n) => elegir(params, azar, n));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 60), bh = Math.min(38 * k, ch * 0.7), fs = Math.min(22 * k, ch * 0.42);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos, anch = (t) => p.ancho(t, "PB", fs) * 1.1, ty = y + ch / 2 - fs * 0.35;
      p.marco(x, y, cw, ch, i);
      if (d.palabra !== undefined) {   // rodear la parte añadida
        let f = Math.min(30 * k, ch * 0.5); while (f > 11 && p.ancho(d.palabra, "PB", f) > cw - 60) f -= 0.5;
        const r = e.solucion.rodea, a0 = r[0], a1 = r.at(-1) + 1, trozos = [d.palabra.slice(0, a0), d.palabra.slice(a0, a1), d.palabra.slice(a1)];   // tres trozos: el óvalo rojo coincide con el afijo
        const anchos = trozos.map((t) => p.ancho(t, "PB", f)), x0 = x + (cw - anchos.reduce((a, b) => a + b, 0)) / 2, ty2 = y + ch / 2 - f * 0.35;
        let cx = x0;
        trozos.forEach((t, j) => { if (t) p.text(cx, ty2, t, f, { f: "PB" }); if (j === 1 && p.solucion) { const h = f * 1.5; p.rrect(cx - 4, y + ch / 2 - h / 2 - f * 0.1, anchos[1] + 8, h, h / 2, { lw: 2.4, stroke: COLOR_SOLUCION }); } cx += anchos[j]; });
        return;
      }
      const pieza = (t, cx) => {   // el afijo va en una píldora gris para que se vea que es lo que se añade
        const w = anch(t) + 14;
        p.rrect(cx, y + (ch - fs * 1.7) / 2, w, fs * 1.7, fs * 0.85, { lw: 1, fill: 0.9, stroke: 0.5 });
        p.text(cx + w / 2, ty, t, fs, { f: "PB", anchor: "middle" });
        return w;
      };
      const izq = d.lado === "pre" ? d.afijo : d.base, der = d.lado === "pre" ? d.base : d.afijo, tot = 30;
      let cx = x + 24;
      cx += (d.lado === "pre" ? pieza(izq, cx) : anch(izq)); if (d.lado !== "pre") p.text(x + 24, ty, izq, fs, { f: "PB" });
      p.text(cx + tot / 2, ty, "+", fs, { f: "PB", anchor: "middle", gris: 0.4 }); cx += tot;
      if (d.lado === "pre") { p.text(cx, ty, der, fs, { f: "PB" }); cx += anch(der); } else cx += pieza(der, cx);
      p.text(cx + tot / 2, ty, "=", fs, { f: "PB", anchor: "middle", gris: 0.4 }); cx += tot;
      p.caja(cx, y + (ch - bh) / 2, Math.max(120, x + cw - 14 - cx), bh, null, 22 * k, e.solucion.huecos[0]);
    }));
  },
});

function elegir(params, azar, n) {
  const rodea = params.tarea === "rodea", af = params.afijo;
  const ids = af === "prefijos" ? PRE : af === "sufijos" ? SUF : AFIJOS[af] ? [af] : [...PRE, ...SUF];
  const mezcla = ids.some((i) => AFIJOS[i].tipo === "pre") && ids.some((i) => AFIJOS[i].tipo === "suf");
  const bases = new Set(), palabras = new Set(), ejercicios = [];
  let ronda = [];
  for (let i = 0; i < n; i++) {
    let item = null;
    for (let intento = 0; intento < ids.length * 2 && !item; intento++) {
      if (!ronda.length) ronda = azar.barajar(ids);
      const id = ronda.pop(), { tipo, items } = AFIJOS[id];
      const libres = items.filter(([, b, w]) => !bases.has(b) && !palabras.has(w) && !(rodea && mezcla && confusa(tipo, w)));
      if (libres.length) { const [forma, base, palabra] = azar.elegir(libres); item = { tipo, forma, base, palabra }; }
    }
    if (!item) throw new Error(`«palabra.prefijos» necesita más palabras: con esas opciones solo hay ${ejercicios.length} y hacen falta ${n}.`);
    bases.add(item.base); palabras.add(item.palabra);
    ejercicios.push(rodea
      ? { datos: { palabra: item.palabra, lado: item.tipo }, solucion: { huecos: [], rodea: partes(item.tipo, item.forma, item.palabra) } }
      : { datos: { afijo: item.forma, lado: item.tipo, base: item.base }, solucion: { huecos: [item.palabra] } });
  }
  const que = af === "prefijos" || (AFIJOS[af] && AFIJOS[af].tipo === "pre") ? "prefijo" : af === "sufijos" || AFIJOS[af] ? "sufijo" : null;
  return { enunciado: rodea ? (que ? `Rodea el ${que} de cada palabra.` : "Rodea la parte que se ha añadido\nal principio o al final de la palabra.") : (que ? `Añade el ${que} y escribe la palabra nueva.` : "Añade el prefijo o el sufijo\ny escribe la palabra nueva."), ejercicios };
}
