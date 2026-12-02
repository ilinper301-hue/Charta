# Charta — Mapa del código

## Estructura del repositorio
```
CONTEXT.md            visión, decisiones, diseño, forma de trabajar
CODEMAP.md            este mapa
ESTADO.md             hoja de ruta con pasos marcables (solo lo abierto + resumen)
HISTORIAL.md          detalle de los pasos ya cerrados (no se lee al empezar; buscar con grep)
ESQUEMA.md            esquema JSON v1 de ficha, actividad y ejercicio
INICIO_CHAT.md        mensaje para empezar un chat nuevo
PLAN-DISENO.md        análisis del sistema y de la interfaz (12-11-2026) y plan de mejora por fases (una por chat)
LENGUA_1.md           guion de tipología de Lengua de 1.º (bloques, modelos, pauta Lamela, lotes)
MATES_2.md            guion de tipología de Matemáticas de 2.º (♻/🔧/✨, catálogo por curso, lotes)
MATES_3.md            (en los documentos del proyecto de Claude) guion de tipología de Matemáticas de 3.º (aprobado 23-11-2026; lotes 0–8)
motor/generador_fichas.py   motor de REFERENCIA (Python + ReportLab), ~2.700 líneas: diseño aprobado y reglas
motor/modelos_app.py  modelos SOLO de la app (bloque 8 problemas…): MODELOS_APP con titulo y color; tools/catalogo.py los añade tras los del motor
motor/metadatos.py    META: dificultad, minutos y etiquetas de cada modelo (también los de la app)
motor/modelos_2.py    Matemáticas de 2.º: CURSO, RANGOS_2 (100…999), EN_2 {id de 1.º: (rmin, rmax, defecto) | None = rangos de 1.º} → `cursos: {"2": {rangos, rango}}` en el catálogo (un modelo en varios cursos); OPCIONES_2 (opciones y valores con `rmin`: solo con tres cifras; `rmax`: solo hasta ese rango, p. ej. dobles con dibujos; un valor de OPCIONES_2 con el mismo `valor` que uno de 1.º solo le añade campos; `visible(x, rango)` en ficha.js, la app las oculta, validar() no las guarda si no se ven; `curso`: solo desde ese curso, para modelos sin rango como el reloj, `visible(x, rango, curso)`); MODELOS_2 (nuevos de 2.º)
motor/modelos_3.py    Matemáticas de 3.º (MATES_3.md): CURSO 3, RANGOS_3 (1000…9000, 9999), EN_3 {id: (rmin, rmax, defecto)} → `cursos: {"3": …}` (tools/catalogo.py junta 2.º y 3.º), MODELOS_3 (nuevos de 3.º, `_n3()` con lista de rangos propia; lote 0: rep.romanos). Cuatro cifras SIN punto de millares
motor/modelos.py      catálogo MODELOS para la app (solo datos): menu(), por_defecto(), validar(), a_json()
tests/test_motor.py   regresión: genera todo y comprueba la aritmética
referencia/ficha_muestra.pdf  ficha de muestra de Iván (marco a imitar)
tests/test_nucleo.js  pruebas del núcleo JS (Node): `node tests/test_nucleo.js`
index.html            redirige a dist/ (GitHub Pages sirve la raíz)
package.json          solo "type": "module" para Node (sin dependencias)
src/index.html, estilos.css   app (fase 8: variables `--sobre-error` y `--primario-osc` por tema; sin reglas sin uso; placeholders a opacidad 1): cabecera con el título editable (#titulo); columna .col (fase 5: `.col-cuerpo` con scroll propio desde 700 px, `display: contents` en móvil; Actividades; Letras, Alumnos e Impresión plegadas con resumen; barra .accion-principal: Ver ficha + Imprimir + «⋯» #masFicha) + .lado (fase 5: desde 700 px, `main` = alto de pantalla en dos columnas y la hoja entera por `cqh`/`cqw`; vista previa de una hoja: #previaModo Ficha|Soluciones, #hojas, #paginador); el CSS solo depende de los ids y clases que crea la interfaz
src/app.js            fase 2: director (~150 líneas); fase 3: cabecera única (#aInicio, #marca/#titulo (fase 4: input editable), #masBarra con su menú: Inicio → Ajustes, Grupos de Tabula, Pizarra Fori; Diseño → Nueva ficha, Ajustes) y crearAjustes; crea `ctx` (semilla, vista, enNube, almacén, guardadas, borrador, usos) y las vistas de src/ui/ (cada una recibe `ctx` y se asigna a `ctx.<vista>`; se llaman entre sí por `ctx` al responder a eventos, nunca al crearse), inicio (estadoInicio, mostrar, aDiseno/aInicio, nuevaFicha) y arranque; `globalThis.Charta = API` (de `src/api.js`; contrato en ESQUEMA.md)
src/api.js           fase 7 (R7): CONTRATO (1) y API = { contrato, generar, hojas, modelo, erroresFicha, listaTipos, CATALOGO } = `globalThis.Charta` (la usa Tabula en un iframe); fijada por tests/test_contratos.js
src/ui/copia.js       fase 7 (R5), sin DOM: AJUSTES (lista blanca con validación), crearCopia(almacén, guardadas), leerCopia(texto) (Error legible), aplicarCopia(copia, almacén, guardadas, {reemplazar, hayTipo}), nombreArchivo, opcionesDeComp(comp) (= chartaOpciones de Tabula; para subir favoritas)
src/ui/copia_vista.js  fase 7: crearCopiaVista(ctx) → { pintar() }: «Guardar copia», «Cargar copia…» y «Subir mis favoritas a la nube» (solo con sesión) en Ajustes (#iaExportar, #iaImportar, #iaArchivo, #iaSubir, #iaCopiaTxt)
src/rutas.js          R6: URL_FORI y URL_TABULA (rutas fijas de las otras apps, un solo sitio)
src/ui/dom.js         $ y el(tag, props, …hijos)
src/ui/preferencias.js  guardarUltimo, leerUltimo, bnDefecto, ponerBnDefecto
src/ui/editor_actividad.js  editorActividad(id, {tamano, alCambiar, curso}) → { caja, id, curso, leer, poner, refrescar, cabecera(num, items) }: modelo elegido + opciones; cabecera pone «⋯» (Subir, Bajar, Quitar)
src/ui/compositor.js  crearCompositor(ctx) → { editores, cuentas (get/set), recolocar, nuevoEditor, crearEditor, letraMateria, ponerMateria1, composicion(), abrirGuardada(c, extra), guardarBorrador() }: actividades y páginas, composición, abrir una guardada y borrador (R1)
src/ui/letras_vista.js  crearLetrasVista(ctx) → { marcadas, obligatorias, misFrases(), pintarLetras, pintarMisFrases, actividadesBase(), actividades() }: mapa de letras y «Mis frases»
src/ui/fuentes_vista.js  crearFuentesVista(ctx) → { elegirFuente(id) }: selector de letra y letras subidas
src/ui/previa.js      fase 4: crearPrevia(ctx) → { pintar() (con retardo), ahora() (lo pendiente, ya), nombres(), copias(), imprimir(), otraVariante(), ver(), ficha (lectura: hace lo pendiente) }: dibuja solo la hoja visible (paginador, flechas, deslizar; Ficha|Soluciones); genera solo si cambia claveGeneracion; «Ver ficha» = #previa en abrirHoja({clase: "pantalla"}); imprimir dibuja todas
src/ui/previa_datos.js  fase 4, sin DOM: avisoOrden(tipos) (actividades que no cambian de orden), resumenAlumnos, resumenImpresion, etiquetaHoja, listaSoluciones, etiquetaSolucion, solucionDe, claveGeneracion (actividades + variantes + semilla), conPresentacion(base, {titulo, presentacion}) (= generar con ellos)
src/ui/lista_fichas.js  disponible, nombresModelos, etiquetasPestanas, fechaDMA (comunes con inicio_vista.js) y crearListaFichas(ctx) → { pintar() (refresca Inicio), esFavorita(), alternarFavorita() } (fase 4: la tarjeta de Diseño ya no existe)
src/ui/nube_vista.js  crearNubeVista(ctx) → { nube, avisoNube (→ avisar()), leerNube, guardarEnNube, idUrl, aFori }: cuenta, Guardar en la nube (desde «⋯» de la barra), `?ficha=`; la lista leída está en `ctx.enNube`
src/ui/enlaces.js     crearEnlaces(ctx) → { entrada, enviarTabula(), proyectar() }: grupos de Tabula, Enviar a Tabula y Proyectar en Fori (desde «⋯» de la barra)
src/ui/navegacion.js  cursos(), materias(c), bloques(c, m) (CATALOGO.bloques[materia]), modelos(c, m, b, tamano) (solo tipos registrados; `cabe`), miniatura(id), fuenteMateria(id), materiaDe(id) — sin DOM
src/ui/alumnos.js     leerAlumnos(texto) (pegar listas, Séneca), numVariantes(opción, páginas), MAX_ALUMNOS — sin DOM
src/ui/guardadas.js   crearGuardadas(almacén): recientes(), favoritos(), anotarReciente, alternarFavorito, esFavorito, quitar, duplicar; fase 7: exportar(), importar({favoritos, recientes}, {reemplazar, hayTipo}) → {favoritos, recientes, descartadas} — sin nombres; limpiar(c) (lista blanca de campos; «Mis frases» en `misFrases` una vez), frasesComp(c)
src/ui/selector.js    fase 6: buscador (.sel-buscar, navegacion.buscar) y última ruta (charta:ultimaRuta, leerUltimaRuta); abrirSelector({ actual, curso, tamano, ruta, alElegir(id, curso), alCerrar }): pantalla curso → materia → bloque → modelo (`ruta` parcial, p. ej. { materia }, desde el inicio)
src/ui/inicio.js      paso 4.8, sin DOM: saludo(hora, nombre), fechaCorta, crearUsos(almacén) (charta:usos), accesosRapidos, ultimaComposicion, materiasDisponibles, DEFECTO
src/ui/piezas.js      fase 3: abrirHoja({titulo, contenido, alCerrar, clase}) (hoja inferior; clase "pantalla" = pantalla completa; ventana centrada desde 700 px; `contenido` vuelve a su sitio al cerrar), abrirMenu(ancla, items) («⋯»: [{texto, icono, accion, peligro}] | "-"), confirmar({titulo, texto, si, no, peligro}) → Promise<bool> (sustituye a confirm()), modal(raiz) → soltar() (resto inerte, Tab dentro, foco devuelto; la usa el selector), prepararPestanas/marcarPestana (tablist/tab/tabpanel con flechas), avisar(texto, {error}) (aviso breve abajo; fase 4), ICONOS. Todas son capas: Escape, Atrás y tocar fuera cierran
src/ui/ajustes_vista.js  fase 3: crearAjustes(cb) → { abrir(), pintar() }: hoja «Ajustes» (#ajustes en index.html): cuenta (la pinta nube_vista.js en #iaCuenta/#iaCuentaTxt), tema, letra y B/N por defecto, borrador. Se abre desde «⋯» de la cabecera
src/ui/inicio_vista.js  paso 4.8, DOM (fase 6: filas con «⋯» → cb.abrir/duplicar/quitar; accesos rápidos en una fila): crearInicio(cb) → { pintar(estado), cerrarMaterias() }; el marcado (#inicio…) está en src/index.html y la navegación (mostrar / aDiseno / aInicio, historial) en app.js
tests/test_ui.js      navegación: todos los tipos alcanzables, miniaturas limpias; también alumnos, guardadas, Tabula, inicio, páginas, borrador
package.json          `npm test` (todo, 5 min) · `npm run test:rapido` (test_tipos/test_invariantes con --rapido: una semilla y muestra de combinaciones; 30 s) para cambios de interfaz
src/nucleo/azar.js    mulberry32, mezclar(...ns) (semillas derivadas), crearAzar(s): entero, elegir, barajar, muestra, hijo
src/nucleo/orden.js   variantes «mismo contenido, otro orden» (23-11-2026): ORDEN_LIBRE (tipos cuyos ejercicios pueden cambiar de sitio; el porqué de los que no, en la cabecera), DENTRO[id](ejercicio, azar) (piezas de cada ejercicio en otro orden, con la solución recalculada), UNIR (de unir: columnas barajadas por separado, `une` recalculado), seReordena (cualquiera de los tres), permutacion (sin puntos fijos; ACEPTA = condiciones de orden de algunos tipos, p. ej. frase.verdad), reordenarPaginas; la usa generar() con `opciones.orden` · tests/test_orden.js
src/nucleo/tipos.js   registro: registrar(t), tipo(id), hayTipo, listaTipos
src/nucleo/ficha.js   modelo, cursosDe(m), rangosDe(id, curso), rangosTodos(id), cursoDe(id, {curso, rango, params}), porDefecto(id, curso), validar (acepta los rangos de todos los cursos), capitalizar, tituloModelo, tituloPagina, coloresPagina, generar(opciones, semilla)
src/nucleo/lector.js  erroresFicha(f), paginasVariante(f, v), letraVariante — sin dependencias (Tabula/Fori)
src/nucleo/catalogo.js  GENERADO por tools/catalogo.py (MODELOS + titulo + color); no editar (fase 7: JSON compacto, un modelo por línea; 123 KB)
src/rep/index.js      3.º: `millares` (rango > 1000; RANGOS_M, rangosPara(R)): bloques con cubos de mil (`cubo`, `_bloquesM`), ábaco de 4 varillas (`abaco4`), UM/C/D/U, letras hasta 9999, recta de 1, 10 o 100 en 100 según n (`pasoRecta`, `inicioTramoM`), descomp de 4 cifras en dos líneas · 16 representaciones en SVG: rep(nombre, n, {i, vacio, rango}) y plantilla() → {w, h, svg} (caja en puntos PDF, y hacia abajo, centrada como el motor); svgCompleto(), nombreNumero(). Anchuras de Andika incrustadas
tests/test_rep.js     pruebas de las representaciones · tools/comparar_rep.py: hoja motor vs JS en PNG
src/tipos/_problemas.js  problemas del bloque 8: NOMBRES, OBJETOS, SITUACIONES, generarProblemas(), dibujarProblemas() (tipos problemas.suma/resta/mixtos)
src/tipos/_tres.js     2.º (rango > 100): sumasVert/restasVert/vertical3 (verticales C/D/U, niveles u·d·ud, 3 sumandos, llevada, prueba), decenasSuma3/decenasResta3; paresSuma3/paresResta3(R, nivel, cnt, azar), llevaSuma3/llevaResta3 (llevada en cualquier columna); lo usan sumar.h100/hueco, restar.r100/hueco/familia, juegos.une y problemas
src/tipos/dividir.vertical.js  3.º, lote 4: caja española; `pasosCaja(D, d)` → {g0, filas [{col, txt}], resto, cociente} (restos parciales con la cifra bajada) · dividir.tabla, dividir.familia, problemas.division; `_dividir.js` (DIV «÷», divisoresDe) · reglas en tests/inv/dividir.js
src/tipos/medida.equivale.js, medida.unidad.js, medida.duracion.js  3.º, lote 6 (bloque 10, sin rango): `PARES`/`banco(mag)` (equivalencias), `UNIDADES_3` (objetos por unidad), duraciones con `pintarEl` de 1 columna · medida.reloj/reloj2 con modos `cinco`/`minuto` (`dibujarReloj(…, minutos)`), medida.dinero modo `mixto`, medida.precios opción `centimos` (`euros(c)`) · reglas en tests/inv/medida.js
src/tipos/_fraccion.js, fraccion.{lee,colorea,letras,compara,de,recta}.js  3.º, lote 5 (bloque 15): `enLetras`, `denominadores` (opción `den`), `figurasDe`, `fraccionesPropias`, `dibujarFigura` (círculo, rect, tira; gris en el papel, `ROJO_PARTE` en la solución), `fraccion()` apilada (números o dos casillas) · reglas en tests/inv/fraccion.js
src/tipos/_trucos.js  fábrica trucoTipo({id, enunciado, filas, pool, columnas = 3}) de los trucos de Calculi (bloque 12): filas con huecos, igualdades ciertas (también encadenadas x = y = z), sin repetir; tipos trucos.<clave>.js (lote 5 de 2.º: amigos100, sumadecenas, restadecenas, descomponer2, pasardecena2, sumar919, restar919, compensar2, centenas, restaradelante; los encadenados con `columnas: 2`)
src/tipos/_problemas2.js  lote 5 de 2.º: problemas.dospasos (SITUACIONES_2, SITS_2 por `operaciones`, `nivel`, `barra` con dibujarBarraDosPasos y cuantosDosPasos; fila «Operaciones:» con las dos operaciones) y problemas.dinero (PRODUCTOS con precio mín./máx., BILLETES; pagar, vuelta, queda, falta; dibujo de _problemas.js). En _problemas.js: situaciones nuevas `igualar` e `inicio` (SITS_NUEVAS; solo si se eligen o con `situacion: "todas"`, valores con `curso` en OPCIONES_2)
src/render/fuentes.js  registro de letras (Andika, Fredoka, Fredoka Medium `fredoka-medium`, Fredoka Light `fredoka-light` y subidas): fuentePorId, fuenteDe(ficha), registrarFuenteUsuario, nombreFuente; anchuras en anchos_fredoka.js (GENERADO por tools/anchos_fuente.py)
src/ui/fuentes.js     letras subidas: validarArchivo, cssFuente, crearAlmacenFuentes (IndexedDB charta-fuentes), instalarCss
src/tipos/index.js    importa familia.<f>.js (cada uno, los tipos de su familia); src/tipos/<id>.js uno por tipo (p. ej. sumar.h20.js); _rep.js = fábrica común de rep.*
src/render/papel.js   lienzo Papel en coordenadas del MOTOR (pt, y hacia arriba); p.escala (la del panel) y p.mm(v) = v mm reales; PANEL, escalaPanel(parte, extra), MM; primitivas (line/path con dash) + port de caja, cuadrito, _marco, _celdas, _linea, T/B, _pintar, _n. **Rejilla elástica** (paso 2 de Espacio): `p.rejilla(top, cols, filas)` (las filas llenan la zona; `ch` sale del sitio) y, sin Papel, `filasRejilla(parte, minAlto)`, `cuantosRejilla(ctx, cols, minAlto, [completa, media])` para que `generar()` sepa cuántos ejercicios poner según `ctx.cantidad` ("grandes" | "mas"); el tipo declara `cantidad: true`. Piloto: `orden.mayor`. TOP = H−M−76 (TOP_REP = H−M−90). Modo "solucion": huecos con la respuesta en rojo
src/render/hoja.js    hoja(pagina, {titulo, nombre, bn, modo}) → SVG A4 (encabezado + paneles, como el motor); hojas(ficha, {nombres, copias, bn, modo}) → una por alumno (API pública, Tabula); fase 4: listaHojas(ficha, {nombres, copias}) (sin dibujar) + dibujarHoja(ficha, h, {bn, modo})
src/fuentes/          Andika, Fredoka, Fredoka Medium y Fredoka Light recortadas (WOFF); build.py las incrusta en base64
src/render/actividad.js  render(actividad, modo) → zona {x, y, w, h, svg} que encaja el panel (como panel() del motor); svgZona()
tests/test_tipos.js   pruebas comunes de todos los tipos (todas las opciones, completa/media, SVG limpio, un grupo "ej" por ejercicio, una respuesta por hueco) · `--full`
tests/comun.js        combinaciones(id), contador() (compartido por las pruebas)
tests/invariantes.js  INVARIANTES[id] (reúne tests/inv/<f>.js; ayudantes en tests/inv/_ayuda.js)(actividad, tamaño): reglas aritméticas de cada tipo (obligatoria al añadir un tipo) + comunes()
tests/test_invariantes.js  todas las combinaciones × semillas × variantes · `--full`
src/tipos/medida.euros.js, medida.masa.js  lote 3b de 2.º (solo curso 2, declarados con `_n2()` en motor/modelos_2.py): pagar con el menor número de billetes y monedas (`valores(R)`, `voraz`) y balanza nivelada con pesas de 1 kg y ½ kg (<, > o =) · reglas en tests/inv/medida.js
src/tipos/medida.longitud.js  1.º cubitos; 2.º (lote 3c, `modo` con `curso`): `regla` (tiras de 2–10 cm reales con `p.mm()`; medidas comprobadas en tests/test_pauta.js) y `mcm` (¿m o cm?, banco `UNIDADES`)
src/tipos/geometria.lados.js, geometria.itinerario.js  lote 4 de 2.º (solo curso 2, `_n2()` en motor/modelos_2.py): polígonos con lados y vértices; cuadrícula 6 × 6 con flechas (`recorrer`, `flecha`; modos null · llega · flechas) · reglas en tests/inv/geometria.js. estadistica.barras: `escala` y `pregunta` (OPCIONES_2)
src/tipos/geometria.angulos.js, geometria.perimetro.js, geometria.traslada.js, estadistica.probable.js  3.º, lote 7 (bloques 9 y 11, sin rango; `_n3()` en motor/modelos_3.py): `puntos` (caja de un ángulo), `forma`/`figuraCeldas`/`perimetroCeldas`, `mover`, `suceso`/`respuesta` · geometria.lineas (modos `paralelas`, `rectas`; `segmentos`) y geometria.cuerpos (modo `elementos`; `ELEMENTOS`, `GEOM_CUERPOS` y `cuerpoElementos` en geometria.dibujo.js) · estadistica.barras/pictograma/recuento con `moda` y `grupos: "dos"` (`datosDos`, `preguntasDos`, `bloquePreguntas` en estadistica.pictograma.js; opciones en OPCIONES_2) · reglas en tests/inv/geometria.js y estadistica.js
src/tipos/algoritmo.sigue.js, familia.algoritmo.js, trucos.{sumamillares,doblescentenas,por5,restacentena,suma2cifras,resta2cifras,multdecenas,multdescomp}.js  3.º, lote 8 (`_n3()` en motor/modelos_3.py; bloque 16 «Pensamiento computacional» en BLOQUES_3): `algoritmo.sigue` (programa = bloques `{cuerpo}` / `{rep, cuerpo}`; `desarrollo`, `huecosPrograma`; reutiliza `recorrer`, `flecha`, `N`, `DIR` de geometria.itinerario.js) · los trucos con `trucoTipo` (la regla de tests/inv/trucos.js evalúa también × y :) · reglas en tests/inv/algoritmo.js y trucos.js
src/tipos/_multiplicar.js, multiplicar.{grupos,filas,tablas,problemas,reparto}.js  lote 6 de 2.º (bloque 13 «Multiplicar y repartir», `BLOQUES_2` en motor/modelos_2.py; opción común `tablas`: 2, 5 y 10 · 2…10 · todas); problemas con `dibujarProblemas` (op «×»); reparto con platos (puntos rojos en solución) y modo `mitad` · reglas en tests/inv/multiplicar.js
tools/medir_letra.js  letra impresa mínima (9 pt) de todos los tipos: `node tools/medir_letra.js [--tipo id] [--todas] [--semillas n]`
src/tipos/multiplicar.vertical.js, multiplicar.por10.js, multiplicar.dobletriple.js  lote 3 de 3.º (solo curso 3, sin rango, `_n3()` en motor/modelos_3.py): `vertical` (2 o 3 cifras × 1; `llevadas(a, b)`; casillas de llevada sobre las cifras de a), `por10` (×10/100/1000; mezcla por `PATRON`) y `dobletriple` (`TAREAS`); los dos últimos con rejilla elástica de 2 columnas (`pintarEl(…, kMax)`). Tablas 6–9 y «2a10» en `_multiplicar.js` (`TABLAS_3`; opciones con `curso: 3` en `TABLAS_3` de motor/modelos_2.py) · reglas en tests/inv/multiplicar.js
tests/test_doradas.js + doradas.json  fichas doradas (JSON + huella SVG); `--actualizar` solo si el cambio es intencionado (y subir `version` del tipo)
tools/ver_tipo.js     un tipo en PNG sin motor (2.º): `node tools/ver_tipo.js <id> '{params}' [--media] [--solucion]` → /tmp/ver_<id>….png
tools/comparar_tipo.py  motor vs JS de un tipo en A4 → /tmp/cmp_<id>_<tamaño>.png (`--media`, `--solucion`)
tools/ENCARGO_PORTAR.md  instrucciones para que un agente porte modelos del motor (fase 3; reutilizable para Lengua u otros cursos)
motor/modelos_lengua.py  Lengua: MATERIA, FUENTE (fredoka), BLOQUES (1–8 propios), MODELOS_LENGUA (por lotes; ver LENGUA_1.md)
datos/lexico_1.tsv    léxico de Lengua de 1.º (palabra, cat, genero, campos, dibujo, frec, extra=3.ª persona de los verbos) → tools/lexico.py → src/lengua/lexico.js (GENERADO)
datos/lexico_2.tsv    palabras nuevas de 2.º (mismo formato; en lexico.js con `n: 2`): buscar() solo las da con `conCurso(2)` (vistas.js; generar() lo pone con el curso de cada actividad)
datos/lexico_3.tsv    palabras nuevas de 3.º (`n: 3`; solo con `conCurso(3)`); tools/lexico.py rechaza las que ya están en 1.º o 2.º
motor/modelos_lengua_2.py  Lengua de 2.º (LENGUA_2.md, en los documentos del proyecto de Claude): EN_L2 {id de 1.º: params por defecto en 2.º} → `cursos: {"2": {rangos: [], rango: null, params}}` (porDefecto() aplica `params`); MODELOS_LENGUA_2 (nuevos); lote 1: `MIXTAS` (tipo por defecto en silaba.* y fono.*), `OPCIONES_L2` (valores con `curso: 2`: 5 sílabas, `variadas2` de silaba.junta, 9 y 10 palabras en la sopa, frases de 6 a 8 palabras, `v2` = «variadas de 4 a 8», `falta: "dos"` de frase.puntua) y `opciones_l2(m)` (tools/catalogo.py las añade; ficha.js `visible()` las oculta y validar() no las admite en 1.º)
motor/modelos_lengua_3.py  Lengua de 3.º (LENGUA_3.md): EN_L3 (ids de 1.º y 2.º que siguen en 3.º) → `cursos: {"3": …}` con los `params` de 2.º y pauta 3,5 mm (`PAUTA_3`) si el modelo tiene pauta; MODELOS_LENGUA_3 (nuevos con `_l3()`, `curso: 3`, desde el lote 2; tests/comun.js los prueba solo en 3.º); lote 1: `PARAMS_3` (por defecto de 3.º sobre los de 2.º: `v3`, sopa 10, 5 frases) y `OPCIONES_L3` (valores `curso: 3`; `opciones_l3()` en tools/catalogo.py)
src/lengua/reglas.js  silabas, tipoSilaba, TIPOS_SILABA, cabeTipo, tonica, acentuacion, rima, riman, plural, articulo, letras, soloLetras, llevaLetra, huecosOrto, REGLAS_ORTO, sinTildes
src/lengua/vistas.js  mapa de letras (Lengua 1.º): normalizarVistas, conVistas(v, f) (lo activa generar() en cada actividad); obligatorias (pulsación larga): normalizarObligatorias, conObligatorias, obligada(texto) (buscar() y elegirFrases() la aplican), obligatoriasActivas, claveLetras() (clave de caché); permitida(texto), filtrarVistas(lista, f), letrasActivas(), vistasActivas() (clave de caché), avisoVistas() (final de los errores «necesita»). buscar() ya filtra
src/ui/letras.js      mapa de letras sin DOM: hayLengua1, conLetras(acts, vistas, obligatorias), obligatoriasDe(comp), letrasDe(comp), vistasDe(set), resumenLetras; CLAVE_LETRAS (charta:letras). El mapa (#secLetras) está en index.html y letras_vista.js
tests/test_vistas.js  con `params.vistas`, el texto de `datos` solo usa esas letras (INTERNOS = campos que no lee el alumno) · `--full`
datos/frases_1.tsv    frases de las primeras letras por etapas (etapa, frase) → tools/frases.py (comprueba; --revisar) → src/lengua/frases_1.js (GENERADO)
src/lengua/frases.js  frases sin plantilla: USA_FRASES (tipos que las usan), leerPropias/normalizarPropias («Mis frases»: 3–5 palabras, ≤60), conPropias/propiasActivas (las activa generar() con params.misFrases), palabrasLibres, nombresDe
src/ui/paginas.js     varias páginas en la composición, sin DOM: cuentasDe(c) ([2, 1, 1]), paginasValidas, agrupar(lista, cuentas), paginaDe, inicioDe
src/lengua/palabras.js  buscar({cat, campos, nSilabas, tipo, letras, conLetra, dibujo, frec, sin, min/maxLetras}), elegirPalabras(azar, k, filtros), datosPalabra, CAMPOS_LEXICOS
src/lengua/dibujo.js  ayudantes en Papel: palabraHuecos, casillas (sol / rellenar), rodear (rojo en solución), unir (líneas rojas), rotulo
src/tipos/_lengua.js  ayudantes comunes de letra.* y silaba.* (lote 1 de Lengua) · tests/inv/_lengua.js; Lengua 2.º: `desde2()` (curso activo ≥ 2), `topeLetras(n1, n2)` y `largosDe(params, variadas, v2)` (secuencia de largos propia de 2.º, hasta 5 sílabas). En tests/inv/_lengua.js, `sesion.curso` (lo pone test_invariantes/test_orden antes de cada actividad: `PALABRAS`, `lexicoCurso()`, `otrasQueEncajan` y `palabraValida` usan el léxico de ese curso); tests/comun.js: `combinaciones(id, curso)` (en 1.º sin opciones `curso: 2`) y `cursosDePrueba(id)` ([1, 2] en Lengua con 2.º); `node tools/medir_letra.js --curso 2` mide solo Lengua de 2.º
src/tipos/_fono.js, _palabra.js, _orto.js  ayudantes de fono.*, palabra.* y orto.* (lote 2 de Lengua; _orto.js trae el banco de nombres propios) · tests/inv/{fono,palabra,orto}.js
src/tipos/_acento.js, silaba.tonica.js, silaba.clasifica.js, orto.tilde.js  Lengua 3.º, lote 2: `llevaTilde` (reglas generales), `quitarTilde`, `bancoTilde` (nombres con artículo cuya tilde explica la regla), `bancoAcento`, `repartir`; tónica (rodear / separar y rodear), agudas-llanas-esdrújulas o nº de sílabas, ¿lleva tilde? (escribir / poner) · reglas en tests/inv/{silaba,orto}.js
src/tipos/_vocab.js, _vocab3.js, palabra.prefijos.js, palabra.polisemia.js, palabra.hechas.js  Lengua 3.º, lote 4 (vocabulario): `_vocab.js` trae también SINONIMOS_3, FAMILIAS_3 y COMPUESTAS_3 (solo desde 3.º, `desde3()`; BANCO_3 de contrarios está en palabra.contrarios.js con GRUPOS_3); `_vocab3.js` = AFIJOS (prefijos y sufijos), POLISEMIA, HECHAS (frases hechas y refranes) y CAMPOS_SEM (+ `afines`); alfabetico nivel 3; diccionario con `guias: parecidas` y tarea `situa`; clasifica con tarea `campo`; `unir()` de dibujo.js admite `ancho` propio (texto en líneas) y `ajustaLineas` · opciones solo de 3.º en `OPCIONES_L3` (`nuevas` = opciones enteras con `curso: 3`)
src/tipos/_gram3.js, gram.determinante.js, gram.pronombre.js, gram.oracion.js  Lengua 3.º, lote 5 (gramática, bloque 9): bancos a mano (COLECTIVOS, NUMEROS = -s/-es/-z→-ces/no cambian, FRASES_ADJETIVO_3, FAMILIAS_DET y FRASES_DET, SUJETOS_PRON y FRASES_PRON, ORACIONES y ORACIONES_DETRAS con `partirOracion`) y la conjugación con todas las personas (`conjuga(inf)`: DESINENCIAS + IRREGULARES_V de ser, ir, tener, hacer); tareas nuevas solo de 3.º en gram.nombre (colectivo), gram.genero (numero), gram.adjetivo (larga, une, escribe), gram.verbo (infinitivo, conjugacion, persona, `personas: todas`) y palabra.plural (z, igual); dibujo en _gram_dibujo.js (`fraseLarga`, `fraseSpans`, `opcionesYTexto`) · reglas en tests/inv/gram.js
src/tipos/_frase.js, familia.frase.js  banco de frases con concordancia y ayudantes de frase.* (lote 3 de Lengua) · tests/inv/frase.js. Lengua 2.º: todasFrases() añade (con `conCurso(2)`) las de 6 a 8 palabras (`ampliar`: una de acción + un complemento de `EXTRAS`, «a veces», «de vez en cuando»…; `extraDe`); hechosVerdad() también las falsas con complemento; largosFrase(azar, n, "v2", max) = 4 a `max` palabras; ordenUnico() por índice de palabras ordenadas (sin permutaciones); `validas()`; frase.puntua con `falta: "dos"` (dos frases seguidas; un solo corte posible) todasFrases() añade las libres (tipo "lib": FRASES_1 con letras elegidas, «Mis frases» siempre); sinMayusculas(f) · Lengua 3.º (lote 1): `EXTRAS_3`/`ampliar3` (9 a 12 palabras desde 3.º) y `largosFrase(…, "v3", max, max3)`
src/tipos/_lectura.js  ayudantes de lectura.* (lote 5): crearTexto(azar, nivel)/elegirHuecos/pregunta (textos por plantillas con preguntas de solución única), SECUENCIAS (banco de 36 para ordenar), ADIVINANZAS (banco de 47, originales), figura()/FORMAS/PINTURAS/textoInstruccion (instrucciones), envolver/ajustaLineas/parrafo (texto en líneas) · tests/inv/lectura.js (reconoce palabras del léxico y concordancia)
src/tipos/_textos.js  plantillas de textos de la vida diaria (nota, invitación, cartel, menú, receta): construir(azar, clave) → título, líneas y 4 preguntas (2 elegir + 2 V/F)
src/tipos/lectura.textos.js  Textos de la vida diaria (lote 6 de 2.º, solo completa): texto + 4 preguntas; usa dibujarTextoPreguntas de lectura.texto.js
src/tipos/familia.lectura.js  importa los 6 tipos del bloque 7 (Comprensión lectora), sin pictogramas; importada desde src/tipos/index.js
src/tipos/lectura.texto.js  Lee y responde: texto de 2/4/6 frases (nivel 1/2/3; media solo nivel 1) + preguntas de elegir entre 3, sí/no y completar; el texto se repite en `datos.texto` de cada ejercicio y se dibuja fuera de los grupos `ej`
src/tipos/lectura.ordena.js  Ordena la historia: secuencias de 3–4 frases del banco (rutina/receta/cuento), casilla con el número de cada frase (solución en rojo)
src/tipos/lectura.instrucciones.js  Lee y colorea: «Colorea de rojo la estrella grande.» con círculo/estrella/cuadrado/triángulo grandes o pequeños; una sola figura cumple cada orden; en la solución se rellena de su color (borde rojo)
src/tipos/lectura.adivinanza.js  Adivinanzas del banco: respuesta escrita en un cuadro o letra a letra (una casilla por letra); 47 de 1.º y 24 con `desde: 2` y 20 con `desde: 3` en `ADIVINANZAS` de _lectura.js (solo desde 2.º). palabra.contrarios: `BANCO` (48 pares) y `BANCO_2` (12 solo desde 2.º), `bancoDe()`
src/tipos/lectura.fluidez.js  Lectura rápida (solo completa): 40 palabras (4 columnas) o 12 frases numeradas y casilla «Palabras leídas» (en la solución, el total de palabras)
src/lengua/pauta.js   pauta Lamela (lote 4): pautaLamela(p, x0, x1, base, c) (4 líneas, 1 renglón; escritura.ordena), renglones(p, x0, x1, yArriba, n, {mm, guia}) → {bases, c, paso}; medidasPauta, cabenRenglones, TAMANOS_PAUTA (5, 4, 3,5 mm). Medidas reales con Papel.mm()
src/lengua/trazos.js  letras de una sola línea en unidades de la pauta (base 0, cuerpo 1, asta 1,8, rabo −0,8): LETRAS_TRAZO, trazoACurvas, anchoTrazos, escribirTrazos(p, texto, x, base, c, {estilo: modelo|repaso|punteado, punto, flechas})
src/lengua/escolar.js (GENERADO por tools/escolar.py desde referencia/fuentes/Escolar_G.ttf: avance + contorno Q por carácter, ~21 KB) y escolar_dibujo.js  letra escolar ligada «Escolar_G»: anchoEscolar, hayEscolar, escribirEscolar(p, texto, x, base, c, {estilo, color}); opción `grafia` (None = trazo, "escolar") en escritura.{letra,palabras,frase,ordena,libre}; `_escritura.js` la recibe por parámetro (anchoTexto, hayLetra, cabeEnLinea, escribir, repetir)
src/tipos/_escritura.js, familia.escritura.js  ayudantes de escritura.* (lote 4 de Lengua): filasDe/anchoDe (tabla conservadora de renglones y ancho por tamaño y pauta), contexto/recortar/repartirLibres, escribir/repetir (texto con letras de trazo), FAMILIAS_TRAZO (7 familias × 4–5 variantes de grafomotricidad) y pintarTrazos
src/tipos/escritura.{trazos,letra,palabras,frase,dictado,libre}.js  los 6 tipos del bloque 8: bloques de renglones (modelo + repaso + libres); el dictado lleva la lista solo en `solucion` (nada en el papel) · tests/inv/escritura.js
src/tipos/escritura.describe.js, escritura.nota.js, escritura.cuento.js  Lengua 2.º, lote 7 (solo 2.º, `_l2()` en motor/modelos_lengua_2.py; corrección abierta): describe (recuadro + guion `GUION`, `cajaMm`, `filasDescribe`; solo completa), nota (`TITULOS`, `FILAS`, `cajaDe`, `lineasNota`; tarjetas con campos) y cuento (`PARTES`, `filasCuento`; solo completa); piezas comunes `franja`/`cajaDibujo`/`campo` en `_escritura.js`. `escritura.frase` tiene `copia: "texto"` y `escritura.dictado` `regla` · reglas en tests/inv/escritura.js
src/tipos/palabra.dibuja.js, escritura.ordena.js  petición de Iván (12-11-2026, ficha «Repaso hasta la n»): «Leo y dibujo» (palabra + recuadro vacío, 12/6) y «Miro y escribo» (espacio en blanco para el dibujo + letras desordenadas + pauta Lamela de 4 líneas, 8/4); colores VERDE_RECUADRO y ROJO_CASILLA exportados · reglas en tests/inv/{palabra,escritura}.js
src/tipos/letra.dictado.js  petición de Iván (26-11-2026): «Escucho y rodeo» (discriminación auditiva y visual): filas con las letras de un grupo (`GRUPOS`: bdpqt, bdpq, mnñu, vocales) sin repetir; la letra dictada solo en `solucion.letra` (rodeada en rojo); reparto por rondas, nunca dos seguidas (también en `ACEPTA` de orden.js) · reglas en tests/inv/letra.js
src/tipos/letra.consonantes.js  petición de Iván (29-11-2026): «Completa las consonantes» (solo se ven las vocales; una casilla por consonante, también h e y; `consonantes(p)`); opción `pista` (dictada / libre): sin palabra única · reglas en tests/inv/letra.js
src/tipos/orden.redondea.js, orden.estima.js  3.º (lote 2): ✨ Redondea (decena/centena/millar; exporta UNIDAD, ARTICULO, redondear y flecha()) y ✨ Estima (redondear y operar; exporta casi() = «≈» dibujado) · reglas en tests/inv/orden.js
src/tipos/orto.signos.js, orto.clasifica.js  Lengua 2.º, lote 2: ✨ «¿? y ¡!» (PREGUNTAS/EXCLAMACIONES de `_orto.js`; tareas tipo · pregunta · exclama) y ✨ «Cada palabra en su caja» (PAREJAS, `cajaDe` en `_orto.js`); `orto.elige` con reglas gue/brbl/y/h/gj/rn (`REGLAS_ORTO_2` en reglas.js) y `orto.mayuscula` con la tarea «punto» · reglas en tests/inv/orto.js
tests/test_pauta.js   escala real del panel, pauta y letras de trazo · tools/prueba_pauta.js → hoja de prueba para imprimir y medir
tests/test_lengua.js  reglas (lista de control), léxico y ayudantes
tools/build.py        src/ → dist/index.html (un solo archivo) + sw.js y manifest.webmanifest en la raíz; --js = solo el paquete
src/pwa/              sw.js (plantilla, __VERSION__), manifest.webmanifest, registro.js (registrarSW(avisar)), logo.svg (fuente del logo y los iconos) · paso 4.5
src/ui/tema.js        iniciarTema() → { actual(), poner(t) } (fase 3: sin botón; lo usa Ajustes), TEMAS, NOMBRES_TEMA: sistema/claro/oscuro en charta:tema → html[data-tema="oscuro"]; variables en estilos.css (como Tabula)
src/nube/config.js    firebaseConfig (proyecto compartido "mis-apps-educativas"), FIREBASE_SDK, RUTA_FICHAS · paso 5.1
src/nube/documento.js aDocumento(ficha, comp, uid), deDocumento(id, datos), mismaComposicion — ficha ⇄ documento, sin SDK
src/nube/nube.js      crearNube({cargar, almacen}): iniciar, entrar (Google), salir, listar, guardar, abrir, borrar; SDK del CDN solo si se usa (charta:nube = hubo sesión)
tests/test_nube.js    con un Firebase falso que aplica las reglas
src/ui/tabula.js      paso 5.2: leerTabula() (IndexedDB «tabula-data», solo lectura), gruposDeTabula(), leerEntrada(?desde, grupo, sesion, tarea, comp), urlVolver() → URL_TABULA (src/rutas.js) + ?charta=…; contrato igual que tabula/js/charta.js
firestore.rules       reglas COMPLETAS del proyecto (copia de tabula/firestore.rules: mantener iguales)
sw.js, manifest.webmanifest   GENERADOS por build.py en la raíz (scope /Charta/); no editar
src/ui/miniatura_ficha.js  paso 5.4: miniaturaDeSvg(svg) → JPEG data URL, dejarParaTabula(titulo, miniatura, almacén, comp?) (charta:aTabula; con comp si el enlace pasa de MAX_ENLACE)
src/ui/borrador.js    fase 1 (R1), sin DOM: crearBorrador(almacén) → guardar(comp, {alumnos, copias, grupo}), leer(hayTipo), hay, descartar; `charta:borrador` = { v, composicion (limpiar), alumnos, copias, grupo?, fecha }. compositor.js lo guarda en cada pintar() (solo en el diseño), al escribir y al ocultar la app
src/ui/capas.js       fase 1 (R2): abrirCapa(alCerrar) → { cerrar(despues) }: entrada de historial por capa; Atrás cierra la de arriba (escucha popstate antes que app.js). La usan el selector y las piezas de piezas.js (una capa que se abre al cerrar otra no se cierra en la misma vuelta)
tests/navegador.py    fases 1 a 8 (fase 8: contraste AA en claro y oscuro de diseño, Imprimir con el ratón, aviso de error, confirmar con peligro, Ajustes, inicio y selector —placeholders incluidos— y controles con nombre accesible; salta lo plegado) · fases 1, 3 y 4 (paginador, Soluciones, Ver ficha, «⋯» de barra y actividad, < 4 pantallas y < 2.500 nodos): Playwright (Chrome) a 390 px (fase 3: menú, Ajustes, confirmar, pestañas, selector modal y auditoría de controles < 44 px y texto < 12,5 px en Inicio, Ajustes, selector, Diseño y Lengua a 390 y 768): Inicio → selector (Atrás) → Diseño → 2 actividades → 25 alumnos → recargar → Seguir → favorita, Tabula, Fori → imprimir; desbordamiento a 360/390/768/1180, consola y nombres fuera del borrador. `python3 tests/navegador.py [capturas]`
src/fori/diapositivas.js  paso 5.3: marcarPasos(svg, ej), diapositivas(ficha, {cajas, fuentes, porEjercicio}), paqueteFori(ficha, {cajas, fuentes, max}) (fase 7: más de MAX_PAQUETE = 2,5 M de caracteres → `compacto: true`, una diapositiva por actividad; si no, Error), cssPasos(k, n); CLAVE_FORI (la ruta URL_FORI está en src/rutas.js; contrato con fori/src/js/05f-charta.js)
tests/test_fori.js    pasos de la solución y diapositivas de todos los tipos; fase 7: paquete grande → compacto o aviso · `--full`
tests/test_contratos.js  fase 7 (R7): API pública y, con ../tabula y ../Fori clonados (o --tabula/--fori, CHARTA_TABULA/CHARTA_FORI), los contratos con Tabula y Fori y firestore.rules · `--exigir` falla si faltan
tests/test_copia.js   fase 7 (R5): copia de seguridad (sin nombres, ida y vuelta, sin duplicar, máximos, archivos ajenos, ajustes inválidos, opcionesDeComp)
tools/medir_fori.js   fase 7 (R9): tamaño del paquete de Fori por tipo (`node tools/medir_fori.js`)
tools/iconos.py       iconos/ desde src/pwa/logo.svg con rsvg-convert (normal, maskable al 80 %, favicon, apple-touch)
dist/index.html       la app construida (se sube al repositorio: la sirve Pages)
salida/               PDF generados por la línea de órdenes (se crea sola)
```

