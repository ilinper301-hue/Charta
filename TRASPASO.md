# Charta — Guía técnica de traspaso

> Resumen para quien continúe el proyecto (persona o IA). El detalle de cada archivo está en `CODEMAP.md`; el formato de los datos, en `ESQUEMA.md`; las decisiones, en `CONTEXT.md`; lo pendiente, en `ESTADO.md`.
> Estado a 2-12-2026: 239 modelos de actividad (Matemáticas 1.º–3.º, Lengua 1.º–2.º completas, Lengua 3.º lotes 0–7). `npm run test:rapido` en verde.

## 1. Qué es
PWA (Android desde Chrome y navegador) que genera **fichas educativas imprimibles** en A4, sin conexión y sin servidor propio. El docente elige curso → materia → bloque → modelo, ajusta opciones, combina hasta 2 actividades por página (1–10 páginas), añade nombres de alumnos o línea en blanco, variantes A/B, y la imprime (Chrome: «Guardar como PDF»). Las soluciones se ven **solo en pantalla**.

## 2. Arquitectura
- **Sin dependencias ni frameworks**: JavaScript con módulos ES, HTML y CSS a mano. Nada de npm install.
- **La ficha es datos**: `generar(opciones, semilla) → ficha JSON` (esquema v1, `ESQUEMA.md`). Mismas opciones + misma semilla = misma ficha.
- **Render**: la ficha JSON se dibuja como **SVG A4** (papel) o 1600×900 (proyección en Fori).
- **Construcción**: `src/` (muchos módulos) → `python3 tools/build.py` → **`dist/index.html`** (un único archivo con todo el JS, CSS y letras) + `sw.js` y `manifest.webmanifest` en la raíz.
- **Publicación**: GitHub Pages sirve la raíz del repo; `index.html` de la raíz redirige a `dist/`.
- **Motor de referencia en Python** (`motor/`): diseño original aprobado (ReportLab). **No va en la app**; sirve de catálogo (`MODELOS`) y de modelo visual.

```
opciones (UI) ──► nucleo/ficha + tipos/<id>.js ──► ficha JSON ──► render/hoja.js ──► SVG ──► imprimir / Fori / Tabula
                       ▲ catalogo.js (generado desde motor/*.py por tools/catalogo.py)
```

## 3. Carpetas y archivos
| Ruta | Qué hay |
|---|---|
| `index.html` (raíz) | Redirige a `dist/`. |
| `dist/index.html` | **La app construida**. No editar a mano: se regenera con `build.py`. |
| `sw.js`, `manifest.webmanifest` (raíz) | Service worker y manifiesto generados por `build.py` desde `src/pwa/`. |
| `src/index.html`, `src/estilos.css` | Marcado y estilos de la app (temas claro/oscuro con variables CSS). |
| `src/app.js` | Director: arranca la app y conecta las vistas. |
| `src/api.js` | API pública `globalThis.Charta` (la usa Tabula). Contrato fijado por `tests/test_contratos.js`. |
| `src/rutas.js` | Rutas de Fori (`/Fori/`) y Tabula (`/tabula/`). |
| `src/nucleo/` | Núcleo sin DOM: `azar.js` (semillas), `ficha.js` (opciones por defecto, validación), `tipos.js` (registro de tipos), `orden.js` (variantes «solo el orden»), `lector.js` (validar/leer fichas; lo usan Tabula y Fori), `catalogo.js` (**generado**, no editar). |
| `src/tipos/` | **Un archivo por modelo de actividad** (`sumar.h20.js`, `gram.verbo.js`…) + `familia.*.js` (registran cada familia) + `_*.js` (ayudantes y bancos de palabras/frases hechos a mano) + `index.js`. |
| `src/render/` | Dibujo: `hoja.js` (hoja A4: marco, cabecera, nombre, fecha), `papel.js` (rejillas, tarjetas, rótulos), `actividad.js`, `fuentes.js`, `anchos_fredoka.js`. |
| `src/rep/index.js` | Representaciones del número (dedos, dado, ábaco, regletas, recta, monedas…). |
| `src/lengua/` | Lengua: léxico (`lexico.js`, `palabras.js`), sílabas y reglas (`reglas.js`), frases, pauta Lamela (`pauta.js`), trazos y letra Escolar ligada (`escolar*.js`, generado), mapa de letras (`vistas.js`). |
| `src/ui/` | Interfaz (un módulo por pieza): inicio, selector, compositor, editor de actividad, vista previa, alumnos, favoritas/recientes, ajustes, copia de seguridad, nube, enlaces con Tabula/Fori, tema, preferencias, borrador. |
| `src/nube/` | Firebase: `config.js` (proyecto), `nube.js` (carga el SDK y lee/escribe), `documento.js` (ficha ↔ documento Firestore). |
| `src/fori/diapositivas.js` | Convierte la ficha en diapositivas para Fori. |
| `src/pwa/` | `sw.js`, `manifest.webmanifest`, `registro.js`, `logo.svg` (plantillas que copia `build.py`). |
| `src/fuentes/` | Letras incrustadas: Andika (Matemáticas) y Fredoka (Lengua) en WOFF, con su licencia OFL. |
| `datos/*.tsv` | Léxico por curso (`lexico_1/2/3.tsv`) y frases de 1.º. `tools/lexico.py` y `tools/frases.py` los convierten a JS. |
| `motor/` | Motor de referencia Python y **declaración del catálogo** por curso y materia (`modelos*.py`, `metadatos.py`). |
| `tools/` | `build.py` (construir), `catalogo.py` (motor → `src/nucleo/catalogo.js`), `lexico.py`, `frases.py`, `escolar.py`, `iconos.py`, medidores (`medir_letra.js`…) y visores (`ver_tipo.js`). |
| `tests/` | Pruebas Node (`test_*.js`), fichas doradas (`doradas.json`), invariantes, prueba de navegador (`navegador.py`, Playwright) y del motor (`test_motor.py`). |
| `referencia/` | Ficha de muestra de Iván y fuentes originales (Escolar_G). |
| `iconos/` | Iconos de la PWA. |
| `firestore.rules` | Reglas de seguridad **de todo el proyecto Firebase compartido** (copia de las de Tabula). |
| Documentos `.md` | `CONTEXT`, `CODEMAP`, `ESQUEMA`, `ESTADO`, `HISTORIAL`, `PLAN-DISENO`, `ECOSISTEMA` y guiones de contenidos (`LENGUA_1/2/3`, `MATES_2/3`). |

