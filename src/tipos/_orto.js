// Charta · banco de nombres propios de 1.º para orto.mayuscula (lote 2). Sin DOM.
// Sin nombres que empiecen por «I» (la «I» mayúscula de Fredoka se confunde con la «l») ni que sean también una palabra común del léxico
// (Rosa, Luna, Pilar…): la invariante lo comprueba. `hint` = la pista que se lee al lado («una niña»).
const mk = (cat, hint, nombres) => nombres.split(" ").map((n) => ({ n, cat, hint }));

export const NINOS = mk("personas", "un niño", "Pablo Hugo Mateo Lucas Daniel Manuel Pedro Juan Diego Carlos Jorge Nico Sergio Marcos Tomás David Leo Toni Raúl Luis");
export const NINAS = mk("personas", "una niña", "Ana Marta Laura Lucía Sara Paula Elena Carla Julia Nuria Eva Noa Sofía Rocío Lola Teresa Pepa Carmen Mónica Alicia");
export const MASCOTAS = [
  ...mk("mascotas", "un perro", "Toby Coco Bruno Fido Rufo"),
  ...mk("mascotas", "una perra", "Nala Kira Peta"),
  ...mk("mascotas", "un gato", "Misi Tom Félix"),
  ...mk("mascotas", "una gata", "Mimi Mina"),
  ...mk("mascotas", "un pájaro", "Pipo"),
  ...mk("mascotas", "un conejo", "Nano"),
];
export const LUGARES = [
  ...mk("lugares", "una ciudad", "Sevilla Granada Málaga Córdoba Jaén Almería Huelva Cádiz Madrid Toledo Marbella"),
  ...mk("lugares", "un pueblo", "Ronda Jerez Antequera Motril"),
];
/** Todos los nombres: { n, cat: "personas" | "mascotas" | "lugares", hint }. */
export const NOMBRES = [...NINOS, ...NINAS, ...MASCOTAS, ...LUGARES];
/** Nombres de una categoría ("personas", "mascotas", "lugares") o de todas (null). */
export const nombresDe = (cat) => (cat ? NOMBRES.filter((x) => x.cat === cat) : NOMBRES);

// ---- 2.º (LENGUA_2.md, lote 2) · orto.signos y orto.clasifica
const lista = (t) => t.split("|").map((s) => s.trim());
/** Preguntas sin los signos (con mayúscula inicial). Todas empiezan por una palabra interrogativa con tilde, así que sin los signos solo pueden ser preguntas. */
export const PREGUNTAS = lista("Dónde vives|Cómo te llamas|Cuántos años tienes|Qué quieres comer|Quién viene a la fiesta|Cuándo es tu cumpleaños|Dónde está mi mochila|Qué hora es|Por qué llegas tarde|Cómo se llama tu perro|Quién tiene mi lápiz|Cuántos libros tienes|Qué haces en el patio|Dónde está el gato|Cuándo vamos al parque|Qué le pasa al niño|Cómo estás hoy|Quién me ayuda|Cuánto cuesta el pan|Qué te gusta más|Dónde dejaste el abrigo|Cómo se hace la tarta|Quién abre la puerta|Con quién juegas hoy");
/** Exclamaciones sin los signos (con mayúscula inicial). */
export const EXCLAMACIONES = lista("Qué bonito dibujo|Cuidado con el escalón|Feliz cumpleaños|Qué frío hace hoy|Corre que llegamos tarde|Viva las vacaciones|Qué rico está el pastel|Socorro|Qué susto me diste|Qué buena idea|Hola amigos|Gracias por todo|Bienvenidos a casa|Qué calor hace|Cuidado con el perro|Felicidades|Qué alegría verte|Silencio|Qué miedo|Muy bien hecho|Qué rápido corres|Ya llegamos|Qué grande es el mar|Cuánto me alegro");

/** Parejas de «Cada palabra en su caja»: cada palabra del léxico va en una sola caja (la que dice `re`; las que cumplen las dos, fuera). */
export const PAREJAS = {
  gue: { a: { nombre: "gue, gui", re: /gu[eéií]/ }, b: { nombre: "güe, güi", re: /gü[eéií]/ }, titulo: "gue, gui · güe, güi" },
  r: { a: { nombre: "r", re: /[aeiouáéíóú]r[aeiouáéíóú]/ }, b: { nombre: "rr", re: /rr/ }, titulo: "r · rr" },
  brbl: { a: { nombre: "br", re: /br/ }, b: { nombre: "bl", re: /bl/ }, titulo: "br · bl" },
  cqu: { a: { nombre: "ca, co, cu", re: /c[aouáóú]/ }, b: { nombre: "que, qui", re: /qu[eéií]/ }, titulo: "ca, co, cu · que, qui" },
  gj: { a: { nombre: "ge, gi", re: /g[eéií]/ }, b: { nombre: "je, ji", re: /j[eéií]/ }, titulo: "ge, gi · je, ji" },
};
/** Caja de la palabra en una pareja: "a", "b" o null (si cumple las dos o ninguna). */
export function cajaDe(palabra, pareja) {
  const { a, b } = PAREJAS[pareja], ea = a.re.test(palabra), eb = b.re.test(palabra);
  return ea === eb ? null : ea ? "a" : "b";
}
