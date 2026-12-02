# Charta · Lengua de 3.º — Guion de tipología de fichas

> Guion **aprobado** por Iván (1-12-2026). **Decisiones**: pauta **Lamela** también en 3.º (**3,5 mm** por defecto; 4 mm, opción); **sujeto y predicado** entra en 3.º; **tildes**: las reglas generales completas (agudas, llanas y esdrújulas); **poemas** de autores en dominio público en España (con el nombre al pie) más otros inventados; **teatro** inventado.
> Base: los modelos de Lengua 2.º (♻ / 🔧) + nuevos (✨). Currículo andaluz (Orden de 30-5-2023, **segundo ciclo**): sílaba tónica y acentuación, diccionario, sinónimos, contrarios, prefijos y sufijos, polisemia y frases hechas; nombre (individual y colectivo), determinantes, pronombres personales, adjetivo, verbo (persona, número y tiempo); tipos de oración, sujeto y predicado; ortografía (b/v, g/j, h, -z/-ces, -d/-z final) y puntuación (coma, dos puntos, raya del diálogo); textos narrativos, descriptivos, instructivos, informativos (noticia, carta), poesía y teatro breve.
> Se mantiene lo decidido en 1.º y 2.º: Fredoka en las fichas, sin LOMLOE (solo dificultad, minutos y etiquetas), todo en el dispositivo, sin conexión ni tokens, imprenta por defecto.

## Leyenda
**C / M** (completa / media), ♻ reutiliza, 🔧 amplía, ✨ nuevo, ⚙ se genera solo, 📚 banco fijo hecho a mano, ✍ pauta, 📦 recuadro «Pega aquí el dibujo». Nada necesita pictogramas.

## Opciones comunes de 3.º
- **Léxico de 3.º** (`datos/lexico_3.tsv`, `n: 3`): palabras más abstractas, esdrújulas, y las de las reglas nuevas (-bir, nv, -ger, -aje, h, -illo, -d/-z final). Sale solo desde 3.º, como el de 2.º.
- **Largo**: palabras de 1–6 sílabas; frases de 5–12 palabras; textos de 2–3 párrafos.
- **Pauta** (✍): Lamela de **3,5 mm** por defecto (4 mm, opción); imprenta por defecto (Escolar ligada, opción).
- Comunes de Charta: C/M, «Cantidad», variantes A/B, soluciones, B/N.

---

## Bloque 1 · Sílabas y acentuación
- ♻ `silaba.separa` con diptongos (sin hiatos por defecto; opción «con hiatos»: ma-íz, po-e-ta).
- ✨ `silaba.tonica` · **La sílaba que suena más fuerte** (C/M) ⚙: palabra en casillas; rodear la tónica (`tonica()` ya está en `reglas.js`). Estaba en el guion de 2.º y no se hizo.
- ✨ `silaba.clasifica` · **Agudas, llanas y esdrújulas** (C/M) ⚙: cajas por tipo (`acentuacion()` ya existe); opción «¿Cuántas sílabas?» (1–4), lo que quedó de 2.º.
- ✨ `orto.tilde` · **¿Lleva tilde?** (C/M) ⚙: reglas generales completas. Palabras escritas sin tilde; ponerla si hace falta y decir por qué (aguda en n, s o vocal; llana en otra; esdrújula siempre). Sin diptongos rotos (raíz, baúl) ni tilde diacrítica.

## Bloque 2 · Diccionario y vocabulario
- 🔧 `palabra.alfabetico`: nivel 3 (hasta la tercera letra: casa, caso, cama).
- 🔧 `palabra.diccionario`: palabras guía más parecidas; opción «¿Antes, entre o después?».
- 🔧 `palabra.sinonimos`, `.contrarios`, `.familia`, `.compuesta`: bancos de 3.º (+ contrarios con in-, des-: feliz – infeliz).
- ✨ `palabra.prefijos` · **Prefijos y sufijos** (C/M) 📚: des-, in-/im-, re-, pre-, sub-; -ero/-era, -ería, -dor/-dora, -oso/-osa, -al. Formar la palabra o rodear la parte añadida.
- ✨ `palabra.polisemia` · **Una palabra, varios significados** (C/M) 📚: banco (banco, hoja, gato, vela…): unir cada frase con su significado.
- ✨ `palabra.hechas` · **Frases hechas y refranes** (C/M) 📚: unir con lo que quieren decir («estar en las nubes» → estar distraído). Refranes populares (sin autor).
- 🔧 `palabra.clasifica`: «Campo semántico» (rodear las que son del campo y la intrusa).

