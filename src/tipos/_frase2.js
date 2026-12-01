// Charta · bancos de Frases de Lengua 2.º (lote 5; LENGUA_2.md, bloque 5): frase.amplia y frase.pregunta. Hechos a mano.
// `tests/inv/frase2.js` comprueba el banco (sin repetidos, cada ejemplo usa exactamente la pista pedida, ¿ ? y tildes del interrogativo).

// ---------------------------------------------------------------- frase.amplia
/** Frases cortas «sujeto + verbo» con lo que se les puede añadir. s: sujeto; v: verbo; ad: cómo es (concuerda con el sujeto, va detrás del nombre);
 *  qu: ¿qué? (objeto directo; null si el verbo no lo lleva); lu: ¿dónde?; cu: ¿cuándo?. Ejemplo = s + ad + v + qu + lu + cu, solo con las pistas pedidas. */
const e = (s, v, ad, qu, lu, cu) => ({ s, v, ad, qu, lu, cu });
export const AMPLIA = [
  e("El perro", "come", "negro", "un hueso", "en el jardín", "hoy"),
  e("El gato", "duerme", "pequeño", null, "en el sofá", "por la noche"),
  e("La niña", "lee", "contenta", "un cuento", "en la biblioteca", "por la tarde"),
  e("Los niños", "juegan", "alegres", null, "en el parque", "por la tarde"),
  e("La abuela", "cocina", "simpática", "una tortilla", "en la cocina", "los domingos"),
  e("El pájaro", "canta", "pequeño", null, "en el árbol", "por la mañana"),
  e("La maestra", "explica", "amable", "la lección", "en clase", "hoy"),
  e("Los patos", "nadan", "blancos", null, "en el río", "por la mañana"),
  e("La vaca", "come", "grande", "hierba", "en el prado", "todos los días"),
  e("El niño", "dibuja", "contento", "un barco", "en su cuarto", "por la tarde"),
  e("La mariposa", "vuela", "amarilla", null, "en el jardín", "en primavera"),
  e("Mi hermano", "corre", "pequeño", null, "en el patio", "por la mañana"),
  e("La rana", "salta", "verde", null, "en la charca", "por la noche"),
  e("Los pájaros", "vuelan", "negros", null, "en el cielo", "por la mañana"),
  e("El abuelo", "pasea", "alto", null, "por el parque", "por la tarde"),
  e("Las niñas", "cantan", "felices", "una canción", "en clase", "hoy"),
  e("La profesora", "escribe", "joven", "una frase", "en la pizarra", "hoy"),
  e("El bebé", "llora", "pequeño", null, "en la cuna", "por la noche"),
  e("Mi madre", "cose", "cariñosa", "una camisa", "en el salón", "por la tarde"),
  e("Los peces", "nadan", "rojos", null, "en la pecera", "todo el día"),
  e("El payaso", "salta", "divertido", null, "en el circo", "por la noche"),
  e("La abeja", "trabaja", "pequeña", null, "en la colmena", "todo el día"),
  e("Los alumnos", "escriben", "listos", "una carta", "en clase", "hoy"),
  e("El conejo", "come", "blanco", "zanahorias", "en el campo", "por la mañana"),
  e("La tortuga", "camina", "lenta", null, "por el camino", "por la tarde"),
  e("Mi primo", "bebe", "alto", "zumo", "en la cocina", "por la mañana"),
  e("La luna", "brilla", "redonda", null, "en el cielo", "por la noche"),
  e("Los amigos", "meriendan", "alegres", "un bocadillo", "en el parque", "por la tarde"),
  e("La niña", "baila", "pequeña", null, "en la fiesta", "el sábado"),
  e("El pastor", "cuida", "viejo", "las ovejas", "en el monte", "todos los días"),
  e("El barco", "navega", "grande", null, "en el mar", "en verano"),
];
export const PISTAS = { como: "¿Cómo es?", que: "¿Qué?", donde: "¿Dónde?", cuando: "¿Cuándo?" };
const CLAVE = { como: "ad", que: "qu", donde: "lu", cuando: "cu" };
/** Pistas que admite una frase, en el orden en que se añaden. */
export const pistasDe = (x) => ["como", "que", "donde", "cuando"].filter((k) => x[CLAVE[k]]);
/** La frase corta: «El perro come.» */
export const cortaDe = (x) => `${x.s} ${x.v}.`;
/** La frase alargada con las pistas dadas: «El perro negro come en el jardín.» */
export function alargada(x, pistas) {
  const t = (k) => (pistas.includes(k) ? x[CLAVE[k]] : null);
  return [x.s, t("como"), x.v, t("que"), t("donde"), t("cuando")].filter(Boolean).join(" ") + ".";
}

