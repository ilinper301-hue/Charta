// orto.mayuscula · Nombres con mayúscula (Lengua 1.º, lote 2; LENGUA_1.md §3, bloque 6).
// Tarea «rodea»  datos:    { palabras: ["Marta", "mesa", "Toby"] }  tres palabras por tarjeta: 1 o 2 nombres propios (con mayúscula) y el resto
//                                       palabras comunes del léxico (en minúscula).
//                solucion: { huecos: [], rodea: [0, 2] }   posiciones de las palabras con mayúscula.
// Tarea «escribe» datos:   { palabra: "marta", pista: "una niña", nombre: "Marta" }  el nombre en minúscula y de qué es; se escribe bien en el cuadro.
//                solucion: { huecos: ["Marta"] }
// 2.º, tarea «punto» (LENGUA_2.md, lote 2)  datos: { palabras: ["El", "gato", "come.", "la", "niña", "lee."] }  dos frases seguidas del banco de _frase.js (3 o 4 palabras, sujetos distintos); la primera ya
//                lleva su mayúscula y las dos su punto. solucion: { huecos: [], rodea: [3] }   la palabra que empieza la segunda frase y debe llevar mayúscula. 1 columna: 8 (media: 4).
// 3.º (LENGUA_3.md, lote 3): nombres «lugares3» (LUGARES_3 de _orto.js: regiones, provincias, ríos, sierras, mares, islas… de España y Andalucía; con las tareas rodear y escribir) y tarea «titulo»
//                datos: { palabras: ["el", "gato", "y", "la", "luna"] }  un título del banco TITULOS (hecho a mano) con todo en minúscula; solucion: { huecos: [], rodea: [0] }  la primera palabra y los nombres propios
//                (La casa de marta → 0 y 3). 1 columna: 8 (media: 4).
// Nombres: banco de src/tipos/_orto.js (niños, niñas, mascotas, pueblos y ciudades; ninguno empieza por «I» ni es una palabra común).
// Opciones: tarea (rodear / escribir) · nombres (personas / mascotas / pueblos y ciudades / mezclados). Sin repetir ni nombres ni palabras.
// Con letras elegidas (vistas.js): solo entran los nombres (y las palabras comunes) que se escriben con ellas; si no hay nombres para n tarjetas, error «necesita».
// Cantidad: «Más grandes» 12 tarjetas (2 × 6; media: 6), «Más ejercicios» las que caben con tarjetas ≥ 52 pt. Si el banco de la categoría no llega, se usan menos nombres por tarjeta (mínimo uno).
import { registrar } from "../nucleo/tipos.js";
import { TOP, cuantosRejilla } from "../render/papel.js";
import { rodear } from "../lengua/dibujo.js";
import { filtrarVistas, avisoVistas } from "../lengua/vistas.js";
import { candidatas, cuantas, conTope, crece } from "./_lengua.js";
import { NOMBRES, nombresDe, TITULOS } from "./_orto.js";
import { elegirFrases, sinMayusculas, textoFrase } from "./_frase.js";

const MIN_ALTO = 52, MIN_ALTO_PUNTO = 46;   // alto mínimo de tarjeta con «Más ejercicios»
const COMUNES = new Set(NOMBRES.map((x) => x.n.toLowerCase()));

export default registrar({
  id: "orto.mayuscula",
  version: 5,
  cantidad: true,
  generar(params, azar, ctx) {
    if (params.tarea === "titulo") return conTope(cuantosRejilla(ctx, 1, MIN_ALTO_PUNTO, [8, 4]), cuantas(ctx.tamano, 8), (n) => elegirTitulos(azar, n));
    if (params.tarea === "punto") return conTope(cuantosRejilla(ctx, 1, MIN_ALTO_PUNTO, [8, 4]), cuantas(ctx.tamano, 8), (n) => elegirPunto(azar, n));
    return conTope(cuantosRejilla(ctx, 2, MIN_ALTO, [12, 6]), cuantas(ctx.tamano, 12), (n) => elegir(params, azar, n));
  },
  dibujar(p, act) {
    const cols = act.params.tarea === "punto" || act.params.tarea === "titulo" ? 1 : 2;
    const { cel, cw, ch } = p.rejilla(TOP, cols, Math.ceil(act.ejercicios.length / cols)), k = crece(ch, cols === 1 ? 70 : 110);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      if (d.palabras) {
        const ancho = cw - 40, anchoDe = (fs) => d.palabras.reduce((t, w) => t + p.ancho(w, "PB", fs) + fs * 0.9, 0) + 14 * (d.palabras.length - 1);
        let fs = Math.min(24 * k, ch * 0.5); while (fs > 14 && anchoDe(fs) > ancho) fs -= 1;
        rodear(p, x + 30, y, ancho, ch, d.palabras, e.solucion.rodea, { fs, gap: 14 });
      } else {
        const bh = Math.min(38 * k, ch * 0.6), bw = p.ancho(d.nombre, "PB", 20 * k) + 26, zona = cw - 32 - 16 - bw - 14;
        let fs = Math.min(28 * k, ch * 0.5); while (fs > 15 && p.ancho(d.palabra, "PB", fs) > zona) fs -= 1;
        p.text(x + 32, y + ch / 2 - fs * 0.35 + 6, d.palabra, fs, { f: "PB" });
        p.text(x + 32, y + ch / 2 - fs * 0.35 - 14, `(${d.pista})`, Math.max(11, 10 * k), { f: "PM", gris: 0.3 });
        p.caja(x + cw - 14 - bw, y + (ch - bh) / 2, bw, bh, null, 20 * k, e.solucion.huecos[0]);
      }
    }));
  },
});

