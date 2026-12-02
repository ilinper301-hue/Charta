// palabra.diccionario · ¿Entre qué palabras va? (Lengua 2.º, lote 3; LENGUA_2.md, bloque 2).
// datos:    { guia: [primera, última] de una página de diccionario, palabras: [6 o 7, barajadas] }
// solucion: { huecos: [], rodea: [índices de las palabras que van en esa página] }   las que están entre las dos guías (sin ser ellas), por orden alfabético.
// Palabras del léxico (3–8 letras). Entre las guías hay al menos 15 palabras del banco; dentro: 2 o 3, fuera: las demás (antes o después, sin pegarse a las guías).
// Cantidad: 5 ejercicios en una columna (media: 3); «Más ejercicios» los que caben con 76 pt.
// 3.º (LENGUA_3.md, lote 4): opción «Palabras guía» = «parecidas» (por defecto en 3.º): las dos guías empiezan igual (cama — canto) y las palabras de fuera, siempre que se pueda, por la misma letra;
//   y tarea «situa» (¿antes, entre o después?): datos { guia: [a, b], palabra }  solucion { huecos: [], rodea: [0 antes, 1 entre, 2 después] }, 5 ejercicios (media: 3) con las tres respuestas mezcladas.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { compararAbc, sinTildes } from "../lengua/reglas.js";
import { buscar } from "../lengua/palabras.js";
import { claveLetras } from "../lengua/vistas.js";
import { rodear } from "../lengua/dibujo.js";
import { cuantas, conTope, crece } from "./_lengua.js";

const MIN_ALTO = 76, MIN_ALTO_SITUA = 70, TOTAL = 6, CUANDO = ["antes", "entre", "después"];
const memo = new Map();
const banco = () => {
  const k = claveLetras();
  if (!memo.has(k)) memo.set(k, [...new Set(buscar({ cat: ["n", "a", "v"], tipo: "mixtas", minLetras: 3, maxLetras: 8 }).map((e) => e.p))].sort(compararAbc));
  return memo.get(k);
};

