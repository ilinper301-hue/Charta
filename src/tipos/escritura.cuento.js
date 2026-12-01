// escritura.cuento · Mi cuento (Lengua 2.º, lote 7; LENGUA_2.md, bloque 8; solo 2.º y solo página completa).
// datos:    { inicio: "Había una vez…", filas: 5 }   (3 ejercicios, uno por parte del cuento: una franja con cómo empieza la parte, a la izquierda un recuadro para dibujar o pegar
//           la viñeta y, a su derecha, `filas` renglones de pauta para escribir esa parte)
// solucion: { huecos: [] }   corrección abierta: no hay nada rojo en la hoja
// Reglas: tres partes fijas: «Había una vez…», «Un día…» y «Al final…». El alto de cada parte es un tercio de la página (CAP_MM.completa / 3): franja (ETIQUETA_MM) y debajo
//         `filas` = los renglones que caben (5 con 4 mm, 4 con 5 mm); la viñeta mide lo mismo que sus renglones de alto y el 36 % del ancho. `dibujar` quita renglones del
//         final si el panel resulta menor de lo previsto (siempre quedan 2).
// Opciones: pauta (5, 4, 3,5 mm; 4 por defecto en 2.º).
import { registrar } from "../nucleo/tipos.js";
import { contexto, mmDe, CAP_MM, ETIQUETA_MM, franja, cajaDibujo } from "./_escritura.js";
import { renglones } from "../lengua/pauta.js";

export const PARTES = ["Había una vez…", "Un día…", "Al final…"];
/** Renglones de cada parte con esa pauta. */
export const filasCuento = (mm) => Math.floor((CAP_MM.completa / PARTES.length - ETIQUETA_MM) / (3 * mm) + 1e-9);

export default registrar({
  id: "escritura.cuento",
  version: 1,
  generar(params, azar, { tamano }) {
    if (tamano === "media") throw new Error("«Mi cuento» solo en página completa.");
    const filas = filasCuento(mmDe(params));
    return {
      enunciado: "Inventa un cuento.\nDibuja cada parte y escribe lo que pasa.",
      ejercicios: PARTES.map((inicio) => ({ datos: { inicio, filas }, solucion: { huecos: [] } })),
    };
  },
  dibujar(p, act) {
    const ctx = contexto(p, act), { c, paso, x0, x1 } = ctx, es = act.ejercicios, H = p.mm(ETIQUETA_MM);
    const filas = es.map((e) => e.datos.filas);
    let exceso = filas.reduce((a, b) => a + b, 0) * paso + es.length * H - ctx.alto;
    for (let i = filas.length - 1; i >= 0 && exceso > 0; i--) while (filas[i] > 2 && exceso > 0) { filas[i]--; exceso -= paso; }
    const wCaja = (x1 - x0) * 0.36, gap = p.mm(3);
    let y = ctx.yTop;
    es.forEach((e, i) => p.ejercicio(e.id, () => {
      franja(p, x0, x1, y, H, e.datos.inicio, { c });
      const h = filas[i] * paso;
      cajaDibujo(p, x0, y - H - h, wCaja, h);
      renglones(p, x0 + wCaja + gap, x1, y - H, filas[i], { mm: ctx.mm });
      y -= H + h;
    }));
  },
});
