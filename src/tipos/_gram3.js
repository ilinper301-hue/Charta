// Charta · bancos de Gramática de Lengua 3.º (lote 5; LENGUA_3.md, bloque 9): colectivos, plurales en -ces y los que no cambian, frases largas con un adjetivo,
// determinantes, pronombres personales, conjugación con todas las personas y sujeto y predicado. Todo hecho a mano; tests/inv/gram.js comprueba cada banco
// (una sola respuesta por tarjeta, concordancias, formas verbales contra las reglas y contra una copia aparte).
const lista = (t) => t.trim().split(/\s+/);
const par = (t) => t.trim().split(/\s*,\s*/).map((s) => s.split(/\s+/));

// ---------------------------------------------------------------- gram.nombre · individual y colectivo
/** [individual, colectivo, grupo]. Cada colectivo y cada individual aparecen una sola vez (una única pareja correcta); el grupo (a animales, p plantas, h personas, o otros) evita
 *  que, al rodear, una opción de la misma clase también valga. */
export const COLECTIVOS = [
  ["abeja", "enjambre", "a"], ["lobo", "manada", "a"], ["oveja", "rebaño", "a"], ["pez", "banco", "a"], ["pájaro", "bandada", "a"], ["perro", "jauría", "a"], ["cerdo", "piara", "a"],
  ["pino", "pinar", "p"], ["olivo", "olivar", "p"], ["naranjo", "naranjal", "p"], ["manzano", "manzanar", "p"], ["álamo", "alameda", "p"], ["palmera", "palmeral", "p"], ["encina", "encinar", "p"], ["castaño", "castañar", "p"],
  ["soldado", "ejército", "h"], ["marinero", "tripulación", "h"], ["músico", "orquesta", "h"], ["cantante", "coro", "h"], ["jugador", "equipo", "h"], ["profesor", "claustro", "h"], ["persona", "multitud", "h"],
  ["isla", "archipiélago", "o"], ["estrella", "constelación", "o"], ["uva", "racimo", "o"], ["flor", "ramo", "o"], ["llave", "llavero", "o"], ["barco", "flota", "o"], ["montaña", "cordillera", "o"], ["libro", "biblioteca", "o"],
];

// ---------------------------------------------------------------- gram.genero y palabra.plural · -s, -es, -ces y los que no cambian
/** Plurales: [singular, plural, género]. «ses»: -s; «es»: -es; «z»: -z → -ces; «igual»: no cambian (el lunes, los lunes). Hechos a mano (tests/inv/gram.js los compara con plural() de reglas.js). */
const num = (tipo, t) => par(t).map(([sg, pl, g]) => ({ tipo, sg, pl, g }));
export const NUMEROS = [
  ...num("s", `gato gatos m, libro libros m, niño niños m, coche coches m, zapato zapatos m, globo globos m, barco barcos m, plato platos m, casa casas f, mesa mesas f, silla sillas f, puerta puertas f,
    ventana ventanas f, pelota pelotas f, mochila mochilas f, camisa camisas f, goma gomas f, nube nubes f, playa playas f, calle calles f`),
  ...num("es", `flor flores f, árbol árboles m, reloj relojes m, pastel pasteles m, tren trenes m, tambor tambores m, color colores m, papel papeles m, mujer mujeres f, ciudad ciudades f,
    pared paredes f, canción canciones f, camión camiones m, balón balones m`),
  ...num("z", `pez peces m, luz luces f, lápiz lápices m, nuez nueces f, voz voces f, nariz narices f, raíz raíces f, juez jueces m, perdiz perdices f, disfraz disfraces m, actriz actrices f,
    lombriz lombrices f, avestruz avestruces m, cicatriz cicatrices f, antifaz antifaces m, codorniz codornices f, vez veces f, cruz cruces f`),
  ...num("igual", `lunes lunes m, martes martes m, miércoles miércoles m, jueves jueves m, viernes viernes m, cumpleaños cumpleaños m, sacapuntas sacapuntas m, microondas microondas m,
    paraguas paraguas m, saltamontes saltamontes m, rompecabezas rompecabezas m, rascacielos rascacielos m, trabalenguas trabalenguas m, abrelatas abrelatas m, lavaplatos lavaplatos m,
    cortaúñas cortaúñas m, arcoíris arcoíris m, cactus cactus m`),
];
export const ART_SG = { m: "el", f: "la" };
export const ART_PL = { m: "los", f: "las" };