// ---------------------------------------------------------------- frase.pregunta
/** [respuesta de un niño de 7 años (1.ª persona), pregunta que la provoca (2.ª persona, tú)]. La pregunta empieza por el interrogativo (con tilde). */
export const PREGUNTAS = [
  // ¿Qué…?
  ["Desayuno leche con galletas.", "¿Qué desayunas?"],
  ["Me gusta comer pizza.", "¿Qué te gusta comer?"],
  ["Tengo un perro.", "¿Qué animal tienes?"],
  ["Dibujo flores en clase.", "¿Qué dibujas en clase?"],
  ["Leo un libro de animales.", "¿Qué lees?"],
  ["Me gusta el color azul.", "¿Qué color te gusta?"],
  ["Bebo agua en el recreo.", "¿Qué bebes en el recreo?"],
  // ¿Quién…?
  ["Mi hermano juega conmigo.", "¿Quién juega contigo?"],
  ["Mi mejor amigo es Hugo.", "¿Quién es tu mejor amigo?"],
  ["Mi madre me lee un cuento.", "¿Quién te lee un cuento?"],
  ["Me ayuda mi padre con los deberes.", "¿Quién te ayuda con los deberes?"],
  ["Mi abuela me recoge del colegio.", "¿Quién te recoge del colegio?"],
  ["Mi tía me prepara la merienda.", "¿Quién te prepara la merienda?"],
  // ¿Dónde…?
  ["Vivo en Granada.", "¿Dónde vives?"],
  ["Juego al fútbol en el patio.", "¿Dónde juegas al fútbol?"],
  ["Mi mochila está en mi cuarto.", "¿Dónde está tu mochila?"],
  ["Mi abuela vive en Sevilla.", "¿Dónde vive tu abuela?"],
  ["Meriendo en el parque.", "¿Dónde meriendas?"],
  ["Mi tío trabaja en un hospital.", "¿Dónde trabaja tu tío?"],
  // ¿Cuándo…?
  ["Mi cumpleaños es en mayo.", "¿Cuándo es tu cumpleaños?"],
  ["Voy a la playa en verano.", "¿Cuándo vas a la playa?"],
  ["Hago los deberes por la tarde.", "¿Cuándo haces los deberes?"],
  ["Me lavo los dientes por la noche.", "¿Cuándo te lavas los dientes?"],
  ["Voy al parque los sábados.", "¿Cuándo vas al parque?"],
  // ¿Cuántos / Cuántas…?
  ["Tengo siete años.", "¿Cuántos años tienes?"],
  ["Tengo dos hermanas.", "¿Cuántas hermanas tienes?"],
  ["Tengo tres gatos.", "¿Cuántos gatos tienes?"],
  ["Hay veinte niños en mi clase.", "¿Cuántos niños hay en tu clase?"],
  ["Tengo cuatro lápices en la mochila.", "¿Cuántos lápices tienes en la mochila?"],
  ["Como dos galletas en el recreo.", "¿Cuántas galletas comes en el recreo?"],
  // ¿Cómo…?
  ["Me llamo Lucía.", "¿Cómo te llamas?"],
  ["Estoy muy contento.", "¿Cómo estás?"],
  ["Voy al colegio andando.", "¿Cómo vas al colegio?"],
  ["Mi profesor es muy simpático.", "¿Cómo es tu profesor?"],
  ["Mi perro se llama Toby.", "¿Cómo se llama tu perro?"],
];
/** La palabra con la que empieza la pregunta, con el signo: «¿Cuántos». */
export const inicioDe = (pregunta) => pregunta.split(" ")[0];
