"""Charta · Lengua de 3.º (ver LENGUA_3.md, en los documentos del proyecto de Claude).

Como Lengua 2.º (modelos_lengua_2.py): los modelos de 1.º y 2.º que sirven en 3.º no cambian de id; tools/catalogo.py les
añade `cursos: {"3": {"rangos": [], "rango": None, "params": {...}}}`. Los nuevos de 3.º (✨) irán en MODELOS_LENGUA_3 con curso 3.
Decisiones de Iván (1-12-2026): pauta Lamela también en 3.º (3,5 mm por defecto); sujeto y predicado en 3.º; tildes, todas las reglas generales.
En 3.º no hay mapa de letras (esLengua1) y buscar() da también las palabras de datos/lexico_3.tsv (n: 3).
"""

import modelos_lengua_2 as L2

CURSO = 3
PAUTA_3 = {"pauta": 3.5}

# Lote 0: modelos de 1.º y 2.º que siguen en 3.º, con los valores por defecto de 2.º (frases de 4 a 8 palabras, sílabas mixtas…)
# y la pauta de 3,5 mm. Fuera (ya superados, LENGUA_3.md): fono.silabas, .larga, .quita, silaba.ordena, .falta, .junta,
# palabra.letras, .diminutivo, frase.separa, letra.abecedario, letra.falta, escritura.letra, escritura.palabras
# (y los de iniciación de 1.º, fuera desde 2.º).
EN_L3 = (
    "silaba.separa", "fono.rimas",
    "palabra.alfabetico", "palabra.diccionario", "palabra.sinonimos", "palabra.contrarios", "palabra.familia", "palabra.compuesta",
    "palabra.clasifica", "palabra.intrusa", "palabra.sopa", "palabra.articulo", "palabra.plural",
    "gram.nombre", "gram.genero", "gram.adjetivo", "gram.verbo", "gram.concordancia",
    "orto.elige", "orto.clasifica", "orto.mayuscula", "orto.signos",
    "frase.ordena", "frase.completa", "frase.verdad", "frase.amplia", "frase.pregunta", "frase.puntua",
    "lectura.texto", "lectura.textos", "lectura.ordena", "lectura.instrucciones", "lectura.fluidez", "lectura.adivinanza",
    "escritura.frase", "escritura.dictado", "escritura.libre", "escritura.ordena", "escritura.describe", "escritura.nota", "escritura.cuento",
)


# Lote 1 · ♻ con las opciones de 3.º: valores por defecto propios de 3.º (sobre los de 2.º): frases de 5 a 10 palabras (`v3`),
# sopa de 10 palabras con diagonal e historias de 5 frases.
PARAMS_3 = {
    **{i: {"palabras": "v3"} for i in ("frase.ordena", "frase.completa", "frase.puntua", "escritura.frase")},
    "palabra.sopa": {"palabras": 10},
    "lectura.ordena": {"frases": 5},
    "palabra.diccionario": {"guias": "parecidas"},   # lote 4: en 3.º las dos palabras guía empiezan igual (misma 1.ª y 2.ª letra)
}

