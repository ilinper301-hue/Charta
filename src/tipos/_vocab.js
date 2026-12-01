// Bancos de vocabulario de Lengua 2.º (lote 3; LENGUA_2.md, bloque 3): sinónimos, familias de palabras, palabras compuestas y aumentativos.
// Todo hecho a mano; `tests/inv/vocab.js` comprueba que no se repiten palabras y que las reglas se cumplen.
const lista = (t) => t.split("|").map((s) => s.trim());

/** Sinónimos [a, b, grupo]: a un mismo grupo pertenecen los pares que comparten sentido (en una ficha sale como mucho uno de cada grupo). */
export const SINONIMOS = [
  ["contento", "alegre", "ale"], ["bonito", "hermoso", null], ["grande", "enorme", null], ["pequeño", "diminuto", null], ["rápido", "veloz", null], ["listo", "inteligente", null],
  ["cansado", "agotado", null], ["enfadado", "enojado", null], ["valiente", "bravo", null], ["hablar", "charlar", null], ["mirar", "observar", null], ["empezar", "comenzar", null],
  ["acabar", "terminar", null], ["coche", "auto", null], ["casa", "hogar", null], ["camino", "sendero", null], ["amigo", "compañero", null], ["regalo", "obsequio", null],
  ["saltar", "brincar", null], ["caminar", "andar", null], ["gritar", "chillar", null], ["mentira", "embuste", null], ["fiesta", "celebración", null], ["sabroso", "rico", null],
  ["coger", "agarrar", null], ["tirar", "lanzar", null], ["sitio", "lugar", null], ["trabajo", "tarea", null], ["mamá", "madre", null], ["papá", "padre", null],
  ["pronto", "temprano", null], ["cuidar", "proteger", null], ["romper", "quebrar", null], ["arreglar", "reparar", null], ["respuesta", "contestación", null], ["robar", "hurtar", null],
  ["niño", "crío", null], ["perro", "can", null], ["dinero", "plata", null], ["inmenso", "gigante", "gig"], ["asustado", "temeroso", null], ["tranquilo", "sereno", null],
  ["charco", "poza", null], ["señor", "caballero", null], ["tonto", "bobo", null], ["gracioso", "divertido", null],
];

/** Familias de palabras [raíz, miembros, parecidas que NO son de la familia]. */
export const FAMILIAS = [
  ["pan", lista("panadero|panadería|panecillo|empanada|panera"), lista("pantalón|pandilla|pantera|pandereta")],
  ["mar", lista("marinero|marino|submarino|marea|maremoto"), lista("martes|martillo|marta|marzo")],
  ["flor", lista("florero|florista|floristería|florecer|florido"), lista("flaco|flota|flauta|floja")],
  ["diente", lista("dentista|dental|dentadura|dentífrico"), lista("dentro|denso|demonio")],
  ["zapato", lista("zapatero|zapatería|zapatilla|zapatazo"), lista("zapear|zarpa|zanahoria")],
  ["libro", lista("librería|librero|libreta|librito"), lista("libre|libertad|libélula|librar")],
  ["casa", lista("casita|casero|casona|caserío"), lista("casco|casi|casino|cascada")],
  ["fruta", lista("frutero|frutería|frutal|frutero"), lista("frente|fruncir|fresa")],
  ["pez", lista("pescado|pescador|pescadería|pecera"), lista("pesado|peso|pecho|pelo")],
  ["sol", lista("soleado|solar|asolear|parasol"), lista("solo|soldado|soledad|solución")],
  ["dulce", lista("dulzura|dulcería|endulzar|dulcero"), lista("duda|durazno|duro")],
  ["papel", lista("papelera|papelería|papelito|empapelar"), lista("papá|papagayo|papaya|papilla")],
  ["carne", lista("carnicero|carnicería|carnívoro|carnoso"), lista("carnaval|carrera|carpeta|carro")],
  ["reino", lista("rey|reina|reinar|reinado"), lista("reír|reloj|remo|reno")],
  ["hoja", lista("hojear|hojarasca|hojalata|hojaldre"), lista("hogar|hoguera|hoyo|hombro")],
  ["mano", lista("manual|manopla|manecilla|manejar"), lista("mantel|manta|manzana|mango")],
].map(([r, m, x]) => [r, [...new Set(m)], x]);

/** Palabras compuestas [primera parte, segunda parte, compuesta]: verbo + nombre (la suma es la palabra). */
export const COMPUESTAS = [
  ["saca", "puntas", "sacapuntas"], ["abre", "latas", "abrelatas"], ["lava", "platos", "lavaplatos"], ["cuenta", "gotas", "cuentagotas"], ["corta", "uñas", "cortaúñas"],
  ["rasca", "cielos", "rascacielos"], ["saca", "corchos", "sacacorchos"], ["para", "guas", "paraguas"], ["para", "caídas", "paracaídas"], ["para", "brisas", "parabrisas"],
  ["rompe", "cabezas", "rompecabezas"], ["cumple", "años", "cumpleaños"], ["lanza", "llamas", "lanzallamas"], ["lava", "manos", "lavamanos"], ["quita", "nieves", "quitanieves"],
  ["limpia", "botas", "limpiabotas"], ["abre", "cartas", "abrecartas"], ["pasa", "tiempo", "pasatiempo"], ["mata", "moscas", "matamoscas"], ["espanta", "pájaros", "espantapájaros"],
  ["gira", "sol", "girasol"], ["porta", "viones", "portaviones"], ["tapa", "bocas", "tapabocas"], ["saca", "muelas", "sacamuelas"],
].filter(([a, b, c]) => a + b === c);

/** Aumentativos en -azo/-aza: [palabra, aumentativo]. Solo los que todos dan por buenos. */
export const AUMENTATIVOS = [["perro", "perrazo"], ["gato", "gatazo"], ["coche", "cochazo"], ["libro", "librazo"], ["mano", "manaza"], ["boca", "bocaza"], ["ojo", "ojazo"], ["cuerpo", "cuerpazo"]];

/** Diminutivos en -ito/-ita de formación regular: nombre acabado en -o/-a precedido de consonante que no sea c, g, z ni q (amiguito, boquita se escriben distinto), sin diptongo final. */
export const diminutivo = (p) => {
  const m = /^([a-záéíóúüñ]*[bdfhjklmnñprstvwxy])([oa])$/.exec(p);
  return m && !/^(.*)[cgzq][oa]$/.test(p) ? m[1] + "it" + m[2] : null;
};

const NO_DIM = new Set(["mano", "foto", "moto", "señora", "persona", "radio", "dálmata", "pijama", "mapa", "día", "baraja"]);
/** ¿Se acepta como ejercicio de «Pequeño y grande»? Palabras de los campos de 1.º que no son ya diminutivos y se forman sin más. */
export const vale = (e) => !NO_DIM.has(e.p) && !/it[oa]$/.test(e.p) && !/ista$/.test(e.p) && !!diminutivo(e.p);