// ---------------------------------------------------------------- gram.adjetivo · frases largas, unir y escribir
/** Frases de 7 a 10 palabras con UN solo adjetivo (marcado con *…*). */
export const FRASES_ADJETIVO_3 = [
  "El gato *negro* duerme encima de mi cama.", "Mi hermana tiene una bicicleta *nueva* en el garaje.", "En el jardín de mi abuelo crece una flor *amarilla*.",
  "Ayer comimos una sopa *caliente* en casa de mis tíos.", "Los niños suben a la montaña *alta* con sus padres.", "La maestra lee un cuento *divertido* a los niños.",
  "En la playa de mi pueblo hay arena *blanca*.", "Mi abuelo cuenta una historia *larga* antes de dormir.", "El perro *pequeño* corre detrás de la pelota.",
  "Un coche *rápido* pasa por la calle de mi casa.", "La niña *lista* resuelve el problema en la pizarra.", "Por la mañana tomo un vaso de leche *fría*.",
  "Mi madre prepara una tarta *dulce* para mi cumpleaños.", "El elefante *enorme* bebe agua en el río.", "Mis primos viven en una casa *grande* cerca del mar.",
  "La tortuga *lenta* camina por el camino del bosque.", "Los pájaros *azules* hacen su nido en el árbol.", "Mi tía lleva una falda *larga* en la fiesta.",
  "El payaso *alegre* hace reír a los niños del colegio.", "Mi padre compra pan *fresco* en la panadería.", "En mi clase hay un mapa *grande* del mundo.",
  "Un caballo *marrón* come hierba en el prado.", "El bebé *tranquilo* duerme en los brazos de su madre.", "Las flores *rojas* decoran la mesa de la cocina.",
  "Los vecinos *simpáticos* de mi calle nos saludan cada mañana.", "La abuela teje una bufanda *gris* para mi hermano.", "En el patio del colegio hay un árbol *viejo*.",
  "El mar *tranquilo* brilla con el sol de la tarde.", "Mi amigo Pablo tiene un perro *gordo* en su casa.", "La nieve *blanca* cubre las montañas de mi pueblo.",
  "Mi padre conduce un camión *enorme* por la carretera.", "El niño *cansado* se sienta en el sofá del salón.", "Las abejas *trabajadoras* hacen miel en la colmena.",
];
/** Adjetivos en -o que sirven con cualquier nombre (colores, tamaños, edad), para unir y escribir sin frases raras. */
export const ADJ_NEUTROS = lista(`bonito pequeño nuevo viejo blanco negro rojo amarillo sucio feo largo redondo`);

