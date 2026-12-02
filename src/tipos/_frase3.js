// Charta · bancos de Frases de Lengua 3.º (lote 6; LENGUA_3.md, bloque 5): enumeraciones para frase.puntua (comas y dos puntos) y negación para frase.negativa y frase.tipos. Hechos a mano.
// `tests/inv/frase.js` comprueba los bancos (sin repetidos, artículos coherentes, sin elementos que empiecen por «i»/«hi», marcos distintos).
import { elegirFrases } from "./_frase.js";

const lista = (t) => t.split("|").map((s) => s.trim());

// ---------------------------------------------------------------- enumeraciones
/** Marcos con su lista de elementos (6 a 8; con artículo o sin él según el marco, siempre coherentes: «un lápiz, una goma y una regla»). Se eligen 3 o 4 al azar, sin repetir. */
export const COMAS = [
  ["En mi estuche hay", lista("un lápiz|una goma|una regla|un bolígrafo|un sacapuntas|unas tijeras|un rotulador|un compás")],
  ["Mi madre compró", lista("pan|leche|huevos|queso|fruta|arroz|pasta|azúcar")],
  ["En el zoo vimos", lista("un león|una jirafa|un elefante|un mono|una cebra|un oso|un tigre|un loro")],
  ["Para la merienda trajimos", lista("un bocadillo|una manzana|un yogur|unas galletas|un zumo|una naranja|un plátano|una pera")],
  ["En el huerto plantamos", lista("tomates|lechugas|zanahorias|cebollas|pimientos|patatas|fresas|calabacines")],
  ["En mi mochila llevo", lista("un libro|una libreta|un estuche|una botella|un bocadillo|una agenda|un jersey")],
  ["En el parque vimos", lista("un columpio|un tobogán|un banco|una fuente|un árbol|un perro|unos patos|una ardilla")],
  ["En la granja hay", lista("vacas|cerdos|gallinas|ovejas|caballos|patos|conejos|cabras")],
  ["En el jardín crecen", lista("rosas|margaritas|tulipanes|claveles|geranios|jazmines|girasoles|violetas")],
  ["En la playa jugamos con", lista("la pala|el cubo|la pelota|el flotador|la cometa|el balón|la raqueta")],
  ["En el colegio aprendemos", lista("lengua|matemáticas|música|inglés|plástica|naturales|educación física")],
  ["En mi cumpleaños comimos", lista("tarta|pizza|patatas|helado|bocadillos|caramelos|chocolate|palomitas")],
  ["Mi abuela cocina", lista("lentejas|arroz|sopa|tortilla|croquetas|albóndigas|macarrones")],
  ["En la mesa había", lista("un plato|un vaso|una cuchara|un tenedor|un cuchillo|una servilleta|una jarra")],
  ["En el cielo vimos", lista("un avión|un globo|una nube|un pájaro|una cometa|una paloma")],
  ["En mi habitación hay", lista("una cama|un armario|una mesa|una silla|una lámpara|una estantería|un espejo")],
  ["En el mercado compramos", lista("naranjas|peras|manzanas|uvas|limones|plátanos|sandías|melones")],
  ["Mi hermano juega con", lista("su balón|su bici|su patinete|su consola|sus coches|sus cartas|sus puzles")],
  ["En la maleta metí", lista("una camiseta|un pantalón|unos calcetines|un jersey|un bañador|una toalla|unas zapatillas|una gorra")],
  ["En la cocina hay", lista("una nevera|un horno|una mesa|un fregadero|una sartén|una olla|un microondas")],
  ["En el colegio hay", lista("una biblioteca|un gimnasio|un patio|un comedor|una clase|una pista|un huerto")],
  ["En el mar viven", lista("peces|delfines|tortugas|cangrejos|medusas|pulpos|ballenas|tiburones")],
  ["Para el bocadillo necesitamos", lista("pan|queso|jamón|tomate|lechuga|atún|mantequilla")],
  ["En el bosque vimos", lista("un zorro|una ardilla|un búho|un ciervo|un jabalí|unos pájaros|una rana")],
  ["En la tienda de ropa vimos", lista("una falda|un abrigo|unos zapatos|una bufanda|unos guantes|una camisa|un gorro")],
  ["Para dibujar necesito", lista("un lápiz|unos rotuladores|unas ceras|una goma|un folio|una regla|unos colores")],
  ["Mi tío toca", lista("la guitarra|el piano|la flauta|el tambor|el violín|la trompeta")],
  ["En la biblioteca hay", lista("libros|cuentos|revistas|mapas|cómics|diccionarios|atlas")],
];