# Opciones y valores solo de 3.º (`curso: 3`: ficha.js visible() = «desde ese curso», así que los de `curso: 2` también se ven en 3.º).
def _v(valor, etiqueta): return {"valor": valor, "etiqueta": etiqueta, "curso": CURSO}
OPCIONES_L3 = {
    "frase.ordena": {"valores": {"palabras": [_v("v3", "Variadas (5 a 9)"), _v(8, "8 palabras"), _v(9, "9 palabras")]}},
    **{i: {"valores": {"palabras": [_v("v3", "Variadas (5 a 10)"), _v(9, "9 palabras"), _v(10, "10 palabras")]}} for i in ("frase.completa", "escritura.frase")},
    "frase.puntua": {"valores": {"palabras": [_v("v3", "Variadas (5 a 10)"), _v(9, "9 palabras"), _v(10, "10 palabras")], "falta": [
        _v("coma", "Las comas de una enumeración (pan, leche y huevos)"), _v("dospuntos", "Dos puntos antes de una enumeración (Tengo tres mascotas: un perro, un gato y un pez)")]}},
    "palabra.sopa": {"valores": {"palabras": [_v(12, "12 palabras")]}},
}
# Lote 4 · vocabulario (bloques 2 y 3): nivel 3 del abecedario, diccionario con guías parecidas y «¿Antes, entre o después?», campo semántico en palabra.clasifica
OPCIONES_L3["palabra.alfabetico"] = {"valores": {"nivel": [_v(3, "Hasta la tercera letra (cama, cara, casa)")]}}
OPCIONES_L3["palabra.diccionario"] = {"nuevas": [
    {"id": "tarea", "tipo": "opcion", "etiqueta": "Tarea", "defecto": None, "curso": CURSO, "valores": [
        {"valor": None, "etiqueta": "Rodear las palabras que van en la página"}, _v("situa", "¿Va antes, entre o después de las dos guías?")]},
    {"id": "guias", "tipo": "opcion", "etiqueta": "Palabras guía", "defecto": None, "curso": CURSO, "valores": [
        {"valor": None, "etiqueta": "Cualquiera (de letras distintas)"}, _v("parecidas", "Parecidas (misma primera y segunda letra)")]}]}
OPCIONES_L3["palabra.clasifica"] = {"nuevas": [
    {"id": "tarea", "tipo": "opcion", "etiqueta": "Tarea", "defecto": None, "curso": CURSO, "valores": [
        {"valor": None, "etiqueta": "Escribir cada palabra en su caja"}, _v("campo", "Campo semántico: rodear las del campo y escribir la intrusa")]}]}
# Lote 3 · ortografía (bloque 6): reglas nuevas de 3.º en orto.elige y escritura.dictado (mismos ids de regla), parejas de orto.clasifica y tareas de orto.mayuscula
REGLAS_3 = [("aba", "-aba (cantaba, jugaba)"), ("bir", "-bir (escribir, subir)"), ("nv", "nv (enviar, invierno)"), ("gerg", "-ger, -gir (coger, elegir)"),
            ("aje", "-aje (viaje, garaje)"), ("hum", "h de hum- (humo, humano)"), ("illo", "-illo, -illa (cuchillo, ardilla)"), ("dz", "d o z al final (verdad, nariz)")]
OPCIONES_L3["orto.elige"] = {"valores": {"regla": [_v(k, e) for k, e in REGLAS_3]}}
OPCIONES_L3["escritura.dictado"] = {"valores": {"regla": [_v(k, e) for k, e in REGLAS_3]}}
OPCIONES_L3["orto.clasifica"] = {"valores": {"pareja": [_v("dz", "d final · z final"), _v("gj3", "-ger, -gir · -aje"), _v("bv", "-bir, -aba · -vir")]}}
OPCIONES_L3["orto.mayuscula"] = {"valores": {
    "tarea": [_v("titulo", "Rodear las mayúsculas de un título (la primera palabra y los nombres propios)")],
    "nombres": [_v("lugares3", "De lugares de España y Andalucía (ríos, sierras, provincias, mares)")]}}


# Lote 5 · gramática (bloque 9): tareas nuevas de 3.º en los gram.* de 2.º, plurales en -ces y los que no cambian, y tres modelos nuevos (determinantes, pronombres, sujeto y predicado)
def _nueva(id_, etiqueta, valores):
    """Opción entera solo de 3.º: valores = [(valor, etiqueta)…], el primero es el de por defecto (None)."""
    return {"id": id_, "tipo": "opcion", "etiqueta": etiqueta, "defecto": None, "curso": CURSO, "valores": [{"valor": v, "etiqueta": e} for v, e in valores]}
