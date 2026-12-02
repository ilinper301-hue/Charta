// palabra.hechas · Frases hechas y refranes (Lengua 3.º, lote 4; LENGUA_3.md, bloque 3). Banco HECHAS de _vocab3.js: 57 frases hechas y 41 refranes populares, sin autor, hechos a mano.
// datos { izq: frase o refrán, derecha: lo que quiere decir en esta fila (barajado) }  solucion { huecos: [], une: índice de la fila cuya tarjeta de la derecha lleva el significado }.
// 8 filas (media 4), como contrarios y sinónimos; las tarjetas son anchas y el texto se parte en líneas. Ninguna frase ni significado se repite y de un mismo grupo (significados casi iguales:
// ayudar, muy fácil, muy deprisa…) sale como mucho una: cada frase tiene una sola correspondencia. Opciones: tipo (mezcla / solo frases hechas / solo refranes).
import { registrar } from "../nucleo/tipos.js";
import { TOP, M, W } from "../render/papel.js";
import { unir } from "../lengua/dibujo.js";
import { cuantas } from "./_lengua.js";
import { HECHAS } from "./_vocab3.js";

export default registrar({
  id: "palabra.hechas",
  version: 1,
  generar(params, azar, ctx) {
    const tipo = params.tipo === "frases" ? "f" : params.tipo === "refranes" ? "r" : null, n = cuantas(ctx.tamano, 8);
    const usadas = new Set(), grupos = new Set(), elegidas = [];
    const mezcla = azar.barajar(HECHAS.filter((h) => !tipo || h[2] === tipo));
    // sin tipo, la mitad de cada (frases hechas y refranes alternados)
    const orden = tipo ? mezcla : [...mezcla.filter((h) => h[2] === "f").flatMap((h, i) => [h, mezcla.filter((r) => r[2] === "r")[i]].filter(Boolean))];
    for (const h of orden) {
      const [f, s, , g] = h;
      if (usadas.has(s) || (g && grupos.has(g))) continue;
      usadas.add(s); if (g) grupos.add(g); elegidas.push(h);
      if (elegidas.length === n) break;
    }
    if (elegidas.length < n) throw new Error(`«palabra.hechas» necesita más frases: solo hay ${elegidas.length} y hacen falta ${n}.`);
    let der = azar.barajar(elegidas.map((h) => h[1]));
    while (der.every((s, i) => s === elegidas[i][1])) der = azar.barajar(der);
    return {
      enunciado: tipo === "f" ? "Une cada frase hecha\ncon lo que quiere decir." : tipo === "r" ? "Une cada refrán\ncon lo que quiere decir." : "Une cada frase hecha o refrán\ncon lo que quiere decir.",
      ejercicios: elegidas.map(([f, s], i) => ({ datos: { izq: f, derecha: der[i] }, solucion: { huecos: [], une: der.indexOf(s) } })),
    };
  },
  dibujar(p, act) {
    const es = act.ejercicios, h = (TOP - M) * p.parte, w = W - 2 * M;
    unir(p, M, TOP - h, w, h, es.map((e) => e.datos.izq), es.map((e) => e.datos.derecha), es.map((e) => e.solucion.une), { fs: 17, ids: es.map((e) => e.id), ancho: w * 0.38, min: 10 });
  },
});
