// frase.amplia · Alarga la frase (Lengua 2.º, lote 5; LENGUA_2.md, bloque 5; solo 2.º).
// datos:    { corta: "El perro come.", pistas: ["¿Cómo es?", "¿Dónde?"], filas: 2 }   (cada ejercicio es un bloque: una franja con la frase corta y, a la derecha, las preguntas pista; debajo `filas` renglones de pauta para escribir la frase alargada)
// solucion: { huecos: ["El perro negro come en el jardín."] }   corrección abierta: es UN ejemplo, que solo sale en pantalla (solucionario y Fori), en rojo sobre el primer renglón; en el papel no se imprime
// Reglas: banco AMPLIA de _frase2.js (≈ 30 frases; sujeto + verbo y lo que se les puede añadir: cómo es, qué, dónde, cuándo); el ejemplo usa exactamente las pistas pedidas y nada más. Sin repetir. Completa 6, media 3.
// Opciones: pistas (¿cómo es?, por defecto / ¿dónde? / ¿cuándo? / mezcla de dos) · pauta (5, 4, 3,5 mm; 4 por defecto en 2.º).
import { registrar } from "../nucleo/tipos.js";
import { cuantas, ajusta } from "./_lengua.js";
import { contexto, mmDe, CAP_MM } from "./_escritura.js";
import { renglones } from "../lengua/pauta.js";
import { COLOR_SOLUCION } from "../render/papel.js";
import { AMPLIA, PISTAS, pistasDe, cortaDe, alargada } from "./_frase2.js";

const ETIQUETA_MM = 11;   // alto (mm) de la franja con la frase corta y las pistas
const SOLO = { donde: "donde", cuando: "cuando" };   // pistas: sin valor = ¿Cómo es?; «mezcla» = dos pistas distintas (también ¿Qué?)

export default registrar({
  id: "frase.amplia",
  version: 1,
  generar(params, azar, { tamano }) {
    const n = cuantas(tamano, 6), mm = mmDe(params), mezcla = params.pistas === "mezcla";
    const total = Math.floor((CAP_MM[tamano] - n * ETIQUETA_MM) / (3 * mm) + 1e-9);
    const filas = Array.from({ length: n }, (_, i) => Math.floor(total / n) + (i < total % n ? 1 : 0));
    const banco = azar.barajar(AMPLIA).slice(0, n);
    return {
      enunciado: "Alarga la frase con la pista.\nEscríbela en el renglón.",
      ejercicios: banco.map((x, i) => {
        const pistas = mezcla ? azar.barajar(pistasDe(x)).slice(0, 2) : [SOLO[params.pistas] ?? "como"];
        const orden = ["como", "que", "donde", "cuando"].filter((k) => pistas.includes(k));
        return { datos: { corta: cortaDe(x), pistas: orden.map((k) => PISTAS[k]), filas: filas[i] }, solucion: { huecos: [alargada(x, orden)] } };
      }),
    };
  },
  dibujar(p, act) {
    const ctx = contexto(p, act), { c, paso, x0, x1 } = ctx, es = act.ejercicios, H = p.mm(ETIQUETA_MM);
    const filas = es.map((e) => e.datos.filas);
    let exceso = filas.reduce((a, b) => a + b, 0) * paso + es.length * H - ctx.alto;
    for (let i = filas.length - 1; i >= 0 && exceso > 0; i--) while (filas[i] > 1 && exceso > 0) { filas[i]--; exceso -= paso; }
    let y = ctx.yTop;
    es.forEach((e, i) => p.ejercicio(e.id, () => {
      const { corta, pistas } = e.datos, h = H * 0.78, by = y - H * 0.12 - h, fp = 0.34 * H, gap = 6;
      p.rrect(x0, by, x1 - x0, h, h / 2.6, { lw: 0.8, fill: 0.965, stroke: 0.78 });
      // pistas a la derecha (píldoras), de derecha a izquierda
      let px = x1 - c;
      for (let k = pistas.length - 1; k >= 0; k--) {
        const w = p.ancho(pistas[k], "PB", fp) * 1.1 + fp * 1.2;
        px -= w; p.rrect(px, by + h * 0.2, w, h * 0.6, h * 0.3, { lw: 0.8, fill: 1, stroke: 0.55 });
        p.text(px + w / 2, by + h / 2 - fp * 0.35, pistas[k], fp, { f: "PB", anchor: "middle", gris: 0.3 }); px -= gap;
      }
      const fs = ajusta(p, (q) => p.ancho(corta, "PB", q) * 1.1, px - (x0 + c), 0.5 * H, 9);
      p.text(x0 + c, by + h / 2 - fs * 0.35, corta, fs, { f: "PB" });
      const { bases } = renglones(p, x0, x1, y - H, filas[i], { mm: ctx.mm });
      if (p.solucion) {
        const t = e.solucion.huecos[0], f = ajusta(p, (q) => p.ancho(t, "PR", q) * 1.05, x1 - x0 - 1.2 * c, 1.6 * c, 9);
        p.text(x0 + 0.6 * c, bases[0], t, f, { f: "PR", gris: COLOR_SOLUCION });
      }
      y -= H + filas[i] * paso;
    }));
  },
});
