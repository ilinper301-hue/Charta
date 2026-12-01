// gram.genero · Masculino y femenino (Lengua 2.º, lote 4; LENGUA_2.md, bloque 4). Bancos de _gram.js (REGULARES, DISTINTAS), hechos a mano.
// datos:    { de: "el niño", art: "la", sentido: "femenino" | "masculino" }   «el niño → la ___»: el artículo ya está puesto y se escribe la palabra.
// solucion: { huecos: ["niña"] }
// Pares «regulares» (por defecto): -o/-a (niño, niña) y consonante + a (león, leona; profesor, profesora). Pares «distintas»: caballo – yegua, toro – vaca, padre – madre, papá – mamá,
// hombre – mujer, rey – reina, gallo – gallina, príncipe – princesa (8, los que conoce un niño de 7 años). Sin repetir. Cada hueco tiene una sola respuesta: el banco no repite ni masculinos ni femeninos.
// Cantidad: 2 columnas, 12 (media 6); con «distintas», 8 (media 4); «Más ejercicios» las que caben con 44 pt (con «distintas», siempre 8 como mucho). Opciones: pares · sentido (escribir el femenino / el masculino).
import { registrar } from "../nucleo/tipos.js";
import { TOP, B, T, cuantosRejilla } from "../render/papel.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { REGULARES, DISTINTAS } from "./_gram.js";

const MIN_ALTO = 44;

export default registrar({
  id: "gram.genero",
  version: 1,
  cantidad: true,
  generar(params, azar, ctx) {
    const dis = params.pares === "distintas", base = dis ? [8, 4] : [12, 6];
    return conTope(cuantosRejilla(ctx, 2, MIN_ALTO, base), cuantas(ctx.tamano, base[0]), (n) => elegir(params, azar, n));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 2, Math.ceil(act.ejercicios.length / 2)), k = crece(ch, 70);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos, fs = Math.min(24 * k, ch * 0.45);
      p.marco(x, y, cw, ch, i);
      p.linea(x + 8, y, cw - 8, ch, [T(d.de, fs), T("→", fs), T(d.art, fs), B(Math.min(112 * k, cw * 0.4), Math.min(38 * k, ch * 0.7), e.solucion.huecos[0])], 16);
    }));
  },
});

function elegir(params, azar, n) {
  const banco = params.pares === "distintas" ? DISTINTAS : REGULARES, fem = params.sentido !== "masculino";
  if (banco.length < n) throw new Error(`«gram.genero» necesita más parejas: solo hay ${banco.length} y hacen falta ${n}.`);
  return {
    enunciado: fem ? "Escribe el femenino de cada palabra:\nel pato, la pata." : "Escribe el masculino de cada palabra:\nla pata, el pato.",
    ejercicios: azar.barajar(banco).slice(0, n).map(([m, f]) => (fem
      ? { datos: { de: `el ${m}`, art: "la", sentido: "femenino" }, solucion: { huecos: [f] } }
      : { datos: { de: `la ${f}`, art: "el", sentido: "masculino" }, solucion: { huecos: [m] } })),
  };
}
