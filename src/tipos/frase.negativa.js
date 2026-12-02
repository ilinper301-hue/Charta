// frase.negativa · Dilo al revés (Lengua 3.º, lote 6; LENGUA_3.md, bloque 5; solo 3.º).
// datos:    { modelo: "El gato duerme." | "El gato no duerme.", pista: "Niégala" | "Afírmala" | null, filas: 1 }   (cada ejercicio es un bloque: una franja con la frase modelo y, en «Mezcladas», la pista pequeña en gris a la derecha; debajo un renglón de pauta para escribirla al revés)
// solucion: { huecos: ["El gato no duerme."] }   la frase al revés, con mayúscula y punto; en rojo sobre el renglón solo en la solución
// Reglas: negar = poner «no» justo delante del verbo (la 3.ª palabra). Frases de 3 a 5 palabras de _frase.js (que no lleven EXTRAS ni palabras que cambian al negar, ver `negable` en _frase3.js); las negativas, de 4 a 6.
//   Sin repetir frase ni (mientras se pueda) sujeto. Cantidad: las que caben con un renglón de la pauta elegida (como mucho 8 en la completa y 4 en la media); el espacio que sobra se reparte entre los bloques.
// Opciones: sentido (afirmativa → negativa, por defecto / negativa → afirmativa / mezcladas con pista) · pauta (5, 4, 3,5 mm; 3,5 por defecto en 3.º).
import { registrar } from "../nucleo/tipos.js";
import { cuantas, ajusta } from "./_lengua.js";
import { contexto, mmDe, CAP_MM } from "./_escritura.js";
import { renglones } from "../lengua/pauta.js";
import { COLOR_SOLUCION } from "../render/papel.js";
import { frasesNegables, negar, escrita } from "./_frase3.js";

export const ETIQUETA_MM = 11;   // alto (mm) de la franja con la frase modelo
const GRIS_PISTA = 0.45;
/** Ejercicios que caben con un renglón cada uno (con el margen de CAP_MM) y, como mucho, 8 en la completa y 4 en la media. */
export const cuantosNegativa = (tamano, mm) => Math.min(cuantas(tamano, 8), Math.floor(CAP_MM[tamano] / (ETIQUETA_MM + 3 * mm) + 1e-9));

export default registrar({
  id: "frase.negativa",
  version: 1,
  generar(params, azar, { tamano }) {
    const n = cuantosNegativa(tamano, mmDe(params)), sentido = params.sentido;
    const frases = frasesNegables(azar, n, "frase.negativa");
    const aNeg = sentido === "afirma" ? 0 : sentido === "mezcla" ? Math.ceil(n / 2) : n;   // cuántas van de afirmativa a negativa
    const dir = azar.barajar(Array.from({ length: n }, (_, i) => i < aNeg));
    return {
      enunciado: sentido === "afirma" ? "Escribe cada frase al revés:\nquita el «no» y dila en afirmativo." : sentido === "mezcla" ? "Escribe cada frase al revés,\ncomo dice la pista en gris." : "Escribe cada frase al revés:\npon «no» delante del verbo.",
      ejercicios: frases.map((f, i) => {
        const niega = dir[i], afirmada = escrita(f.palabras), negada = escrita(negar(f.palabras));
        return { datos: { modelo: niega ? afirmada : negada, pista: sentido === "mezcla" ? (niega ? "Niégala" : "Afírmala") : null, filas: 1 }, solucion: { huecos: [niega ? negada : afirmada] } };
      }),
    };
  },
  dibujar(p, act) {
    const ctx = contexto(p, act), { c, paso, x0, x1 } = ctx, es = act.ejercicios, H = p.mm(ETIQUETA_MM);
    const hueco = Math.max(0, (ctx.alto - es.length * (H + paso)) / es.length);   // lo que sobra se reparte entre los bloques
    let y = ctx.yTop;
    es.forEach((e, i) => p.ejercicio(e.id, () => {
      const { modelo, pista } = e.datos, h = H * 0.78, by = y - H * 0.12 - h;
      p.rrect(x0, by, x1 - x0, h, h / 2.6, { lw: 0.8, fill: 0.965, stroke: 0.78 });
      let xd = x1 - c;
      if (pista) {
        const fp = Math.max(9.5, 0.34 * H), w = p.ancho(pista, "PB", fp) * 1.1 + fp * 1.2;
        xd -= w; p.rrect(xd, by + h * 0.2, w, h * 0.6, h * 0.3, { lw: 0.8, fill: 1, stroke: 0.55 });
        p.text(xd + w / 2, by + h / 2 - fp * 0.35, pista, fp, { f: "PB", anchor: "middle", gris: GRIS_PISTA }); xd -= c;
      }
      const fs = ajusta(p, (q) => p.ancho(modelo, "PB", q) * 1.1, xd - (x0 + c), 0.5 * H, 9);
      p.text(x0 + c, by + h / 2 - fs * 0.35, modelo, fs, { f: "PB" });
      const { bases } = renglones(p, x0, x1, y - H, 1, { mm: ctx.mm });
      if (p.solucion) { const t = e.solucion.huecos[0], f = ajusta(p, (q) => p.ancho(t, "PR", q) * 1.05, x1 - x0 - 1.2 * c, 1.6 * c, 9); p.text(x0 + 0.6 * c, bases[0], t, f, { f: "PR", gris: COLOR_SOLUCION }); }
      y -= H + paso + hueco;
    }));
  },
});
