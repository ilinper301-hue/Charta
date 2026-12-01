// Charta · bancos de Gramática de Lengua 2.º (lote 4; LENGUA_2.md, bloque 4): gram.nombre, .genero, .adjetivo, .verbo y .concordancia.
// Todo hecho a mano, con palabras sencillas de 2.º y sin casos dudosos (palabras que sean a la vez nombre y verbo o adjetivo: canto, pinta, dulce, frío…).
// `tests/inv/gram.js` comprueba el banco (ninguna palabra repetida, una sola respuesta por ejercicio, tabla de verbos contra las reglas).
const lista = (t) => t.trim().split(/\s+/);

// ---------------------------------------------------------------- gram.nombre
/** Nombres comunes (sin ninguna palabra que sea también verbo, adjetivo o nombre propio). */
export const COMUNES = lista(`perro gato casa mesa silla libro lápiz niño niña árbol flor pez oso león rana vaca caballo pájaro abeja mariposa
  hormiga tortuga zapato camisa falda mochila goma cuaderno pelota muñeca coche tren barco avión bicicleta puerta ventana cama escuela parque playa montaña
  río ciudad pueblo nube estrella luna sol manzana naranja pera plátano pan leche queso huevo galleta pastel reloj bolsa tijeras maestra maestro
  abuelo abuela amigo amiga hermano hermana bebé jirafa ratón pollito conejo`);

/** Nombres propios: [palabra, clase] (clase: persona, ciudad, río, mascota, lugar). Ninguno empieza por «I» (la «I» de Fredoka se confunde con la «l») ni es también una palabra común. */
const prop = (clase, t) => lista(t).map((p) => [p, clase]);
export const PROPIOS = [
  ...prop("persona", "Lucía Mateo Carmen Pablo Álvaro Daniel Sara Hugo Elena Manuel Laura Lola Javier Paula Carlos Nuria Diego Sofía Pedro Raúl Teresa Jorge Noa Eva Luis"),
  ...prop("ciudad", "Sevilla Granada Córdoba Málaga Cádiz Huelva Jaén Almería Madrid Ronda Jerez Antequera Barcelona Valencia Bilbao Toledo Marbella Motril"),
  ...prop("río", "Guadalquivir Genil Ebro Tajo Duero Guadalete Guadiana"),
  ...prop("mascota", "Toby Coco Bruno Nala Kira Misi Mimi Pipo Rufo Félix Peta"),
  ...prop("lugar", "España Andalucía Portugal Francia Doñana Alhambra Teide Mulhacén"),
];

/** Palabras que no son nombres: verbos en infinitivo y adjetivos (masculino singular). */
export const VERBOS_INF = lista(`saltar correr comer jugar dormir leer cantar bailar escribir mirar beber subir abrir pintar nadar volar reír dibujar caminar gritar
  viajar cocinar lavar comprar llamar ayudar pensar soñar escuchar descansar cruzar`);
export const ADJETIVOS = lista(`grande pequeño bonito rápido alto feo contento triste suave nuevo viejo simpático alegre tranquilo cansado caliente redondo lento
  listo valiente bueno malo feliz sucio ancho estrecho divertido amable enfadado fácil`);

// ---------------------------------------------------------------- gram.genero
/** Parejas regulares [masculino, femenino]: -o/-a y consonante + a. */
const par = (t) => t.trim().split(/\s*,\s*/).map((s) => s.split(/\s+/));
export const REGULARES = par(`niño niña, gato gata, perro perra, hijo hija, amigo amiga, vecino vecina, primo prima, tío tía, abuelo abuela, maestro maestra,
  cocinero cocinera, panadero panadera, payaso payasa, compañero compañera, hermano hermana, chico chica, oso osa, lobo loba, conejo coneja, burro burra,
  pastelero pastelera, médico médica, enfermero enfermera, peluquero peluquera, granjero granjera, camarero camarera, dueño dueña,
  león leona, profesor profesora, doctor doctora, pintor pintora, escritor escritora, jugador jugadora, director directora, vendedor vendedora,
  campeón campeona, señor señora, ladrón ladrona, trabajador trabajadora, bailarín bailarina, pastor pastora, cazador cazadora, nadador nadadora, corredor corredora`);
/** Parejas distintas [masculino, femenino] que conoce un niño de 7 años. */
export const DISTINTAS = par(`caballo yegua, toro vaca, padre madre, papá mamá, hombre mujer, rey reina, gallo gallina, príncipe princesa`);

