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


def _params_2(id_):
    """Valores por defecto del modelo en 2.º (los de 3.º parten de ellos)."""
    if id_ in L2.NUEVOS_CON_PAUTA: return dict(L2.PAUTA_2)
    return dict(L2.EN_L2.get(id_) or {})


def cursos_extra(m):
    """{"3": {...}} si el modelo de Lengua (dict del catálogo) también está en 3.º; {} si no."""
    if m.get("materia") != L2.MATERIA or m["id"] not in EN_L3: return {}
    p = _params_2(m["id"])
    if any(o["id"] == "pauta" for o in m["opciones"]): p.update(PAUTA_3)
    x = {"rangos": [], "rango": None}
    if p: x["params"] = p
    return {str(CURSO): x}