## Núcleo JS (fase 2)
- `generar(opciones, semilla)`: 1 actividad → `completa`, 2 → `media`. Semilla de la variante v: `v=0 ? semilla : mezclar(semilla, v)`; azar de la actividad i: `mezclar(semillaVariante, i+1)`. No pone `id`, `creada` ni `autor` (se añaden al guardar).
- Tipo nuevo: `src/tipos/<id>.js` con `registrar({id, version, generar(params, azar, {tamano}), dibujar(papel, actividad)})` y la forma de `datos`/`solucion` documentada arriba; añadirlo a `src/tipos/familia.<f>.js`; su regla, en `tests/inv/<f>.js`. `dibujar` es un port casi literal de la función del motor (mismas coordenadas); cada ejercicio en `p.ejercicio(id, …)` y cada hueco con su solución (`caja(…, null, fs, sol)`, `B(w, h, sol)`), en el orden de `solucion.huecos`. Enunciado de dos líneas: separadas por "\n".
- Comprobar: añadir su regla en `tests/invariantes.js`, `npm test` (todas las pruebas JS) y `python3 tools/comparar_tipo.py <id> [--media]` (mirar el PNG). Si se añade el tipo, `node tests/test_doradas.js --actualizar` (crea su dorada; las demás no deben cambiar).
- `build.py` solo admite las formas de import/export de su cabecera y **una declaración por `export const`** (falla con mensaje claro si hay otra). Tras cambiar `src/`: `python3 tools/build.py`.

