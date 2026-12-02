# Charta · Matemáticas de 3.º — Guion de tipología de fichas

> Guion **aprobado** por Iván (23-11-2026). **Decisiones**: rango por defecto **9999**; números de cuatro cifras **sin punto** en las fichas (4352, norma RAE; en este documento los ejemplos con punto son solo para leerlo); romanos **hasta 100**; multiplicar en vertical **solo por una cifra**; división con la **caja española, con resto** (divisor de 1 cifra, dividendo de 2–3; exactas, con resto o mezcladas); **sí** al bloque de pensamiento computacional.
> Base: los tipos de 1.º y 2.º (♻ / 🔧) + nuevos (✨). Currículo andaluz (Orden de 30-5-2023, **segundo ciclo**, MAT.2.*): naturales **hasta 9999**; fracciones propias con denominador **hasta 12**; ordinales hasta el **99.º**; **números romanos**; tablas de multiplicar; suma, resta, multiplicación y **división** (reparto y partición); euros **y céntimos**; km, m, cm, mm · kg, g · l, ml; tiempo y duraciones; perímetro; paralelas, perpendiculares y oblicuas; traslaciones y simetrías; = ≠ < >; patrones; pictogramas, barras, frecuencia y **moda**; **seguro, posible e imposible**; algoritmos sencillos.

## Leyenda
Igual que en 2.º: **C / M** (completa / media), ♻ reutiliza, 🔧 amplía, ✨ nuevo, 📦 recuadro «Pega aquí el dibujo».

## Opciones comunes de 3.º
- **Números: hasta el N**: 1000, 2000… 9000 y 9999 (de 1000 en 1000). **Por defecto, 9999**; el repaso de 2.º se hace bajando el rango.
- **Sin punto de millares** en las fichas (4352). Ojo: comprobar que ningún formateador de 1.º/2.º meta punto o espacio.
- Llevadas en cuatro cifras: sin · con · mezcladas.

---

## Bloque 1 · Los números hasta el 9999
- 🔧 `rep.bloques` (C/M): **cubo de mil** (dibujo plano en perspectiva).
- 🔧 `rep.abaco` (C/M): cuatro varillas (UM, C, D, U).
- 🔧 `rep.du` → **UM, C, D, U** (C/M).
- 🔧 `rep.letras` (C/M): hasta nueve mil novecientos noventa y nueve («mil», «dos mil»…).
- 🔧 `rep.recta` (C/M): tramos de 1000 en 1000, de 100 en 100 y de 10 en 10.
- 🔧 `rep.descomp` (C/M): 4352 = 4000 + 300 + 50 + 2 y 4 UM + 3 C + 5 D + 2 U.
- 🔧 `combinada` · **¿Qué número es?** con millares.
- ✨ `rep.romanos` · **Números romanos** (C/M): I, V, X, L, C, **hasta 100**; romano → decimal y al revés.

## Bloque 2 · Contar y series
- ♻ `conteo.*` hasta 9999; 🔧 series con salto de **1000** y hacia atrás; `conteo.tabla` desde cualquier centena.

## Bloque 3 · Orden y comparación
- ♻ `orden.*` hasta 9999; 🔧 `orden.signos` con cuatro cifras (<, >, =, ≠).
- 🔧 `orden.ordinales` hasta el **99.º** (trigésimo, cuadragésimo… nonagésimo noveno).
- 🔧 `orden.redondea`: a la decena, a la **centena** y al **millar**.
- ✨ `orden.estima` · **Estima** (C/M): redondear y sumar o restar para dar un resultado aproximado.

## Bloque 4 · Valor posicional
- 🔧 `valor.descdu`, `valor.dunum`, `valor.cifra`, `valor.canje` con **millares** (10 C = 1 UM).
- ♻ `valor.pares`.

## Bloque 5 · Sumar y restar
- 🔧 `sumar.vertical` / `restar.vertical` (C/M): **cuatro cifras**, llevadas, tres sumandos y **prueba de la resta**.
- 🔧 `sumar.decenas` / `restar.decenas`: centenas y millares (3000 + 400, 5200 − 300).
- ♻ `sumar.hueco`, `restar.hueco`, `restar.familia`, encadenadas, recta (saltos de 100 y 1000).

## Bloque 6 · Multiplicar (ampliación del bloque 13 de 2.º)
- 🔧 `multiplicar.tablas`: **todas** las tablas (del 0 al 10).
- ✨ `multiplicar.vertical` · **Multiplicaciones en vertical** (C/M): **solo por una cifra** (2 o 3 cifras arriba), con y sin llevadas. Por dos cifras, en 4.º.
- ✨ `multiplicar.por10` (C/M): × 10, × 100 y × 1000.
- ✨ `multiplicar.dobletriple` · **Doble, triple, mitad y tercio** (C/M).
- ♻ `multiplicar.grupos`, `.filas`, `.problemas`.

## Bloque 7 · Dividir
- 🔧 `multiplicar.reparto` → con el signo **÷** (opción).
- ✨ `dividir.tabla` · **Divisiones de la tabla** (C/M): 24 ÷ 6 = ☐ y su multiplicación («36 ÷ 4 = 9 porque 9 × 4 = 36»).
- ✨ `dividir.vertical` · **Divisiones con la caja** (C/M), **caja española** (divisor a la derecha, cociente debajo): divisor de **una cifra**; dividendo de 2 o 3 cifras; **exactas / con resto / mezcladas**; prueba (d × c + r = D).
- ✨ `dividir.familia` (C/M): la familia de la multiplicación y la división (3 × 4, 4 × 3, 12 ÷ 3, 12 ÷ 4).