OPCIONES_L3["gram.nombre"] = {"valores": {"tarea": [_v("colectivo", "Individual y colectivo (abeja, enjambre)")]}, "nuevas": [
    _nueva("respuesta", "En «Individual y colectivo»", [(None, "Unir"), ("elige", "Rodear entre tres")])]}
OPCIONES_L3["gram.genero"] = {"nuevas": [
    _nueva("tarea", "Tarea", [(None, "Masculino y femenino"), ("numero", "Singular y plural (el lápiz, los lápices)")]),
    _nueva("plurales", "Plurales (en «Singular y plural»)", [(None, "Variados: -s, -es, -ces y los que no cambian"), ("ses", "Solo -s y -es"), ("z", "Solo -z → -ces (lápiz, lápices)"), ("igual", "Solo los que no cambian (el lunes, los lunes)")])]}
OPCIONES_L3["palabra.plural"] = {"valores": {"plural": [_v("z", "Solo -z → -ces (lápiz, lápices; pez, peces)"), _v("igual", "Los que no cambian (lunes, paraguas)")]}}
OPCIONES_L3["gram.adjetivo"] = {"valores": {"tarea": [_v("larga", "Rodear en frases más largas"), _v("une", "Unir el nombre con el adjetivo que concuerda"), _v("escribe", "Escribir la forma del adjetivo (género y número)")]}}
OPCIONES_L3["gram.verbo"] = {"valores": {"tarea": [_v("infinitivo", "Rodear los infinitivos (-ar, -er, -ir)"), _v("conjugacion", "Conjugación: 1.ª, 2.ª o 3.ª"), _v("persona", "Persona y número de una forma verbal")]}, "nuevas": [
    _nueva("personas", "En «Ayer, hoy, mañana»", [(None, "Solo yo"), ("todas", "Todas las personas (yo, tú, él, nosotros, vosotros, ellos)")])]}


# Lote 6 · oraciones y puntuación (bloques 5 y 6): `falta` nuevo de frase.puntua (arriba) y tres modelos nuevos; frase.negativa lleva pauta (3,5 mm por defecto en 3.º, como los de EN_L3 con pauta)
NUEVOS_CON_PAUTA_3 = {"frase.negativa"}

# Lote 7b · textos de la vida diaria de 3.º: noticia, carta, horario y folleto (el «variado» de 3.º los incluye)
# Lote 7 · lectura.texto: niveles 6 y 7 (textos en párrafos; con «Variadas», también vocabulario en contexto e idea principal)
OPCIONES_L3["lectura.texto"] = {"valores": {"nivel": [{**_v(6, "Nivel 6 · diez frases en dos párrafos"), "tamanos": ["completa"]}, {**_v(7, "Nivel 7 · doce frases en tres párrafos"), "tamanos": ["completa"]}]}}
OPCIONES_L3["lectura.textos"] = {"valores": {"texto": [_v("noticia", "Noticia"), _v("carta", "Carta"), _v("horario", "Horario"), _v("folleto", "Folleto")]}}


def opciones_l3(m):
    """Opciones del modelo (dict del catálogo, ya con las de 2.º) con los valores solo de 3.º añadidos (lista nueva; m no cambia)."""
    extra = OPCIONES_L3.get(m["id"])
    if not extra: return m["opciones"]
    def junta(o):
        nuevos = extra.get("valores", {}).get(o["id"], [])
        return {**o, "valores": [dict(v) for v in o["valores"]] + [dict(n) for n in nuevos]} if nuevos else o
    return [junta(o) if o["tipo"] == "opcion" else o for o in m["opciones"]] + [{**n, "valores": [dict(v) for v in n["valores"]]} for n in extra.get("nuevas", [])]   # `nuevas`: opciones enteras solo de 3.º


def _params_2(id_):
    """Valores por defecto del modelo en 2.º (los de 3.º parten de ellos)."""
    if id_ in L2.NUEVOS_CON_PAUTA: return dict(L2.PAUTA_2)
    return dict(L2.EN_L2.get(id_) or {})