## Motor: `motor/generador_fichas.py` (números de línea aproximados)
| Líneas | Sección |
|---|---|
| 1–48 | Importaciones, `_fuente()` (busca Andika; si no, Poppins), registro de fuentes `PB` (negrita), `PM` (media), `PR` (normal), `stroke()` |
| 49–475 | Dibujos de las 16 representaciones del número: dedos, dado, dominó, marco de diez, palotes, objetos (`shape()` l.185: `c` círculo, `s` estrella, `q` cuadrado, `t` triángulo), regletas, descomposición, letras, recta, bloques, cuadrícula, monedas, ábaco, D/U, atados |
| 476 | `CAT`: catálogo de representaciones (nombre, función, rango mínimo) |
| 503 | `OUT`: carpeta de salida por defecto (`salida/`); `M = 28` (margen) |
| 510 | `pick()`: elige números para lectura y dibujo |
| 526–625 | **Marco de página**: `PALETA`, `AZUL`, `COLOR`, `FAMILIA`, `_titulo()`, `_tarjetas()` · `_ACT`/`_lienzo()`/`_fin()` l.552 (modo actividad: usar el canvas dado y devolver la clave) · `color_familia()` · **`encabezado(titulo, nombre)`** l.569 (Nombre/Fecha/título) · **`panel(rect, num, lineas, color)`** l.586 (panel, número, enunciado y escalado; con `PARTE`=0.5 encaja solo la mitad superior) · `PARTE`, **`_n(filas)`** l.608 (filas que se dibujan: todas o la mitad) · `cabecera()` l.612 |
| 628 | `ficha_rep()` (familia `rep`) |
| 683 | `ficha_combinada()` (¿Qué número es?) |
| 730 | `ficha_suma()` (Suma y dibuja) |
| 766 | Bloque 2 **conteo** · `caja()` l.767 · `CONTEO` l.930 · `ficha_conteo()` l.946 |
| 958 | Bloque 3 **orden** · `_celdas()` l.977 (rejilla; respeta `_n`) · `ORDEN` l.1138 · `ficha_orden()` l.1151 |
| 1163 | Bloque 4 **valor** · `_linea()` l.1176 · `VALOR` l.1292 · `ficha_valor()` l.1301 |
| 1315 | Bloque 5 **sumar** · `_pintar()` l.1344 (rejilla de operaciones; respeta `_n`) · `SUMAR` l.1538 · `ficha_sumar()` l.1555 |
| 1568 | Bloque 6 **restar** · `RESTAR` l.1739 · `ficha_restar()` l.1754 |
| 1767 | Bloque 7 **juegos** · `JUEGOS` l.1942 · `ficha_juegos()` l.1951 |
| 1965 | Bloque 9 **geometría** · `GEOM` l.2164 · `ficha_geometria()` l.2175 |
| 2187 | Bloque 10 **medida** · `MEDIDA` l.2361 · `ficha_medida()` l.2372 |
| 2387 | Bloque 11 **estadística** · `ESTAD` l.2494 · `ficha_estadistica()` l.2501 |
| 2515 | **Actividades**: `_llamar()`, `titulo_modelo()`, **`actividad(cv, rect, params, rnd, num, color, tamano)`** l.2539 → clave |
| 2554 | **Compositor**: `color_modelo()`, `titulo_pagina()`, **`pagina(cv, acts, rnd, titulo, nombre, colores)`** l.2567 → claves (1 actividad: completa; 2: media página cada una; colores distintos si coinciden) |
| 2596 | **API única**: **`generar(spec)`** → `(pdf_bytes, clave)`; una página por alumno, `iguales`/`distintas`, `copias`, `semilla`, `titulo`, `color` |
| 2625 | Línea de órdenes (CLI) y ayuda |

