// Charta · textos de la vida diaria de 2.º (LENGUA_2.md, lote 6, bloque 7): nota, invitación, cartel, menú y receta. Sin DOM.
// Cada plantilla devuelve { titulo, lineas: [las líneas del texto], hechos: [{ q, ok, pool, frase(x), linea, v?, f?, neg? }] } con palabras del léxico (y cifras para horas y precios):
//   · q: la pregunta de elegir; ok: la respuesta; pool: valores posibles de ese hueco (la correcta no sale entre las otras opciones y ningún valor del pool está ya en el texto);
//   · frase(x): la frase de «Verdadero o falso» con el valor x (verdadera con ok, falsa con otro del pool); `v` y `f` fijan las dos frases a mano (preguntas negativas);
//   · linea: la línea del texto donde está la respuesta; neg: «¿Qué … no …?» (la correcta es la que NO está; las otras dos sí).
// construir(azar, plantilla) → 4 preguntas (2 de elegir entre tres y 2 de verdadero o falso, repartidas al azar) de solución única.
import { cap } from "./_lectura.js";

const DIAS = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const HORAS = ["3", "4", "5", "6", "7"];
const LUGARES_F = ["en el parque", "en la piscina", "en el patio", "en la playa", "en el campo"];
const el = (d) => `el ${d}`;
const aLas = (h) => `a las ${h}`;
/** n valores distintos del pool, sin los de `salvo`. */
const otros = (azar, pool, salvo, n) => azar.muestra(pool.filter((x) => !salvo.includes(x)), n);

// ---------------------------------------------------------------- plantillas
export const PLANTILLAS = {
  nota(azar) {
    const firma = azar.elegir(["mamá", "papá", "la abuela", "el abuelo"]), lugar = azar.elegir(["en la tienda", "en la piscina", "en el colegio", "en el cine"]);
    const comida = azar.elegir(["pan", "queso", "fruta", "tortilla"]), destino = azar.elegir(["al parque", "al patio", "a la playa", "a casa"]), momento = azar.elegir(["por la mañana", "por la tarde", "por la noche"]);
    return {
      titulo: "Nota",
      lineas: [`Estoy ${lugar}.`, `Hay ${comida} en la mesa.`, `Ven ${destino} ${momento}.`, cap(firma)],
      hechos: [
        { q: "¿Qué persona escribe la nota?", ok: firma, pool: ["mamá", "papá", "la abuela", "el abuelo"], frase: (x) => `${cap(x)} escribe la nota.`, linea: 3 },
        { q: `¿Dónde está ${firma}?`, ok: lugar, pool: ["en la tienda", "en la piscina", "en el colegio", "en el cine"], frase: (x) => `${cap(firma)} está ${x}.`, linea: 0 },
        { q: "¿Qué hay en la mesa?", ok: comida, pool: ["pan", "queso", "fruta", "tortilla"], frase: (x) => `Hay ${x} en la mesa.`, linea: 1 },
        { q: "¿Cuándo hay que ir?", ok: momento, pool: ["por la mañana", "por la tarde", "por la noche"], frase: (x) => `Ven ${destino} ${x}.`, linea: 2 },
      ],
    };
  },
  invitacion(azar) {
    const dia = azar.elegir(DIAS.filter((d) => d !== "lunes")), hora = azar.elegir(HORAS), lugar = azar.elegir(LUGARES_F), algo = azar.elegir(["globos", "juegos", "música", "regalos", "tarta"]);
    return {
      titulo: "Fiesta",
      lineas: ["Hay una fiesta de cumpleaños.", `Es ${el(dia)}.`, `Empieza ${aLas(hora)}.`, `Es ${lugar}.`, `Hay ${algo}.`],
      hechos: [
        { q: "¿Qué día es la fiesta?", ok: el(dia), pool: DIAS.map(el), frase: (x) => `Es ${x}.`, linea: 1 },
        { q: "¿A qué hora empieza?", ok: aLas(hora), pool: HORAS.map(aLas), frase: (x) => `Empieza ${x}.`, linea: 2 },
        { q: "¿Dónde es la fiesta?", ok: lugar, pool: LUGARES_F, frase: (x) => `Es ${x}.`, linea: 3 },
        { q: "¿Qué hay en la fiesta?", ok: algo, pool: ["globos", "juegos", "música", "regalos", "tarta"], frase: (x) => `Hay ${x}.`, linea: 4 },
      ],
    };
  },
  cartel(azar) {
    const sitio = azar.elegir(["Teatro", "Cine", "Museo", "Zoo"]), dia = azar.elegir(DIAS), hora = azar.elegir(HORAS), precio = azar.elegir(["2", "3", "4", "5", "6"]);
    const sitios = ["Teatro", "Cine", "Museo", "Zoo"], eu = (n) => `${n} euros`;
    return {
      titulo: sitio,
      lineas: [`Es ${el(dia)}.`, `Empieza ${aLas(hora)}.`, `Cuesta ${eu(precio)}.`, "Es para niños."],
      hechos: [
        { q: "¿Qué día es?", ok: el(dia), pool: DIAS.map(el), frase: (x) => `Es ${x}.`, linea: 0 },
        { q: "¿A qué hora empieza?", ok: aLas(hora), pool: HORAS.map(aLas), frase: (x) => `Empieza ${x}.`, linea: 1 },
        { q: "¿Qué precio tiene?", ok: eu(precio), pool: ["2", "3", "4", "5", "6"].map(eu), frase: (x) => `Cuesta ${x}.`, linea: 2 },
        { q: "¿De qué es el cartel?", ok: sitio.toLowerCase(), pool: sitios.map((s) => s.toLowerCase()), frase: (x) => `Es un cartel de ${x}.`, linea: -1, titulo: true },
      ],
    };
  },
  menu(azar) {
    const primeros = azar.muestra(["sopa", "ensalada", "arroz", "pasta"], 2), despues = azar.elegir(["pescado", "carne"]), final = azar.elegir(["fruta", "yogur", "helado", "flan"]), precio = azar.elegir(["6", "7", "8", "9"]);
    const ausente = azar.elegir(["sopa", "ensalada", "arroz", "pasta"].filter((x) => !primeros.includes(x))), presente = azar.elegir(primeros);
    const eu = (n) => `${n} euros`;
    return {
      titulo: "Menú",
      lineas: [`Primero: ${primeros[0]} o ${primeros[1]}.`, `Después: ${despues}.`, `Por último: ${final}.`, `Cuesta ${eu(precio)}.`],
      hechos: [
        { q: "¿Qué hay después?", ok: despues, pool: ["pescado", "carne", "pollo", "huevos"], frase: (x) => `Después hay ${x}.`, linea: 1 },
        { q: "¿Qué hay por último?", ok: final, pool: ["fruta", "yogur", "helado", "flan"], frase: (x) => `Por último hay ${x}.`, linea: 2 },
        { q: "¿Qué precio tiene el menú?", ok: eu(precio), pool: ["6", "7", "8", "9"].map(eu), frase: (x) => `El menú cuesta ${x}.`, linea: 3 },
        { q: "¿Qué plato no está en el primero?", ok: ausente, malas: primeros, neg: true, v: `Hay ${presente} de primero.`, f: `Hay ${ausente} de primero.`, linea: 0 },
      ],
    };
  },
  receta(azar) {
    const todos = ["queso", "jamón", "tomate", "lechuga", "atún"], [a, c, fuera, x1, x2] = azar.muestra(todos, 5), art = (x) => (x === "lechuga" ? "la" : "el");
    return {
      titulo: "Cómo se hace",
      lineas: [`Lleva pan, ${a} y ${c}.`, "Primero, corta el pan.", `Después, echa ${a}.`, `Por último, echa ${c}.`],
      hechos: [
        { q: "¿Qué se echa después de cortar el pan?", ok: a, pool: todos, frase: (x) => `Después de cortar el pan, se echa ${x}.`, linea: 2 },
        { q: "¿Qué se echa por último?", ok: c, pool: todos, frase: (x) => `Por último, se echa ${x}.`, linea: 3 },
        { q: "¿Qué no lleva?", ok: fuera, malas: [a, c], neg: true, v: `Lleva ${c}.`, f: `Lleva ${fuera}.`, linea: 0 },
        { q: "¿Qué se corta?", ok: "el pan", malas: [x1, x2].map((x) => `${art(x)} ${x}`), v: "Se corta el pan.", f: `Se corta ${art(x1)} ${x1}.`, linea: 1 },
      ],
    };
  },
};
export const TIPOS_TEXTO = Object.keys(PLANTILLAS);