def cursos_extra(m):
    """{"3": {...}} si el modelo de Lengua (dict del catálogo) también está en 3.º; {} si no."""
    if m["id"] in NUEVOS_CON_PAUTA_3: return {str(CURSO): {"rangos": [], "rango": None, "params": dict(PAUTA_3)}}
    if m.get("materia") != L2.MATERIA or m["id"] not in EN_L3: return {}
    p = _params_2(m["id"])
    p.update(PARAMS_3.get(m["id"], {}))
    if any(o["id"] == "pauta" for o in m["opciones"]): p.update(PAUTA_3)
    x = {"rangos": [], "rango": None}
    if p: x["params"] = p
    return {str(CURSO): x}


def _l3(bloque, familia, clave, nombre, desc, opciones, titulo, color, tam=None):
    """Un modelo nuevo de 3.º (sin rango; curso 3) en el formato de _l() de modelos_lengua.py."""
    from modelos_lengua import _l, AMBOS
    m = _l(bloque, familia, clave, nombre, desc, opciones, titulo, color, tam or AMBOS)
    m["curso"] = CURSO
    return m


from modelos_lengua import op, PAUTA, COMPLETA

_PALABRAS_TILDE = op("palabras", "Palabras", [(None, "Con y sin tilde"), ("sin", "Solo sin tilde (más difícil)")])

