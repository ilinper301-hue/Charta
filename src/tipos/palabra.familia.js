// palabra.familia · Familias de palabras (Lengua 2.º, lote 3; LENGUA_2.md, bloque 3). Banco FAMILIAS de _vocab.js (16 familias, y 20 más desde 3.º: raíz, miembros y parecidas que no lo son).
// Tarea «rodea»  (5 ejercicios; media 3): datos { raiz, palabras: [6: 3 de la familia y 3 parecidas, barajadas] }  solucion { huecos: [], rodea: [las de la familia] }
// Tarea «intrusa» (5 ejercicios; media 3): datos { palabras: [4: 3 de una familia y 1 que no] }  solucion { huecos: [], rodea: [la intrusa] }
// Ninguna familia ni palabra se repite en la ficha. Opciones: tarea.
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { rodear } from "../lengua/dibujo.js";
import { cuantas, conTope, crece, desde3 } from "./_lengua.js";
import { FAMILIAS, FAMILIAS_3 } from "./_vocab.js";

/** Familias del curso activo: las 16 de 2.º y, desde 3.º, las 20 de FAMILIAS_3. */
export const familiasDe = () => (desde3() ? [...FAMILIAS, ...FAMILIAS_3] : FAMILIAS);

const MIN_ALTO = { rodea: 76, intrusa: 64 };   // en una columna las dos tareas: las palabras largas no caben en media columna

export default registrar({
  id: "palabra.familia",
  version: 2,
  cantidad: true,
  generar(params, azar, ctx) {
    const rodea = params.tarea !== "intrusa", t = rodea ? "rodea" : "intrusa";
    return conTope(cuantosRejilla(ctx, 1, MIN_ALTO[t], [5, 3]), cuantas(ctx.tamano, 5), (n) => elegir(azar, n, rodea));
  },
  dibujar(p, act) {
    const rodea = act.ejercicios[0].datos.raiz !== undefined, cols = 1;
    const { cel, cw, ch } = p.rejilla(TOP, cols, Math.ceil(act.ejercicios.length / cols)), k = crece(ch, rodea ? 100 : 70);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      let top = y + 6, h = ch - 12;
      if (rodea) {
        const hg = Math.min(30 * k, ch * 0.35), fg = Math.min(22 * k, hg * 0.75);
        p.text(x + cw / 2, y + ch - 8 - hg / 2 - fg * 0.35, d.raiz, fg, { f: "PB", anchor: "middle" });
        h = ch - hg - 14;
      }
      let fs = Math.min(20 * k, h * 0.5);
      while (fs > 10 && d.palabras.reduce((t, q) => t + p.ancho(q, "PB", fs) + fs * 0.9 + 12, 0) > cw - 16) fs -= 0.5;
      rodear(p, x + 8, top, cw - 16, h, d.palabras, e.solucion.rodea, { fs, gap: 12, tarjeta: false });
    }));
  },
});

function elegir(azar, n, rodea) {
  const fams = azar.barajar(familiasDe());
  if (fams.length < n) throw new Error(`«palabra.familia» necesita más familias: solo hay ${fams.length} y hacen falta ${n}.`);
  const ejercicios = fams.slice(0, n).map(([raiz, miembros, otras]) => {
    if (rodea) {
      const di = azar.muestra(miembros, 3), fu = azar.muestra(otras, 3), palabras = azar.barajar([...di, ...fu]);
      return { datos: { raiz, palabras }, solucion: { huecos: [], rodea: palabras.map((q, j) => (di.includes(q) ? j : -1)).filter((j) => j >= 0) } };
    }
    const di = azar.muestra(miembros, 3), intr = azar.elegir(otras), palabras = azar.barajar([...di, intr]);
    return { datos: { palabras }, solucion: { huecos: [], rodea: [palabras.indexOf(intr)] } };
  });
  return { enunciado: rodea ? "Rodea las palabras que son de la misma familia\nque la palabra de abajo." : "Rodea la palabra que no es de la misma familia\nque las otras tres.", ejercicios };
}