// ---------------------------------------------------------------- gram.determinante
/** Los determinantes de 3.º (artículos, demostrativos y posesivos), cada uno con su clase y sus cuatro formas (o dos, en mi, tu, su). */
export const FAMILIAS_DET = [
  { clase: "artículo", formas: ["el", "la", "los", "las"] }, { clase: "artículo", formas: ["un", "una", "unos", "unas"] },
  { clase: "demostrativo", formas: ["este", "esta", "estos", "estas"] }, { clase: "demostrativo", formas: ["ese", "esa", "esos", "esas"] },
  { clase: "demostrativo", formas: ["aquel", "aquella", "aquellos", "aquellas"] },
  { clase: "posesivo", formas: ["nuestro", "nuestra", "nuestros", "nuestras"] }, { clase: "posesivo", formas: ["vuestro", "vuestra", "vuestros", "vuestras"] },
  { clase: "posesivo", formas: ["mi", "mis"], dos: true }, { clase: "posesivo", formas: ["tu", "tus"], dos: true }, { clase: "posesivo", formas: ["su", "sus"], dos: true },
];
export const CLASES_DET = ["artículo", "demostrativo", "posesivo"];
/** Frases con varios determinantes (marcados con *…*): artículos, demostrativos y posesivos. Sin «al» ni «del» (llevan el artículo dentro), sin numerales ni indefinidos (todos, muchos, otro…) y sin pronombres. */
export const FRASES_DET = [
  "*El* gato duerme en *la* cama.", "*Mi* hermana lee *un* libro.", "*Este* niño juega con *su* pelota.", "*Aquel* árbol da sombra a *los* niños.", "*Tu* madre compra *una* manzana.",
  "*Esa* flor huele muy bien.", "*Nuestros* amigos viven en *esta* calle.", "*Los* pájaros cantan en *aquel* árbol.", "*Mis* primos llegan con *sus* maletas.", "*La* maestra abre *la* ventana.",
  "*Estas* galletas están en *mi* mochila.", "*Un* niño sube *aquella* escalera.", "*Vuestro* perro corre por *el* parque.", "*Esos* zapatos son de *mi* abuelo.", "*Unas* nubes tapan *el* sol.",
  "*Nuestra* casa tiene *un* jardín.", "*Aquellas* montañas tienen nieve.", "*Tus* amigos esperan en *la* puerta.", "*Este* lápiz es de *mi* hermano.", "*Las* abejas vuelan sobre *esas* flores.",
  "*Su* abuela cuenta *un* cuento.", "*El* niño guarda *sus* juguetes en *la* caja.", "*Esta* tarde jugamos en *el* patio.", "*Mi* padre prepara *la* cena.", "*Aquellos* barcos salen de *este* puerto.",
  "*Unos* niños pintan *una* pared.", "*Vuestras* bicicletas están en *el* garaje.", "*Los* alumnos guardan *sus* cuadernos.", "*Ese* coche es muy rápido.", "*Nuestros* abuelos viven en *un* pueblo.",
  "*Tu* perro mueve *la* cola.", "*Estos* libros son de *la* biblioteca.", "*Mis* gatos duermen en *esa* silla.", "*Aquella* niña lleva *una* mochila.", "*Su* hermano toca *el* piano.",
  "*Esos* pájaros hacen *un* nido.", "*La* abuela cose *mi* camisa.", "*Este* verano vamos a *la* playa.", "*Nuestra* maestra lee *un* cuento.", "*Unas* ranas saltan en *aquel* charco.",
  "*Tus* zapatos están junto a *esa* puerta.", "*El* tren llega a *la* estación.", "*Estas* flores son para *mi* madre.", "*Vuestro* maestro abre *la* puerta.", "*Los* niños comen *sus* bocadillos.",
  "*Aquel* perro persigue *una* pelota.", "*Mi* tía trae *unas* galletas.", "*Ese* niño pinta *un* dibujo.", "*Nuestras* vecinas riegan *las* plantas.", "*Esta* semana estudiamos *los* planetas.",
];

// ---------------------------------------------------------------- gram.pronombre
export const PRONOMBRES = ["yo", "tú", "él", "ella", "nosotros", "nosotras", "vosotros", "vosotras", "ellos", "ellas"];
/** Cambiar el nombre por el pronombre: [sujeto, pronombre (con mayúscula), resto de la frase (empieza por el verbo)]. «Nosotras» y «vosotras» no salen de respuesta (no se sabe si quien habla o a quien se habla es niña);
 *  los grupos de niños y niñas llevan «ellos». */