## Bloque 3 · Gramática
- 🔧 `gram.nombre`: también **individual y colectivo** (abeja – enjambre) 📚.
- 🔧 `gram.genero` y `palabra.plural` (-z → -ces; las que no cambian: el lunes – los lunes).
- 🔧 `gram.adjetivo`: rodear los adjetivos de una frase; unir nombre y adjetivo; concordancia en género y número.
- ✨ `gram.determinante` · **Determinantes** (C/M) ⚙: artículos, demostrativos (este, ese, aquel…) y posesivos (mi, tu, su…); rodearlos, clasificarlos o completar el hueco.
- ✨ `gram.pronombre` · **Los pronombres personales** (C/M) ⚙: cambiar el nombre por el pronombre (Ana y Luis juegan → Ellos juegan) o rodearlos.
- 🔧 `gram.verbo`: **infinitivo y conjugación** (1.ª -ar, 2.ª -er, 3.ª -ir); **persona y número** (yo, tú, él… con todas las personas); presente, pasado (pretérito perfecto simple) y futuro, contra la tabla hecha a mano (ampliada a todas las personas).
- ♻ `gram.concordancia`.
- ✨ `gram.oracion` · **Sujeto y predicado** (C/M) ⚙: rodear el sujeto o subrayar el predicado en oraciones simples; por defecto el sujeto delante; opción «sujeto detrás» (Ayer llegó mi tía) y «¿Quién…?» como pista en gris.

## Bloque 4 · Ortografía
- 🔧 `orto.elige` · reglas de 3.º (una por ficha o mezcladas), además de las de 2.º:
  **-aba, -abas…** (cantaba) · **-bir** (escribir; salvo hervir, servir, vivir) · **nv** (enviar, invierno) · **-ger, -gir** (coger, elegir; salvo tejer, crujir) · **-aje** (viaje, garaje) · **h** (hum-, hie-, hue-) 📚 · **-illo, -illa** · **-d / -z final** (verdad – verdades, nariz – narices).
- 🔧 `orto.clasifica`: cajas con las reglas nuevas (b/v, g/j, d/z final).
- 🔧 `orto.mayuscula`: nombres propios de lugares, títulos y después de punto.
- 🔧 `escritura.dictado`: con las reglas de 3.º.

## Bloque 5 · Oraciones y puntuación
- ♻ `frase.ordena` (5–9 palabras), `.completa`, `.verdad`, `.amplia`, `.pregunta`.
- 🔧 `frase.puntua`: **coma en las enumeraciones** (Compré pan, leche y huevos) y **dos puntos** antes de una enumeración.
- ✨ `frase.tipos` · **¿Qué dice la oración?** (C/M) ⚙: enunciativa (afirmativa o negativa), interrogativa o exclamativa; rodear o escribir los signos.
- ✨ `frase.negativa` · **Dilo al revés** (C/M) ⚙ ✍: afirmativa → negativa y al revés (Hoy llueve → Hoy no llueve).
- ✨ `orto.dialogo` · **La raya del diálogo** (C) ⚙: diálogo corto sin rayas; ponerlas al principio de lo que dice cada personaje (opción: rodear quién habla).

## Bloque 6 · Comprensión lectora
- 🔧 `lectura.texto`: niveles 6–7 (2–3 párrafos, 8–12 frases), preguntas literales, de deducir, **idea principal** y **vocabulario en contexto** («¿Qué quiere decir *asustado* en el texto?»).
- 🔧 `lectura.textos`: + **noticia**, **carta**, **horario** y **folleto**.
- ✨ `lectura.poema` · **Leo un poema** (C) 📚: preguntas de verso, estrofa y rima (¿qué palabras riman?). Poemas de autores en dominio público en España (Machado, Lorca de antes de 1929, Rubén Darío, Bécquer, Rosalía de Castro, fábulas de Samaniego e Iriarte; con el nombre al pie) y otros inventados para tener rimas y niveles a medida. **No**: Gloria Fuertes ni Juan Ramón Jiménez (protegidos).
- ✨ `lectura.teatro` · **Leo teatro** (C) ⚙: escena corta inventada con personajes, acotaciones entre paréntesis y preguntas (¿quién habla?, ¿qué hace?).
- ♻ `lectura.ordena`, `.instrucciones`, `.fluidez` (textos más largos), `.adivinanza` (+ banco de 3.º).