// ---------------------------------------------------------------- nombres y adjetivos para gram.adjetivo y gram.concordancia
/** Nombres de cosas, animales y personas: [singular, plural, género]. Sin los que existen en los dos géneros (el/la pez, el/la mar, el/la radio…). */
export const NOMBRES_GN = [
  ["gato", "gatos", "m"], ["perro", "perros", "m"], ["libro", "libros", "m"], ["niño", "niños", "m"], ["árbol", "árboles", "m"], ["coche", "coches", "m"],
  ["zapato", "zapatos", "m"], ["pájaro", "pájaros", "m"], ["caballo", "caballos", "m"], ["queso", "quesos", "m"], ["plato", "platos", "m"], ["vaso", "vasos", "m"],
  ["globo", "globos", "m"], ["juguete", "juguetes", "m"], ["tren", "trenes", "m"], ["barco", "barcos", "m"], ["pastel", "pasteles", "m"],
  ["tambor", "tambores", "m"], ["balón", "balones", "m"], ["lápiz", "lápices", "m"], ["reloj", "relojes", "m"], ["abuelo", "abuelos", "m"], ["amigo", "amigos", "m"],
  ["hermano", "hermanos", "m"], ["maestro", "maestros", "m"],
  ["casa", "casas", "f"], ["mesa", "mesas", "f"], ["silla", "sillas", "f"], ["puerta", "puertas", "f"], ["ventana", "ventanas", "f"], ["flor", "flores", "f"],
  ["pelota", "pelotas", "f"], ["manzana", "manzanas", "f"], ["galleta", "galletas", "f"], ["camisa", "camisas", "f"], ["mochila", "mochilas", "f"], ["goma", "gomas", "f"],
  ["vaca", "vacas", "f"], ["rana", "ranas", "f"], ["tortuga", "tortugas", "f"], ["nube", "nubes", "f"], ["playa", "playas", "f"], ["bicicleta", "bicicletas", "f"],
  ["cama", "camas", "f"], ["naranja", "naranjas", "f"], ["pera", "peras", "f"], ["estrella", "estrellas", "f"], ["falda", "faldas", "f"], ["niña", "niñas", "f"],
  ["abuela", "abuelas", "f"], ["amiga", "amigas", "f"], ["hermana", "hermanas", "f"], ["maestra", "maestras", "f"], ["abeja", "abejas", "f"],
];
/** Los que pueden hacer de sujeto (personas y animales). */
export const ANIMADOS = ["gato", "perro", "niño", "pájaro", "caballo", "abuelo", "amigo", "hermano", "maestro", "vaca", "rana", "tortuga", "niña", "abuela", "amiga", "hermana", "maestra", "abeja"];
/** Adjetivos de cuatro formas: se dan en masculino singular acabado en -o (alto, alta, altos, altas). */
export const ADJETIVOS_O = lista(`alto bonito pequeño nuevo viejo largo rápido lento listo contento cansado redondo blanco negro rojo amarillo simpático malo feo sucio
  delgado divertido enfadado`);
/** Las cuatro formas de un adjetivo en -o: [masc. sing., fem. sing., masc. pl., fem. pl.]. */
export const formasAdj = (a) => [a, a.slice(0, -1) + "a", a + "s", a.slice(0, -1) + "as"];

/** Artículos: [género][número]. */
export const ARTICULOS = { m: { s: "el", p: "los" }, f: { s: "la", p: "las" } };
export const INDEFINIDOS = { m: { s: "un", p: "unos" }, f: { s: "una", p: "unas" } };

// ---------------------------------------------------------------- frases con una sola palabra marcada (*)
/** Frases con UN solo adjetivo (marcado con *…*): se rodea la palabra que dice cómo es. Ninguna otra palabra de la frase es adjetivo (tests/inv/gram.js). */
export const FRASES_ADJETIVO = [
  "La casa es *grande*.", "El perro *negro* corre.", "Tengo un gato *pequeño*.", "La niña *alta* salta.", "El pastel está *rico*.", "La abuela es *simpática*.",
  "Leo un libro *nuevo*.", "La flor *roja* huele bien.", "El niño *cansado* duerme.", "La mesa *redonda* está en la cocina.", "El coche *rápido* pasa.",
  "La tortuga *lenta* camina.", "El payaso es *alegre*.", "La pelota *amarilla* rueda.", "Un caballo *blanco* come hierba.", "El mar está *tranquilo*.",
  "Mamá compra pan *fresco*.", "El agua está *fría*.", "La sopa está *caliente*.", "El perro *feliz* mueve la cola.", "Pablo tiene un lápiz *largo*.",
  "La silla *vieja* se rompe.", "El niño *valiente* salta el charco.", "La mochila *pesada* cae.", "El árbol *alto* da sombra.", "La luna *llena* brilla.",
  "El helado *dulce* se derrite.", "El gato *gordo* duerme.", "Una mariposa *bonita* vuela.", "La camisa *blanca* está en el armario.", "El bebé está *contento*.",
  "Una nube *gris* tapa el sol.", "El río es *ancho*.", "La ventana *pequeña* da al patio.", "Un pájaro *azul* canta.", "El camino *estrecho* sube.",
  "La maestra *amable* lee un cuento.", "La lluvia *fuerte* moja la calle.", "El oso *marrón* come miel.", "La niña *lista* hace los deberes.", "La rana *verde* salta.",
  "El gato *travieso* salta la valla.", "La leche está *fría*.", "Un elefante *enorme* camina.", "El payaso *divertido* hace reír.", "La bici *nueva* brilla.",
];

