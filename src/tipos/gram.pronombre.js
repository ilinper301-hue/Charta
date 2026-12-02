// gram.pronombre · Los pronombres personales (Lengua 3.º, lote 5; LENGUA_3.md, bloque 9). Bancos de _gram3.js (SUJETOS_PRON, 51 sujetos con su pronombre y el resto de la frase; FRASES_PRON, 27 frases), hechos a mano. Solo 3.º.
// Tarea «cambia» (por defecto)  datos: { frase: "Ana y Luis juegan en el patio.", resto: "juegan en el patio." (+ opciones con «elige») }  solucion: { huecos: ["Ellos"] } | { huecos: [], rodea: [i] }
//     Se cambia el nombre (Ana, mi hermano y yo, tú y Pablo, las niñas…) por el pronombre: ella, él, ellos, ellas, nosotros, vosotros. Escribir (por defecto) o elegir entre tres (las otras dos, de ellos, ellas,
//     nosotros, nosotras, vosotros, vosotras, no valen). Los grupos de niños y niñas llevan «ellos»; «nosotras» y «vosotras» no salen de respuesta (no se sabe si quien habla o a quien se habla es niña).
//     Sin sujetos repetidos, repartidos entre los seis pronombres. 1 columna: 8 (media 4); «Más ejercicios» las que caben con 62 pt.
// Tarea «rodea»  datos: { palabras: ["Yo", "dibujo", "y", "tú", "pintas."] }  solucion: { huecos: [], rodea: [posiciones] }   los pronombres personales sujeto de la frase; ninguna otra palabra lo es.
import { registrar } from "../nucleo/tipos.js";
import { TOP, B, T, cuantosRejilla } from "../render/papel.js";
import { cuantas, conTope, crece, dosFilas } from "./_lengua.js";
import { SUJETOS_PRON, FRASES_PRON } from "./_gram3.js";
import { frasePalabras, opcionesYTexto } from "./_gram_dibujo.js";

const MIN_ALTO = { cambia: 62, rodea: 46 }, TODOS = ["Él", "Ella", "Ellos", "Ellas", "Nosotros", "Nosotras", "Vosotros", "Vosotras"], GRUPOS = ["Ella", "Él", "Ellos", "Ellas", "Nosotros", "Vosotros"];

export default registrar({
  id: "gram.pronombre",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    const rodea = params.tarea === "rodea";
    return conTope(cuantosRejilla(ctx, 1, MIN_ALTO[rodea ? "rodea" : "cambia"], [8, 4]), cuantas(ctx.tamano, 8), (n) => (rodea ? elegirRodea(azar, n) : elegirCambia(params, azar, n)));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 80);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      if (d.palabras) { frasePalabras(p, x, y, cw, ch, d.palabras, e.solucion.rodea, k); return; }
      const { arriba, abajo } = dosFilas(y, ch, 0.45);
      let fs = Math.min(21 * k, arriba.h * 0.5); while (fs > 12 && p.ancho(d.frase, "PB", fs) * 1.1 > cw - 40) fs -= 0.5;
      p.text(x + cw / 2, arriba.y + arriba.h / 2 - fs * 0.35, d.frase, fs, { f: "PB", anchor: "middle" });
      if (d.opciones) opcionesYTexto(p, x, abajo.y, cw, abajo.h, d.opciones, e.solucion.rodea, d.resto, k);
      else { const f2 = Math.min(21 * k, abajo.h * 0.5); p.linea(x + 10, abajo.y, cw - 10, abajo.h, [T("→", f2), B(Math.min(130 * k, cw * 0.28), Math.min(36 * k, abajo.h * 0.9), e.solucion.huecos[0]), T(d.resto, f2)], 12); }
    }));
  },
});

function elegirRodea(azar, n) {
  const fs = azar.barajar(FRASES_PRON);
  if (fs.length < n) throw new Error(`«gram.pronombre» necesita más frases: solo hay ${fs.length} y hacen falta ${n}.`);
  return {
    enunciado: "Rodea los pronombres personales:\nyo, tú, él, ella, nosotros, ellos…",
    ejercicios: fs.slice(0, n).map((f) => {
      const ps = f.split(" "), rodea = ps.flatMap((w, i) => (w.includes("*") ? [i] : []));
      return { datos: { palabras: ps.map((w) => w.replace(/\*/g, "")) }, solucion: { huecos: [], rodea } };
    }),
  };
}

function elegirCambia(params, azar, n) {
  const elige = params.respuesta === "elige", por = new Map(GRUPOS.map((g) => [g, azar.barajar(SUJETOS_PRON.filter((s) => s[1] === g))])), orden = azar.barajar(GRUPOS), es = [];
  for (let i = 0; es.length < n; i++) {
    const g = orden[i % GRUPOS.length], s = por.get(g).shift();
    if (!s) throw new Error("«gram.pronombre» necesita más sujetos.");
    es.push(s);
  }
  return {
    enunciado: elige ? "Cambia el nombre por el pronombre:\nrodea el que va bien." : "Cambia el nombre por el pronombre:\nescribe quién es.",
    ejercicios: azar.barajar(es).map(([sujeto, pron, resto]) => {
      const frase = `${sujeto} ${resto}`;
      if (!elige) return { datos: { frase, resto }, solucion: { huecos: [pron] } };
      const ops = azar.barajar([pron, ...azar.barajar(TODOS.filter((x) => x !== pron)).slice(0, 2)]);
      return { datos: { frase, resto, opciones: ops }, solucion: { huecos: [], rodea: [ops.indexOf(pron)] } };
    }),
  };
}