## Bloque 7 · Escritura ✍
- 🔧 `escritura.frase`: «Copia el texto» con un párrafo.
- 🔧 `escritura.describe`: persona, animal, objeto o lugar (guion para cada uno).
- 🔧 `escritura.nota`: + **carta** y **correo electrónico** (saludo, cuerpo, despedida, firma).
- 🔧 `escritura.cuento`: planificación arriba (personajes, lugar, problema, solución) y tres partes.
- ✨ `escritura.noticia` · **Escribe una noticia** (C) 📦: titular y ¿Qué pasó? ¿A quién? ¿Cuándo? ¿Dónde?
- ✨ `escritura.instrucciones` · **Explica cómo se hace** (C) ✍: título, «Necesitas» y pasos numerados (receta, juego, manualidad).
- ✨ `escritura.rima` · **Termina el poema** (C/M) ⚙ ✍: versos con la última palabra en blanco y tres que riman para elegir; o escribir el último verso.
- ♻ `escritura.libre`, `.ordena`.

Fuera de 3.º (ya superados): los de iniciación de 1.º (fuera desde 2.º), `fono.silabas`, `.larga`, `.quita`, `silaba.ordena`, `.falta`, `.junta`, `palabra.letras`, `palabra.diminutivo`, `frase.separa`, `letra.abecedario`, `letra.falta`, `escritura.letra`, `escritura.palabras`. `fono.rimas` sigue (para la poesía).

**Total**: ≈ 59 modelos en 3.º (41 de 1.º y 2.º reutilizados o ampliados y 18 nuevos).

---

## Cómo encaja en la app
- Como en 2.º: `motor/modelos_lengua_3.py` con `EN_L3` (ids que siguen en 3.º; parten de los valores de 2.º y pauta 3,5 mm) → `cursos: {"3": …}`; nuevos en `MODELOS_LENGUA_3`.
- **Léxico de 3.º**: `datos/lexico_3.tsv` con `n: 3` (lo redacta Sonnet; Iván lo revisa); `conCurso(3)` incluye las de 1.º, 2.º y 3.º.
- Bancos nuevos a mano (prefijos, polisemia, frases hechas, colectivos, determinantes, verbos con todas las personas, oraciones con sujeto y predicado marcados, poemas) en `src/tipos/_vocab3.js`, `_gram3.js`, `_frase3.js`, `_dialogos.js` y `_textos.js`.
- Invariantes nuevas: tilde correcta según `acentuacion()`, una sola respuesta por hueco, verbos contra la tabla, rimas por `rima()`, sujeto que concuerda con el verbo. Las pruebas recorren cada curso (1.º, 2.º y 3.º) por separado.

## Lotes
- [x] 0. Catálogo de 3.º (41 modelos) y léxico de 3.º (486 palabras); pauta 3,5 mm por defecto (1-12-2026).
- [x] 1. ♻ Reutilizados con las opciones de 3.º (1-12-2026): frases de 5 a 10 palabras (5 a 9 en ordena), sopa de 10/12, historias de 5 frases, +20 adivinanzas. Sin «6 sílabas» (el léxico solo tiene 3); fluidez y textos largos, con el lote 7.
- [x] 2. Sílabas y acentuación (1-12-2026): `silaba.tonica` (rodear o separar y rodear), `.clasifica` (agudas/llanas/esdrújulas o nº de sílabas) y `orto.tilde` (nombres con artículo; escribir bien o poner la tilde; reglas en `_acento.js`). Sin hiatos con tilde ni diacrítica. `silaba.separa` «con hiatos» queda sin hacer (silabas() ya separa los hiatos sin tilde: po-e-ta).
- [x] 3. Ortografía: reglas de 3.º y dictado (2-12-2026). Detalle en ESTADO.md.
- [x] 4. Vocabulario: prefijos, polisemia, frases hechas y bancos (2-12-2026).
- [x] 5. Gramática: determinantes, pronombres, verbo y sujeto y predicado (2-12-2026).
- [x] 6. Oraciones y puntuación (2-12-2026): `frase.puntua` con comas y dos puntos, `frase.tipos`, `frase.negativa` y `orto.dialogo`; bancos en `_frase3.js` y `_dialogos.js`. 237 modelos, 594 doradas.
- [x] 7. Comprensión: textos largos, poema y teatro (2-12-2026; detalle en ESTADO.md).
- [ ] 8. Escritura (bloque 7 de arriba). **Siguiente paso pendiente.**
