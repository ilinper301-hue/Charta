// palabra.diccionario · ¿Entre qué palabras va? (Lengua 2.º, lote 3; LENGUA_2.md, bloque 2).
// datos:    { guia: [primera, última] de una página de diccionario, palabras: [6 o 7, barajadas] }
// solucion: { huecos: [], rodea: [índices de las palabras que van en esa página] }   las que están entre las dos guías (sin ser ellas), por orden alfabético.
// Palabras del léxico (3–8 letras). Entre las guías hay al menos 15 palabras del banco; dentro: 2 o 3, fuera: las demás (antes o después, sin pegarse a las guías).
// Cantidad: 5 ejercicios en una columna (media: 3); «Más ejercicios» los que caben con 76 pt.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { compararAbc } from "../lengua/reglas.js";
import { buscar } from "../lengua/palabras.js";
import { claveLetras } from "../lengua/vistas.js";
import { rodear } from "../lengua/dibujo.js";
import { cuantas, conTope, crece } from "./_lengua.js";

const MIN_ALTO = 76, TOTAL = 6;
const memo = new Map();
const banco = () => {
  const k = claveLetras();
  if (!memo.has(k)) memo.set(k, [...new Set(buscar({ cat: ["n", "a", "v"], tipo: "mixtas", minLetras: 3, maxLetras: 8 }).map((e) => e.p))].sort(compararAbc));
  return memo.get(k);
};

export default registrar({
  id: "palabra.diccionario",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    return conTope(cuantosRejilla(ctx, 1, MIN_ALTO, [5, 3]), cuantas(ctx.tamano, 5), (n) => elegir(azar, n));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 100);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos, hg = Math.min(30 * k, ch * 0.35);
      p.marco(x, y, cw, ch, i);
      const fg = Math.min(20 * k, hg * 0.7), txt = `${d.guia[0]}  —  ${d.guia[1]}`;
      p.text(x + cw / 2, y + ch - 8 - hg / 2 - fg * 0.35, txt, fg, { f: "PB", anchor: "middle" });
      let fs = Math.min(20 * k, (ch - hg - 20) * 0.5);
      while (fs > 11 && d.palabras.reduce((t, q) => t + p.ancho(q, "PB", fs) + fs * 0.9 + 14, 0) > cw - 24) fs -= 0.5;
      rodear(p, x + 12, y + 6, cw - 24, ch - hg - 14, d.palabras, e.solucion.rodea, { fs, gap: 14, tarjeta: false });
    }));
  },
});

function elegir(azar, n) {
  const B = banco(), usadas = new Set(), ejercicios = [];
  for (let i = 0; i < n; i++) {
    let hecho = null;
    for (let intento = 0; intento < 300 && !hecho; intento++) {
      const a = azar.entero(2, B.length - 22), b = a + azar.entero(15, Math.min(40, B.length - 2 - a)), dentro = B.slice(a + 1, b), nd = azar.entero(2, 3);
      const fuera = [...B.slice(0, Math.max(0, a - 1)), ...B.slice(b + 2)];
      if (dentro.length < 5 || fuera.length < TOTAL) continue;
      const di = azar.muestra(dentro.filter((q) => !usadas.has(q)), nd), fu = azar.muestra(fuera.filter((q) => !usadas.has(q)), TOTAL - nd);
      if (di.length < nd || fu.length < TOTAL - nd || usadas.has(B[a]) || usadas.has(B[b])) continue;
      hecho = { guia: [B[a], B[b]], di, fu };
    }
    if (!hecho) throw new Error(`«palabra.diccionario» necesita más palabras para ${n} páginas.`);
    [hecho.guia[0], hecho.guia[1], ...hecho.di, ...hecho.fu].forEach((q) => usadas.add(q));
    const palabras = azar.barajar([...hecho.di, ...hecho.fu]);
    ejercicios.push({ datos: { guia: hecho.guia, palabras }, solucion: { huecos: [], rodea: palabras.map((q, j) => (hecho.di.includes(q) ? j : -1)).filter((j) => j >= 0) } });
  }
  return { enunciado: "Rodea las palabras que irían en la página\nde diccionario que empieza y acaba con estas dos.", ejercicios };
}