function elegir(params, azar, n) {
  const escribe = params.tarea === "escribe";
  const banco = azar.barajar(filtrarVistas(nombresDe(params.nombres || null), (x) => x.n));
  if (banco.length < n) throw new Error(`«orto.mayuscula» necesita más nombres: de ese tipo solo hay ${banco.length} y hacen falta ${n}.` + avisoVistas());
  if (escribe) {
    return {
      enunciado: "Escribe cada nombre con mayúscula\nen el cuadro gris.",
      ejercicios: banco.slice(0, n).map((x) => ({ datos: { palabra: x.n.toLowerCase(), pista: x.hint, nombre: x.n }, solucion: { huecos: [x.n] } })),
    };
  }
  // 1 nombre por tarjeta y, mientras el banco llegue, 2 en la mitad de ellas
  const dos = Math.min(Math.floor(n / 2), banco.length - n);
  const ks = azar.barajar(Array.from({ length: n }, (_, i) => (i < dos ? 2 : 1)));
  const comunes = azar.barajar(candidatas({ tipo: params.tipo }, { maxLetras: 7 }).filter((e) => !COMUNES.has(e.p)));
  if (comunes.length < n * 2) throw new Error("«orto.mayuscula» necesita más palabras comunes." + avisoVistas());
  let b = 0;
  return {
    enunciado: "Rodea las palabras que llevan mayúscula.",
    ejercicios: ks.map((k) => {
      const ps = [...banco.slice(b, b + k).map((x) => x.n), ...Array.from({ length: 3 - k }, () => comunes.pop().p)];
      b += k;
      const palabras = azar.barajar(ps);
      return { datos: { palabras }, solucion: { huecos: [], rodea: palabras.flatMap((w, i) => (w !== w.toLowerCase() ? [i] : [])) } };
    }),
  };
}

const PARES = [[3, 3], [3, 4], [4, 3], [4, 4]];
/** 2.º: n parejas de frases; la segunda empieza en minúscula tras el punto y se rodea esa palabra. */
function elegirPunto(azar, n) {
  const ya = new Set(), sujetos = new Set(), ejercicios = [];
  for (let i = 0; i < n; i++) {
    const [a, b] = azar.elegir(PARES).map((l) => elegirFrases(azar, [l], { id: "orto.mayuscula", filtro: sinMayusculas, ya, sujetos })[0]);
    const primera = textoFrase(a.palabras).split(" "), segunda = [...b.palabras]; segunda[segunda.length - 1] += ".";
    ejercicios.push({ datos: { palabras: [...primera, ...segunda] }, solucion: { huecos: [], rodea: [primera.length] } });
  }
  return { enunciado: "Rodea la palabra que debe empezar\ncon mayúscula después del punto.", ejercicios };
}

/** 3.º: n títulos del banco; se dan en minúscula y se rodean la primera palabra y los nombres propios. */
function elegirTitulos(azar, n) {
  if (TITULOS.length < n) throw new Error(`«orto.mayuscula» necesita más títulos: solo hay ${TITULOS.length} y hacen falta ${n}.`);
  return {
    enunciado: "Rodea las palabras que deben empezar\ncon mayúscula en el título.",
    ejercicios: azar.barajar(TITULOS).slice(0, n).map((t) => {
      const ws = t.split(" ");
      return { datos: { palabras: ws.map((w) => w.toLowerCase()) }, solucion: { huecos: [], rodea: ws.flatMap((w, i) => (w !== w.toLowerCase() ? [i] : [])) } };
    }),
  };
}
