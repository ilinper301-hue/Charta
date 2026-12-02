# Charta · Cómo continuar fuera de Claude

Paquete preparado el 2-12-2026. Todo lo necesario para seguir con Charta en otra plataforma.

## 1. Qué contiene el ZIP
| Carpeta / archivo | Qué es |
|---|---|
| `CONTINUAR_FUERA.md` | Este documento. |
| `Charta/` | El repositorio **completo**: código, documentos y la carpeta oculta `.git` con **todo el historial** (152 commits) y las 6 ramas (`main` y 5 antiguas, ya fusionadas). |
| `Charta/TRASPASO.md` | **Guía técnica**: arquitectura, qué hace cada carpeta, cómo se guardan los datos, servicios externos y reglas para modificar la app. |
| `Charta/LENGUA_2.md`, `LENGUA_3.md`, `MATES_3.md` | Guiones de contenidos que solo estaban en los documentos del proyecto de Claude. |
| `Charta/CONTEXT.md`, `ESTADO.md`, `CODEMAP.md`, `ESQUEMA.md`, `ECOSISTEMA.md`, `HISTORIAL.md`, `PLAN-DISENO.md`, `LENGUA_1.md`, `MATES_2.md` | Documentación que ya estaba en el repositorio (visión, estado, mapa del código, formato de datos…). |
| `pendiente/LEEME.md` | Revisión de ramas: **no hay ninguna sin fusionar**. |

> ⚠️ `TRASPASO.md`, `CONTINUAR_FUERA.md` y los tres guiones están guardados en el `.git` del ZIP (un commit local), **pero aún no en GitHub**. Súbelos (ver apartado 5) para que también estén allí.

## 2. Datos clave
- **Repositorio**: https://github.com/ilinper301-hue/Charta (público, rama `main`).
- **App publicada**: https://ilinper301-hue.github.io/Charta/ (GitHub Pages desde la raíz de `main`; redirige a `dist/`).
- **Firebase**: proyecto **`mis-apps-educativas`** (el mismo de Tabula, Barri, Lectori y Calculi): inicio de sesión con Google y Firestore (`/apps/charta/fichas/{id}`). Configuración en `src/nube/config.js`; reglas en `firestore.rules` (comunes a todas las apps).
- **Apps enlazadas**: Tabula (`/tabula/`) y Fori (`/Fori/`), en el mismo dominio.
- **Tecnología**: HTML + CSS + JavaScript sin dependencias; Python 3 solo para construir (`tools/build.py`) y Node para las pruebas.

## 3. Trabajo pendiente
**Ramas**: ninguna pendiente; todo está en `main`.

**Siguiente paso de desarrollo** (de `ESTADO.md` y `LENGUA_3.md`):
1. **Lengua 3.º, lote 8 · Escritura**: `escritura.frase` (copiar un párrafo), `escritura.describe` (persona, animal, objeto, lugar), `escritura.nota` (+ carta y correo), `escritura.cuento` (planificación), y nuevos `escritura.noticia`, `escritura.instrucciones` y `escritura.rima`.
2. Después: Matemáticas y Lengua de 4.º a 6.º (habrá que escribir sus guiones como `MATES_3.md`).
3. Opcional: publicar en Google Play (TWA).

**Revisiones tuyas en papel** (lista completa en `ESTADO.md` → «Pendiente de Iván»): fichas de los últimos lotes, bancos de palabras de 2.º y 3.º y **comprobar que la licencia de la letra Escolar_G permite usarla en una app pública**.

**Cómo se fusionaría una rama si la hubiera**: ver `pendiente/LEEME.md`.

## 4. Mensaje para pegar en otra IA
Adjunta el ZIP (o conecta el repositorio) y pega esto:

---
Voy a continuar el desarrollo de **Charta**, mi app web de fichas educativas imprimibles para Primaria (PWA para Android y navegador). Repositorio: https://github.com/ilinper301-hue/Charta · Publicada en GitHub Pages: https://ilinper301-hue.github.io/Charta/

Antes de hacer nada, lee en este orden: `TRASPASO.md` (guía técnica), `CONTEXT.md` (decisiones), `ESTADO.md` (qué está hecho y qué falta) y `CODEMAP.md` (mapa del código). El formato de las fichas está en `ESQUEMA.md`.

