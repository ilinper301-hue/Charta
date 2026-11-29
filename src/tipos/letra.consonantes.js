// letra.consonantes · Completa las consonantes (Lengua 1.º, bloque 2; petición de Iván 29-11-2026, ficha «Completo las palabras - consonantes»).
// datos:    { palabra: "pelota" (en el caso elegido), huecos: [posiciones de las consonantes ocultas, de izquierda a derecha] }
// solucion: { huecos: ["p", "l", "t"] }   las consonantes ocultas, una casilla por letra (también en ch, ll, rr: dos casillas).
// Se ven solo las vocales (_e_o_a). Con solo las vocales casi nunca hay una única palabra que encaje: por defecto la maestra
// dice la palabra («Escucha…»); con «Sin decirla» vale cualquier palabra que encaje (la solución da la pensada).
// La «u» de que, qui, gue, gui se ve (es vocal escrita); la «y» y la «h» son huecos. Sin palabras con «ü». Hasta 8 letras, sin repetir.
// Opciones: pista (dictada / sin decirla) · tipo de sílabas · largo · caso. Cantidad: «Más grandes» 16 (2 × 8; media: 8), «Más ejercicios» con tarjetas ≥ 46 pt.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { palabraHuecos } from "../lengua/dibujo.js";
import { alCaso, cuantas, elegirPalabras, largosDe, conTope, crece } from "./_lengua.js";

const MIN_ALTO = 46;

/** Posiciones de las consonantes (todo lo que no es vocal: también h, y, ñ). */
export const consonantes = (p) => [...p].flatMap((c, i) => (/[a-zñ]/.test(c) && !/[aeiou]/.test(c) ? [i] : []));

export default registrar({
  id: "letra.consonantes",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    return conTope(cuantosRejilla(ctx, 2, MIN_ALTO, [16, 8]), cuantas(ctx.tamano, 16), (n) => elegir(params, azar, n));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 2, Math.ceil(act.ejercicios.length / 2)), k = crece(ch, 80);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i];
      p.marco(x, y, cw, ch, i);
      palabraHuecos(p, x + 30, y, cw - 40, ch, e.datos.palabra, e.datos.huecos.map((pos, j) => ({ pos, largo: 1, sol: e.solucion.huecos[j] })), { fs: Math.min(26 * k, ch * 0.6) });
    }));
  },
});

function elegir(params, azar, n) {
  const ok = (e) => {
    const w = e.p.toLowerCase();
    if (w.includes("ü") || /[^a-zñáéíóú]/.test(w)) return null;
    const hs = consonantes(w);
    return hs.length >= 2 && hs.length < w.length ? hs : null;   // al menos 2 huecos («té» no)
  };
  const ps = elegirPalabras(azar, n, params, largosDe(params, [2, 3, 2, 3, 1, 4]), { extra: { maxLetras: 8 }, ok, id: "letra.consonantes" });
  return {
    enunciado: params.pista === "libre" ? "Escribe las consonantes que faltan\nen cada palabra." : "Escucha la palabra y escribe\nlas consonantes que faltan.",
    ejercicios: ps.map(({ p: w, r }) => {
      const palabra = alCaso(w, params.caso);
      return { datos: { palabra, huecos: r }, solucion: { huecos: r.map((i) => palabra[i]) } };
    }),
  };
}
