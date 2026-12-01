"""Charta · Lengua de 2.º (ver LENGUA_2.md, en los documentos del proyecto de Claude).

Como en Matemáticas (modelos_2.py): los modelos de 1.º que sirven en 2.º no cambian de id; tools/catalogo.py les
añade `cursos: {"2": {"rangos": [], "rango": None, "params": {...}}}`. `params` son valores por defecto propios de 2.º
(porDefecto() en ficha.js los aplica). Los nuevos de 2.º (✨) irán en MODELOS_LENGUA_2 con curso 2.
Decisiones de Iván (25-11-2026): el alumnado escribe en imprenta; pauta Lamela de 4 mm por defecto.
En 2.º no hay mapa de letras (esLengua1) y buscar() también da las palabras de datos/lexico_2.tsv (n: 2).
"""

from modelos_lengua import MATERIA, op, PAUTA, CASO_LETRA, COMPLETA

CURSO = 2
BLOQUES_L2 = {9: "Gramática"}   # bloque solo de 2.º (en 1.º no sale: la app oculta los bloques sin modelos del curso); la numeración de Lengua llega a 8 en 1.º
PAUTA_2 = {"pauta": 4}
MIXTAS = {"tipo": "mixtas"}   # 2.º: sílabas trabadas y mixtas por defecto (la dificultad se gradúa con «Tipo de sílabas»)

# id de 1.º → valores por defecto en 2.º ({} = los de 1.º). Fuera quedan los de iniciación a la lectoescritura:
# letra.busca, letra.enpalabras, letra.vocales, letra.parejas, silaba.tabla, fono.inicial, fono.posicion,
# palabra.cuenta, palabra.dibuja y escritura.trazos.
EN_L2 = {
    **{i: {} for i in (
        "letra.falta", "letra.abecedario",
        "palabra.intrusa", "palabra.clasifica", "palabra.letras", "palabra.articulo", "palabra.plural", "palabra.contrarios",
        "orto.elige", "orto.mayuscula", "frase.verdad",
        "lectura.texto", "lectura.ordena", "lectura.instrucciones", "lectura.adivinanza", "lectura.fluidez")},
    # Lote 1 (LENGUA_2.md): ♻ con las opciones de 2.º (palabras de 1 a 5 sílabas, frases de 4 a 8 palabras)
    **{i: MIXTAS for i in ("silaba.separa", "silaba.ordena", "silaba.falta", "fono.silabas", "fono.larga", "fono.quita", "fono.rimas")},
    "silaba.junta": {**MIXTAS, "largo": "variadas2"},
    "palabra.sopa": {"direcciones": "diagonal"},
    # Lote 4 · gramática: artículos determinados e indeterminados mezclados y plurales en -s, -es y -ces por defecto
    "palabra.articulo": {"articulos": "todos"},
    "palabra.plural": {"plural": "es"},
    "lectura.ordena": {"frases": "45"},   # lote 6: historias de 4 o 5 frases
    **{i: {"palabras": "v2"} for i in ("frase.ordena", "frase.separa", "frase.completa", "frase.puntua")},
    **{i: PAUTA_2 for i in (
        "escritura.letra", "escritura.frase", "escritura.dictado", "escritura.libre", "escritura.ordena")},
    # Lote 7 · escritura: palabras de hasta 4 sílabas con las mixtas y frases de 4 a 8 palabras por defecto
    "escritura.palabras": {**PAUTA_2, **MIXTAS},
    "escritura.frase": {**PAUTA_2, "palabras": "v2"},
}

