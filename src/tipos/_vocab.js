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

// ---- Lengua 3.º, lote 4 (LENGUA_3.md): bancos ampliados solo desde 3.º (en 2.º no salen). Hechos a mano, como los de 2.º.

/** Sinónimos más abstractos, solo desde 3.º (ninguna palabra está en SINONIMOS: cada palabra tiene un solo sinónimo en el banco). */
export const SINONIMOS_3 = [
  ["miedo", "temor", null], ["escoger", "elegir", null], ["lograr", "conseguir", null], ["necesitar", "precisar", null], ["difícil", "complicado", null],
  ["importante", "fundamental", null], ["antiguo", "viejo", null], ["peligroso", "arriesgado", null], ["frágil", "delicado", null], ["extraño", "raro", null],
  ["increíble", "asombroso", null], ["verdadero", "cierto", null], ["molestar", "fastidiar", null], ["esconder", "ocultar", null], ["comprender", "entender", null],
  ["reunir", "juntar", null], ["avisar", "informar", null], ["dañar", "perjudicar", null], ["demorar", "tardar", null], ["permitir", "autorizar", null],
  ["suceder", "ocurrir", null], ["pelea", "riña", null], ["cercano", "próximo", null], ["lejano", "distante", null], ["liviano", "ligero", null],
  ["educado", "cortés", null], ["terco", "testarudo", null], ["silencioso", "callado", null], ["cobarde", "miedoso", null], ["resistente", "robusto", null],
  ["entusiasmo", "ilusión", null], ["cansancio", "fatiga", null], ["alegría", "felicidad", null], ["tristeza", "pena", null], ["valor", "coraje", null],
];

/** Familias de palabras más difíciles, solo desde 3.º [raíz, miembros, parecidas que NO son de la familia]. */
export const FAMILIAS_3 = [
  ["luz", lista("luminoso|iluminar|iluminación|lucir|lucero"), lista("lujo|lupa|lunes|luna")],
  ["tierra", lista("terrestre|enterrar|terreno|terrenal|aterrizar"), lista("terco|terrible|termo|termita|ternera")],
  ["agua", lista("acuático|acuario|aguacero|aguado|desaguar"), lista("aguja|águila|agujero|aguinaldo|agudo")],
  ["vida", lista("vivir|vivo|viviente|vivienda|sobrevivir"), lista("vidrio|vídeo|vista|viga")],
  ["tiempo", lista("temporal|temporada|contemporáneo|pasatiempo"), lista("tiento|tienda|tierno|tibio")],
  ["noche", lista("nocturno|anochecer|medianoche|nochebuena|trasnochar"), lista("nogal|nocivo|nómada|noticia")],
  ["día", lista("diario|diurno|mediodía|diariamente"), lista("dial|diablo|diadema|diamante")],
  ["fuerza", lista("fuerte|fortaleza|fortalecer|esforzarse|reforzar"), lista("fuente|fuego|fuera|furgón")],
  ["corazón", lista("corazonada|cordial|coraje|descorazonar"), lista("corral|cordero|cordón|corona")],
  ["cabeza", lista("cabezón|cabezazo|cabecera|cabecilla|encabezar"), lista("cabaña|cabo|cabra|caballo|cable")],
  ["pie", lista("pedal|peatón|pedestal|pedicura"), lista("pieza|piedra|piel|pierna")],
  ["ojo", lista("ojear|ojera|ojazo|ojeada|anteojos"), lista("ojalá|oler|olla|ola")],
  ["leche", lista("lechero|lechería|lechera|lechoso"), lista("lecho|lechuza|lechuga|lección")],
  ["pelo", lista("peludo|peluca|peluquero|peluquería|pelusa"), lista("pelota|pelea|película|peligro")],
  ["trabajo", lista("trabajar|trabajador|trabajadora|trabajoso"), lista("trabar|trabilla|traje|tragar")],
  ["fuego", lista("fogata|fogón|fogonazo|fogoso"), lista("fuente|fueron|fuera|fugaz")],
  ["campo", lista("campesino|campestre|acampar|campamento|campista"), lista("campana|campanilla|camión|camisa|cámara")],
  ["cielo", lista("celeste|celestial|cielito|cielorraso"), lista("ciego|ciervo|cierto|ciento")],
  ["calle", lista("callejero|callejón|calleja|callejuela|callejear"), lista("callo|callar|calzar|calzado")],
  ["cuerpo", lista("corporal|corpulento|incorporarse|cuerpecito"), lista("cuerda|cuerno|cuero|cuervo")],
].map(([r, m, x]) => [r, [...new Set(m)], x]);

/** Palabras compuestas más (verbo + nombre y nombre + nombre), solo desde 3.º [primera parte, segunda parte, compuesta]. */
export const COMPUESTAS_3 = [
  ["tela", "raña", "telaraña"], ["agua", "nieve", "aguanieve"], ["hoja", "lata", "hojalata"], ["sordo", "mudo", "sordomudo"], ["boca", "calle", "bocacalle"],
  ["madre", "selva", "madreselva"], ["claro", "oscuro", "claroscuro"], ["pasa", "puré", "pasapuré"], ["pasa", "montañas", "pasamontañas"], ["corta", "fuegos", "cortafuegos"],
  ["corta", "césped", "cortacésped"], ["marca", "páginas", "marcapáginas"], ["traga", "luz", "tragaluz"], ["traga", "perras", "tragaperras"], ["limpia", "parabrisas", "limpiaparabrisas"],
  ["guarda", "barros", "guardabarros"], ["guarda", "costas", "guardacostas"], ["guarda", "espaldas", "guardaespaldas"], ["guarda", "ropa", "guardarropa"], ["salva", "vidas", "salvavidas"],
  ["porta", "monedas", "portamonedas"], ["porta", "equipajes", "portaequipajes"], ["pisa", "papeles", "pisapapeles"], ["quita", "manchas", "quitamanchas"], ["quita", "sol", "quitasol"],
  ["mira", "sol", "mirasol"], ["cuenta", "kilómetros", "cuentakilómetros"], ["lava", "vajillas", "lavavajillas"], ["mata", "sanos", "matasanos"], ["tira", "chinas", "tirachinas"],
  ["rompe", "olas", "rompeolas"], ["rompe", "hielos", "rompehielos"], ["casca", "nueces", "cascanueces"], ["agua", "fiestas", "aguafiestas"], ["agua", "marina", "aguamarina"],
  ["alto", "voz", "altavoz"], ["sobre", "mesa", "sobremesa"], ["medio", "día", "mediodía"], ["ante", "brazo", "antebrazo"], ["contra", "luz", "contraluz"],
].filter(([a, b, c]) => a + b === c);