/** Frases con UN solo verbo conjugado (marcado con *…*): se rodea la acción. Ninguna otra palabra de la frase es un verbo (tests/inv/gram.js). */
export const FRASES_VERBO = [
  "El niño *come* una manzana.", "La niña *salta* en el patio.", "El perro *corre* por el parque.", "El gato *duerme* en el sofá.", "La maestra *lee* un cuento.",
  "El pájaro *canta* en el árbol.", "Los niños *juegan* con la pelota.", "La abuela *cose* una camisa.", "El pez *nada* en el río.", "Las abejas *vuelan* sobre las flores.",
  "Papá *abre* la puerta.", "El bebé *llora* en la cuna.", "La niña *escribe* su nombre.", "Los pájaros *cantan* por la mañana.", "El niño *dibuja* una casa.",
  "Ana *pinta* un árbol.", "El caballo *bebe* agua.", "El tren *sale* de la estación.", "La vaca *come* hierba.", "Los gatos *duermen* al sol.",
  "Mamá *cocina* una tortilla.", "El maestro *explica* la lección.", "La niña *mira* el cielo.", "Pedro *toma* un vaso de leche.", "Los amigos *ríen* en el patio.",
  "El perro *ladra* a la luna.", "La tortuga *camina* despacio.", "Luis *sube* la escalera.", "El sol *brilla* en el cielo.", "La lluvia *moja* la calle.",
  "Las niñas *bailan* en la fiesta.", "El barco *navega* por el mar.", "La mariposa *vuela* sobre la flor.", "El niño *ayuda* a su madre.", "El abuelo *pasea* por el parque.",
  "La maestra *escribe* en la pizarra.", "Los niños *aplauden* en la fiesta.", "El gallo *canta* al amanecer.", "Yo *leo* un libro de animales.", "La profesora *corrige* los cuadernos.",
];

/** Una frase con * → { palabras: [con su signo final], k: posición de la marcada }. */
export function partirFrase(f) {
  const palabras = f.split(" ").map((w) => w.replace(/\*/g, "")), k = f.split(" ").findIndex((w) => w.includes("*"));
  return { palabras, k };
}

// ---------------------------------------------------------------- gram.verbo · «Ayer, hoy, mañana»
/** Verbos en 1.ª persona del singular: [infinitivo, pretérito perfecto simple (ayer), presente (hoy), futuro (mañana)].
 *  Regulares en -ar, -er e -ir y los irregulares más usados. Hechos a mano; tests/inv/gram.js los comprueba con las reglas de la conjugación regular y con una copia aparte de los irregulares. */
export const VERBOS = [
  ["cantar", "canté", "canto", "cantaré"], ["saltar", "salté", "salto", "saltaré"], ["pintar", "pinté", "pinto", "pintaré"], ["bailar", "bailé", "bailo", "bailaré"],
  ["nadar", "nadé", "nado", "nadaré"], ["comprar", "compré", "compro", "compraré"], ["dibujar", "dibujé", "dibujo", "dibujaré"],
  ["comer", "comí", "como", "comeré"], ["beber", "bebí", "bebo", "beberé"], ["correr", "corrí", "corro", "correré"], ["leer", "leí", "leo", "leeré"],
  ["aprender", "aprendí", "aprendo", "aprenderé"],
  ["vivir", "viví", "vivo", "viviré"], ["subir", "subí", "subo", "subiré"], ["escribir", "escribí", "escribo", "escribiré"], ["abrir", "abrí", "abro", "abriré"],
  ["ser", "fui", "soy", "seré"], ["ir", "fui", "voy", "iré"], ["tener", "tuve", "tengo", "tendré"], ["hacer", "hice", "hago", "haré"], ["poder", "pude", "puedo", "podré"],
  ["decir", "dije", "digo", "diré"], ["venir", "vine", "vengo", "vendré"], ["poner", "puse", "pongo", "pondré"], ["estar", "estuve", "estoy", "estaré"], ["ver", "vi", "veo", "veré"],
];
export const TIEMPOS = [["Ayer", 1], ["Hoy", 2], ["Mañana", 3]];

// ---------------------------------------------------------------- gram.concordancia
/** Verbos de acción de 3.ª persona [singular, plural] que sirven con cualquier persona o animal. */
export const VERBOS_3 = [["corre", "corren"], ["come", "comen"], ["salta", "saltan"], ["duerme", "duermen"], ["juega", "juegan"], ["mira", "miran"], ["camina", "caminan"],
  ["ríe", "ríen"], ["grita", "gritan"], ["descansa", "descansan"]];
