# Charta — Esquema JSON v1 (borrador)

> La ficha es **datos**. Charta la genera; Tabula y Fori solo la leen (sin motor).
> Cambios incompatibles → subir `schemaVersion`. Campos nuevos opcionales → no hace falta.

## Ficha
```json
{
  "schemaVersion": 1,
  "app": "charta",
  "id": "f_8Kq2…",                 // lo pone Firestore al guardar (/apps/charta/fichas/{id})
  "titulo": "Sumas hasta 20 y restas en la recta",
  "curso": 1, "area": "matematicas",   // curso elegido en el selector para la actividad 1 (un modelo puede estar en varios cursos)
  "creada": "2026-11-05T10:00:00Z", "autor": "uid de Firebase",
  "semilla": 1234,
  "variantes": 1,                  // 1 = todas iguales; N = N variantes (A, B, C…)
  "metadatos": {                    // opcionales; sin códigos LOMLOE (decisión de Iván)
    "dificultad": 1,                // 1 refuerzo · 2 estándar · 3 ampliación
    "minutos": 15, "etiquetas": ["suma", "llevadas"]
  },
  "presentacion": { "color": true, "lecturaFacil": false, "pictogramas": false },
  "paginas": [                       // variante A; las demás en "variantesDatos" si variantes > 1
    { "actividades": [ /* Actividad */ ] }   // 1 a 10 páginas de 1 o 2 actividades (1 = página completa, 2 = media cada una)
  ],
  "variantesDatos": [],              // [{ "semilla": …, "paginas": [...] }, …]
  "variantesOrden": true,            // opcional: las variantes B, C… son la A con los ejercicios en otro orden (src/nucleo/orden.js)
  "cantidad": "mas"                  // opcional (23-11-2026): «Más ejercicios» (los que caben); sin él, «Más grandes» (los de siempre). Solo cambia los tipos con `cantidad: true`
}
```
- **Sin datos de alumnos.** Los nombres solo se usan en el dispositivo al imprimir (cabecera con nombre o línea en blanco) y solo se conservan en el borrador local, fuera del JSON de la ficha.

## Actividad
```json
{
  "n": 1,                                   // número seguido en toda la ficha: 1, 2 | 3 | 4 (no vuelve a 1 en cada página)
  "tipo": "sumar.h20", "tipoVersion": 1,   // id del registro de tipos (= id de MODELOS)
  "params": { "rango": 20, "nivel": "con" },
  // Lengua de 1.º: "vistas": "aeioumpslt" = letras que pueden salir (mapa de letras); sin el campo = todas
  //               "obligatorias": "q" = cada palabra o frase lleva al menos una de ellas (pulsación larga); sin el campo = ninguna
  // Lengua de 1.º, tipos con frases: "misFrases": ["Mi mamá me mima.", …] = frases de la maestra que se mezclan con las del banco
  "tamano": "media",                        // "completa" | "media"
  "color": "azul",                          // amarillo | rosa | azul | verde
  "enunciado": "Calcula y escribe el resultado en el cuadro gris.",
  "ejemplo": null,                          // ejercicio resuelto opcional, como en la muestra
  "ejercicios": [ /* Ejercicio */ ]
}
```

## Ejercicio
```json
{
  "id": "a1e3",
  "datos": { "a": 7, "b": 8, "op": "+" },        // lo que necesita el renderizado del tipo
  "solucion": { "huecos": [15] },                 // respuestas, en el orden de los huecos
  "pasos": ["7 + 3 = 10", "10 + 5 = 15"]          // opcional: solución paso a paso (Fori)
}
```
- `datos` y `solucion` los define cada tipo; su forma va documentada en el módulo del tipo.
- Cada tipo es un módulo con: `id`, `version`, `generar(params, rnd) → {enunciado, ejercicios}`
  y `render(actividad, modo)` con modos `papel` (A4), `pantalla` (Fori, un ejercicio cada vez) y `solucion`.

## Representaciones del número
Componentes SVG reutilizables (dedos, dado, dominó, marco de diez, palotes, objetos, regletas,
descomposición, letras, recta, bloques, cuadrícula, monedas, ábaco, D/U, atados):
`{"rep": "marco", "n": 7}` dentro de `datos`. También servirán a Barri, Calculi y Fori.

## Documento en Firestore (paso 5.1)
`/apps/charta/fichas/{id}` (id = el del documento; la ficha lleva `id`, `autor` y `creada` al leerla):
```json
{ "schemaVersion": 1, "app": "charta", "autor": "uid", "titulo": "…", "creada": "2026-11-05T10:00:00Z",
  "tipos": ["sumar.h20"], "variantes": 2,
  "ficha": "{…JSON de la ficha…}",      // texto: Firestore no admite listas dentro de listas
  "composicion": "{…}" }                // actividades ({tipo, curso?, params}) + paginas? ([2, 1, 1] = actividades de cada página; sin él, una) + opciones, semilla, título, variaciones, B/N, misFrases? (para reabrirla en Charta)
```
- **Composición**: `orden: true` (solo si se eligió «Las variantes cambian: solo el orden»; sin el campo, como siempre).
- **Composición** (favoritas, recientes, nube, `?comp=`, Tabula): «Mis frases» van **una vez** en `misFrases: [...]` (fase 1); al generar se ponen en `params.misFrases` de cada actividad que las usa. Las composiciones antiguas las llevan en cada actividad y se leen igual.
- `tipos` es un índice: se recorta a 10 (regla). Antes de enviar, `aDocumento()` comprueba los límites de las reglas (título ≤ 200, variantes ≤ 30, composición ≤ 20.000, ficha ≤ 900.000) para dar un aviso claro.
- **Borrador** (solo en el dispositivo): `localStorage["charta:borrador"] = { v: 1, composicion, alumnos, copias, grupo?, fecha }`. Es lo único que guarda nombres (texto de la caja de alumnos); nunca sale del dispositivo. Imprimir o cancelar conserva el borrador hasta descartarlo o sustituirlo.
- Leer (Tabula, Fori): `fichaDeDocumento(datos, id)` de `src/nucleo/lector.js` → ficha comprobada con `erroresFicha()`.
- Reglas: bloque «Charta» de `firestore.rules` (copia de `tabula/firestore.rules`): solo el autor (Google) lee, cambia y borra; campos y tamaños fijos (ficha ≤ 900.000 caracteres; 30 variantes ≈ 110 KB).