## Patrón de cada familia (importante para la refactorización)
- **Actividad** (paso 1.2): `actividad()` pone el motor en modo actividad (`_ACT`); la `ficha_<familia>()` de siempre dibuja en el canvas dado, `cabecera()` dibuja solo el panel en `rect` (con recorte) y `_fin()` devuelve la clave sin guardar. La ficha de la línea de órdenes sale idéntica.
- **Media página**: mismo diseño y casi mismo tamaño, con la mitad de filas (`_n()`), como la ficha de muestra. Un modelo nuevo debe usar `_celdas()`/`_pintar()` o `_n(filas)` en sus bucles; la prueba avisa si algo se sale.
- Diccionario `FAMILIA = {clave: (TÍTULO, enunciado | lambda(modo), función, [rango_mín])}`.
- `ficha_<familia>(clave, R, seed, …, outdir)`: crea el canvas global `c`, llama a `cabecera()`, después a `fn(top, R, rnd, …)`, que dibuja en **coordenadas de página completa** (de `M` a `W-M` y de `top` a `M`), y **devuelve la clave** (se imprime por consola).
- Al escalar, `cabecera()` encaja ese área de página completa dentro del panel → base para convertir cada modelo en **actividad** que se dibuja en un rectángulo cualquiera (media página o página completa) con `c.saveState()` + `c.transform()`.

