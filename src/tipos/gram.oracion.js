// gram.oracion · Sujeto y predicado (Lengua 3.º, lote 5; LENGUA_3.md, bloque 9). Bancos de _gram3.js (ORACIONES, 54 con el sujeto delante; ORACIONES_DETRAS, 24 con el sujeto detrás), hechos a mano. Solo 3.º.
// datos:    { palabras: ["Mi", "hermana", "come", "una", "manzana."], pista: "¿Quién come?" | null }
// solucion: tarea «sujeto» (por defecto) { huecos: [], rodea: [posiciones del sujeto] } · «predicado» { huecos: [], rodea: [posiciones del predicado] } · «ambos» { huecos: [], rodea: [sujeto], subraya: [predicado] }
//     Se rodea el sujeto (en rojo, en la solución), el predicado, o el sujeto rodeado y el predicado subrayado. Oraciones simples de 4 a 7 palabras, siempre con sujeto expreso (nada de sujeto omitido) y el sujeto
//     concuerda con el verbo (la pista del verbo en plural es «¿Quiénes juegan?»). Opción `orden`: sujeto delante (por defecto), sujeto detrás (Ayer llegó mi tía) o mezcladas (mitad y mitad).
//     Opción `pista`: la pregunta «¿Quién…?» en gris bajo la oración. Sin repetir. 1 columna: 8 (media 4); «Más ejercicios» las que caben con 56 pt.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { ORACIONES, ORACIONES_DETRAS, partirOracion } from "./_gram3.js";
import { fraseSpans } from "./_gram_dibujo.js";

export default registrar({
  id: "gram.oracion",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    return conTope(cuantosRejilla(ctx, 1, 56, [8, 4]), cuantas(ctx.tamano, 8), (n) => elegir(params, azar, n));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 70);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos, r = e.solucion, rango = (l) => (l ? [l[0], l[l.length - 1]] : null);
      p.marco(x, y, cw, ch, i);
      fraseSpans(p, x, y, cw, ch, d.palabras, r.subraya ? { sujeto: rango(r.rodea), predicado: rango(r.subraya), subraya: true, pista: d.pista, k } : { [d.tarea === "predicado" ? "predicado" : "sujeto"]: rango(r.rodea), pista: d.pista, k });
    }));
  },
});

const seq = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

function elegir(params, azar, n) {
  const tarea = params.tarea === "predicado" || params.tarea === "ambos" ? params.tarea : "sujeto", orden = params.orden;
  const nd = orden === "detras" ? 0 : orden === "mezcla" ? Math.ceil(n / 2) : n, nt = n - nd;
  const del = azar.barajar(ORACIONES), det = azar.barajar(ORACIONES_DETRAS);
  if (del.length < nd || det.length < nt) throw new Error(`«gram.oracion» necesita más oraciones: hacen falta ${n}.`);
  const es = azar.barajar([...del.slice(0, nd).map((t) => partirOracion(t)), ...det.slice(0, nt).map((t) => partirOracion(t, true))]);
  return {
    enunciado: tarea === "sujeto" ? "Rodea el sujeto:\nquién hace la acción." : tarea === "predicado" ? "Rodea el predicado:\nlo que se dice del sujeto." : "Rodea el sujeto\ny subraya el predicado.",
    ejercicios: es.map((o) => {
      const s = seq(...o.sujeto), pr = seq(...o.predicado), pista = params.pista === "quien" ? `¿${o.plural ? "Quiénes" : "Quién"} ${o.verbo}?` : null;
      return { datos: { palabras: o.palabras, pista, tarea }, solucion: tarea === "sujeto" ? { huecos: [], rodea: s } : tarea === "predicado" ? { huecos: [], rodea: pr } : { huecos: [], rodea: s, subraya: pr } };
    }),
  };
}
