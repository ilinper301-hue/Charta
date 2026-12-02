# Charta · Lengua de 2.º — Guion de tipología de fichas

> Guion **aprobado** por Iván (25-11-2026). **Decisiones**: el alumnado escribe en **imprenta** (la ligada sigue como opción); pauta **Lamela de 4 mm** por defecto; los **tiempos verbales** (ayer, hoy, mañana) entran en 2.º como opción de `gram.verbo`; el resto, a criterio de Claude.
> Base: los 47 modelos de Lengua 1.º (♻ / 🔧) + nuevos (✨). Currículo andaluz (Orden de 30-5-2023, **primer ciclo**): lectura comprensiva de textos breves, vocabulario (sinónimos, contrarios, familias, compuestas), orden alfabético, nombre, género y número, adjetivo y verbo (acción; pasado, presente y futuro), ortografía natural y reglas básicas, signos ¿? ¡!, escritura de textos cortos (descripción, nota, invitación, cuento).
> Se mantiene lo decidido en 1.º: Fredoka en las fichas, sin LOMLOE (solo dificultad, minutos y etiquetas), todo en el dispositivo, sin conexión ni tokens.

## Leyenda
Como en 1.º y en Matemáticas: **C / M** (completa / media), ♻ reutiliza, 🔧 amplía, ✨ nuevo, ⚙ se genera solo, 📚 banco fijo, ✍ pauta, 📦 recuadro «Pega aquí el dibujo». Nada necesita pictogramas.

## Opciones comunes de 2.º
- **Sin mapa de letras** (en 2.º están todas vistas). Las palabras de 2.º (`datos/lexico_2.tsv`) salen solas en 2.º; la dificultad se gradúa con la opción de siempre, «Tipo de sílabas».
- **Largo**: palabras de 1–5 sílabas; frases de 4–8 palabras.
- **Pauta** (✍): imprenta por defecto (Escolar ligada, opción); **4 mm** por defecto (5 y 3,5 mm, opciones).
- Comunes de Charta: C/M, «Cantidad» (más grandes / más ejercicios), variantes A/B, soluciones, B/N.

---

## Bloque 1 · Sonidos y sílabas (repaso)
- ♻ `fono.silabas`, `fono.larga`, `fono.quita`, `fono.rimas`: palabras de 2.º (hasta 5 sílabas).
- ♻ `silaba.separa`, `.ordena`, `.falta`, `.junta`: por defecto con trabadas y mixtas.
- ✨ `silaba.tonica` · **La sílaba que suena más fuerte** (C/M) ⚙: palabra separada en casillas; rodear la tónica (ya existe `tonica()` en `reglas.js`). Sin reglas de tilde (eso es de 3.º).
- ✨ `silaba.clasifica` · **¿Cuántas sílabas?** (C) ⚙: banco de palabras y cajas de 1, 2, 3 y 4 sílabas.

## Bloque 2 · Abecedario y diccionario
- 🔧 `letra.abecedario`: también «la que va entre…» y abecedario en mayúsculas.
- ✨ `palabra.alfabetico` · **Ordena por el abecedario** (C/M) ⚙: 4–6 palabras; nivel 1 por la primera letra, nivel 2 también por la segunda (casa, cama, cine).
- ✨ `palabra.diccionario` · **¿Entre qué palabras va?** (C/M) ⚙: dos palabras guía de una página de diccionario; rodear las que irían en esa página.

## Bloque 3 · Vocabulario
- ♻ `palabra.contrarios` (banco ampliado a 60 pares), `.intrusa`, `.clasifica`, `.sopa` (8–10 palabras, con diagonal).
- ✨ `palabra.sinonimos` · **Dicen lo mismo** (C/M) 📚: unir o escribir (contento – alegre). Banco de ≈ 50 pares.
- ✨ `palabra.familia` · **Familias de palabras** (C/M) 📚: rodear las de la misma familia (pan, panadero, panadería) o la intrusa.
- ✨ `palabra.compuesta` · **Palabras compuestas** (C/M) 📚: saca + puntas = sacapuntas, en los dos sentidos.
- ✨ `palabra.diminutivo` · **Pequeño y grande** (C/M) ⚙: -ito/-ita y -ón/-ona (perrito, perrazo); solo palabras de formación regular.

## Bloque 4 · Gramática
- 🔧 `palabra.articulo`: determinados e indeterminados mezclados; con plurales por defecto.
- 🔧 `palabra.plural`: -s, -es y -z → -ces (pez → peces).
- ✨ `gram.nombre` · **Nombres comunes y propios** (C/M) ⚙: rodear los nombres en una lista o frase; clasificar común/propio.
- ✨ `gram.genero` · **Masculino y femenino** (C/M) ⚙: el niño → la niña, el león → la leona; opción con parejas distintas (caballo – yegua) 📚.
- ✨ `gram.adjetivo` · **¿Cómo es?** (C/M) ⚙: rodear la palabra que dice cómo es; o completar con un adjetivo que concuerde (la casa ___: alto · alta · altos).
- ✨ `gram.verbo` · **Palabras que dicen acciones** (C/M) ⚙: rodear la acción; con la opción «Ayer, hoy, mañana», escribir o elegir el verbo (ayer **comí**, hoy **como**, mañana **comeré**). Solo verbos regulares y los irregulares más usados, contra una tabla hecha a mano.
- ✨ `gram.concordancia` · **¿Cuál va bien?** (C/M) ⚙: los gato / los gatos; el niño corren / corre.