# Opciones y valores solo de 2.º (`curso: 2`: ficha.js visible(); en 1.º no se ofrecen ni se guardan). Mismo formato que OPCIONES_2 de modelos_2.py.
def _v(valor, etiqueta): return {"valor": valor, "etiqueta": etiqueta, "curso": CURSO}
CINCO = [_v(5, "5 sílabas")]
def _frases(*extra, v2="Variadas (4 a 8)"): return [_v("v2", v2)] + [_v(n, f"{n} palabras") for n in extra]
OPCIONES_L2 = {
    "fono.silabas": {"valores": {"largo": CINCO}},
    "fono.quita": {"valores": {"largo": CINCO}},
    "silaba.separa": {"valores": {"largo": CINCO}},
    "silaba.ordena": {"valores": {"largo": CINCO}},
    "silaba.falta": {"valores": {"largo": CINCO}},
    "silaba.junta": {"valores": {"largo": [_v(4, "4 sílabas"), _v(5, "5 sílabas"), _v("variadas2", "De 2 a 4 sílabas (al unir, de 2)")]}},
    "letra.abecedario": {"valores": {"modo": [_v("entre", "La que va entre otras dos (A _ C)")]}},
    "palabra.sopa": {"valores": {"palabras": [_v(9, "9 palabras"), _v(10, "10 palabras")]}},
    "palabra.articulo": {"valores": {"articulos": [_v("todos", "el, la, los, las, un, una, unos, unas (con pista)")]}},
    "orto.mayuscula": {"valores": {"tarea": [_v("punto", "Rodear la mayúscula después de punto (dos frases)")]}},
    "orto.elige": {"valores": {"regla": [
        _v("gue", "güe y güi (pingüino, cigüeña)"), _v("brbl", "br y bl (libro, tabla)"), _v("y", "y al final (rey, ley)"),
        _v("h", "h de hue- y hie- (huevo, hielo)"), _v("gj", "ge, gi y je, ji (gente, jirafa)"), _v("rn", "r tras n, l o s (honra, enredo)")]}},
    "frase.ordena": {"valores": {"palabras": _frases(6, 7, v2="Variadas (4 a 7)")}},
    "frase.separa": {"valores": {"palabras": _frases(6, 7, 8)}},
    "frase.completa": {"valores": {"palabras": _frases(6, 7, 8)}},
    "frase.puntua": {"valores": {"palabras": _frases(6, 7, 8), "falta": [_v("dos", "Dos frases seguidas (punto y mayúscula; se escriben bien)")]}},
    # Lote 6 · comprensión (bloque 7): niveles 4 y 5 con dos personajes, causa y título; textos de la vida diaria van en MODELOS_LENGUA_2
    "lectura.ordena": {"valores": {"frases": [_v(5, "5 frases"), _v("45", "4 o 5 frases")]}},
    "lectura.instrucciones": {"valores": {"ordenes": [_v("posicion", "De posición (encima, debajo)")]}},
    "lectura.fluidez": {"valores": {"contenido": [_v("texto", "Un texto corto (con el recuento de palabras al final de cada línea)")]}},
    "lectura.texto": {"valores": {"nivel": [{**_v(4, "Nivel 4 · ocho frases, dos personajes y una causa"), "tamanos": ["completa"]}, {**_v(5, "Nivel 5 · diez frases, dos personajes"), "tamanos": ["completa"]}],
                                 "preguntas": [_v("vf", "Verdadero o falso")]},
                      "nuevas": [{"id": "titulo", "etiqueta": "Título", "tipo": "opcion", "defecto": None, "curso": CURSO,
                                  "valores": [{"valor": None, "etiqueta": "Sin pregunta del título"}, {"valor": "elige", "etiqueta": "Con «Elige el título»"}]}]},
}

# Lote 7 · escritura (bloque 8): frases más largas, «Copia el texto» y dictado por regla de ortografía
OPCIONES_L2["escritura.frase"] = {"valores": {"palabras": _frases(6, 7, 8)},
    "nuevas": [{"id": "copia", "etiqueta": "Qué se copia", "tipo": "opcion", "defecto": None, "curso": CURSO,
                "valores": [{"valor": None, "etiqueta": "Frases sueltas"}, {"valor": "texto", "etiqueta": "Un texto de 3 o 4 frases"}]}]}