/** Marcos que anuncian la lista con un número ({n}: tres o cuatro). */
export const DOSPUNTOS = [
  ["Tengo {n} mascotas", lista("un perro|un gato|un pez|un conejo|un loro|una tortuga|un hámster")],
  ["En mi mochila llevo {n} cosas", lista("un libro|una libreta|un estuche|una botella|un bocadillo|un jersey")],
  ["Conozco {n} animales de la granja", lista("la vaca|el cerdo|la oveja|el caballo|la gallina|el pato")],
  ["Para la tarta necesito {n} cosas", lista("harina|huevos|azúcar|leche|mantequilla|chocolate")],
  ["En mi equipo juegan {n} amigos", lista("Pablo|Lucía|Mateo|Sara|Diego|Marta")],
  ["En mi clase hay {n} juegos", lista("un puzle|una baraja|un ajedrez|unas damas|un dominó")],
  ["Mi abuela cultiva {n} flores", lista("rosas|claveles|geranios|margaritas|tulipanes|jazmines")],
  ["En el zoo vimos {n} animales", lista("un león|una jirafa|un elefante|un mono|una cebra|un oso")],
  ["He comprado {n} frutas", lista("manzanas|peras|uvas|naranjas|plátanos|fresas")],
  ["En la playa vimos {n} cosas", lista("una barca|un faro|una gaviota|un barco|una medusa|un cangrejo")],
  ["Mi hermano practica {n} deportes", lista("fútbol|baloncesto|natación|tenis|ciclismo|atletismo")],
  ["Me gustan {n} colores", lista("el rojo|el azul|el verde|el amarillo|el naranja|el rosa")],
  ["En el bosque hay {n} árboles", lista("pinos|robles|encinas|castaños|olivos|álamos")],
  ["En mi barrio hay {n} sitios", lista("un bar|un banco|un cine|una farmacia|una frutería|una panadería")],
  ["Hoy tenemos {n} clases", lista("lengua|matemáticas|música|plástica|inglés|naturales")],
];

/** Letras de la frase bien escrita como mucho (si el banco da otra más corta). */
export const MAX_LETRAS = 78;
export const NUM_ENUM = { 3: "tres", 4: "cuatro" };
/** «y», o «e» si la palabra siguiente empieza por «i» (no por «hi»: esas no están en los bancos). */
export const conjuncion = (w) => (/^[iíÍ](?![aeiouáéíóú])/.test(w) ? "e" : "y");
/** a, b y c → «a, b y c» */
export const enumera = (els) => `${els.slice(0, -1).join(", ")} ${conjuncion(els.at(-1))} ${els.at(-1)}`;
/** a, b y c → «a b y c» (sin comas) */
export const sinComas = (els) => `${els.slice(0, -1).join(" ")} ${conjuncion(els.at(-1))} ${els.at(-1)}`;

/** n enumeraciones (3 y 4 elementos a partes iguales, barajadas), cada una con un marco distinto:
 *  { frase: «En mi estuche hay un lápiz una goma y una regla», solucion: «En mi estuche hay un lápiz, una goma y una regla.», marco, elementos }.
 *  `dos`: con dos puntos y el número escrito («Tengo tres mascotas: un perro, un gato y un pez.»). */
export function elegirEnum(azar, n, dos, id) {
  const banco = dos ? DOSPUNTOS : COMAS;
  if (banco.length < n) throw new Error(`«${id}» necesita más frases: solo hay ${banco.length} y hacen falta ${n}.`);
  const ks = azar.barajar(Array.from({ length: n }, (_, i) => 3 + (i % 2)));
  return azar.barajar(banco).slice(0, n).map(([m, items], i) => {
    const k = ks[i], marco = m.replace("{n}", NUM_ENUM[k]);
    let els = azar.muestra(items, k);
    for (let t = 0; t < 40 && `${marco}: ${enumera(els)}.`.length > MAX_LETRAS; t++) els = azar.muestra(items, k);   // que la frase quepa en la tarjeta con letra legible
    return { frase: `${marco} ${sinComas(els)}`, solucion: dos ? `${marco}: ${enumera(els)}.` : `${marco} ${enumera(els)}.`, marco, elementos: els };
  });
}

// ---------------------------------------------------------------- negación
/** Tipos de frase de _frase.js que se niegan poniendo «no» delante del verbo (que siempre es la 3.ª palabra: artículo + nombre + verbo). Fuera: «mucho» y «muy» (cambian el sentido). */
export const TIPOS_NEGABLES = new Set(["i", "ob", "od", "lug", "ser", "est"]);
/** Palabras que cambian al negar (también → tampoco, algo → nada…): ninguna frase del banco las lleva; la invariante lo comprueba. */
export const CAMBIAN = new Set("también tampoco siempre nunca jamás algo nada alguien nadie alguno alguna algunos algunas ninguno ninguna ninguno todo toda todos todas ya ni veces".split(" "));
/** Sujetos de «es + adjetivo» que son cosas (La nieve es blanca): negarlas da una falsedad. */
const COSAS = new Set("nieve hierba fuego limón plátano fresa tomate cielo".split(" "));
/** ¿Se puede negar la frase del banco sin que cambie nada más? De 3 a 5 palabras, sin complementos de EXTRAS ni «mucho»/«muy», y no los hechos de siempre («La tortuga es lenta»). */
export const negable = (f) => TIPOS_NEGABLES.has(f.tipo) && f.n >= 3 && f.n <= 5 && !(f.tipo === "ser" && (f.universal || COSAS.has(f.suj.lema))) && !f.palabras.some((w) => CAMBIAN.has(w));
/** Pone «no» justo delante del verbo (palabras en minúscula de una frase del banco). */
export const negar = (palabras) => [...palabras.slice(0, 2), "no", ...palabras.slice(2)];
/** La frase con mayúscula inicial y punto. */
export const escrita = (palabras) => { const t = palabras.join(" "); return t[0].toUpperCase() + t.slice(1) + "."; };
/** n frases negables distintas (de 3 a 5 palabras, a partes iguales). `ya` y `sujetos` se comparten con otras elecciones de la misma ficha. */
export function frasesNegables(azar, n, id, ya = new Set(), sujetos = new Set()) {
  const largos = azar.barajar(Array.from({ length: n }, (_, i) => 3 + (i % 3)));
  return elegirFrases(azar, largos, { id, filtro: negable, ya, sujetos });
}