export default registrar({
  id: "palabra.diccionario",
  version: 2,
  cantidad: true,
  generar(params, azar, ctx) {
    const situa = params.tarea === "situa", parecidas = params.guias === "parecidas";
    return conTope(cuantosRejilla(ctx, 1, situa ? MIN_ALTO_SITUA : MIN_ALTO, [5, 3]), cuantas(ctx.tamano, 5), (n) => (situa ? elegirSitua(azar, n, parecidas) : elegir(azar, n, parecidas)));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 100);
    if (act.ejercicios[0].datos.palabra !== undefined) return dibujarSitua(p, act, cel, cw, ch, k);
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

/** Dos guías (a < b) con al menos `min` palabras entre ellas; con `parecidas`, las dos empiezan igual (misma 1.ª y 2.ª letra). Devuelve los índices en B.
 *  Sin `parecidas` consume el azar como siempre (2.º no cambia). */
function guias(B, azar, parecidas, min) {
  if (parecidas) {
    const grupos = new Map();
    B.forEach((q, i) => { const k = sinTildes(q).slice(0, 2); if (!grupos.has(k)) grupos.set(k, []); grupos.get(k).push(i); });
    const vivos = [...grupos.values()].filter((g) => g.length >= min + 2);
    if (!vivos.length) return null;
    const g = azar.elegir(vivos), a = azar.entero(0, g.length - min - 2), b = a + min + 1 + azar.entero(0, Math.min(6, g.length - a - min - 2));
    return [g[a], g[b]];
  }
  const a = azar.entero(2, B.length - 22);
  return [a, a + azar.entero(15, Math.min(40, B.length - 2 - a))];
}
/** `k` palabras de fuera de [a, b], la mitad (y una más) por la misma letra inicial que las guías si hay. */
function fueraParecidas(B, a, azar, fuera, k) {
  const mismas = fuera.filter((q) => sinTildes(q)[0] === sinTildes(B[a])[0]), otras = fuera.filter((q) => !mismas.includes(q));
  const m = azar.muestra(mismas, Math.min(mismas.length, Math.ceil(k / 2) + 1)).slice(0, k);
  return [...m, ...azar.muestra(otras, k - m.length)];
}

function elegir(azar, n, parecidas) {
  const B = banco(), usadas = new Set(), ejercicios = [];
  for (let i = 0; i < n; i++) {
    let hecho = null;
    for (let intento = 0; intento < 300 && !hecho; intento++) {
      const gs = guias(B, azar, parecidas, 3);
      if (!gs) break;
      const [a, b] = gs, dentro = B.slice(a + 1, b), nd = azar.entero(2, 3);
      const fuera = [...B.slice(0, Math.max(0, a - 1)), ...B.slice(b + 2)];
      if (dentro.length < (parecidas ? 3 : 5) || fuera.length < TOTAL) continue;
      const di = azar.muestra(dentro.filter((q) => !usadas.has(q)), nd), libres = fuera.filter((q) => !usadas.has(q));
      const fu = parecidas ? fueraParecidas(B, a, azar, libres, TOTAL - nd) : azar.muestra(libres, TOTAL - nd);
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

/** 3.º · «¿Antes, entre o después?»: una palabra y las dos guías; las tres respuestas salen por tandas (se mezclan). */
function elegirSitua(azar, n, parecidas) {
  const B = banco(), usadas = new Set(), ejercicios = [];
  let tanda = [];
  for (let i = 0; i < n; i++) {
    if (!tanda.length) tanda = azar.barajar([0, 1, 2]);
    const quiero = tanda.pop();
    let hecho = null;
    for (let intento = 0; intento < 400 && !hecho; intento++) {
      const gs = guias(B, azar, parecidas, 1);
      if (!gs) break;
      const [a, b] = gs;
      if (usadas.has(B[a]) || usadas.has(B[b])) continue;
      let q = null;
      if (quiero === 1) q = azar.elegir(B.slice(a + 1, b).filter((x) => !usadas.has(x)).concat([null]));
      else {
        const ini = sinTildes(B[a])[0], lado = quiero === 0 ? B.slice(0, Math.max(0, a - 1)) : B.slice(b + 2), libres = lado.filter((x) => !usadas.has(x)), mismas = libres.filter((x) => sinTildes(x)[0] === ini);
        q = azar.elegir(parecidas && mismas.length ? mismas : libres.length ? libres : [null]);
      }
      if (q) hecho = { guia: [B[a], B[b]], q, k: quiero };
    }
    if (!hecho) throw new Error(`«palabra.diccionario» necesita más palabras para ${n} páginas.`);
    [...hecho.guia, hecho.q].forEach((q) => usadas.add(q));
    ejercicios.push({ datos: { guia: hecho.guia, palabra: hecho.q }, solucion: { huecos: [], rodea: [hecho.k] } });
  }
  return { enunciado: "Mira las dos palabras guía de la página.\nRodea si la palabra va antes, entre o después.", ejercicios };
}

function dibujarSitua(p, act, cel, cw, ch, k) {
  act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
    const [x, y] = cel[i], d = e.datos, fs = Math.min(20 * k, ch * 0.3), fo = Math.min(18 * k, ch * 0.26), w1 = cw * 0.42;
    p.marco(x, y, cw, ch, i);
    p.text(x + 18 + (w1 - 18) / 2, y + ch * 0.62 - fs * 0.35, `${d.guia[0]}  —  ${d.guia[1]}`, fs, { f: "PB", anchor: "middle", gris: 0.35 });
    p.text(x + 18 + (w1 - 18) / 2, y + ch * 0.28 - fs * 0.35, d.palabra, fs * 1.15, { f: "PB", anchor: "middle" });
    let f2 = fo; while (f2 > 10 && CUANDO.reduce((t, q) => t + p.ancho(q, "PB", f2) + f2 * 0.9 + 16, 0) > cw - w1 - 24) f2 -= 0.5;
    rodear(p, x + w1 + 8, y + 6, cw - w1 - 16, ch - 12, CUANDO, e.solucion.rodea, { fs: f2, gap: 16, tarjeta: false });
  }));
}
