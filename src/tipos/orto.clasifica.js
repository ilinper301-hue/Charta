// orto.clasifica · Cada palabra en su caja (Lengua 2.º, lote 2; LENGUA_2.md, bloque 5).
// datos:    { palabra: "pingüino", pareja: "gue", opciones: ["gue, gui", "güe, güi"] }   se rodea la caja en la que va la palabra.
// solucion: { huecos: [], rodea: [1] }
// Parejas de PAREJAS (src/tipos/_orto.js): gue · güe, r · rr, br · bl, ca-co-cu · que-qui, ge-gi · je-ji. La palabra solo cumple una de las dos (cajaDe),
// del léxico (nombres, adjetivos y verbos de hasta 9 letras), sin repetir y con la mitad (± 1) en cada caja. Con una pareja de banco pequeño (güe: 6 palabras) salen las que haya (mínimo 6; 4 en media).
// 3.º (LENGUA_3.md, lote 3): parejas dz (d final · z final), gj3 (-ger, -gir · -aje) y bv (-bir, -aba · -vir); «al azar» las incluye. bv usa también las formas en -aba (categoría «o») y palabras de hasta 10 letras.
// Opciones: pareja (una o «al azar» por ficha). Cantidad: 12 tarjetas en 2 columnas (media: 6); «Más ejercicios» las que caben con 52 pt.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { rodear } from "../lengua/dibujo.js";
import { buscar } from "../lengua/palabras.js";
import { claveLetras } from "../lengua/vistas.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { PAREJAS, cajaDe, parejasDe } from "./_orto.js";
import { nivelActivo } from "../lengua/vistas.js";

const MIN_ALTO = 52;
const memo = new Map();
export function bancoClasifica(pareja) {
  const clave = `${pareja}|${claveLetras()}`;
  if (!memo.has(clave)) {
    const def = PAREJAS[pareja], todas = buscar({ cat: def.o ? ["n", "a", "v", "o"] : ["n", "a", "v"], tipo: "mixtas", maxLetras: def.max || 9 }), a = [], b = [];
    for (const e of todas) { const c = cajaDe(e.p, pareja); if (c === "a") a.push(e.p); else if (c === "b") b.push(e.p); }
    memo.set(clave, { a, b });
  }
  return memo.get(clave);
}

export default registrar({
  id: "orto.clasifica",
  version: 2,
  cantidad: true,
  generar(params, azar, ctx) {
    const pareja = params.pareja || azar.elegir(parejasDe(nivelActivo())), base = ctx.tamano === "media" ? 4 : 6;
    return conTope(cuantosRejilla(ctx, 2, MIN_ALTO, [12, 6]), Math.min(base, cuantas(ctx.tamano, 12)), (n) => elegir(pareja, azar, n));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 2, Math.ceil(act.ejercicios.length / 2)), k = crece(ch, 80);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      const hb = Math.min(32 * k, ch * 0.42);
      let fs = Math.min(26 * k, (ch - hb) * 0.5); while (fs > 14 && p.ancho(d.palabra, "PB", fs) > cw - 30) fs -= 1;
      p.text(x + cw / 2, y + hb + (ch - hb) / 2 - fs * 0.35, d.palabra, fs, { f: "PB", anchor: "middle" });
      let f2 = Math.min(15 * k, hb * 0.55);
      while (f2 > 10 && d.opciones.reduce((t, o) => t + p.ancho(o, "PB", f2) + f2 * 0.9 + 10, 0) > cw - 16) f2 -= 0.5;
      rodear(p, x + 8, y + 2, cw - 16, hb + 4, d.opciones, e.solucion.rodea, { fs: f2, gap: 10, tarjeta: true });
    }));
  },
});

function elegir(pareja, azar, n) {
  const { a, b } = bancoClasifica(pareja), def = PAREJAS[pareja], na = Math.ceil(n / 2), nb = n - na;
  if (a.length < Math.min(na, nb) || b.length < Math.min(na, nb) || a.length + b.length < n) throw new Error(`«orto.clasifica» necesita más palabras: con ${def.titulo} solo hay ${a.length} y ${b.length} y hacen falta ${n}.`);
  const ca = Math.min(na, a.length), cb = Math.min(n - ca, b.length), ca2 = n - cb;
  const sa = azar.barajar(a).slice(0, ca2).map((p) => ({ p, c: 0 })), sb = azar.barajar(b).slice(0, cb).map((p) => ({ p, c: 1 }));
  const opciones = [def.a.nombre, def.b.nombre];
  return {
    enunciado: `Rodea la caja donde va cada palabra:\n${def.titulo.replace(" · ", " o ")}.`,
    ejercicios: azar.barajar([...sa, ...sb]).map(({ p, c }) => ({ datos: { palabra: p, pareja, opciones }, solucion: { huecos: [], rodea: [c] } })),
  };
}
