// escritura.frase · Copia la frase (Lengua 1.º, lote 4; LENGUA_1.md §3, bloque 8).
// datos:    { frase: "El gato come pan.", libres: 1 }   (frase del banco de _frase.js con mayúscula y punto; cada ejercicio es un bloque: 1 renglón de modelo
//           (negro, punto verde de inicio), 1 de repaso (gris o punteado) y `libres` renglones en blanco para copiarla)
// solucion: { huecos: [] }   no hay corrección
// Reglas: frases de _frase.js (3 a 5 palabras), distintas y de sujetos distintos mientras se pueda, que caben en UNA línea de la pauta (cabeEnLinea: en media página
//         con 5 mm las más largas de 5 palabras no entran) y con todos sus caracteres en trazos. Completa 4, media 2.
// Opciones: palabras de cada frase (variadas 3–5 / 3 / 4 / 5) · repaso (gris / punteado) · grafía (trazo / escolar ligada) · pauta (5, 4, 3,5 mm).
// 2.º (LENGUA_2.md, lote 7): frases de 4 a 8 palabras por defecto («v2») y la opción «Copia el texto» (`copia: "texto"`):
//   datos: { frases: ["Ana tiene un perro.", …], libres: 5 }   cada ejercicio es un texto de 3 o 4 frases seguidas (coherentes: salen de crearTexto de _lectura.js, nivel 2), cada una en su
//          renglón de modelo (negro, punto verde de inicio), y debajo `libres` renglones en blanco para copiarlo; no hay línea de repaso. Completa 2 textos, media 1.
//   Reglas: k = frases por texto (4 si caben: floor(renglones / (2 · textos)) entre 3 y 4); cada frase con todos sus caracteres en trazos y en UNA línea de la pauta (cabeEnLinea);
//          los renglones llenan la página (repartirLibres: los libres son ≥ k).
import { registrar } from "../nucleo/tipos.js";
import { cuantas } from "./_lengua.js";
import { elegirFrases, largosFrase, textoFrase } from "./_frase.js";
import { contexto, recortar, repartirLibres, filasDe, mmDe, escribir, cabeEnLinea, hayLetra } from "./_escritura.js";
import { renglones } from "../lengua/pauta.js";
import { crearTexto, textoDe } from "./_lectura.js";

/** Un texto de k frases (de crearTexto, nivel 2) que cabe en la pauta; sin ninguna frase ya usada (dos textos de una ficha no repiten frases). */
function textoCopia(azar, k, tamano, mm, grafia, usados) {
  for (let t = 0; t < 60; t++) {
    const fs = crearTexto(azar, 2).hechos.map((h) => textoDe(h.t)).slice(0, k);
    if (fs.every((f) => !usados.has(f) && [...f].every((ch) => hayLetra(ch, grafia)) && cabeEnLinea(f, tamano, mm, grafia))) { fs.forEach((f) => usados.add(f)); return fs; }
  }
  throw new Error("«escritura.frase» necesita textos más cortos: con esa pauta no caben en una línea. Prueba con una pauta más pequeña.");
}

export default registrar({
  id: "escritura.frase",
  version: 3,
  generar(params, azar, { tamano }) {
    const mm = mmDe(params);
    if (params.copia === "texto") {
      const n = cuantas(tamano, 2), N = filasDe(tamano, mm), k = Math.min(4, Math.max(3, Math.floor(N / (2 * n)))), usados = new Set();
      const textos = Array.from({ length: n }, () => textoCopia(azar, k, tamano, mm, params.grafia, usados));
      const libres = repartirLibres(N, Array(n).fill(k));
      return {
        enunciado: "Copia el texto.\nEmpieza cada frase con mayúscula y acaba con punto.",
        ejercicios: textos.map((frases, i) => ({ datos: { frases, libres: libres[i] }, solucion: { huecos: [] } })),
      };
    }
    const n = cuantas(tamano, 4);
    const fs = elegirFrases(azar, largosFrase(azar, n, params.palabras), {
      id: "escritura.frase", filtro: (f) => { const t = textoFrase(f.palabras); return [...t].every((ch) => hayLetra(ch, params.grafia)) && cabeEnLinea(t, tamano, mm, params.grafia); },
    });
    const libres = repartirLibres(filasDe(tamano, mm), Array(n).fill(2));
    return {
      enunciado: "Copia cada frase.\nEmpieza con mayúscula y acaba con punto.",
      ejercicios: fs.map((f, i) => ({ datos: { frase: textoFrase(f.palabras), libres: libres[i] }, solucion: { huecos: [] } })),
    };
  },
  dibujar(p, act) {
    const ctx = contexto(p, act), { c, paso, x0, x1 } = ctx, es = act.ejercicios, g = act.params.grafia, estilo = act.params.repaso === "punteado" ? "punteado" : "repaso";
    if (act.params.copia === "texto") {
      const lib = recortar(es.map((e) => e.datos.libres), es.map((e) => e.datos.frases.length), ctx.caben);
      let yt = ctx.yTop;
      es.forEach((e, i) => p.ejercicio(e.id, () => {
        const k = e.datos.frases.length, n = k + lib[i], { bases } = renglones(p, x0, x1, yt, n, { mm: ctx.mm });
        e.datos.frases.forEach((fr, j) => escribir(p, fr, x0 + 0.6 * c, bases[j], c, "modelo", g));
        yt -= n * paso;
      }));
      return;
    }
    const libres = recortar(es.map((e) => e.datos.libres), es.map(() => 2), ctx.caben);
    let y = ctx.yTop;
    es.forEach((e, i) => p.ejercicio(e.id, () => {
      const n = 2 + libres[i], { bases } = renglones(p, x0, x1, y, n, { mm: ctx.mm });
      escribir(p, e.datos.frase, x0 + 0.6 * c, bases[0], c, "modelo", g);
      escribir(p, e.datos.frase, x0 + 0.6 * c, bases[1], c, estilo, g);
      y -= n * paso;
    }));
  },
});