OPCIONES_L2["escritura.dictado"] = {"nuevas": [{"id": "regla", "etiqueta": "Regla de ortografía", "tipo": "opcion", "defecto": None, "curso": CURSO,
    "valores": [{"valor": None, "etiqueta": "Sin regla"}, {"valor": "cqu", "etiqueta": "ca, co, cu · que, qui"}, {"valor": "ggu", "etiqueta": "ga, go, gu · gue, gui"}, {"valor": "gue", "etiqueta": "güe, güi (pingüino, cigüeña)"},
                {"valor": "cz", "etiqueta": "za, zo, zu · ce, ci"}, {"valor": "gj", "etiqueta": "ge, gi · je, ji"}, {"valor": "r", "etiqueta": "r y rr"}, {"valor": "mpb", "etiqueta": "mp y mb"},
                {"valor": "brbl", "etiqueta": "br y bl"}, {"valor": "y", "etiqueta": "y al final (rey, hoy)"}]}]}


def opciones_l2(m):
    """Opciones del modelo (dict del catálogo) con las valores solo de 2.º añadidos (lista nueva; m no cambia)."""
    extra = OPCIONES_L2.get(m["id"])
    if not extra: return m["opciones"]
    def junta(o):
        nuevos = extra.get("valores", {}).get(o["id"], [])
        return {**o, "valores": [dict(v) for v in o["valores"]] + [dict(n) for n in nuevos]} if nuevos else o
    # `nuevas`: opciones enteras solo de 2.º (con `curso`), detrás de las de 1.º
    return [junta(o) if o["tipo"] == "opcion" else o for o in m["opciones"]] + [{**o, "valores": [dict(v) for v in o["valores"]]} for o in extra.get("nuevas", [])]

def _l2(bloque, familia, clave, nombre, desc, opciones, titulo, color, tam=None):
    """Un modelo nuevo de 2.º (sin rango; curso 2) en el formato de _l() de modelos_lengua.py."""
    from modelos_lengua import _l, AMBOS
    m = _l(bloque, familia, clave, nombre, desc, opciones, titulo, color, tam or AMBOS)
    m["curso"] = CURSO
    return m