## Bloque 5 · Ortografía
- 🔧 `orto.elige` · reglas de 2.º (una por ficha o mezcladas):
  ca-co-cu / que-qui · ga-go-gu / gue-gui · **güe-güi** · za-zo-zu / ce-ci · r / rr (y r tras n, l, s: honra) · m antes de p y b · **br / bl** · **y al final** (rey, hoy) · **h** inicial (hue-, hie-) 📚 · ge-gi / je-ji (solo palabras del banco, sin regla).
- 🔧 `orto.mayuscula`: también al empezar después de punto.
- ✨ `orto.signos` · **¿? y ¡!** (C/M) ⚙: poner los signos que faltan; o rodear si es pregunta o exclamación.
- ✨ `orto.clasifica` · **Cada palabra en su caja** (C) ⚙: cajas por regla (gue/gui · güe/güi; r/rr…).

## Bloque 6 · Frases
- ♻ `frase.ordena` (4–7 palabras), `.separa`, `.completa`, `.verdad`, `.puntua` (dos frases seguidas: punto y mayúscula).
- ✨ `frase.amplia` · **Alarga la frase** (C/M) ⚙ ✍: «El perro come.» + ¿cómo es? ¿dónde? → renglón para escribirla. Corrección abierta (ejemplo en pantalla).
- ✨ `frase.pregunta` · **Escribe la pregunta** (C/M) ⚙ ✍: respuesta dada («Tengo siete años») → la pregunta, con ¿?.

## Bloque 7 · Comprensión lectora
- 🔧 `lectura.texto`: niveles 3–5 (6–12 frases, dos personajes, lugar y tiempo); preguntas literales, de **verdadero o falso** y una sencilla de deducir («¿Por qué…?» con tres opciones); opción **«Elige el título»**.
- ✨ `lectura.textos` · **Textos de la vida diaria** (C) ⚙: nota, invitación, receta, cartel y menú hechos con plantillas, con preguntas («¿Qué día es la fiesta?»).
- 🔧 `lectura.ordena`: 4–5 frases (banco ampliado).
- 🔧 `lectura.instrucciones`: dos órdenes en cada frase y posiciones (encima, a la izquierda de…).
- 🔧 `lectura.fluidez`: también un texto corto con el recuento de palabras al final de cada línea.
- ♻ `lectura.adivinanza` con banco nuevo de 2.º 📚.

## Bloque 8 · Escritura y caligrafía ✍
- 🔧 `escritura.palabras`, `.frase`: frases más largas; ✨ opción **«Copia el texto»** (3–4 frases).
- 🔧 `escritura.dictado`: frases con la regla de ortografía elegida (lista solo en pantalla).
- ♻ `escritura.letra` (mayúsculas y ligada), `.libre`, `.ordena`.
- ✨ `escritura.describe` · **Describe** (C) ✍ 📦: recuadro de dibujo y guion (¿Qué es? ¿Cómo es? ¿Qué tiene? ¿Qué hace?) con renglones.
- ✨ `escritura.nota` · **Nota, postal e invitación** (C/M) ✍: plantilla con huecos (Para, De, Día, Lugar, Mensaje).
- ✨ `escritura.cuento` · **Mi cuento** (C) ✍ 📦: tres viñetas vacías con «Había una vez…», «Un día…», «Al final…» y renglones.

Fuera de 2.º (iniciación a la lectoescritura, solo 1.º): `letra.busca`, `.enpalabras`, `.vocales`, `.parejas`, `silaba.tabla`, `fono.inicial`, `.posicion`, `palabra.cuenta`, `.dibuja`, `escritura.trazos`.

**Total**: ≈ 58 modelos en 2.º (35 de 1.º reutilizados o ampliados y 23 nuevos).

---

## Cómo encaja en la app
- Lengua tiene cursos como Matemáticas: `motor/modelos_lengua_2.py` con `EN_L2` (id de 1.º → valores por defecto en 2.º) → `cursos: {"2": {rangos: [], rango: null, params}}` en el catálogo; `porDefecto()` aplica `params`. Nuevos en `MODELOS_LENGUA_2`.
- **Léxico de 2.º**: `datos/lexico_2.tsv` (palabras nuevas, con las difíciles: gue, güe, ce/ci, ge/je, br/bl, h, y final, x…), en `lexico.js` con `n: 2`. `buscar()` solo las da con `conCurso(2)` (`vistas.js`; `generar()` lo pone con el curso de cada actividad). Lo redacta Sonnet; Iván lo revisa. Bancos nuevos (sinónimos, familias, compuestas, femeninos irregulares, verbos conjugados) en sus lotes.
- Familia nueva `gram.*`; el resto cabe en las de 1.º.
- Invariantes nuevas: orden alfabético correcto, concordancia, una sola respuesta válida por hueco, verbos conjugados contra una tabla hecha a mano.

## Lotes
- [x] 0. Catálogo de Lengua por curso, léxico de 2.º, pauta 4 mm y sin mapa de letras (25-11-2026).
- [x] 1–7. Hechos del 25-11 al 1-12-2026 (detalle en ESTADO.md y HISTORIAL.md). **Lengua 2.º completa.**
