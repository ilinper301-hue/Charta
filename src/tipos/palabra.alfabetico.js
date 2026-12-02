// palabra.alfabetico · Ordena por el abecedario (Lengua 2.º, lote 3; LENGUA_2.md, bloque 2).
// datos:    { palabras: [las n palabras, barajadas] }
// solucion: { huecos: [las n palabras en orden alfabético] }   n cajas bajo las palabras, en el orden de lectura.
// Nivel 1: letras iniciales distintas. Nivel 2: todas empiezan por la misma letra y la segunda las ordena (casa, cama, cine); la tercera nunca decide.
// Nivel 3 (solo 3.º, LENGUA_3.md lote 4): las dos primeras letras iguales y la tercera las ordena (cama, cara, casa); la cuarta nunca decide.
// Palabras del léxico (nombres, adjetivos y verbos, 3–7 letras), sin repetir en la ficha. Opciones: nivel (1, 2 o 3) · palabras (4, 5 o 6).
// Cantidad: 5 ejercicios en una columna (media: 3); «Más ejercicios» los que caben con 84 pt.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { compararAbc, sinTildes } from "../lengua/reglas.js";
import { buscar } from "../lengua/palabras.js";
import { claveLetras } from "../lengua/vistas.js";
import { cuantas, conTope, crece } from "./_lengua.js";

const MIN_ALTO = 84;
const memo = new Map();
const banco = () => {
  const k = claveLetras();
  if (!memo.has(k)) memo.set(k, [...new Set(buscar({ cat: ["n", "a", "v"], tipo: "mixtas", minLetras: 3, maxLetras: 7 }).map((e) => e.p))]);
  return memo.get(k);
};
const ini = (p) => sinTildes(p)[0];

export default registrar({
  id: "palabra.alfabetico",
  version: 2,
  cantidad: true,
  generar(params, azar, ctx) {
    return conTope(cuantosRejilla(ctx, 1, MIN_ALTO, [5, 3]), cuantas(ctx.tamano, 5), (n) => elegir(params, azar, n));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 110);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], ps = e.datos.palabras, n = ps.length, g = 8, w = (cw - 24 - g * (n - 1)) / n;
      p.marco(x, y, cw, ch, i);
      const hb = Math.min(40 * k, (ch - 12) * 0.42);
      let fs = Math.min(22 * k, hb * 0.6); while (fs > 10 && Math.max(...ps.map((q) => p.ancho(q, "PB", fs))) > w - 16) fs -= 0.5;
      ps.forEach((q, j) => p.caja(x + 12 + j * (w + g), y + 8, w, hb, q, fs, null));
      ps.forEach((q, j) => p.caja(x + 12 + j * (w + g), y + ch - 8 - hb, w, hb, null, fs, e.solucion.huecos[j]));
      p.text(x + cw / 2, y + 8 + hb + (ch - 16 - 2 * hb) / 2 - 6, "↓", Math.min(20 * k, 18), { f: "PB", anchor: "middle", gris: 0.4 });
    }));
  },
});

function elegir(params, azar, n) {
  const nivel = [2, 3].includes(Number(params.nivel)) ? Number(params.nivel) : 1, cuantas = Number(params.palabras) || 4, usadas = new Set(), ejercicios = [], B = banco();
  for (let i = 0; i < n; i++) {
    let grupo = null;
    for (let intento = 0; intento < 200 && !grupo; intento++) {
      let c;
      if (nivel === 1) { const vistas = new Set(), pool = azar.barajar(B.filter((q) => !usadas.has(q))); c = pool.filter((q) => !vistas.has(ini(q)) && vistas.add(ini(q))).slice(0, cuantas); }
      else if (nivel === 3) {
        const par = azar.elegir([...new Set(B.map((q) => sinTildes(q).slice(0, 2)))]), ter = new Set(), pool = azar.barajar(B.filter((q) => sinTildes(q).startsWith(par) && !usadas.has(q)));
        c = pool.filter((q) => !ter.has(sinTildes(q)[2]) && ter.add(sinTildes(q)[2])).slice(0, cuantas);
      } else {
        const letra = azar.elegir([...new Set(B.map(ini))]), seg = new Set(), pool = azar.barajar(B.filter((q) => ini(q) === letra && !usadas.has(q)));
        c = pool.filter((q) => !seg.has(sinTildes(q)[1]) && seg.add(sinTildes(q)[1])).slice(0, cuantas);
      }
      if (c.length === cuantas) grupo = c;
    }
    if (!grupo) throw new Error(`«palabra.alfabetico» necesita más palabras: no hay ${n} grupos de ${cuantas}.`);
    grupo.forEach((q) => usadas.add(q));
    let mez = azar.barajar(grupo), orden = [...grupo].sort(compararAbc);
    while (mez.every((q, j) => q === orden[j])) mez = azar.barajar(grupo);
    ejercicios.push({ datos: { palabras: mez }, solucion: { huecos: orden } });
  }
  return { enunciado: `Ordena las palabras\n${nivel === 3 ? "como en el diccionario: fíjate en la tercera letra" : nivel === 2 ? "como en el diccionario: fíjate en la segunda letra" : "por el orden del abecedario"}.`, ejercicios };
}