## Bloque 8 · Fracciones (✨ todo nuevo)
- ✨ `fraccion.lee` · **¿Qué parte está coloreada?** (C/M): círculos, rectángulos y tiras; denominador hasta 12. Escribir la fracción y leerla (un tercio, tres quintos…).
- ✨ `fraccion.colorea` · **Colorea la fracción** (C/M).
- ✨ `fraccion.letras` · **La fracción en letras** (C/M), en los dos sentidos.
- ✨ `fraccion.compara` (C/M): mismo denominador (y, con dibujo, mismo numerador).
- ✨ `fraccion.de` · **La fracción de un número** (C/M): ⅓ de 12 (con dibujo de grupos como ayuda).
- ✨ `fraccion.recta` (C/M): fracciones en la recta entre 0 y 1.

## Bloque 9 · Juegos numéricos
- ♻ Los 6 de 1.º con operaciones de 3.º (también × y ÷ de la tabla).

## Bloque 10 · Problemas
- ♻ `problemas.*` hasta 9999; 🔧 `problemas.dospasos` con × y ÷; 🔧 `problemas.dinero` con **céntimos**.
- ✨ `problemas.division` (C/M): reparto y agrupamiento, también «¿cuántos sobran?».
- ✨ `problemas.datos` · **¿Qué pregunta falta? / ¿Qué dato sobra?** (C/M).

## Bloque 11 · Geometría
- ♻ `geometria.figuras`, `lados`, `cuerpos`, `simetria`, `copia`, `itinerario`.
- 🔧 `geometria.lineas`: **paralelas, perpendiculares, oblicuas**; rectas, semirrectas y segmentos.
- ✨ `geometria.angulos` · **Los ángulos** (C/M): recto, agudo, obtuso (con la escuadra, sin transportador).
- ✨ `geometria.perimetro` · **El perímetro** (C/M): polígonos con la medida de los lados y en cuadrícula (cada lado de un cuadradito = 1 cm).
- ✨ `geometria.traslada` · **Traslada la figura** (C): en cuadrícula, con flechas.
- 🔧 `geometria.cuerpos`: caras, aristas y vértices (prisma, pirámide, cubo).

## Bloque 12 · Medida
- 🔧 `medida.longitud`: **km, m, cm, mm**; regla en mm reales; equivalencias (1 m = 100 cm, 1 cm = 10 mm, 1 km = 1000 m).
- 🔧 `medida.masa`: **kg y g** (1 kg = 1000 g; ½ y ¼ kg).
- 🔧 `medida.capacidad`: **l y ml** (½ l, ¼ l).
- 🔧 `medida.euros`, `medida.dinero`, `medida.precios` con **céntimos** (monedas de 1 a 50 céntimos; 2,50 €).
- 🔧 `medida.reloj`, `reloj2`: **minutos** sueltos (de 5 en 5 y de 1 en 1), «y veinte», «menos diez».
- ✨ `medida.duracion` · **¿Cuánto dura?** (C/M): de las 9:15 a las 10:40.
- 🔧 `medida.tiempo`, ♻ `medida.calendario`.
- ✨ `medida.unidad` · **¿Qué unidad usarías?** (C/M): km, m, cm, mm / kg, g / l, ml.

## Bloque 13 · Estadística y probabilidad
- 🔧 `estadistica.barras`, `pictograma`, `recuento`: frecuencia y **moda**; comparar dos grupos.
- ✨ `estadistica.probable` · **¿Seguro, posible o imposible?** (C/M): bolsas de bolas de colores y ruletas dibujadas.
- ♻ `estadistica.patrones`.

## Bloque 14 · Trucos de cálculo mental
- ♻ Los de 2.º que sirvan; ✨ trucos de 3.º (**comprobar con la lista de 3.º de Calculi**): ×10/×100, ±1000, dobles y mitades de centenas, multiplicar por 5 (× 10 y mitad), restar llegando a la centena.

## Bloque 15 · Pensamiento computacional (decidido: sí)
- ✨ `algoritmo.sigue` · **Sigue las instrucciones** (C): secuencias con bucles sencillos («repite 3 veces: → ↑») sobre la cuadrícula de `geometria.itinerario`: dibujar el camino, decir dónde se llega o escribir el programa de un camino dibujado.

---

## Cómo encaja en la app
- Como en 2.º: `cursos: {"3": {rangos, rango}}` en el catálogo; declaración en `motor/modelos_3.py` (como `modelos_2.py`), opciones con `rmin`/`curso`.
- Bloques nuevos en el catálogo: **Dividir**, **Fracciones** y **Pensamiento computacional**.

## Lotes
0. Catálogo de 3.º + números hasta 9999 (letras, representaciones con millares, recta) + romanos. (Opus)
1. ♻ Reutilizados con rangos hasta 9999 (comprobar que escalan). (Sonnet)
2. 🔧 Valor posicional y sumas y restas de cuatro cifras; redondeo y estimación. (Sonnet)
3. Multiplicar: tablas, vertical por una cifra, ×10/100/1000, doble/triple. (Sonnet)
4. Dividir: de la tabla, con la caja, familia; problemas de división. (Opus: la caja)
5. Fracciones. (Opus)
6. Medida con céntimos, mm, g, ml, minutos y duraciones. (Sonnet)
7. Geometría (ángulos, perímetro, paralelas, traslación) y estadística (moda, probabilidad). (Sonnet)
8. Trucos de 3.º y pensamiento computacional. (Sonnet)