export const SUJETOS_PRON = [
  ["Ana", "Ella", "come una manzana en el recreo."], ["Mi madre", "Ella", "prepara la cena."], ["La maestra", "Ella", "lee un cuento."], ["Sara", "Ella", "pinta un árbol."],
  ["Mi abuela", "Ella", "teje una bufanda."], ["La niña", "Ella", "salta a la cuerda."], ["Lucía", "Ella", "juega con la pelota."], ["Mi prima", "Ella", "vive en Granada."],
  ["La vaca", "Ella", "come hierba."], ["Carmen", "Ella", "baila en la fiesta."],
  ["Luis", "Él", "corre por el parque."], ["Mi padre", "Él", "conduce el coche."], ["El maestro", "Él", "escribe en la pizarra."], ["Pablo", "Él", "toca la guitarra."],
  ["El niño", "Él", "bebe un vaso de leche."], ["Mi abuelo", "Él", "cuenta un cuento."], ["Hugo", "Él", "nada en la piscina."], ["El perro", "Él", "ladra en el patio."],
  ["Mi primo", "Él", "dibuja un barco."], ["Diego", "Él", "sube la escalera."],
  ["Ana y Luis", "Ellos", "juegan en el patio."], ["Pablo y Hugo", "Ellos", "corren por la playa."], ["Los niños", "Ellos", "cantan en clase."], ["Mis primos", "Ellos", "viven en Sevilla."],
  ["Mi padre y mi madre", "Ellos", "trabajan en un colegio."], ["Los maestros", "Ellos", "hablan en el pasillo."], ["El perro y el gato", "Ellos", "duermen en el sofá."],
  ["Mis abuelos", "Ellos", "pasean por el parque."], ["Luis y su hermana", "Ellos", "comen en casa."], ["Los pájaros", "Ellos", "vuelan sobre el río."],
  ["Ana y Lucía", "Ellas", "bailan en la fiesta."], ["Las niñas", "Ellas", "saltan a la comba."], ["Mis primas", "Ellas", "leen un libro."], ["Las maestras", "Ellas", "corrigen los cuadernos."],
  ["Sara y Carmen", "Ellas", "dibujan en la pizarra."], ["Mi madre y mi abuela", "Ellas", "cocinan una tortilla."], ["Las flores", "Ellas", "huelen muy bien."],
  ["Las abejas", "Ellas", "vuelan sobre las flores."], ["Mis amigas", "Ellas", "juegan al escondite."], ["Las vacas", "Ellas", "comen hierba."],
  ["Mi hermano y yo", "Nosotros", "jugamos al fútbol."], ["Luis y yo", "Nosotros", "vamos al colegio."], ["Mi padre y yo", "Nosotros", "cocinamos juntos."],
  ["Mi primo y yo", "Nosotros", "leemos cuentos."], ["Pablo y yo", "Nosotros", "nadamos en el mar."], ["Mi abuelo y yo", "Nosotros", "paseamos por el parque."],
  ["Tú y Pablo", "Vosotros", "cantáis en el coro."], ["Luis y tú", "Vosotros", "jugáis al balón."], ["Tú y mi hermano", "Vosotros", "corréis muy deprisa."],
  ["Tú y Hugo", "Vosotros", "dibujáis en clase."], ["Hugo y tú", "Vosotros", "coméis en casa."],
];
/** Frases con pronombres personales sujeto (marcados con *…*) y ningún otro pronombre (sin me, te, se, lo, le, nos, os, mí, ti, usted, que…). */
export const FRASES_PRON = [
  "*Yo* leo un cuento en mi cuarto.", "*Tú* juegas en el patio con Pablo.", "*Ella* canta en el coro del colegio.", "*Él* pinta un dibujo muy grande.", "*Nosotros* vamos a la playa en verano.",
  "*Vosotros* corréis por el parque.", "*Ellos* comen pan con queso.", "*Ellas* bailan en la fiesta.", "Ana canta y *ella* toca la guitarra.", "*Yo* dibujo y *tú* pintas.",
  "*Él* come una manzana y *ella* come una pera.", "*Nosotros* jugamos y *ellos* miran.", "*Vosotros* cantáis y *nosotros* bailamos.", "*Ellas* leen un libro y *ellos* hacen dibujos.",
  "Hoy *nosotros* estudiamos en la biblioteca.", "Ayer *tú* comiste en casa de Lucía.", "Mañana *yo* viajo a Granada.", "Luis come pan y *él* bebe leche.",
  "*Ellos* viven en Sevilla y *yo* vivo en Jaén.", "*Tú* y *yo* somos amigos.", "Pedro y Ana juegan y *ellos* ríen.", "*Él* y *ella* viajan en tren.",
  "Cuando llueve, *nosotros* leemos en casa.", "*Vosotras* bailáis muy bien en la fiesta.", "*Yo* soy Hugo y *tú* eres Sara.", "Mis amigas llegan y *ellas* traen juegos.",
  "*Nosotras* hacemos la tarea en clase.",
];
export const OTROS_PRONOMBRES = lista(`me te se lo le les nos os mí ti conmigo contigo consigo usted ustedes que quien`);