MODELOS_LENGUA_2 = [   # ✨ nuevos de 2.º (lotes 2–7 de LENGUA_2.md)
    # Lote 2 · ortografía (bloque 6)
    _l2(6, "orto", "signos", "¿? y ¡!", "Frases con signos de interrogación y exclamación: rodear si es pregunta o exclamación, o escribir los signos que faltan.",
        [op("tarea", "Tarea", [(None, "Rodear si es pregunta o exclamación"), ("pregunta", "Escribir los signos de pregunta (¿ ?)"), ("exclama", "Escribir los signos de exclamación (¡ !)")])],
        "¿? Y ¡!", "rosa"),
    _l2(6, "orto", "clasifica", "Cada palabra en su caja", "Palabras con gue y güe, r y rr, br y bl, ca-co-cu y que-qui, ge-gi y je-ji: rodear la caja donde va cada una.",
        [op("pareja", "Cajas", [(None, "Una pareja al azar"), ("gue", "gue, gui · güe, güi"), ("r", "r · rr"), ("brbl", "br · bl"), ("cqu", "ca, co, cu · que, qui"), ("gj", "ge, gi · je, ji")])],
        "CADA PALABRA EN SU CAJA", "amarillo"),
    # Lote 3 · abecedario, diccionario y vocabulario (bloques 2 y 3)
    _l2(2, "palabra", "alfabetico", "Ordena por el abecedario", "Ordenar 4, 5 o 6 palabras como en el diccionario: por la primera letra o también por la segunda.",
        [op("nivel", "Fíjate en", [(None, "La primera letra"), (2, "La primera y la segunda letra")]), op("palabras", "Palabras", [(None, "4 palabras"), (5, "5 palabras"), (6, "6 palabras")])],
        "ORDENA POR EL ABECEDARIO", "azul"),
    _l2(2, "palabra", "diccionario", "¿Entre qué palabras va?", "Dos palabras guía de una página de diccionario: rodear las palabras que irían en esa página.",
        [], "¿ENTRE QUÉ PALABRAS VA?", "verde"),
    _l2(3, "palabra", "sinonimos", "Dicen lo mismo", "Palabras con el mismo significado (contento – alegre): unirlas o escribir una que diga lo mismo.",
        [op("tarea", "Tarea", [(None, "Unir"), ("escribe", "Escribir")])], "DICEN LO MISMO", "amarillo"),
    _l2(3, "palabra", "familia", "Familias de palabras", "Palabras de la misma familia (pan, panadero, panadería): rodear las de la familia o la que no lo es.",
        [op("tarea", "Tarea", [(None, "Rodear las de la familia"), ("intrusa", "Rodear la que no es de la familia")])], "FAMILIAS DE PALABRAS", "rosa"),
    _l2(3, "palabra", "compuesta", "Palabras compuestas", "Juntar dos palabras para formar una compuesta (saca + puntas = sacapuntas) o separar una compuesta.",
        [op("tarea", "Tarea", [(None, "Juntar las dos palabras"), ("separa", "Separar la palabra compuesta")])], "PALABRAS COMPUESTAS", "azul"),
    _l2(3, "palabra", "diminutivo", "Pequeño y grande", "Diminutivos con -ito y -ita (gato → gatito) y aumentativos con -azo y -aza (perro → perrazo).",
        [op("tarea", "Con", [(None, "-ito, -ita (pequeño)"), ("azo", "-azo, -aza (grande)")])], "PEQUEÑO Y GRANDE", "verde"),
    # Lote 4 · gramática (bloque 9, solo 2.º)
    _l2(9, "gram", "nombre", "Nombres comunes y propios", "Rodear los nombres de una fila de seis palabras (con verbos y adjetivos que no lo son), o decidir si cada nombre es común o propio.",
        [op("tarea", "Tarea", [(None, "Rodear los nombres"), ("clasifica", "Común o propio")])], "NOMBRES COMUNES Y PROPIOS", "amarillo"),
    _l2(9, "gram", "genero", "Masculino y femenino", "El niño → la ___: escribir el femenino (o el masculino) de cada palabra, con parejas regulares (león, leona) o distintas (caballo, yegua).",
        [op("pares", "Parejas", [(None, "Regulares (niño, niña)"), ("distintas", "Distintas (caballo, yegua)")]),
         op("sentido", "Escribir", [(None, "El femenino"), ("masculino", "El masculino")])], "MASCULINO Y FEMENINO", "rosa"),
    _l2(9, "gram", "adjetivo", "¿Cómo es?", "Rodear en una frase la palabra que dice cómo es, o elegir la forma del adjetivo que va bien con el nombre (la casa alta).",
        [op("tarea", "Tarea", [(None, "Rodear cómo es"), ("concuerda", "Elegir la que va bien (alto, alta, altos)")])], "¿CÓMO ES?", "azul"),
    _l2(9, "gram", "verbo", "Palabras que dicen acciones", "Rodear la acción en una frase, o completar con el verbo en pasado, presente o futuro (ayer comí, hoy como, mañana comeré).",
        [op("tarea", "Tarea", [(None, "Rodear la acción"), ("tiempo", "Ayer, hoy, mañana")]),
         op("respuesta", "En «Ayer, hoy, mañana»", [(None, "Elegir entre tres formas"), ("escribe", "Escribir la forma")])], "PALABRAS QUE DICEN ACCIONES", "verde"),
    _l2(9, "gram", "concordancia", "¿Cuál va bien?", "Rodear la que concuerda entre dos opciones: artículo y nombre (los gatos), nombre y adjetivo (perro blanco) o quién y qué hace (el niño corre).",
        [op("clase", "Concuerdan", [(None, "Mezclados"), ("articulo", "Artículo y nombre"), ("adjetivo", "Nombre y adjetivo"), ("verbo", "Quién y qué hace")])], "¿CUÁL VA BIEN?", "rosa"),
    # Lote 5 · frases (bloque 5; con pauta, como escritura.*: 4 mm por defecto en 2.º)
    _l2(5, "frase", "amplia", "Alarga la frase", "Una frase corta (El perro come.) y una o dos preguntas pista (¿Cómo es? ¿Dónde?): escribir la frase más larga en el renglón. Corrección abierta: en pantalla sale un ejemplo.",
        [op("pistas", "Pistas", [(None, "¿Cómo es?"), ("donde", "¿Dónde?"), ("cuando", "¿Cuándo?"), ("mezcla", "Mezcla (dos pistas: cómo es, qué, dónde, cuándo)")]), PAUTA],
        "ALARGA LA FRASE", "azul"),
    _l2(5, "frase", "pregunta", "Escribe la pregunta", "Se da la respuesta (Tengo siete años.) y se escribe la pregunta con ¿ ? en el renglón (¿Cuántos años tienes?), con o sin la palabra para empezar. Corrección abierta: en pantalla sale un ejemplo.",
        [op("ayuda", "Ayuda", [(None, "Con la palabra para empezar (¿Cuántos…)"), ("sin", "Sin ayuda")]), PAUTA],
        "ESCRIBE LA PREGUNTA", "rosa"),
    # Lote 6 · comprensión lectora (bloque 7; sin pictogramas)
    _l2(7, "lectura", "textos", "Textos de la vida diaria", "Una nota, una invitación, un cartel, un menú o una receta, con cuatro preguntas: elegir entre tres y verdadero o falso. Solo página completa.",
        [op("texto", "Texto", [(None, "Variado (uno al azar)"), ("nota", "Nota"), ("invitacion", "Invitación"), ("cartel", "Cartel"), ("menu", "Menú"), ("receta", "Receta")]), CASO_LETRA],
        "TEXTOS DE LA VIDA DIARIA", "verde", COMPLETA),
    # Lote 7 · escritura y caligrafía (bloque 8; con pauta de 4 mm por defecto)
    _l2(8, "escritura", "describe", "Describe", "Un recuadro para dibujar o pegar lo que se va a describir y un guion (¿Qué es? ¿Cómo es? ¿Qué tiene? ¿Qué hace?) con renglones de pauta. Corrección abierta. Solo página completa.",
        [op("preguntas", "Guion", [(None, "Cuatro preguntas (qué es, cómo es, qué tiene, qué hace)"), (2, "Dos preguntas (qué es, cómo es)")]), PAUTA],
        "DESCRIBE", "verde", COMPLETA),
    _l2(8, "escritura", "nota", "Nota, postal e invitación", "Tarjetas con sus datos (Para, Día, Lugar, De) y renglones para el mensaje: una nota, una postal con recuadro para el dibujo o una invitación. Corrección abierta.",
        [op("clase", "Tarjetas", [(None, "Variadas"), ("nota", "Notas"), ("postal", "Postales"), ("invitacion", "Invitaciones")]), PAUTA],
        "NOTA, POSTAL E INVITACIÓN", "azul"),
    _l2(8, "escritura", "cuento", "Mi cuento", "Tres partes (Había una vez…, Un día…, Al final…), cada una con un recuadro para la viñeta y renglones para escribirla. Corrección abierta. Solo página completa.",
        [PAUTA], "MI CUENTO", "rosa", COMPLETA),
]
NUEVOS_CON_PAUTA = {"frase.amplia", "frase.pregunta", "escritura.describe", "escritura.nota", "escritura.cuento"}   # modelos nuevos de 2.º con pauta: 4 mm por defecto (como escritura.* en 2.º)


def cursos_extra(m):
    """{"2": {...}} si el modelo de Lengua (dict del catálogo) también está en 2.º; {} si no."""
    if m["id"] in NUEVOS_CON_PAUTA: return {str(CURSO): {"rangos": [], "rango": None, "params": dict(PAUTA_2)}}
    if m.get("materia") != MATERIA or m["id"] not in EN_L2: return {}
    x = {"rangos": [], "rango": None}
    if EN_L2[m["id"]]: x["params"] = dict(EN_L2[m["id"]])
    return {str(CURSO): x}