MODELOS_LENGUA_3 = [   # ✨ nuevos de 3.º (lotes 2–8 de LENGUA_3.md)
    # Lote 2 · sílabas y acentuación (bloque 3 «Sílabas» y bloque 6 «Ortografía»)
    _l3(3, "silaba", "tonica", "La sílaba que suena más fuerte", "Rodear en cada palabra la sílaba tónica, ya separada en sílabas o después de separarla en casillas.",
        [op("modo", "Cómo", [(None, "Rodear la sílaba (ya separada)"), ("separa", "Separar en casillas y rodear la que suena más fuerte")]), _PALABRAS_TILDE],
        "LA SÍLABA QUE SUENA MÁS FUERTE", "amarillo"),
    _l3(3, "silaba", "clasifica", "Agudas, llanas y esdrújulas", "Rodear si cada palabra es aguda, llana o esdrújula, o cuántas sílabas tiene (de 1 a 4).",
        [op("tarea", "Tarea", [(None, "Aguda, llana o esdrújula"), ("silabas", "¿Cuántas sílabas tiene? (1 a 4)")]), _PALABRAS_TILDE],
        "AGUDAS, LLANAS Y ESDRÚJULAS", "azul"),
    _l3(6, "orto", "tilde", "¿Lleva tilde?", "Nombres escritos sin tilde: escribirlos bien (o poner la tilde encima) y rodear si son agudos, llanos o esdrújulos. Reglas generales; sin hiatos ni tilde diacrítica.",
        [op("tarea", "Tarea", [(None, "Escribir la palabra bien"), ("pon", "Poner la tilde encima")]),
         op("clase", "Palabras", [(None, "Mezcladas"), ("aguda", "Solo agudas"), ("llana", "Solo llanas"), ("esdrujula", "Solo esdrújulas")])],
        "¿LLEVA TILDE?", "rosa"),
    # Lote 4 · vocabulario (bloque 3, el de sinónimos y familias)
    _l3(3, "palabra", "prefijos", "Prefijos y sufijos", "Palabras con prefijo (des-, in-/im-, re-, pre-, sub-) o sufijo (-ero/-era, -ería, -dor/-dora, -oso/-osa, -al): formar la palabra (des- + hacer) o rodear la parte añadida.",
        [op("tarea", "Tarea", [(None, "Formar la palabra (escribirla)"), ("rodea", "Rodear la parte añadida")]),
         op("afijo", "Prefijos y sufijos", [(None, "Variados (prefijos y sufijos)"), ("prefijos", "Solo prefijos"), ("sufijos", "Solo sufijos"), ("des", "des- (deshacer)"), ("in", "in-, im- (inútil, imposible)"),
                                           ("re", "re- (rehacer)"), ("pre", "pre- (prever)"), ("sub", "sub- (submarino)"), ("ero", "-ero, -era (zapatero)"), ("eria", "-ería (zapatería)"),
                                           ("dor", "-dor, -dora (jugador)"), ("oso", "-oso, -osa (miedoso)"), ("al", "-al (central)")])],
        "PREFIJOS Y SUFIJOS", "amarillo"),
    _l3(3, "palabra", "polisemia", "Una palabra, varios significados", "Palabras con más de un significado (banco, hoja, gato…): unir cada frase corta con su significado o elegir el que va en la frase.",
        [op("tarea", "Tarea", [(None, "Unir cada frase con su significado"), ("elige", "Elegir el significado de la frase")]),
         op("significados", "Significados de cada palabra (al unir)", [(None, "2 significados"), (3, "3 significados (más difícil)")])],
        "UNA PALABRA, VARIOS SIGNIFICADOS", "azul"),
    _l3(3, "palabra", "hechas", "Frases hechas y refranes", "Unir cada frase hecha (estar en las nubes) o refrán popular con lo que quiere decir (estar distraído).",
        [op("tipo", "Qué se une", [(None, "Frases hechas y refranes"), ("frases", "Solo frases hechas"), ("refranes", "Solo refranes")])],
        "FRASES HECHAS Y REFRANES", "rosa"),
    # Lote 5 · gramática (bloque 9)
    _l3(9, "gram", "determinante", "Determinantes", "Artículos, demostrativos (este, ese, aquel) y posesivos (mi, tu, su, nuestro…): rodearlos en una frase, decir de qué clase son o elegir el que concuerda con el nombre (esta casa).",
        [op("tarea", "Tarea", [(None, "Rodear los determinantes"), ("clasifica", "Artículo, demostrativo o posesivo"), ("completa", "Elegir el que va bien (___ casa)")]),
         op("clase", "Al rodear", [(None, "Todos los determinantes"), ("articulo", "Solo los artículos"), ("demostrativo", "Solo los demostrativos"), ("posesivo", "Solo los posesivos")]),
         op("opciones", "Al elegir", [(None, "Entre tres opciones"), (2, "Entre dos opciones")])],
        "DETERMINANTES", "amarillo"),
    _l3(9, "gram", "pronombre", "Los pronombres personales", "Cambiar el nombre por el pronombre (Ana y Luis juegan → Ellos juegan), escribiéndolo o eligiéndolo, o rodear los pronombres personales de una frase.",
        [op("tarea", "Tarea", [(None, "Cambiar el nombre por el pronombre"), ("rodea", "Rodear los pronombres de la frase")]),
         op("respuesta", "Al cambiar el nombre", [(None, "Escribir el pronombre"), ("elige", "Elegir entre tres")])],
        "LOS PRONOMBRES PERSONALES", "azul"),
    _l3(9, "gram", "oracion", "Sujeto y predicado", "Oraciones simples con sujeto expreso: rodear el sujeto, rodear el predicado, o rodear el sujeto y subrayar el predicado; con el sujeto delante o detrás y la pregunta «¿Quién…?» como pista.",
        [op("tarea", "Tarea", [(None, "Rodear el sujeto"), ("predicado", "Rodear el predicado"), ("ambos", "Rodear el sujeto y subrayar el predicado")]),
         op("orden", "Dónde va el sujeto", [(None, "Delante (El perro ladra)"), ("detras", "Detrás (Ayer llegó mi tía)"), ("mezcla", "Mezcladas")]),
         op("pista", "Pista", [(None, "Sin pista"), ("quien", "Con la pregunta ¿Quién…? en gris")])],
        "SUJETO Y PREDICADO", "verde"),
    # Lote 6 · oraciones y puntuación (bloque 5 «Frases» y bloque 6 «Ortografía»)
    _l3(5, "frase", "tipos", "¿Qué dice la oración?", "Rodear qué clase de oración es (enunciativa, interrogativa o exclamativa; o afirmativa y negativa por separado) o escribir los signos que faltan (¿ ?, ¡ ! o el punto).",
        [op("tarea", "Tarea", [(None, "Rodear qué clase de oración es"), ("signos", "Escribir los signos (¿? ¡! o punto)")]),
         op("clases", "Clases", [(None, "Enunciativa, interrogativa o exclamativa"), ("cuatro", "Afirmativa, negativa, interrogativa o exclamativa")])],
        "¿QUÉ DICE LA ORACIÓN?", "amarillo"),
    _l3(5, "frase", "negativa", "Dilo al revés", "Una frase (Hoy llueve) y un renglón de pauta para escribirla al revés (Hoy no llueve): de afirmativa a negativa, de negativa a afirmativa o mezcladas con pista.",
        [op("sentido", "Sentido", [(None, "De afirmativa a negativa (Hoy llueve → Hoy no llueve)"), ("afirma", "De negativa a afirmativa"), ("mezcla", "Mezcladas (con pista: Niégala / Afírmala)")]), PAUTA],
        "DILO AL REVÉS", "verde"),
    _l3(6, "orto", "dialogo", "La raya del diálogo", "Un diálogo corto entre dos personajes con líneas del narrador: poner la raya (—) en las intervenciones o rodear quién habla en cada línea. Solo página completa.",
        [op("tarea", "Tarea", [(None, "Poner la raya (—) en cada intervención"), ("quien", "Rodear quién habla")])],
        "LA RAYA DEL DIÁLOGO", "azul", COMPLETA),
    # Lote 7 · comprensión lectora (bloque 7)
    _l3(7, "lectura", "poema", "Leo un poema", "Un poema (de autores en dominio público, con su nombre al pie, o inventado) y cinco preguntas: lo que dice, versos, estrofas, rima y autor. Solo página completa.",
        [op("poema", "Poema", [(None, "Cualquiera"), ("autores", "De autores (Machado, Lorca, Bécquer, Rubén Darío)"), ("inventados", "Inventados"),
                                 ("recuerdo", "Recuerdo infantil (Machado)"), ("primavera", "La primavera besaba (Machado)"), ("caminante", "Caminante, no hay camino (Machado)"),
                                 ("cancion-tonta", "Canción tonta (Lorca)"), ("lagarto", "El lagarto está llorando (Lorca)"), ("rima7", "Rima VII (Bécquer)"), ("margarita", "A Margarita Debayle (Rubén Darío)"),
                                 ("caracol", "El caracol"), ("luna-pozo", "La luna en el pozo"), ("mochila", "Mi mochila"), ("viento", "El viento"), ("gata", "La gata Mora"),
                                 ("huerto", "El huerto del abuelo"), ("reloj", "El reloj de la cocina"), ("lluvia", "La lluvia")]),
         op("preguntas", "Preguntas", [(None, "Variadas (contenido y forma)"), ("contenido", "Solo sobre lo que dice"), ("forma", "Solo versos, estrofas, rima y autor")])],
        "LEO UN POEMA", "rosa", COMPLETA),
    _l3(7, "lectura", "teatro", "Leo teatro", "Una escena corta inventada con tres personajes y acotaciones entre paréntesis, y cinco preguntas: dónde ocurre, quién dice cada cosa, qué hacen y verdadero o falso. Solo página completa.",
        [op("escena", "Escena", [(None, "Cualquiera"), ("regalo", "El regalo de la abuela"), ("perro", "El perro perdido"), ("ratones", "La cena de los ratones"), ("clase", "La golondrina"),
                                 ("tesoro", "El tesoro de la playa"), ("girasol", "El girasol que habla"), ("panaderia", "En la panadería"), ("tormenta", "La noche de la tormenta"),
                                 ("partido", "El partido del recreo"), ("carrera", "La liebre y la tortuga")])],
        "LEO TEATRO", "verde", COMPLETA),
]