## Línea de órdenes
```
python3 motor/generador_fichas.py <familia> <clave> <máx> [opciones]
familias: rep, combinada, suma, conteo, orden, valor, sumar, restar, juegos, geometria (sin rango), medida, estadistica
comunes: --seed N · --color amarillo|rosa|azul|verde
```
Nueva (sobre `generar()`):
```
python3 motor/generador_fichas.py ficha sumar.h20:nivel=con restar.recta:rango=20 --alumnos "Ana,Luis" --distintas [--copias N] [--seed N] [--titulo ...] [--color rosa|rosa,azul] [--salida f.pdf]
python3 motor/generador_fichas.py modelos     (lista de modelos, rangos, tamaños y opciones)
```
Ejecutar sin argumentos para ver todas las claves y opciones.

## Catálogo actual (1.º, Matemáticas)
- **rep** (16): dedos, dado, domino, marco, palotes, objetos, regletas, descomp, letras, recta, bloques, cuadricula, monedas, abaco, du, atados · `--lectura`
- **combinada**, **suma**
- **conteo** (10): cuenta, anterior, falta, serie1, serie2, serie5, serie10, series, tabla, camino · `--huecos`, `--modo ambos|anterior|posterior`
- **orden** (8): mayor, signos, grupo, ordena1, ordena2, entre, ordinales, cantidad · `--n`, `--modo`, `--cerca`
- **valor** (6): agrupa, canje, descdu, dunum, pares, cifra · `--nivel completas|mezcla`, `--modo suma|clasifica`
- **sumar** (14): dibujos, recta, h10, h20, h100, vertical, dobles, comp10, comp20, hueco, decenas, encadenadas, piramide, tabla · `--nivel sin|con|mezcla`, `--modo dibujo|bloques`, `--huecos`
- **restar** (12): quita, recta, r10, r20, r100, vertical, mitades, faltan, hueco, decenas, encadenadas, familia · `--nivel`, `--modo dibujo|bloques`
- **juegos** (6): cuadrado, laberinto, une, cadena, oculto, colorea · `--nivel`, `--modo suma|resta|mezcla`, `--n`
- **geometria** (8): figuras, cuenta, cuerpos, rueda, lineas, posiciones, simetria, copia · `--modo tipo|cierre`, `--n`
- **medida** (8): dinero, precios, reloj, reloj2, calendario, tiempo, longitud, capacidad · `--modo centimos|cambio|punto|media|dias|meses|compara`, `--n` (mes del calendario)
- **estadistica** (4): pictograma, recuento, barras, patrones · `--modo dos|lee|hueco`
- Pendiente: **bloque 8, problemas** (aparcado por Iván).