## 4. Cómo se guardan los datos
**Todo en el dispositivo por defecto** (`localStorage`, prefijo obligatorio `charta:` porque todas las apps comparten origen `ilinper301-hue.github.io`):
| Clave | Contenido |
|---|---|
| `charta:favoritos`, `charta:recientes` | Composiciones guardadas (máx. 30 favoritas, 8 recientes). |
| `charta:borrador` | Ficha en curso **con los nombres** de alumnos (única excepción; nunca sale del dispositivo). |
| `charta:tema`, `charta:fuente`, `charta:bnDefecto` | Ajustes (oscuro/claro, letra, blanco y negro por defecto). |
| `charta:letras`, `charta:letrasObligatorias`, `charta:misFrases` | Mapa de letras enseñadas y frases propias (Lengua 1.º). |
| `charta:ultimaRuta`, `charta:ultimoModelo`, `charta:usos` | Comodidad (última navegación, accesos rápidos). |
| `charta:nube` | Estado de la nube. |
| `charta:aFori`, `charta:aTabula` | Paquetes de paso hacia Fori y Tabula. |

**Nube (opcional, con cuenta de Google)**: Firestore, documento `/apps/charta/fichas/{id}` con la ficha y su composición (sin nombres de alumnos). Solo el autor puede leer, cambiar y borrar.

**Copia de seguridad**: Ajustes → «Guardar copia» descarga `charta-copia-AAAA-MM-DD.json` (favoritas, recientes y ajustes; nunca nombres ni borrador). «Cargar copia…» la vuelve a sumar sin duplicar.

**Privacidad (regla fija)**: los nombres de alumnos solo se usan al imprimir; nunca en el JSON, la nube, la URL, Tabula ni Fori.

## 5. Servicios externos
| Servicio | Datos |
|---|---|
| **GitHub** | Repositorio `ilinper301-hue/Charta` (público). |
| **GitHub Pages** | https://ilinper301-hue.github.io/Charta/ (redirige a `/Charta/dist/`). |
| **Firebase** | Proyecto **`mis-apps-educativas`** (compartido con Tabula, Barri, Lectori y Calculi). Autenticación con Google + Cloud Firestore. Configuración en `src/nube/config.js` (no son secretos; la seguridad está en `firestore.rules`). SDK 12.19.0 desde el CDN `www.gstatic.com/firebasejs/` (el service worker lo guarda para usarlo sin conexión). |
| **Tabula** (`/tabula/`) | Cuaderno docente: abre Charta con `?desde=tabula&grupo=…`, lee listas de alumnos de su almacén y recibe fichas (`/tabula/?charta=…`). Usa `globalThis.Charta` en un iframe. |
| **Fori** (`/Fori/`) | Pizarra digital: proyecta la ficha (`/Fori/?charta=1` + `localStorage["charta:aFori"]`). |
Contrato común entre apps: `ECOSISTEMA.md`.

## 6. Reglas importantes para modificar la app
1. **No cambiar el stack**: sin frameworks, sin npm de ejecución, sin bundlers externos. Módulos ES + `tools/build.py`.
2. **Editar en `src/`, nunca en `dist/`**. Después: `python3 tools/build.py` y subir `dist/index.html`, `sw.js` y `manifest.webmanifest`.
3. **`src/nucleo/catalogo.js` es generado**: los modelos se declaran en `motor/modelos*.py` y `motor/metadatos.py`, y se ejecuta `python3 tools/catalogo.py`.
4. **Probar cada cambio**: `npm run test:rapido` (30 s) o `npm test` (completo, varios minutos). Si cambia el resultado de un tipo **a propósito**: subir su `version` y ejecutar `node tests/test_doradas.js --actualizar`. Si no era a propósito, es un error.
5. **Un modelo nuevo** = archivo `src/tipos/<familia>.<nombre>.js` registrado en su `familia.*.js` + declaración en `motor/` + `catalogo.py` + caso en las doradas.
6. **Identidad visual**: verde oscuro (`--primario: #1E524E` en claro, `#2D8070` en oscuro), interfaz minimalista en la línea de Lectori; letras Andika (Matemáticas) y Fredoka (Lengua); **fichas en blanco y negro por defecto**, sin fondo sombreado; letra impresa mínima de 9 pt (`tools/medir_letra.js`).
7. **API `globalThis.Charta`**: añadir campos está bien; quitar o cambiar la forma de algo obliga a subir `contrato` y avisar a Tabula.
8. **Firestore**: `firestore.rules` es común a todas las apps; cualquier cambio debe copiarse igual en Tabula y publicarse en la consola de Firebase.
9. **Prefijo `charta:`** en todo lo que se guarde en el navegador; service worker con caché `charta-*`.
10. **Contenidos**: currículo andaluz (Orden 30-5-2023), sin metadatos LOMLOE, sin pictogramas (si hace falta dibujo, recuadro «Pega aquí el dibujo»), textos literarios solo de dominio público o inventados.
