// escritura.nota · Nota, postal e invitación (Lengua 2.º, lote 7; LENGUA_2.md, bloque 8; solo 2.º).
// datos:    { clase: "nota" | "postal" | "invitacion", titulo: "Una nota para dar las gracias a la maestra", lineas: 3, caja: 0 | 28 | 16 }   (cada ejercicio es una tarjeta con borde: arriba
//           lo que se pide; después los campos con su renglón de pauta —nota: Para, Mensaje, De; postal: recuadro del dibujo, Para, Mensaje, De; invitación: Para, Día y Lugar en el mismo
//           renglón, Mensaje, De— y `lineas` renglones para el mensaje, el primero con su rótulo)
// solucion: { huecos: [] }   corrección abierta: no hay nada rojo en la hoja
// Reglas: completa 2 tarjetas, media 1. «Variadas» da clases distintas (2 de las 3 en completa; en media, nota o invitación; la postal con recuadro de 16 mm en media). Cada título sale
//         de un banco de la clase (TITULOS) y no se repite. `lineas` = los renglones que caben en el alto de cada tarjeta (hcard = (CAP_MM − 5 mm entre tarjetas) / nº de tarjetas), tras 10 mm de
//         cabecera, el recuadro de la postal y las filas de campos; siempre ≥ 2.
// Opciones: clase (variadas / nota / postal / invitación) · pauta (5, 4, 3,5 mm; 4 por defecto en 2.º).
import { registrar } from "../nucleo/tipos.js";
import { cuantas, ajusta } from "./_lengua.js";
import { contexto, mmDe, CAP_MM, cajaDibujo, campo } from "./_escritura.js";
import { renglones } from "../lengua/pauta.js";

/** Títulos de las tarjetas, por clase. */
export const TITULOS = {
  nota: ["Una nota para pedir algo a un amigo", "Una nota para dar las gracias a la maestra", "Una nota para decir dónde estás", "Una nota para contar algo a tu hermano", "Una nota para quedar con una amiga"],
  postal: ["Una postal desde la playa", "Una postal desde la montaña", "Una postal desde el pueblo de tus abuelos", "Una postal desde una excursión", "Una postal desde el campo"],
  invitacion: ["Invita a un amigo a tu cumpleaños", "Invita a tu familia a la fiesta del cole", "Invita a una amiga a merendar", "Invita a tu clase a una fiesta de disfraces", "Invita a tu abuelo a ver tu función"],
};
const CLASES = ["nota", "postal", "invitacion"];
/** Filas de campos con renglón (sin contar el mensaje) de cada clase. */
export const FILAS = { nota: 2, postal: 2, invitacion: 3 };
/** Alto (mm) del recuadro del dibujo de la postal. */
export const cajaDe = (clase, tamano) => (clase === "postal" ? (tamano === "media" ? 16 : 28) : 0);
const CABECERA_MM = 10, ENTRE_MM = 5;
/** Renglones del mensaje de una tarjeta de esa clase. */
export function lineasNota(clase, tamano, mm) {
  const n = cuantas(tamano, 2), hcard = (CAP_MM[tamano] - (n - 1) * ENTRE_MM) / n;
  return Math.floor((hcard - CABECERA_MM - cajaDe(clase, tamano) - FILAS[clase] * 3 * mm) / (3 * mm) + 1e-9);
}

export default registrar({
  id: "escritura.nota",
  version: 1,
  generar(params, azar, { tamano }) {
    const n = cuantas(tamano, 2), mm = mmDe(params);
    const clases = params.clase ? Array(n).fill(params.clase) : azar.barajar(tamano === "media" ? ["nota", "invitacion"] : CLASES).slice(0, n);
    const usados = new Set();
    return {
      enunciado: "Completa cada tarjeta.\nEscribe los datos y el mensaje en los renglones.",
      ejercicios: clases.map((clase) => {
        const lineas = lineasNota(clase, tamano, mm);
        if (lineas < 2) throw new Error("«Nota, postal e invitación» necesita más sitio: con esa pauta no caben los renglones del mensaje. Prueba con una pauta más pequeña.");
        const titulo = azar.elegir(TITULOS[clase].filter((t) => !usados.has(t))); usados.add(titulo);
        return { datos: { clase, titulo, lineas, caja: cajaDe(clase, tamano) }, solucion: { huecos: [] } };
      }),
    };
  },
  dibujar(p, act) {
    const ctx = contexto(p, act), { c, paso, x0, x1 } = ctx, es = act.ejercicios, pad = p.mm(3), gap = p.mm(ENTRE_MM);
    const alto = (e) => p.mm(CABECERA_MM + e.datos.caja + (e.datos.caja ? 1.5 : 0)) + (FILAS[e.datos.clase] + e.datos.lineas) * paso;
    const lineas = es.map((e) => e.datos.lineas);
    let exceso = es.reduce((t, e, i) => t + alto({ datos: { ...e.datos, lineas: lineas[i] } }), 0) + (es.length - 1) * gap - ctx.alto;
    for (let i = lineas.length - 1; i >= 0 && exceso > 0; i--) while (lineas[i] > 2 && exceso > 0) { lineas[i]--; exceso -= paso; }
    let y = ctx.yTop;
    es.forEach((e, i) => p.ejercicio(e.id, () => {
      const { clase, titulo, caja } = e.datos, m = lineas[i], h = alto({ datos: { ...e.datos, lineas: m } });
      const xi = x0 + pad, xe = x1 - pad, xm = (xi + xe) / 2;
      p.rrect(x0, y - h, x1 - x0, h, p.mm(3), { lw: 1.2, fill: 1, stroke: 0.45 });
      const fs = ajusta(p, (q) => p.ancho(titulo, "PB", q), xe - xi, 1.25 * c, 9);
      p.text(xi, y - p.mm(6), titulo, fs, { f: "PB", gris: 0.2 });
      let yy = y - p.mm(CABECERA_MM);
      if (caja) { cajaDibujo(p, xi, yy - p.mm(caja), xe - xi, p.mm(caja)); yy -= p.mm(caja + 1.5); }
      campo(p, ctx, xi, xe, yy, "Para:"); yy -= paso;
      if (clase === "invitacion") { campo(p, ctx, xi, xm - p.mm(2), yy, "Día:"); campo(p, ctx, xm, xe, yy, "Lugar:"); yy -= paso; }
      campo(p, ctx, xi, xe, yy, "Mensaje:");
      if (m > 1) renglones(p, xi, xe, yy - paso, m - 1, { mm: ctx.mm });
      yy -= m * paso;
      campo(p, ctx, xi + (xe - xi) * 0.4, xe, yy, "De:");
      y -= h + gap;
    }));
  },
});
