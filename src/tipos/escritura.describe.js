// escritura.describe · Describe (Lengua 2.º, lote 7; LENGUA_2.md, bloque 8; solo 2.º y solo página completa).
// datos:    { preguntas: ["¿Qué es?", "¿Cómo es?", "¿Qué tiene?", "¿Qué hace?"], filas: [3, 3, 2, 2], caja: 50 }   (un solo ejercicio: arriba un recuadro de `caja` mm para dibujar o pegar
//           lo que se va a describir y, debajo, una franja con cada pregunta del guion y sus `filas` renglones de pauta)
// solucion: { huecos: [] }   corrección abierta: no hay nada rojo en la hoja
// Reglas: guion de 4 preguntas (¿Qué es?, ¿Cómo es?, ¿Qué tiene?, ¿Qué hace?) o de 2 (las dos primeras). Los renglones llenan la página: los que quepan tras el recuadro
//         (caja = 50 mm con 4 preguntas, 75 mm con 2) y las franjas (ETIQUETA_MM), repartidos entre las preguntas (≥ 2 siempre; los que sobren, a las primeras).
//         `dibujar` solo quita renglones del final (de abajo arriba, siempre quedan 2) si el panel resulta menor de lo previsto.
// Opciones: preguntas del guion (4 / 2) · pauta (5, 4, 3,5 mm; 4 por defecto en 2.º).
import { registrar } from "../nucleo/tipos.js";
import { contexto, mmDe, CAP_MM, ETIQUETA_MM, franja, cajaDibujo } from "./_escritura.js";
import { renglones } from "../lengua/pauta.js";

export const GUION = ["¿Qué es?", "¿Cómo es?", "¿Qué tiene?", "¿Qué hace?"];
/** Alto (mm) del recuadro del dibujo según las preguntas del guion. */
export const cajaMm = (n) => (n === 2 ? 75 : 50);
/** Renglones de cada pregunta (repartidos; los que sobran, a las primeras). */
export function filasDescribe(n, mm) {
  const total = Math.floor((CAP_MM.completa - cajaMm(n) - n * ETIQUETA_MM) / (3 * mm) + 1e-9);
  return Array.from({ length: n }, (_, i) => Math.floor(total / n) + (i < total % n ? 1 : 0));
}

export default registrar({
  id: "escritura.describe",
  version: 1,
  generar(params, azar, { tamano }) {
    if (tamano === "media") throw new Error("«Describe» solo en página completa.");
    const n = params.preguntas === 2 ? 2 : 4;
    return {
      enunciado: "Dibuja o pega aquí lo que vas a describir.\nEscribe en los renglones lo que dice cada pregunta.",
      ejercicios: [{ datos: { preguntas: GUION.slice(0, n), filas: filasDescribe(n, mmDe(params)), caja: cajaMm(n) }, solucion: { huecos: [] } }],
    };
  },
  dibujar(p, act) {
    const ctx = contexto(p, act), { c, paso, x0, x1 } = ctx, [e] = act.ejercicios, H = p.mm(ETIQUETA_MM), caja = p.mm(e.datos.caja);
    const filas = e.datos.filas.slice();
    let exceso = filas.reduce((a, b) => a + b, 0) * paso + filas.length * H + caja + p.mm(2) - ctx.alto;
    for (let i = filas.length - 1; i >= 0 && exceso > 0; i--) while (filas[i] > 2 && exceso > 0) { filas[i]--; exceso -= paso; }
    p.ejercicio(e.id, () => {
      let y = ctx.yTop;
      cajaDibujo(p, x0, y - caja, x1 - x0, caja); y -= caja + p.mm(2);
      e.datos.preguntas.forEach((q, i) => {
        franja(p, x0, x1, y, H, q, { c }); renglones(p, x0, x1, y - H, filas[i], { mm: ctx.mm });
        y -= H + filas[i] * paso;
      });
    });
  },
});
