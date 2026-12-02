// lectura.textos · Textos de la vida diaria (Lengua 2.º, lote 6; LENGUA_2.md, bloque 7). Solo página completa.
// datos:    { texto: [las líneas del texto, en el caso elegido; igual en todos los ejercicios], titulo, tipo: "elegir" | "sino", fuente: nº de la línea donde está la respuesta (0 si la dice el título),
//             elegir → pregunta, opciones: [3], sub?: "no" (¿qué no…?) | "titulo" · sino → frase, vf: true }
// solucion: elegir → { huecos: [], rodea } · sino → { huecos: [], rodea: 0 (Verdadero) | 1 (Falso) }
// Reglas: plantillas de _textos.js (nota, invitación, cartel, menú y receta) con palabras del léxico y cifras (horas, precios); cada dato sale una sola vez en el texto, así que cada pregunta tiene una
//         sola respuesta: las otras opciones no están en el texto (salvo en «¿Qué … no …?», donde la correcta es la que falta y las otras dos sí salen). 4 preguntas: dos de elegir y dos de verdadero o falso (una
//         verdadera y una falsa).
// 3.º (lote 7b): noticia, carta, horario y folleto (TEXTOS_3); el «variado» de 2.º no los saca, el de 3.º sí.
// Opciones: texto (variado / nota / invitación / cartel / menú / receta; en 3.º, noticia / carta / horario / folleto) · letra (minúscula / MAYÚSCULAS).
import { registrar } from "../nucleo/tipos.js";
import { alCaso } from "./_lectura.js";
import { construir, TIPOS_TEXTO, TEXTOS_3 } from "./_textos.js";
import { desde3 } from "./_lengua.js";
import { dibujarTextoPreguntas } from "./lectura.texto.js";

export default registrar({
  id: "lectura.textos",
  version: 1,
  generar(params, azar, { tamano }) {
    if (tamano === "media") throw new Error("Los textos de la vida diaria solo en página completa.");
    if (TEXTOS_3.includes(params.texto) && !desde3()) throw new Error("La noticia, la carta, el horario y el folleto son de 3.º.");
    const clave = [...TIPOS_TEXTO, ...TEXTOS_3].includes(params.texto) ? params.texto : azar.elegir(desde3() ? [...TIPOS_TEXTO, ...TEXTOS_3] : TIPOS_TEXTO), mayus = params.caso === "mayus";
    const { titulo, lineas, preguntas } = construir(azar, clave);
    const aCaso = (v) => (typeof v === "string" ? alCaso(v, params.caso) : Array.isArray(v) ? v.map(aCaso) : v);
    const crudas = new Set(["tipo", "fuente", "sub", "vf"]);
    return {
      enunciado: mayus ? "LEE EL TEXTO Y CONTESTA.\nRODEA LA RESPUESTA CORRECTA." : "Lee el texto y contesta.\nRodea la respuesta correcta.",
      ejercicios: preguntas.map(({ datos, solucion }) => ({
        datos: { texto: aCaso(lineas), titulo: aCaso(titulo), clase: clave, ...Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, crudas.has(k) ? v : aCaso(v)])) },
        solucion,
      })),
    };
  },
  dibujar(p, act) { dibujarTextoPreguntas(p, act); },
});