Condiciones importantes:
1. **No soy programador.** Explícame cada cosa paso a paso, de uno en uno, y espera a que te confirme antes de seguir. Dime exactamente qué archivo abrir y dónde.
2. Cuando cambies un archivo, dame **el archivo completo**, listo para copiar y pegar, nunca trozos sueltos ni «el resto igual».
3. **No cambies el stack**: HTML, CSS y JavaScript con módulos ES, sin frameworks, sin dependencias de npm y sin otros empaquetadores. Se construye con `python3 tools/build.py` (de `src/` a `dist/index.html`). No edites `dist/` a mano.
4. **No cambies la identidad visual**: verde oscuro (#1E524E), estilo minimalista, letras Andika y Fredoka, fichas en blanco y negro por defecto sin fondo sombreado.
5. Respeta las reglas de `TRASPASO.md` (prefijo `charta:` en localStorage, los nombres de alumnos nunca salen del dispositivo, `catalogo.js` es generado, Firebase `mis-apps-educativas` compartido con mis otras apps).
6. Después de cada cambio, indica cómo probarlo (`npm run test:rapido`) y qué archivos tengo que subir a GitHub.
7. Respuestas breves y por partes.

El siguiente paso es el **lote 8 de Lengua 3.º (Escritura)**, descrito en `LENGUA_3.md`. Empieza por resumirme en pocas líneas lo que has entendido del proyecto y el plan para ese lote.
---

> Cursor, Claude Code y herramientas parecidas pueden abrir la carpeta `Charta/` directamente y ejecutar las pruebas. ChatGPT o Gemini en el navegador: sube el ZIP o los archivos que te pidan.

## 5. Editar directamente en GitHub
**Cambios de texto pequeños** (documentos `.md`, bancos de palabras en `datos/*.tsv`):
1. Abre https://github.com/ilinper301-hue/Charta y entra en el archivo.
2. Pulsa el lápiz ✏️ («Edit this file»), cambia el texto.
3. Pulsa «Commit changes…», escribe qué cambiaste y confirma en `main`.

**Subir archivos** (por ejemplo, los nuevos de este ZIP): en la página del repositorio, «Add file» → «Upload files», arrastra los archivos (`TRASPASO.md`, `CONTINUAR_FUERA.md`, `LENGUA_2.md`, `LENGUA_3.md`, `MATES_3.md`) y «Commit changes».

**Cambios en el código (`src/`)**: hay que reconstruir `dist/`. Sin ordenador, usa **GitHub Codespaces** (funciona en el navegador, también en tableta):
1. En el repositorio: botón verde «Code» → pestaña «Codespaces» → «Create codespace on main».
2. Se abre un editor con una terminal abajo. Edita los archivos y escribe en la terminal:
   ```
   python3 tools/build.py
   npm run test:rapido
   git add -A && git commit -m "Describe el cambio" && git push
   ```
3. En 1–2 minutos GitHub Pages publica la nueva versión. En el móvil, cierra y abre la app (el service worker se actualiza solo).

## 6. Probar la app en un ordenador
Hace falta Python 3 (y Node.js para las pruebas).
```
cd Charta
python3 tools/build.py              # construye dist/index.html
python3 -m http.server 8000         # servidor local
```
Abre http://localhost:8000/ en Chrome. Para parar: Ctrl+C. Pruebas: `npm run test:rapido` (30 s) o `npm test` (completo). El inicio de sesión de Google funciona en `localhost`; para otro dominio hay que añadirlo en Firebase → Authentication → Settings → Authorized domains.

## 7. Copias de seguridad
- **Datos de la app (favoritas, recientes, ajustes)**: en Charta, Ajustes → **«Guardar copia»** descarga `charta-copia-AAAA-MM-DD.json`. Para recuperarla: Ajustes → **«Cargar copia…»** (suma sin duplicar). No incluye nombres de alumnos ni el borrador.
- **Fichas en la nube**: están en Firestore (`mis-apps-educativas`), ligadas a tu cuenta de Google. Con sesión iniciada, «Subir mis favoritas a la nube» las guarda allí también.
- **Código**: este ZIP es una copia completa. Para recrear el repositorio en otra cuenta o servicio: crea un repositorio vacío y, dentro de `Charta/`, ejecuta `git remote set-url origin URL-NUEVA` y `git push --mirror`.