/**
 * Plantilla `clave` → { titulo, lineas, preguntas: [{ tipo: "elegir" | "sino", fuente, pregunta, opciones | frase, solucion }] }. Cuatro preguntas: dos de elegir y dos de verdadero o falso
 * (una verdadera y otra falsa, repartidas al azar). Una pregunta por hecho.
 */
export function construir(azar, clave) {
  const t = PLANTILLAS[clave](azar), tipos = azar.barajar(["elegir", "elegir", "sino", "sino"]), verdad = azar.barajar([true, false]);
  let sino = 0;
  const preguntas = t.hechos.map((h, i) => {
    const fuente = h.linea >= 0 ? h.linea : 0;
    if (tipos[i] === "elegir") {
      const malas = h.malas ?? otros(azar, h.pool, [h.ok], 2), ops = azar.barajar([h.ok, ...malas]);
      return { datos: { tipo: "elegir", fuente, pregunta: h.q, opciones: ops, ...(h.neg && { sub: "no" }), ...(h.titulo && { sub: "titulo" }) }, solucion: { huecos: [], rodea: ops.indexOf(h.ok) } };
    }
    const v = verdad[sino++];
    const frase = v ? (h.v ?? h.frase(h.ok)) : (h.f ?? h.frase(otros(azar, h.pool, [h.ok], 1)[0]));
    return { datos: { tipo: "sino", fuente, frase, vf: true }, solucion: { huecos: [], rodea: v ? 0 : 1 } };
  });
  return { titulo: t.titulo, lineas: t.lineas, preguntas };
}