## API pública `globalThis.Charta` (fase 7, R7)
Definida en `src/api.js`; la usa Tabula desde un iframe oculto (`../Charta/dist/index.html`, `tabula/js/charta-hojas.js`). Fijada por `tests/test_contratos.js`.
```js
Charta = { contrato: 1, generar, hojas, modelo, erroresFicha, listaTipos, CATALOGO }
```
- `generar(opciones, semilla) → ficha` (esquema de arriba). `opciones` = `{ actividades: [{tipo, params}] }` o `{ paginas: [{ actividades }, …], variantes?, orden?, cantidad?, titulo?, presentacion?, metadatos? }` (`cantidad: "grandes"` por defecto o `"mas"`: en los tipos con `cantidad: true`, tantos ejercicios como caben con la tarjeta mínima; los demás no cambian. `orden: true` = variantes con los mismos ejercicios en otro orden, solo en los tipos de `ORDEN_LIBRE`; los demás, iguales en todas). Mismas opciones + semilla = misma ficha. Lanza `Error` con mensaje legible.
- `hojas(ficha, { nombres = [], copias = 1, bn = false, modo = "papel" | "solucion" }) → [{ nombre, variante, pagina, total, svg }]` (SVG A4, una por alumno o copia y página). Los nombres solo se usan aquí.
- `modelo(id)`, `listaTipos()`, `erroresFicha(ficha) → [mensajes]` (vacío = válida), `CATALOGO` (solo lectura).
- Cambios compatibles: añadir campos o funciones. Quitar o cambiar la forma de algo → subir `contrato` y avisar a Tabula (su prueba cruzada falla).
- Tabula convierte una composición guardada en estas opciones con `chartaOpciones()` (`tabula/js/combine-model.js`); Charta usa lo mismo en `opcionesDeComp()` (`src/ui/copia.js`) y la prueba comprueba que coinciden.

## Copia de seguridad (fase 7, R5)
`charta-copia-AAAA-MM-DD.json`: `{ "v": 1, "app": "charta", "tipo": "copia", "fecha", "favoritos": [composición + nombre + fecha], "recientes": […], "ajustes": { "charta:tema": "oscuro", … } }`.
Ajustes admitidos (cada valor se valida): `charta:tema`, `charta:fuente`, `charta:bnDefecto`, `charta:letras`, `charta:letrasObligatorias`, `charta:misFrases`. Nunca lleva nombres de alumnos (las listas pasan por `limpiar()`), el borrador, claves de otras partes (`aFori`, `aTabula`, `nube`) ni las letras subidas. Cargar suma sin repetir y respeta los máximos (30 favoritas, 8 recientes).

## Paquete para Fori: tamaño (fase 7, R9)
Cada diapositiva lleva sus letras (Andika ≈ 33 KB; con Fredoka ≈ 78 KB). Si el paquete pasa de `MAX_PAQUETE` (2,5 millones de caracteres) se envía una diapositiva por actividad y `compacto: true` (Fori ignora los campos que no conoce); si aun así se pasa, Charta avisa y no proyecta. Fori acepta hasta 2 millones por diapositiva (`chValid`).

## Enlace con Tabula por URL (paso 5.2)
- Tabula → Charta: `../Charta/?desde=tabula[&grupo=G][&sesion=S][&tarea=T]` (crear) · `?ficha=ID` o `?comp=B64[&grupo=G]` (abrir). Charta lee la lista del grupo en el almacén de Tabula: los nombres nunca van en la URL.
- Fori (paso 5.3): Charta → `/Fori/?charta=1` con `localStorage["charta:aFori"]` = `{ "v": 1, "app": "charta", "titulo", "diapositivas": [{ "etq", "svg", "n" }] }` (SVG 1600×900 con la solución; paso K = `class="cs pK"`; `/*PASOS*/` en su `<style>` ← `cssPasos(k, n)`). Fori → Charta: `../Charta/?ficha=ID|comp=B64&a=fori`. `pasos` de cada ejercicio sigue siendo opcional: Fori corrige con las marcas de la solución.
- Charta → Tabula: `/tabula/?charta=B64` con `{ "v": 1, "id"?, "titulo", "tipos", "comp", "grupo"?, "sesion"?, "tarea"?, "variantes"?, "minutos"?, "dificultad"?, "etiquetas"? }`; la miniatura de la hoja 1 (sin nombres) va aparte en `localStorage["charta:aTabula"] = { v:1, titulo, miniatura }` (data URL JPEG) (B64 = base64url de JSON UTF-8, sin «=»). Si el enlace pasara de 6 KB (fase 1): `compLocal: true` en lugar de `comp`, y la composición va en `charta:aTabula` (`{ v:1, titulo, miniatura?, comp }`); Tabula la recoge con `compDeCharta()` comprobando el título.
- En Tabula, documento `{ tipo: "charta", charta: { id?, tipos, comp }, groupId, … }`; sesiones y tareas lo enlazan en `documentoIds`.
