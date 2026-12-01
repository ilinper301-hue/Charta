// Charta · Lengua 3.º, lote 2 (LENGUA_3.md, bloque 1): sílaba tónica, agudas, llanas y esdrújulas, y la tilde.
// Bancos de palabras del léxico del curso (nombres y adjetivos; los verbos del léxico van en infinitivo: todos agudos).
// La tilde se comprueba con las reglas generales (llevaTilde): solo entran las palabras cuya tilde la explican ellas
// (fuera monosílabos, hiatos con tilde —día, maíz, baúl— y finales en -y o en dos consonantes —bíceps—).
import { silabas, tonica, acentuacion } from "../lengua/reglas.js";
import { lexicoActivo, porNivelDe } from "../lengua/palabras.js";
import { LEXICO } from "../lengua/lexico.js";

export const ACENTOS = ["aguda", "llana", "esdrujula"];
export const NOMBRE_ACENTO = { aguda: "aguda", llana: "llana", esdrujula: "esdrújula" };
export const OPCIONES_ACENTO = ACENTOS.map((a) => NOMBRE_ACENTO[a]);

const TILDE = /[áéíóú]/;
export const tieneTilde = (p) => TILDE.test(p);
const SIN = { á: "a", é: "e", í: "i", ó: "o", ú: "u" };
/** La palabra sin la tilde (la diéresis se queda: antigüedad). */
export const quitarTilde = (p) => String(p).replace(/[áéíóú]/g, (c) => SIN[c]);

/** ¿Lleva tilde según las reglas generales? Agudas acabadas en n, s o vocal; llanas acabadas en otra letra; esdrújulas siempre. */
export function llevaTilde(palabra) {
  const p = String(palabra).toLowerCase();
  if (silabas(p).length < 2) return false;                     // monosílabos: sin tilde (la diacrítica no entra en 3.º)
  const ac = acentuacion(p), fin = /[aeiouáéíóúns]$/.test(p);
  return ac === "esdrujula" || (ac === "aguda" && fin) || (ac === "llana" && !fin);
}

/** Posición (en la palabra) de la vocal con tilde, o -1. */
export const posTilde = (p) => [...p].findIndex((c) => TILDE.test(c));

// Palabras cuya forma sin tilde es otra palabra con ese mismo artículo (el papa, la mama, la sabana) o que se pronuncia
// distinta según la zona: fuera de «¿Lleva tilde?».
const AMBIGUAS = new Set(["papá", "mamá", "sábana", "bebé", "sofá", "chófer", "chofer", "vídeo", "video", "fútbol", "futbol", "béisbol", "beisbol", "pádel", "kétchup", "hámster"]);

/** Artículo de un nombre (el águila, el hacha: femeninos con «a» tónica llevan «el»); null si es uno de esos (se descartan). */
function articuloDe(e) {
  if (e.g !== "m" && e.g !== "f") return null;
  if (e.g === "f" && /^h?[aá]/.test(e.p) && tonica(e.p) === 0) return null;
  return e.g === "f" ? "la" : "el";
}

const TODAS = new Set(LEXICO.filter((e) => !TILDE.test(e.p)).map((e) => e.p));   // palabras del léxico sin tilde (de cualquier curso)

/** Banco de «¿Lleva tilde?»: nombres con artículo, de 2 a 5 sílabas y hasta 12 letras, explicables por la regla. */
export const bancoTilde = porNivelDe((L) => {
  const out = [];
  for (const e of L) {
    const p = e.p;
    if (e.c !== "n" || p.includes(" ") || /[^a-zñáéíóúü]/.test(p) || [...p].length > 12) continue;
    const n = silabas(p).length; if (n < 2 || n > 5) continue;
    if (/y$/.test(p) || /[^aeiouáéíóú][^aeiouáéíóú]$/.test(p)) continue;              // rey, convoy; bíceps, récord
    if (/[aeoáéó][íú]|[íú][aeoáéó]/.test(p)) continue;                                   // hiatos con tilde: día, maíz, baúl, búho
    if (tieneTilde(p) !== llevaTilde(p)) continue;                                       // la tilde la explica la regla general
    if (AMBIGUAS.has(p) || (tieneTilde(p) && TODAS.has(quitarTilde(p)))) continue;          // la forma sin tilde es otra palabra
    const art = articuloDe(e); if (!art) continue;
    out.push({ p, art, ac: acentuacion(p), tilde: tieneTilde(p) });
  }
  return out;
});

/** Banco de «La sílaba que suena más fuerte» y «Agudas, llanas y esdrújulas»: nombres y adjetivos de 1 a 5 sílabas, hasta 12 letras. */
export const bancoAcento = porNivelDe((L) => L.filter((e) => (e.c === "n" || e.c === "a") && !/[^a-zñáéíóúü]/.test(e.p) && [...e.p].length <= 12)
  .map((e) => ({ p: e.p, s: silabas(e.p), t: tonica(e.p), ac: acentuacion(e.p), tilde: tieneTilde(e.p) })));

/** Elige n palabras del banco repartidas entre los grupos (clave de cada una por `grupo`), en orden barajado. Error «necesita» si no hay. */
export function repartir(azar, banco, n, grupo, grupos, id) {
  const bolsas = Object.fromEntries(grupos.map((g) => [g, azar.barajar(banco.filter((x) => grupo(x) === g))]));
  const out = []; let i = 0, vacias = 0;
  while (out.length < n && vacias < grupos.length) {
    const b = bolsas[grupos[i++ % grupos.length]];
    if (b.length) { out.push(b.pop()); vacias = 0; } else vacias++;
  }
  if (out.length < n) throw new Error(`«${id}» necesita más palabras: con esas opciones solo hay ${out.length} y hacen falta ${n}.`);
  return azar.barajar(out);
}
