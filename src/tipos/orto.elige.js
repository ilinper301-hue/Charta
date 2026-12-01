// orto.elige · Elige la letra (Lengua 1.º, lote 2; LENGUA_1.md §3, bloque 6).
// datos:    { palabra: "campo" (en el caso elegido, con la palabra entera), pos: posición del hueco, largo: letras que ocupa el hueco (1 o 2),
//             regla: "mpb" | "r" | "cqu" | "ggu" | "cz", opciones: [2 opciones, barajadas] | null (sin ayuda) }
// solucion: { huecos: ["m"] }   lo que va en el hueco (en el caso de la palabra: «QU» en MAYÚSCULAS, «Qu» con mayúscula inicial al principio).
// Reglas (huecosOrto de src/lengua/reglas.js): mpb = «m» antes de p y b (no «n»); r = «r» / «rr» (entre vocales o al principio, nunca al final); cqu = «c» ante a, o, u y «qu» ante e, i;
//         ggu = «g» ante a, o, u y «gu» ante e, i; cz = «z» ante a, o, u y «c» ante e, i. La regla decide: solo una opción es correcta.
// Palabras del léxico (nombres, adjetivos y verbos) de hasta 8 letras, sin repetir. Un solo hueco por palabra, y la otra opción nunca
// forma otra palabra del léxico (pero/perro, rizo/rico…). El hueco mide lo mismo con cualquier opción para no dar pistas.
// 2.º (LENGUA_2.md): reglas nuevas gue (u/ü), brbl (br/bl), y (y/i final), h (hue-/hie-: h/j), gj (g/j ante e, i: por el banco) y rn (r tras n, l, s: honra); «Mezcladas» las incluye.
// 3.º (LENGUA_3.md, lote 3): aba (b en -aba: cantaba; palabras de categoría «o» del léxico de 3.º), bir (b en -bir: escribir; y v en hervir, servir, vivir), nv (n ante v: enviar), gerg (g en -ger y -gir: coger),
//         aje (j en -aje: viaje), hum (h de hum-: humo), illo (ll en -illo e -illa: cuchillo) y dz (d o z al final: verdad, nariz); «Mezcladas» las incluye (y las de 2.º).
// Opciones: regla (una o mezcladas) · ayuda (dos opciones / sin ayuda) · caso. Mezcladas reparte las reglas a partes iguales.
// Con letras elegidas (vistas.js): la palabra y, con ayuda, las dos opciones (la mala también se lee) usan solo ellas.
// Cantidad: «Más grandes» 16 palabras (2 × 8; media: 8), «Más ejercicios» las que caben con tarjetas ≥ 64 pt (con ayuda) o 48 pt (sin ayuda).
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { rodear, palabraHuecos } from "../lengua/dibujo.js";
import { LEXICO } from "../lengua/lexico.js";
import { huecosOrto, REGLAS_ORTO, REGLAS_ORTO_2, REGLAS_ORTO_3 } from "../lengua/reglas.js";
import { vistasActivas, permitida, avisoVistas, claveLetras } from "../lengua/vistas.js";
import { alCaso, candidatas, cuantas, conTope, crece, desde2, desde3 } from "./_lengua.js";

const PALABRAS = new Set(LEXICO.map((e) => e.p));
const POCAS = new Set(["gue", "y", "h", "rn", "aba", "bir", "nv", "gerg", "aje", "hum", "illo", "dz"]);   // reglas de 2.º y 3.º con pocas palabras en el léxico (salen las que haya)
const MIN_ALTO = { ayuda: 64, sin: 48 };   // alto mínimo de tarjeta con «Más ejercicios»
export const OPCIONES_REGLA = { mpb: ["m", "n"], r: ["r", "rr"], cqu: ["c", "qu"], ggu: ["g", "gu"], cz: ["c", "z"], gue: ["u", "ü"], brbl: ["br", "bl"], y: ["y", "i"], h: ["h", "j"], gj: ["g", "j"], rn: ["r", "rr"],
  aba: ["b", "v"], bir: ["b", "v"], nv: ["n", "m"], gerg: ["g", "j"], aje: ["g", "j"], hum: ["h", "j"], illo: ["ll", "y"], dz: ["d", "z"] };

/** Huecos de la palabra que sirven: la regla los decide, la otra opción no forma otra palabra del léxico y no hay confusión visual. */
export function huecosBuenos(p, regla) {
  return huecosOrto(p, regla).filter((h) => {
    if (regla === "mpb" && !"pb".includes(p[h.pos + 1])) return false;          // «n» ante «v» (enviar) es otra regla
    if (regla === "ggu" && h.largo === 1 && p[h.pos + 1] === "u") return false;  // gu + a/o (guapo): no es la regla de gue/gui
    if ((regla === "r" || regla === "rn") && h.pos + h.largo >= p.length) return false;               // «r» final (abrazar) no es de esta regla
    const otra = h.opciones.find((o) => o !== h.correcta);
    return !PALABRAS.has(p.slice(0, h.pos) + otra + p.slice(h.pos + h.largo));
  });
}

