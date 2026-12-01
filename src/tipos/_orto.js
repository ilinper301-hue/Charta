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
/** Nombres de una categoría ("personas", "mascotas", "lugares", y desde 3.º "lugares3") o de todas (null: las de 1.º). */
export const nombresDe = (cat) => (cat === "lugares3" ? LUGARES_3 : cat ? NOMBRES.filter((x) => x.cat === cat) : NOMBRES);   // «lugares3»: solo 3.º (abajo)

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
// 3.º (LENGUA_3.md, lote 3): dz = d final · z final, gj3 = -ger, -gir (g) · -aje (j), bv = -bir, -aba (b) · -vir (v). `curso: 3` = solo desde 3.º; `o`: también las palabras de categoría «o»
// del léxico (las formas en -aba); `max`: letras como mucho (por defecto 9). Fuera quedan -jer, -jir (solo mujer, tejer, crujir) y -ava (solo lava).
PAREJAS.dz = { a: { nombre: "d final", re: /d$/ }, b: { nombre: "z final", re: /z$/ }, titulo: "d final · z final", curso: 3 };
PAREJAS.gj3 = { a: { nombre: "-ger, -gir", re: /g(er|ir)$/ }, b: { nombre: "-aje", re: /aje$/ }, titulo: "-ger, -gir · -aje", curso: 3 };
PAREJAS.bv = { a: { nombre: "-bir, -aba", re: /(bir|aba)$/ }, b: { nombre: "-vir", re: /vir$/ }, titulo: "-bir, -aba · -vir", curso: 3, o: true, max: 10 };
/** Parejas que se pueden usar en el curso (1 = ninguna): las de 2.º, y desde 3.º también las nuevas. */
export const parejasDe = (curso) => Object.keys(PAREJAS).filter((k) => !PAREJAS[k].curso || PAREJAS[k].curso <= curso);
/** Caja de la palabra en una pareja: "a", "b" o null (si cumple las dos o ninguna). */
export function cajaDe(palabra, pareja) {
  const { a, b } = PAREJAS[pareja], ea = a.re.test(palabra), eb = b.re.test(palabra);
  return ea === eb ? null : ea ? "a" : "b";
}

// ---- 3.º (LENGUA_3.md, lote 3) · orto.mayuscula: nombres propios de lugares y títulos
/** Nombres propios de lugares de Andalucía y de España (de una sola palabra; ninguno empieza por «I», ni es una palabra del léxico). Mismo formato que NOMBRES: { n, cat: "lugares3", hint }. */
export const LUGARES_3 = [
  ...mk("lugares3", "una región", "Andalucía Galicia Cataluña Aragón Navarra Asturias Extremadura Cantabria Murcia Canarias Baleares"),
  ...mk("lugares3", "un país", "España Portugal Francia Marruecos Alemania"),
  ...mk("lugares3", "una provincia de Andalucía", "Granada Jaén Almería Huelva Cádiz Córdoba Sevilla Málaga"),
  ...mk("lugares3", "una ciudad", "Madrid Barcelona Valencia Bilbao Toledo Segovia Burgos Salamanca Zaragoza Santander"),
  ...mk("lugares3", "un pueblo de Andalucía", "Ronda Tarifa Nerja Mojácar Vejer Zahara Priego Almuñécar Úbeda Baeza Lanjarón"),
  ...mk("lugares3", "un río", "Guadalquivir Genil Guadalete Guadiana Tajo Ebro Duero Segura Miño Odiel"),
  ...mk("lugares3", "una sierra", "Aracena Grazalema Mágina Gredos Guadarrama Cazorla"),
  ...mk("lugares3", "una montaña", "Mulhacén Teide Veleta Aneto"),
  ...mk("lugares3", "un mar o un océano", "Mediterráneo Atlántico Cantábrico"),
  ...mk("lugares3", "una isla", "Mallorca Menorca Tenerife Lanzarote Fuerteventura Gomera"),
  ...mk("lugares3", "un parque natural", "Doñana"),
];
/** Títulos (inventados o muy genéricos): solo la primera palabra y los nombres propios con mayúscula (todos de NOMBRES o LUGARES_3). */
export const TITULOS = lista("El gato y la luna|Un día en la playa|La casa del árbol|El dragón dormilón|Marta y su perro Toby|Mi viaje a Granada|El tesoro del pirata|La estrella de Pablo|El bosque encantado|Una noche en el castillo|El mago de Sevilla|Lucas y el cohete|La princesa valiente|El río Guadalquivir|Vacaciones en Almería|El robot curioso|Los amigos del parque|Carla y la sirena|El misterio de la cueva|La fiesta de Nuria|Un perro en la escuela|El caballo de Diego|La sierra de Cazorla|El pastel gigante|Sara y el mago|La aventura de Hugo|El hada del bosque|Un verano en Cádiz|La ballena azul|Mi abuela Carmen|El tren de Córdoba|La bruja y el gato Misi|Paseo por Andalucía|El mar Mediterráneo|Los piratas de la isla|Un cuento para dormir|La granja de Pepa|El oso y la miel|Viaje a la luna|El circo de Marcos");
