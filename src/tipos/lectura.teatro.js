// lectura.teatro · Leo teatro (Lengua 3.º, lote 7; LENGUA_3.md, bloque 6; solo 3.º y solo página completa).
// datos:    { texto: [las líneas de la escena: la acotación inicial y «PERSONAJE: (acotación) Lo que dice.»], titulo, escena: id del banco, tipo: "elegir" | "sino", sub,
//             elegir → pregunta, opciones: [3] · sino → frase, vf: true }    (lo dibuja dibujarTextoPreguntas, como lectura.texto)
//   sub: "contenido" (del banco: dónde ocurre, qué hace…) · "quien" (¿Quién dice «…»?) · "primero" (¿Qué personaje habla primero?) · "acotacion" (¿Qué son las palabras entre paréntesis?)
// solucion: elegir → { huecos: [], rodea } · sino → { huecos: [], rodea: 0 (Verdadero) | 1 (Falso) }
// Reglas: escenas inventadas de _teatro.js. Cinco preguntas: «¿Dónde ocurre la escena?», otra de elegir del banco, «¿Quién dice…?» (una frase de 36 letras como mucho que solo dice
//   un personaje, y no la primera intervención), «¿Quién habla primero?» o «¿Qué son las palabras entre paréntesis?» (lo que hacen los personajes) y una de verdadero o falso.
// Opciones: escena (cualquiera / una en concreto).
import { registrar } from "../nucleo/tipos.js";
import { ESCENAS, dice, lineaTexto } from "./_teatro.js";
import { dibujarTextoPreguntas } from "./lectura.texto.js";

export const ACOTACION = ["lo que hacen los personajes", "lo que dice el narrador", "el nombre de la obra"];
const MAX_CITA = 36;

/** Intervenciones que valen para «¿Quién dice…?»: cortas, que no repite nadie y que no son la primera. */
export function citasDe(escena) {
  const ints = escena.lineas.filter((l) => l.quien), cuenta = (t) => ints.filter((l) => dice(l.texto) === t).length;
  return ints.slice(1).filter((l) => dice(l.texto).length <= MAX_CITA && cuenta(dice(l.texto)) === 1);
}

const elegir = (azar, sub, pregunta, ok, malas) => { const ops = azar.barajar([ok, ...malas]); return { datos: { tipo: "elegir", sub, pregunta, opciones: ops }, solucion: { huecos: [], rodea: ops.indexOf(ok) } }; };

export default registrar({
  id: "lectura.teatro",
  version: 1,
  generar(params, azar, { tamano }) {
    if (tamano === "media") throw new Error("«Leo teatro» solo en página completa.");
    const lista = params.escena ? ESCENAS.filter((e) => e.id === params.escena) : ESCENAS;
    if (!lista.length) throw new Error("No hay ninguna escena con esa opción.");
    const esc = azar.elegir(lista), P = esc.personajes;
    const [donde, ...otras] = esc.elegir, otra = azar.elegir(otras);
    const cita = azar.elegir(citasDe(esc)), primero = esc.lineas.find((l) => l.quien).quien;
    const [v, f] = azar.elegir(esc.vf), verdad = azar.elegir([true, false]);
    const rows = [
      elegir(azar, "contenido", donde[0], donde[1], donde.slice(2)),
      elegir(azar, "contenido", otra[0], otra[1], otra.slice(2)),
      elegir(azar, "quien", `¿Quién dice «${dice(cita.texto)}»?`, cita.quien, P.filter((x) => x !== cita.quien)),
      azar.elegir([true, false]) ? elegir(azar, "primero", "¿Qué personaje habla primero?", primero, P.filter((x) => x !== primero))
        : elegir(azar, "acotacion", "¿Qué son las palabras entre paréntesis?", ACOTACION[0], ACOTACION.slice(1)),
      { datos: { tipo: "sino", sub: "contenido", frase: verdad ? v : f, vf: true }, solucion: { huecos: [], rodea: verdad ? 0 : 1 } },
    ];
    const comunes = { texto: esc.lineas.map(lineaTexto), titulo: esc.titulo, escena: esc.id };
    return {
      enunciado: "Lee la escena de teatro y contesta.\nRodea la respuesta correcta.",
      ejercicios: rows.map(({ datos, solucion }) => ({ datos: { ...comunes, ...datos }, solucion })),
    };
  },
  dibujar(p, act) { dibujarTextoPreguntas(p, act); },
});