const memo = new Map();
const buenas = (params, regla, ayuda) => {
  const clave = `${params.caso === "inicial"}|${regla}|${ayuda}|${claveLetras()}`;
  if (!memo.has(clave)) {
    memo.set(clave, candidatas({ ...params, tipo: "mixtas" }, { maxLetras: 8, ...(regla === "aba" && { cat: ["o"] }) })
      .map((e) => ({ p: e.p, hs: huecosBuenos(e.p, regla).filter((h) => !ayuda || h.opciones.every(permitida)) })).filter((x) => x.hs.length));
  }
  return memo.get(clave);
};

export default registrar({
  id: "orto.elige",
  version: 4,
  cantidad: true,
  generar(params, azar, ctx) {
    const min = params.ayuda !== "sin" ? MIN_ALTO.ayuda : MIN_ALTO.sin;
    // 2.º y 3.º: con una sola regla de banco pequeño (güe, y final, h, rn, bir, hum…) salen las palabras que haya, mínimo 4 (2 en media)
    const base = desde2() && POCAS.has(params.regla) ? (ctx.tamano === "media" ? 2 : 4) : cuantas(ctx.tamano, 16);
    return conTope(cuantosRejilla(ctx, 2, min, [16, 8]), base, (n) => elegir(params, azar, n));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 2, Math.ceil(act.ejercicios.length / 2)), k = crece(ch, 80), fs = 28 * k;
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], { palabra, pos, largo, regla, opciones } = e.datos;
      p.marco(x, y, cw, ch, i);
      const conAyuda = !!opciones, ha = Math.min(30 * k, ch * 0.4), h1 = conAyuda ? ch - ha - 6 : ch, y1 = conAyuda ? y + ha + 2 : y;
      const f = Math.min(fs, h1 * 0.8), mayor = Math.max(...OPCIONES_REGLA[regla].map((o) => p.ancho(act.params.caso === "mayus" ? o.toUpperCase() : o, "PB", f)));
      palabraHuecos(p, x + 30, y1, cw - 40, h1 - (conAyuda ? 6 : 0), palabra, [{ pos, largo, sol: e.solucion.huecos[0] }], { fs: f, anchoHueco: Math.max(f * 0.95, mayor + f * 0.45) });
      if (conAyuda) rodear(p, x + 30, y + 4, cw - 40, ha, opciones, [], { fs: Math.min(19 * k, ha * 0.63), gap: 14, tarjeta: true });
    }));
  },
});

function elegir(params, azar, n) {
  const ayuda = params.ayuda !== "sin";
  const reglas = params.regla ? [params.regla] : desde3() ? REGLAS_ORTO_3 : desde2() ? REGLAS_ORTO_2 : REGLAS_ORTO;
  const bolsas = Object.fromEntries(reglas.map((r) => [r, azar.barajar(buenas(params, r, ayuda))]));
  const usadas = new Set(), out = [];
  let vacias = 0;
  for (let k = 0; out.length < n; k++) {
    const r = reglas[k % reglas.length], b = bolsas[r];
    let e;
    while (b.length && (e = b.pop()) && usadas.has(e.p)) e = null;
    if (e) { usadas.add(e.p); out.push({ regla: r, p: e.p, h: azar.elegir(e.hs) }); vacias = 0; }
    else if (++vacias >= reglas.length) throw new Error(`«orto.elige» necesita más palabras: con esa regla solo hay ${out.length} y hacen falta ${n}. Prueba con «Mezcladas».` + avisoVistas());
  }
  const mayus = (t, pos) => (params.caso === "mayus" ? t.toUpperCase() : params.caso === "inicial" && pos === 0 ? t[0].toUpperCase() + t.slice(1) : t);
  return {
    enunciado: ayuda ? "Elige lo que falta y escríbelo\nen el cuadro gris." : "Escribe lo que falta\nen el cuadro gris.",
    ejercicios: azar.barajar(out).map(({ regla, p, h }) => ({
      datos: { palabra: alCaso(p, params.caso), pos: h.pos, largo: h.largo, regla, opciones: ayuda ? azar.barajar(h.opciones).map((o) => mayus(o, h.pos)) : null },
      solucion: { huecos: [mayus(h.correcta, h.pos)] },
    })),
  };
}
