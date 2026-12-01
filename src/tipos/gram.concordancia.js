// gram.concordancia · ¿Cuál va bien? (Lengua 2.º, lote 4; LENGUA_2.md, bloque 4). Bancos de _gram.js (NOMBRES_GN, ANIMADOS, ADJETIVOS_O, VERBOS_3), hechos a mano.
// datos:    { clase: "articulo" | "adjetivo" | "verbo", opciones: ["los gatos", "los gato"] }   solucion: { huecos: [], rodea: [índice de la que concuerda] }
// artículo + nombre (los gatos / los gato, la gato: se cambia el número del nombre, el género o el número del artículo) · nombre + adjetivo (perro blanco / perro blanca: se cambia el género o el número del adjetivo)
// · sujeto + verbo (el niño corre / el niño corren: se cambia el número del verbo). Solo una concuerda; en cada ficha, un nombre distinto en cada ejercicio. Opciones: clase (mezcladas por defecto: un tercio de cada).
// 1 columna: 8 (media 4); «Más ejercicios» las que caben con 46 pt.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { rodear } from "../lengua/dibujo.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { NOMBRES_GN, ANIMADOS, ADJETIVOS_O, VERBOS_3, ARTICULOS, formasAdj } from "./_gram.js";

const MIN_ALTO = 46, CLASES = ["articulo", "adjetivo", "verbo"];
const otro = (x, a, b) => (x === a ? b : a);

export default registrar({
  id: "gram.concordancia",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    return conTope(cuantosRejilla(ctx, 1, MIN_ALTO, [8, 4]), cuantas(ctx.tamano, 8), (n) => elegir(params, azar, n));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 70);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], ops = e.datos.opciones;
      p.marco(x, y, cw, ch, i);
      let fs = Math.min(26 * k, ch * 0.45);
      const total = (f) => ops.reduce((t, o) => t + (p.ancho(o, "PB", f) + f * 0.9) * 1.1, 0) + 60;
      while (fs > 12 && total(fs) > cw - 50) fs -= 0.5;
      rodear(p, x + 20, y, cw - 40, ch, ops, e.solucion.rodea, { fs, gap: 60, tarjeta: true });
    }));
  },
});

function elegir(params, azar, n) {
  const clases = params.clase ? Array(n).fill(params.clase) : azar.barajar(Array.from({ length: n }, (_, i) => CLASES[i % 3]));
  const noms = azar.barajar(NOMBRES_GN), usados = new Set(), adjs = azar.barajar(ADJETIVOS_O.filter((a) => a.length <= 9)), vs = azar.barajar(VERBOS_3);
  const nombre = (animado) => {
    const e = noms.find((x) => !usados.has(x[0]) && (!animado || ANIMADOS.includes(x[0])));
    if (!e) throw new Error("«gram.concordancia» necesita más nombres.");
    usados.add(e[0]); return e;
  };
  let ia = 0, iv = 0;
  const ejercicios = clases.map((clase) => {
    const [sg, pl, g] = nombre(clase === "verbo"), num = azar.elegir(["s", "p"]), nom = num === "p" ? pl : sg;
    let bien, mal;
    if (clase === "articulo") {
      bien = `${ARTICULOS[g][num]} ${nom}`;
      mal = azar.elegir([`${ARTICULOS[g][num]} ${otro(num, "s", "p") === "p" ? pl : sg}`, `${ARTICULOS[otro(g, "m", "f")][num]} ${nom}`, `${ARTICULOS[g][otro(num, "s", "p")]} ${nom}`]);
    } else if (clase === "adjetivo") {
      const a = adjs[ia++], f = formasAdj(a), j = (g === "f" ? 1 : 0) + (num === "p" ? 2 : 0);
      if (!a) throw new Error("«gram.concordancia» necesita más adjetivos.");
      bien = `${nom} ${f[j]}`; mal = `${nom} ${f[azar.elegir([0, 1, 2, 3].filter((x) => x !== j))]}`;
    } else {
      const v = vs[iv++ % vs.length], art = ARTICULOS[g][num];
      bien = `${art} ${nom} ${v[num === "p" ? 1 : 0]}`; mal = `${art} ${nom} ${v[num === "p" ? 0 : 1]}`;
    }
    const ops = azar.barajar([bien, mal]);
    return { datos: { clase, opciones: ops }, solucion: { huecos: [], rodea: [ops.indexOf(bien)] } };
  });
  return { enunciado: "Rodea la que está bien escrita.", ejercicios };
}