// ---------------------------------------------------------------- gram.verbo · infinitivo, conjugación y personas
export const PERSONAS = ["yo", "tú", "él / ella", "nosotros", "vosotros", "ellos / ellas"];
export const TIEMPOS_V = [["Ayer", "pasado"], ["Hoy", "presente"], ["Mañana", "futuro"]];
/** Desinencias de los verbos regulares por conjugación (1.ª -ar, 2.ª -er, 3.ª -ir) y persona: yo, tú, él, nosotros, vosotros, ellos. El futuro se forma con el infinitivo entero. */
const FUTURO = ["é", "ás", "á", "emos", "éis", "án"];
export const DESINENCIAS = {
  ar: { pasado: ["é", "aste", "ó", "amos", "asteis", "aron"], presente: ["o", "as", "a", "amos", "áis", "an"], futuro: FUTURO },
  er: { pasado: ["í", "iste", "ió", "imos", "isteis", "ieron"], presente: ["o", "es", "e", "emos", "éis", "en"], futuro: FUTURO },
  ir: { pasado: ["í", "iste", "ió", "imos", "isteis", "ieron"], presente: ["o", "es", "e", "imos", "ís", "en"], futuro: FUTURO },
};
/** Verbos regulares de la tabla (sin «leer», que cambia la i por y: leyó, leyeron). */
export const REGULARES_V = lista(`cantar saltar pintar bailar nadar comprar dibujar comer beber correr aprender vivir subir escribir abrir`);
/** Los irregulares sencillos, con todas las formas escritas a mano: [pasado, presente, futuro] de yo, tú, él, nosotros, vosotros, ellos. */
export const IRREGULARES_V = {
  ser: { pasado: ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"], presente: ["soy", "eres", "es", "somos", "sois", "son"], futuro: ["seré", "serás", "será", "seremos", "seréis", "serán"] },
  ir: { pasado: ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"], presente: ["voy", "vas", "va", "vamos", "vais", "van"], futuro: ["iré", "irás", "irá", "iremos", "iréis", "irán"] },
  tener: { pasado: ["tuve", "tuviste", "tuvo", "tuvimos", "tuvisteis", "tuvieron"], presente: ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"], futuro: ["tendré", "tendrás", "tendrá", "tendremos", "tendréis", "tendrán"] },
  hacer: { pasado: ["hice", "hiciste", "hizo", "hicimos", "hicisteis", "hicieron"], presente: ["hago", "haces", "hace", "hacemos", "hacéis", "hacen"], futuro: ["haré", "harás", "hará", "haremos", "haréis", "harán"] },
};
export const VERBOS_P = [...REGULARES_V, ...Object.keys(IRREGULARES_V)];
/** Conjugación del verbo: { pasado: [6], presente: [6], futuro: [6] } (yo, tú, él, nosotros, vosotros, ellos). */
export function conjuga(inf) {
  if (IRREGULARES_V[inf]) return IRREGULARES_V[inf];
  const r = inf.slice(0, -2), d = DESINENCIAS[inf.slice(-2)];
  return { pasado: d.pasado.map((x) => r + x), presente: d.presente.map((x) => r + x), futuro: d.futuro.map((x) => inf + x) };
}
export const conjugacionDe = (inf) => ({ ar: 1, er: 2, ir: 3 })[inf.slice(-2)];
/** El sujeto que se escribe en «Ayer … (comer)» para cada persona (los dos géneros, para variar; la forma es la misma). */
export const SUJETOS_PERSONA = [["yo"], ["tú"], ["él", "ella"], ["nosotros", "nosotras"], ["vosotros", "vosotras"], ["ellos", "ellas"]];
/** Formas verbales distintas del infinitivo para mezclar en una fila de «rodea los infinitivos» (de la tabla; ninguna acaba en -ar, -er, -ir). */
export const NO_INFINITIVOS = lista(`canto cantaste comió comemos viven escribí saltarán bailáis nadó pintas bebo corremos abre aprendí vivimos subís comprarás dibujaron`);

// ---------------------------------------------------------------- gram.oracion · sujeto y predicado
/** Oraciones con el sujeto delante: «sujeto | predicado» y el verbo entre *…*. Siempre sujeto expreso (nada de sujeto omitido), verbos intransitivos o con complemento claro, de 4 a 7 palabras. */
export const ORACIONES = [
  "El perro | *ladra* en el jardín.", "Mi hermana | *come* una manzana.", "Los niños | *juegan* en el patio.", "La maestra | *lee* un cuento.", "Mis abuelos | *viven* en Granada.",
  "El pájaro | *canta* en el árbol.", "Las abejas | *vuelan* sobre las flores.", "Mi padre | *conduce* el coche.", "La niña | *pinta* un dibujo.", "Los gatos | *duermen* en el sofá.",
  "Ana y Luis | *corren* por el parque.", "El tren | *llega* a la estación.", "Mi madre | *prepara* la cena.", "Las niñas | *saltan* a la comba.", "El maestro | *escribe* en la pizarra.",
  "Mis primos | *llegan* en autobús.", "La vaca | *come* hierba en el prado.", "Los alumnos | *guardan* sus cuadernos.", "Mi abuela | *cose* una camisa.", "El sol | *brilla* en el cielo.",
  "Las flores | *huelen* muy bien.", "Pablo | *toca* la guitarra.", "Mis amigas | *bailan* en la fiesta.", "El barco | *navega* por el mar.", "Lucía | *dibuja* una casa.",
  "Los pájaros | *vuelan* hacia el sur.", "Mi tío | *trabaja* en un hospital.", "La tortuga | *camina* despacio.", "Los vecinos | *riegan* las plantas.", "El bebé | *duerme* en la cuna.",
  "Mi perro | *corre* detrás de la pelota.", "Las maestras | *corrigen* los cuadernos.", "El abuelo | *pasea* por el parque.", "Sara y Carmen | *leen* un libro.", "La lluvia | *moja* la calle.",
  "Mi hermano | *nada* en la piscina.", "Los payasos | *hacen* reír a los niños.", "Mi vecina | *riega* las flores.", "El cartero | *trae* una carta.", "Las ovejas | *comen* hierba.",
  "El niño | *sube* la escalera.", "Mis padres | *compran* pan.", "La profesora | *explica* la lección.", "Los peces | *nadan* en el río.", "Hugo | *lava* los platos.",
  "El cocinero | *prepara* una tortilla.", "Las nubes | *tapan* el sol.", "Mi primo | *juega* al fútbol.", "Los músicos | *tocan* en la plaza.", "La abuela | *cuenta* un cuento.",
  "Luis y su hermana | *ven* una película.", "El gato | *salta* sobre la mesa.", "Mi madre y mi tía | *cocinan* juntas.", "El camión | *carga* la arena.",
];
/** Oraciones con el sujeto detrás: «predicado | sujeto». El predicado va entero antes del sujeto (verbos intransitivos, para que el sujeto no se confunda con un complemento). */
export const ORACIONES_DETRAS = [
  "Ayer *llegó* | mi tía.", "En el patio *juegan* | los niños.", "Por la calle *pasa* | el autobús.", "En el árbol *canta* | un pájaro.", "Hoy *viene* | mi abuelo.",
  "En el prado *pastan* | las vacas.", "Sobre la mesa *está* | mi mochila.", "En la cocina *trabaja* | mi madre.", "Detrás de la casa *crece* | un árbol.", "Cada tarde *llegan* | mis primos.",
  "En el cielo *brillan* | las estrellas.", "Por la mañana *canta* | el gallo.", "En el río *nadan* | los patos.", "Esta tarde *llega* | mi tío.", "En la playa *juegan* | mis amigos.",
  "Junto a la puerta *espera* | mi hermano.", "En la plaza *cantan* | los músicos.", "En el establo *duerme* | el caballo.", "Por el camino *viene* | mi abuela.", "Cerca de casa *vive* | mi abuelo.",
  "En la clase *habla* | la maestra.", "Sobre el tejado *canta* | un mirlo.", "Hoy *salen* | los autobuses.", "En el parque *corren* | los niños.",
];
/** «Sujeto | predicado» (o «predicado | sujeto» con detrás) → { palabras, sujeto: [i0, i1], predicado: [i0, i1], verbo, plural }. */
export function partirOracion(txt, detras = false) {
  const [a, b] = txt.split("|").map((s) => s.trim()), ta = a.split(" "), tb = b.split(" ");
  const limpia = (w) => w.replace(/\*/g, "");
  const palabras = [...ta, ...tb].map(limpia), verbo = limpia([...ta, ...tb].find((w) => w.includes("*")));
  const na = ta.length, n = palabras.length;
  const sujeto = detras ? [na, n - 1] : [0, na - 1], predicado = detras ? [0, na - 1] : [na, n - 1];
  return { palabras, sujeto, predicado, verbo: verbo.replace(/[.,]/g, ""), plural: /n$/.test(verbo.replace(/[.,]/g, "")) };
}
