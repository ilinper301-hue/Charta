// Charta · fichas doradas (paso 2.5): opciones + semilla → JSON y SVG esperados.
// Uso: node tests/test_doradas.js               (compara con tests/doradas.json)
//      node tests/test_doradas.js --actualizar  (reescribe doradas.json: SOLO si el cambio es intencionado)
// Si falla, una ficha ya guardada (Tabula/Fori) o una «Otra variante» saldría distinta:
// o es un error, o hay que subir la «version» del tipo y actualizar las doradas.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { generar } from "../src/nucleo/ficha.js";
import { listaTipos } from "../src/tipos/index.js";
import { hojas } from "../src/render/hoja.js";
import { contador } from "./comun.js";

const RUTA = new URL("./doradas.json", import.meta.url).pathname;
const ACTUALIZAR = process.argv.includes("--actualizar");
const hash = (s) => createHash("sha256").update(s).digest("hex").slice(0, 16);

/** Casos fijos: uno por tipo (opciones por defecto) + combinaciones, variantes, nombres y B/N. */
const CASOS = [
  ...listaTipos().sort().map((id) => ({ nombre: id, opciones: { actividades: [{ tipo: id }] }, semilla: 1 })),
  { nombre: "dos actividades", semilla: 7, opciones: { actividades: [{ tipo: "sumar.h20", params: { nivel: "con" } }, { tipo: "restar.recta", params: { rango: 20 } }] } },
  { nombre: "mismo color corregido", semilla: 3, opciones: { actividades: [{ tipo: "orden.signos", color: "rosa" }, { tipo: "conteo.serie1", color: "rosa" }] } },
  { nombre: "variantes y título", semilla: 42, opciones: { titulo: "Repaso del lunes", variantes: 3, actividades: [{ tipo: "sumar.vertical", params: { nivel: "mezcla", rango: 100 } }, { tipo: "medida.reloj", params: { modo: "media" } }] } },
  // Matemáticas 3.º · lote 0 (millares)
  { nombre: "3.º bloques y recta hasta 9999", semilla: 8, opciones: { actividades: [{ tipo: "rep.bloques", curso: 3, params: { rango: 9999 } }, { tipo: "rep.recta", curso: 3, params: { rango: 9999 } }] } },
  { nombre: "3.º ¿Qué número es? hasta 9999", semilla: 8, opciones: { actividades: [{ tipo: "combinada.combinada", curso: 3, params: { rango: 9999 } }] } },
  // Matemáticas 2.º · lote 2 (tres cifras)
  { nombre: "2.º sumas en vertical", semilla: 8, opciones: { actividades: [{ tipo: "sumar.vertical", params: { rango: 999, nivel: "ud", sumandos: 3 } }] } },
  { nombre: "2.º restas con prueba", semilla: 8, opciones: { actividades: [{ tipo: "restar.vertical", params: { rango: 999, nivel: "con", prueba: true } }] } },
  { nombre: "2.º descomposición y canjes", semilla: 8, opciones: { actividades: [{ tipo: "valor.descdu", params: { rango: 999, modo: "suma" } }, { tipo: "valor.canje", params: { rango: 500 } }] } },
  { nombre: "2.º recta de 10 en 10 y de 100 en 100", semilla: 8, opciones: { actividades: [{ tipo: "sumar.recta", params: { rango: 999 } }, { tipo: "restar.recta", params: { rango: 999, salto: 100 } }] } },
  { nombre: "2.º encadenadas", semilla: 8, opciones: { actividades: [{ tipo: "sumar.encadenadas", params: { rango: 999, sumandos: 4 } }, { tipo: "restar.encadenadas", params: { rango: 999, salto: 100 } }] } },
  { nombre: "2.º dobles y mitades", semilla: 8, opciones: { actividades: [{ tipo: "sumar.dobles", params: { rango: 100, operacion: "mezcla" } }] } },
  { nombre: "2.º agrupa en centenas", semilla: 8, opciones: { actividades: [{ tipo: "valor.agrupa", params: { rango: 300 } }] } },
  { nombre: "2.º decenas y cifra", semilla: 8, opciones: { actividades: [{ tipo: "sumar.decenas", params: { rango: 999 } }, { tipo: "valor.cifra", params: { rango: 999 } }] } },
  // Matemáticas 2.º · lote 3 (medida)
  { nombre: "2.º reloj con cuartos", semilla: 8, opciones: { actividades: [{ tipo: "medida.reloj", curso: 2, params: { modo: "todas" } }, { tipo: "medida.reloj2", curso: 2, params: { modo: "cuarto" } }] } },
  { nombre: "2.º medidas del tiempo", semilla: 8, opciones: { actividades: [{ tipo: "medida.tiempo", curso: 2, params: { modo: "equivalencias" } }, { tipo: "medida.tiempo", curso: 2, params: { modo: "horas" } }] } },
  { nombre: "2.º dinero y compras", semilla: 8, opciones: { actividades: [{ tipo: "medida.dinero", params: { rango: 300 } }, { tipo: "medida.precios", params: { rango: 100, modo: "cambio" } }] } },
  { nombre: "2.º regla y ¿m o cm?", semilla: 8, opciones: { actividades: [{ tipo: "medida.longitud", curso: 2, params: { modo: "regla" } }, { tipo: "medida.longitud", curso: 2, params: { modo: "mcm" } }] } },
  { nombre: "2.º lados (dos actividades)", semilla: 8, opciones: { actividades: [{ tipo: "geometria.lados", curso: 2, params: {} }, { tipo: "geometria.lados", curso: 2, params: {} }] } },
  { nombre: "2.º itinerario con flechas", semilla: 8, opciones: { actividades: [{ tipo: "geometria.itinerario", curso: 2, params: { modo: "flechas" } }] } },
  { nombre: "2.º barras con escala", semilla: 8, opciones: { actividades: [{ tipo: "estadistica.barras", curso: 2, params: { modo: "lee", escala: 5, pregunta: "mas" } }] } },
  { nombre: "2.º euros y masa", semilla: 8, opciones: { actividades: [{ tipo: "medida.euros", curso: 2, params: { rango: 200 } }, { tipo: "medida.masa", curso: 2, params: {} }] } },
  { nombre: "nombres y B/N", semilla: 5, nombres: ["Ana", "Luis", "Marta"], bn: true, opciones: { variantes: 2, actividades: [{ tipo: "rep.dado", params: { lectura: true } }, { tipo: "rep.marco", params: { rango: 20 } }] } },
  // Espacio en la ficha · paso 2: rejilla elástica y «Más ejercicios»
  { nombre: "más ejercicios: mayor o menor", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "orden.mayor" }] } },
  { nombre: "más ejercicios: mayor o menor en media", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "orden.mayor", params: { rango: 9999 }, curso: 3 }, { tipo: "orden.signos" }] } },
  // Espacio en la ficha · paso 3, lote 1 (familia orden)
  ...["orden.cantidad", "orden.entre", "orden.grupo", "orden.signos", "orden.redondea"].map((t) => ({ nombre: "más ejercicios: " + t, semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: t, ...(t === "orden.redondea" ? { curso: 3, params: { rango: 9999 } } : {}) }] } })),
  { nombre: "más ejercicios en media: entre, grupo y cantidad", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "orden.entre" }, { tipo: "orden.grupo" }] } },
  { nombre: "más ejercicios en media: cantidad y redondea", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "orden.cantidad" }, { tipo: "orden.redondea", curso: 3, params: { rango: 9999 } }] } },
  { nombre: "más ejercicios: ordena del 30 al 40 (dos columnas)", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "orden.ordena1", params: { rango: 40, desde: 30 } }] } },
  { nombre: "más ejercicios en media: ordena de mayor a menor, 5 números", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "orden.ordena2", params: { rango: 100, n: 5, desde: 50, cerca: true } }, { tipo: "orden.ordena1" }] } },
  { nombre: "desde: signos, un número entre dos y valor de la cifra", semilla: 4, opciones: { actividades: [{ tipo: "orden.signos", params: { rango: 100, desde: 50 } }, { tipo: "valor.cifra", params: { rango: 100, desde: 50 } }] } },
  { nombre: "desde: representaciones desde el 20", semilla: 4, opciones: { actividades: [{ tipo: "rep.marco", params: { rango: 40, desde: 20 } }] } },
  { nombre: "desde: series y camino desde el 50", semilla: 4, opciones: { actividades: [{ tipo: "conteo.serie5", params: { rango: 100, desde: 50 } }, { tipo: "conteo.anterior", params: { rango: 100, desde: 60 } }] } },
  // Espacio en la ficha · paso 3, lote 2 (familia conteo)
  ...["conteo.anterior", "conteo.cuenta", "conteo.falta", "conteo.serie1", "conteo.serie2", "conteo.serie5", "conteo.serie10", "conteo.series"].map((t) => ({ nombre: "más ejercicios: " + t, semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: t }] } })),
  { nombre: "más ejercicios en media: anterior y cuenta", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "conteo.anterior" }, { tipo: "conteo.cuenta" }] } },
  { nombre: "más ejercicios en media: falta y serie1", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "conteo.falta" }, { tipo: "conteo.serie1" }] } },
  // Trucos (Calculi): rejilla elástica. 3.º «Sumar 9» (3 columnas) y 2.º encadenado (2 columnas), completa y media
  { nombre: "más ejercicios: trucos sumar9 (3.º)", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "trucos.sumar9", curso: 3, params: { rango: 9999 } }] } },
  { nombre: "más ejercicios: trucos encadenado 2.º", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "trucos.sumar919", curso: 2 }] } },
  { nombre: "más ejercicios en media: sumar9 y compensar2", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "trucos.sumar9", curso: 3, params: { rango: 9999 } }, { tipo: "trucos.compensar2", curso: 2 }] } },
  { nombre: "más ejercicios: palabra.cuenta (número y casillas)", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "palabra.cuenta", curso: 1 }, { tipo: "palabra.cuenta", curso: 1, params: { respuesta: "casillas", letras: 6 } }] } },
  // Espacio en la ficha · paso 3, Lengua 1.º (una palabra por fila → 2 columnas)
  ...["fono.inicial", "fono.posicion", "fono.silabas", "fono.larga", "fono.quita", "letra.busca", "letra.dictado", "silaba.separa", "silaba.ordena", "silaba.falta", "silaba.junta", "palabra.letras", "palabra.plural", "palabra.contrarios"].map((t) => ({ nombre: "más ejercicios: " + t, semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: t, curso: 1 }] } })),
  { nombre: "más ejercicios en media: inicial, posicion y silabas (colorear)", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "fono.inicial", curso: 1 }, { tipo: "fono.posicion", curso: 1 }] } },
  { nombre: "más ejercicios en media: larga (mezcla) y quita", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "fono.larga", curso: 1, params: { cual: "mezcla" } }, { tipo: "fono.quita", curso: 1, params: { quitar: "mezcla" } }] } },
  { nombre: "más ejercicios en media: separa (rayas) y ordena", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "silaba.separa", curso: 1, params: { modo: "rayas" } }, { tipo: "silaba.ordena", curso: 1 }] } },
  { nombre: "más ejercicios en media: falta sin ayuda y junta", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "silaba.falta", curso: 1, params: { ayuda: "sin" } }, { tipo: "silaba.junta", curso: 1 }] } },
  { nombre: "más ejercicios en media: letras marcada y plural -es", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "palabra.letras", curso: 1, params: { marca: "primera" } }, { tipo: "palabra.plural", curso: 1, params: { plural: "es", sentido: "alreves" } }] } },
  { nombre: "más ejercicios en media: contrarios (escribir) y fono.silabas (número)", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "palabra.contrarios", curso: 1, params: { tarea: "escribe" } }, { tipo: "fono.silabas", curso: 1, params: { respuesta: "numero" } }] } },
  // Espacio en la ficha · paso 3, lote 3 (sumar y restar: rejilla elástica de operaciones)
  ...["sumar.h10", "sumar.h20", "sumar.h100", "sumar.hueco", "sumar.dobles", "sumar.comp10", "sumar.comp20", "sumar.decenas", "sumar.encadenadas", "sumar.piramide", "restar.r10", "restar.r20", "restar.r100", "restar.hueco", "restar.decenas", "restar.encadenadas", "restar.faltan", "restar.mitades"].map((t) => ({ nombre: "más ejercicios: " + t, semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: t }] } })),
  { nombre: "más ejercicios: 3.º sumas con hueco hasta 9999", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "sumar.hueco", curso: 3, params: { rango: 9999, nivel: "con" } }] } },
  { nombre: "más ejercicios: 3.º decenas y restas de decenas", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "sumar.decenas", curso: 3, params: { rango: 9999 } }, { tipo: "restar.decenas", curso: 3, params: { rango: 9999 } }] } },
  { nombre: "más ejercicios: 2.º encadenadas, dobles y mitades", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "sumar.encadenadas", curso: 2, params: { rango: 999, sumandos: 4 } }, { tipo: "sumar.dobles", curso: 2, params: { rango: 100, operacion: "mezcla" } }] } },
  { nombre: "más ejercicios en media: sumar.h20 y restar.hueco", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "sumar.h20", params: { nivel: "mezcla" } }, { tipo: "restar.hueco", curso: 2, params: { rango: 100, nivel: "con" } }] } },
  { nombre: "más ejercicios en media: pirámide y completa hasta 10", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "sumar.piramide" }, { tipo: "sumar.comp10" }] } },
  { nombre: "más ejercicios en media: dobles con dibujos y mitades", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "sumar.dobles", params: { modo: "dibujo" } }, { tipo: "restar.mitades", params: { modo: "dibujo" } }] } },
  { nombre: "más ejercicios en media: faltan y encadenadas", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "restar.faltan", params: { rango: 20 } }, { tipo: "restar.encadenadas", params: { rango: 20 } }] } },
  // Espacio en la ficha · paso 3, lote 4 (valor, juegos y geometría)
  ...["valor.agrupa", "valor.descdu", "valor.dunum", "valor.pares", "valor.canje", "valor.cifra", "juegos.cuadrado", "juegos.oculto", "geometria.lados", "geometria.rueda"].map((t) => ({ nombre: "más ejercicios: " + t, semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: t, ...(t === "valor.agrupa" ? { params: { rango: 20 } } : t === "juegos.oculto" ? { params: { rango: 20 } } : {}) }] } })),
  { nombre: "más ejercicios: 3.º descomposición, número y canje con millares", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "valor.descdu", curso: 3, params: { rango: 9999, modo: "suma" } }, { tipo: "valor.canje", curso: 3, params: { rango: 9999 } }] } },
  { nombre: "más ejercicios: 3.º decenas y unidades, y valor de la cifra", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "valor.dunum", curso: 3, params: { rango: 9999, nivel: "completas" } }, { tipo: "valor.cifra", curso: 3, params: { rango: 9999 } }] } },
  { nombre: "más ejercicios: 2.º descomposición con ceros y canje", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "valor.descdu", curso: 2, params: { rango: 999, nivel: "completas" } }, { tipo: "valor.cifra", curso: 2, params: { rango: 999 } }] } },
  { nombre: "más ejercicios en media: agrupa y pares", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "valor.agrupa", params: { rango: 30 } }, { tipo: "valor.pares", params: { rango: 20 } }] } },
  { nombre: "más ejercicios en media: descomposición y número (1.º)", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "valor.descdu", params: { rango: 50, nivel: "completas" } }, { tipo: "valor.dunum", params: { rango: 90 } }] } },
  { nombre: "más ejercicios en media: canje, cifra, oculto y cuadrado", semilla: 4, opciones: { cantidad: "mas", paginas: [{ actividades: [{ tipo: "valor.canje", params: { rango: 50 } }, { tipo: "valor.cifra", params: { rango: 50 } }] }, { actividades: [{ tipo: "juegos.oculto", params: { rango: 30 } }, { tipo: "juegos.cuadrado", params: { rango: 20 } }] }] } },
  { nombre: "más ejercicios en media: lados y rueda", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "geometria.lados", curso: 2 }, { tipo: "geometria.rueda", curso: 2 }] } },
  { nombre: "más ejercicios: oculto con rango 10 (sin más banco) y pares con rango 10", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "juegos.oculto" }, { tipo: "valor.pares" }] } },
  // 3.º · lote 3 (multiplicar): vertical, por 10/100/1000, doble/triple, y las tablas del 6 al 9
  { nombre: "3.º multiplicar vertical (3 cifras, mezcla)", semilla: 7, opciones: { actividades: [{ tipo: "multiplicar.vertical", curso: 3, params: { cifras: 3, nivel: "mezcla" } }] } },
  { nombre: "3.º multiplicar vertical y por 10 en media", semilla: 7, opciones: { actividades: [{ tipo: "multiplicar.vertical", curso: 3, params: { nivel: "con" } }, { tipo: "multiplicar.por10", curso: 3 }] } },
  { nombre: "3.º por 10, 100 y 1000 con hueco", semilla: 7, opciones: { actividades: [{ tipo: "multiplicar.por10", curso: 3, params: { modo: "hueco" } }] } },
  { nombre: "3.º más ejercicios: por 10 y doble/triple", semilla: 7, opciones: { cantidad: "mas", actividades: [{ tipo: "multiplicar.por10", curso: 3, params: { por: "100" } }] } },
  { nombre: "3.º doble, triple, mitad y tercio", semilla: 7, opciones: { actividades: [{ tipo: "multiplicar.dobletriple", curso: 3, params: { modo: "todo" } }] } },
  { nombre: "3.º más ejercicios en media: doble/triple y mitad/tercio", semilla: 7, opciones: { cantidad: "mas", actividades: [{ tipo: "multiplicar.dobletriple", curso: 3 }, { tipo: "multiplicar.dobletriple", curso: 3, params: { modo: "mitad" } }] } },
  { nombre: "3.º tablas del 6 al 9 y todas", semilla: 7, opciones: { actividades: [{ tipo: "multiplicar.tablas", curso: 3, params: { tablas: "7" } }, { tipo: "multiplicar.tablas", curso: 3, params: { tablas: "2a10", modo: "hueco" } }] } },
  { nombre: "3.º problemas de multiplicar con la tabla del 8", semilla: 7, opciones: { actividades: [{ tipo: "multiplicar.problemas", curso: 3, params: { tablas: "8" } }] } },
  // 3.º · lote 6 (medida): cambiar de unidad, unidad adecuada, duración, reloj con minutos, euros y céntimos
  { nombre: "3.º cambia de unidad (mezcla) y qué unidad usarías", semilla: 7, opciones: { actividades: [{ tipo: "medida.equivale", curso: 3 }, { tipo: "medida.unidad", curso: 3 }] } },
  { nombre: "3.º cambia de unidad: masa, de pequeña a grande", semilla: 7, opciones: { actividades: [{ tipo: "medida.equivale", curso: 3, params: { magnitud: "masa", modo: "menor" } }] } },
  { nombre: "3.º más ejercicios: unidad (longitud) y equivalencias", semilla: 7, opciones: { cantidad: "mas", actividades: [{ tipo: "medida.unidad", curso: 3, params: { magnitud: "longitud" } }, { tipo: "medida.equivale", curso: 3, params: { magnitud: "longitud" } }] } },
  { nombre: "3.º cuánto dura (mezcla, cuartos)", semilla: 7, opciones: { actividades: [{ tipo: "medida.duracion", curso: 3, params: { tarea: "mezcla", paso: 15 } }] } },
  { nombre: "3.º a qué hora termina y más ejercicios", semilla: 7, opciones: { cantidad: "mas", actividades: [{ tipo: "medida.duracion", curso: 3, params: { tarea: "fin" } }] } },
  { nombre: "3.º relojes con minutos (de 5 en 5 y de 1 en 1)", semilla: 7, opciones: { actividades: [{ tipo: "medida.reloj", curso: 3, params: { modo: "cinco" } }] } },
  { nombre: "3.º dibuja las agujas con minutos de 1 en 1", semilla: 7, opciones: { actividades: [{ tipo: "medida.reloj2", curso: 3, params: { modo: "minuto" } }] } },
  { nombre: "3.º euros y céntimos y compras con céntimos", semilla: 7, opciones: { actividades: [{ tipo: "medida.dinero", curso: 3, params: { modo: "mixto" } }, { tipo: "medida.precios", curso: 3, params: { centimos: true } }] } },
  { nombre: "3.º la vuelta con céntimos", semilla: 7, opciones: { actividades: [{ tipo: "medida.precios", curso: 3, params: { centimos: true, modo: "cambio" } }] } },
  // 3.º · lote 7 (geometría y estadística): ángulos, perímetro, traslación, líneas, cuerpos, moda, dos clases y probabilidad
  { nombre: "3.º los ángulos", semilla: 7, opciones: { actividades: [{ tipo: "geometria.angulos", curso: 3 }] } },
  { nombre: "3.º los ángulos más ejercicios en media", semilla: 7, opciones: { cantidad: "mas", actividades: [{ tipo: "geometria.angulos", curso: 3 }, { tipo: "geometria.angulos", curso: 3 }] } },
  { nombre: "3.º el perímetro con las medidas de los lados", semilla: 7, opciones: { actividades: [{ tipo: "geometria.perimetro", curso: 3 }] } },
  { nombre: "3.º el perímetro en la cuadrícula (completa y media)", semilla: 7, opciones: { paginas: [{ actividades: [{ tipo: "geometria.perimetro", curso: 3, params: { modo: "cuadricula" } }] }, { actividades: [{ tipo: "geometria.perimetro", curso: 3 }, { tipo: "geometria.perimetro", curso: 3, params: { modo: "cuadricula" } }] }] } },
  { nombre: "3.º el perímetro: más ejercicios", semilla: 7, opciones: { cantidad: "mas", actividades: [{ tipo: "geometria.perimetro", curso: 3, params: { modo: "cuadricula" } }] } },
  { nombre: "3.º traslada la figura (completa y media)", semilla: 7, opciones: { paginas: [{ actividades: [{ tipo: "geometria.traslada", curso: 3 }] }, { actividades: [{ tipo: "geometria.traslada", curso: 3 }, { tipo: "geometria.traslada", curso: 3 }] }] } },
  { nombre: "3.º traslada la figura: más ejercicios", semilla: 7, opciones: { cantidad: "mas", actividades: [{ tipo: "geometria.traslada", curso: 3 }] } },
  { nombre: "3.º líneas paralelas, perpendiculares y oblicuas", semilla: 7, opciones: { actividades: [{ tipo: "geometria.lineas", curso: 3, params: { modo: "paralelas" } }] } },
  { nombre: "3.º recta, semirrecta y segmento (media)", semilla: 7, opciones: { actividades: [{ tipo: "geometria.lineas", curso: 3, params: { modo: "rectas" } }, { tipo: "geometria.lineas", curso: 3, params: { modo: "paralelas" } }] } },
  { nombre: "3.º cuerpos: caras, aristas y vértices (completa y media)", semilla: 7, opciones: { paginas: [{ actividades: [{ tipo: "geometria.cuerpos", curso: 3, params: { modo: "elementos" } }] }, { actividades: [{ tipo: "geometria.cuerpos", curso: 3, params: { modo: "elementos" } }, { tipo: "geometria.cuerpos", curso: 3 }] }] } },
  { nombre: "3.º ¿seguro, posible o imposible?", semilla: 7, opciones: { actividades: [{ tipo: "estadistica.probable", curso: 3 }] } },
  { nombre: "3.º ¿seguro, posible o imposible? más ejercicios en media", semilla: 7, opciones: { cantidad: "mas", actividades: [{ tipo: "estadistica.probable", curso: 3 }, { tipo: "estadistica.probable", curso: 3 }] } },
  { nombre: "3.º gráfico de barras: la moda", semilla: 7, opciones: { actividades: [{ tipo: "estadistica.barras", curso: 3, params: { modo: "lee", moda: true } }] } },
  { nombre: "3.º gráfico de barras de dos clases (escala de 2)", semilla: 7, opciones: { actividades: [{ tipo: "estadistica.barras", curso: 3, params: { grupos: "dos", escala: 2 } }] } },
  { nombre: "3.º gráfico de barras de dos clases con la moda", semilla: 7, opciones: { actividades: [{ tipo: "estadistica.barras", curso: 3, params: { grupos: "dos", moda: true } }] } },
  { nombre: "3.º pictograma con la moda", semilla: 7, opciones: { actividades: [{ tipo: "estadistica.pictograma", curso: 3, params: { moda: true } }] } },
  { nombre: "3.º pictograma de dos clases (cada punto vale 2)", semilla: 7, opciones: { actividades: [{ tipo: "estadistica.pictograma", curso: 3, params: { grupos: "dos", modo: "dos" } }] } },
  { nombre: "3.º pictograma de dos clases con la moda", semilla: 7, opciones: { actividades: [{ tipo: "estadistica.pictograma", curso: 3, params: { grupos: "dos", moda: true } }] } },
  { nombre: "3.º cuenta y anota con la moda", semilla: 7, opciones: { actividades: [{ tipo: "estadistica.recuento", curso: 3, params: { moda: true } }] } },
  { nombre: "3.º cuenta y anota de dos clases", semilla: 7, opciones: { actividades: [{ tipo: "estadistica.recuento", curso: 3, params: { grupos: "dos" } }] } },
  { nombre: "3.º cuenta y anota de dos clases con la moda", semilla: 7, opciones: { actividades: [{ tipo: "estadistica.recuento", curso: 3, params: { grupos: "dos", moda: true } }] } },
  // 3.º · lote 8 (trucos de 3.º y pensamiento computacional)
  { nombre: "3.º truco sumar millares (solo restas de 1000)", semilla: 7, opciones: { actividades: [{ tipo: "trucos.sumamillares", curso: 3, params: { sumando: "mil", modo: "resta" } }] } },
  { nombre: "3.º trucos dobles de centenas y por 5 en media", semilla: 7, opciones: { actividades: [{ tipo: "trucos.doblescentenas", curso: 3, params: { modo: "doble" } }, { tipo: "trucos.por5", curso: 3 }] } },
  { nombre: "3.º trucos más ejercicios: mitades y restar a la centena", semilla: 7, opciones: { cantidad: "mas", actividades: [{ tipo: "trucos.doblescentenas", curso: 3, params: { modo: "mitad" } }, { tipo: "trucos.restacentena", curso: 3 }] } },
  { nombre: "3.º trucos: sumar descomponiendo, compensar y multiplicar", semilla: 7, opciones: { paginas: [{ actividades: [{ tipo: "trucos.suma2cifras", curso: 3 }] }, { actividades: [{ tipo: "trucos.resta2cifras", curso: 3 }, { tipo: "trucos.multdescomp", curso: 3 }] }] } },
  { nombre: "3.º truco multiplicar decenas y repaso de 2.º (centenas)", semilla: 7, opciones: { actividades: [{ tipo: "trucos.multdecenas", curso: 3 }, { tipo: "trucos.centenas", curso: 3 }] } },
  { nombre: "3.º repaso de 2.º: restar hacia delante y compensar", semilla: 7, opciones: { actividades: [{ tipo: "trucos.restaradelante", curso: 3 }, { tipo: "trucos.compensar2", curso: 3 }] } },
  { nombre: "3.º sigue las instrucciones: dibuja el camino (completa y media)", semilla: 7, opciones: { paginas: [{ actividades: [{ tipo: "algoritmo.sigue", curso: 3 }] }, { actividades: [{ tipo: "algoritmo.sigue", curso: 3 }, { tipo: "algoritmo.sigue", curso: 3, params: { bucles: false } }] }] } },
  { nombre: "3.º sigue las instrucciones: ¿dónde llegas? sin bucles", semilla: 7, opciones: { actividades: [{ tipo: "algoritmo.sigue", curso: 3, params: { tarea: "llega", bucles: false } }] } },
  { nombre: "3.º sigue las instrucciones: escribe el programa (completa y media)", semilla: 7, opciones: { paginas: [{ actividades: [{ tipo: "algoritmo.sigue", curso: 3, params: { tarea: "programa" } }] }, { actividades: [{ tipo: "algoritmo.sigue", curso: 3, params: { tarea: "programa" } }, { tipo: "algoritmo.sigue", curso: 3, params: { tarea: "programa", bucles: false } }] }] } },
  { nombre: "3.º sigue las instrucciones: más ejercicios", semilla: 7, opciones: { cantidad: "mas", actividades: [{ tipo: "algoritmo.sigue", curso: 3, params: { tarea: "llega" } }] } },
  // 3.º · lote 4 (dividir): la caja, de la tabla, la familia, problemas y el reparto con ÷
  { nombre: "3.º divisiones con la caja (2 cifras, exactas)", semilla: 7, opciones: { actividades: [{ tipo: "dividir.vertical", curso: 3 }] } },
  { nombre: "3.º divisiones con la caja (3 cifras, mezcla, prueba)", semilla: 7, opciones: { actividades: [{ tipo: "dividir.vertical", curso: 3, params: { cifras: 3, nivel: "mezcla", prueba: true } }] } },
  { nombre: "3.º caja con resto y divisiones de la tabla en media", semilla: 7, opciones: { actividades: [{ tipo: "dividir.vertical", curso: 3, params: { nivel: "resto" } }, { tipo: "dividir.tabla", curso: 3, params: { modo: "porque" } }] } },
  { nombre: "3.º divisiones de la tabla", semilla: 7, opciones: { actividades: [{ tipo: "dividir.tabla", curso: 3 }] } },
  { nombre: "3.º más ejercicios: divisiones de la tabla con hueco", semilla: 7, opciones: { cantidad: "mas", actividades: [{ tipo: "dividir.tabla", curso: 3, params: { modo: "hueco", tablas: "6a9" } }] } },
  { nombre: "3.º familia de la multiplicación y la división", semilla: 7, opciones: { actividades: [{ tipo: "dividir.familia", curso: 3 }, { tipo: "dividir.familia", curso: 3, params: { modo: "libre" } }] } },
  { nombre: "3.º problemas de dividir", semilla: 7, opciones: { actividades: [{ tipo: "problemas.division", curso: 3 }] } },
  { nombre: "3.º problemas de dividir con resto", semilla: 7, opciones: { actividades: [{ tipo: "problemas.division", curso: 3, params: { modo: "resto" } }] } },
  // 3.º · lote 5 (fracciones)
  { nombre: "3.º qué parte está coloreada", semilla: 7, opciones: { actividades: [{ tipo: "fraccion.lee", curso: 3 }] } },
  { nombre: "3.º qué parte está coloreada y cómo se lee, y colorea la fracción en media", semilla: 7, opciones: { actividades: [{ tipo: "fraccion.lee", curso: 3, params: { modo: "lee" } }, { tipo: "fraccion.colorea", curso: 3, params: { den: 6 } }] } },
  { nombre: "3.º la fracción en letras", semilla: 7, opciones: { actividades: [{ tipo: "fraccion.letras", curso: 3 }] } },
  { nombre: "3.º más ejercicios: la fracción en letras", semilla: 7, opciones: { cantidad: "mas", actividades: [{ tipo: "fraccion.letras", curso: 3, params: { modo: "escribir" } }] } },
  { nombre: "3.º compara fracciones (mezcla, con tiras)", semilla: 7, opciones: { actividades: [{ tipo: "fraccion.compara", curso: 3, params: { modo: "mezcla" } }] } },
  { nombre: "3.º la fracción de un número y en la recta en media", semilla: 7, opciones: { actividades: [{ tipo: "fraccion.de", curso: 3, params: { tipo: "varias" } }, { tipo: "fraccion.recta", curso: 3 }] } },
  { nombre: "3.º fracciones en la recta: marca", semilla: 7, opciones: { actividades: [{ tipo: "fraccion.recta", curso: 3, params: { modo: "marca" } }] } },
  { nombre: "3.º reparto con el signo ÷", semilla: 7, opciones: { actividades: [{ tipo: "multiplicar.reparto", curso: 3, params: { signo: true } }, { tipo: "multiplicar.reparto", curso: 3, params: { modo: "mitad", signo: true } }] } },
  // Espacio en la ficha · paso 3, lote 5 (multiplicar y medida)
  ...["multiplicar.grupos", "multiplicar.tablas", "medida.capacidad", "medida.masa", "medida.precios"].map((t) => ({ nombre: "más ejercicios: " + t, semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: t }] } })),
  { nombre: "más ejercicios: 2.º regla, ¿m o cm?, equivalencias, horas y días", semilla: 4, opciones: { cantidad: "mas", paginas: [{ actividades: [{ tipo: "medida.longitud", curso: 2, params: { modo: "regla" } }] }, { actividades: [{ tipo: "medida.longitud", curso: 2, params: { modo: "mcm" } }] }, { actividades: [{ tipo: "medida.tiempo", curso: 2, params: { modo: "equivalencias" } }] }, { actividades: [{ tipo: "medida.tiempo", curso: 2, params: { modo: "horas" } }] }, { actividades: [{ tipo: "medida.tiempo" }] }] } },
  { nombre: "más ejercicios: tablas con hueco y una sola tabla", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "multiplicar.tablas", params: { modo: "hueco", tablas: "todas" } }, { tipo: "multiplicar.tablas", params: { tablas: "3" } }] } },
  { nombre: "más ejercicios en media: grupos y tablas", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "multiplicar.grupos", params: { modo: "mult" } }, { tipo: "multiplicar.tablas" }] } },
  { nombre: "más ejercicios en media: capacidad y masa", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "medida.capacidad" }, { tipo: "medida.masa" }] } },
  { nombre: "más ejercicios en media: precios y regla", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "medida.precios", params: { modo: "cambio" } }, { tipo: "medida.longitud", curso: 2, params: { modo: "regla" } }] } },
  { nombre: "más ejercicios en media: ¿m o cm? y equivalencias", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "medida.longitud", curso: 2, params: { modo: "mcm" } }, { tipo: "medida.tiempo", curso: 2, params: { modo: "equivalencias" } }] } },
  { nombre: "más ejercicios en media: horas y días", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "medida.tiempo", curso: 2, params: { modo: "horas" } }, { tipo: "medida.tiempo" }] } },
  // Espacio en la ficha · paso 3, último lote (Lengua restante y romanos)
  ...["frase.completa", "frase.ordena", "frase.puntua", "frase.separa", "frase.verdad", "letra.abecedario", "letra.enpalabras", "letra.falta", "letra.vocales", "letra.consonantes", "orto.elige", "orto.mayuscula", "palabra.articulo", "palabra.dibuja", "palabra.intrusa", "silaba.tabla", "escritura.ordena", "lectura.instrucciones"].map((t) => ({ nombre: "más ejercicios: " + t, semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: t, curso: 1 }] } })),
  { nombre: "más ejercicios: 3.º romanos (con y sin ayuda)", semilla: 4, opciones: { cantidad: "mas", paginas: [{ actividades: [{ tipo: "rep.romanos", curso: 3 }] }, { actividades: [{ tipo: "rep.romanos", curso: 3, params: { ayuda: false, modo: "leer" } }] }] } },
  { nombre: "más ejercicios en media: frase.completa (sin ayuda) y frase.ordena", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "frase.completa", curso: 1, params: { ayuda: "sin" } }, { tipo: "frase.ordena", curso: 1 }] } },
  { nombre: "más ejercicios en media: puntua (escribir) y separa (rayas)", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "frase.puntua", curso: 1, params: { tarea: "escribe" } }, { tipo: "frase.separa", curso: 1 }] } },
  { nombre: "más ejercicios en media: separa (reescribir) y verdad", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "frase.separa", curso: 1, params: { tarea: "escribe" } }, { tipo: "frase.verdad", curso: 1 }] } },
  { nombre: "más ejercicios en media: abecedario y enpalabras (solo rodear)", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "letra.abecedario", curso: 1 }, { tipo: "letra.enpalabras", curso: 1, params: { tarea: "rodea" } }] } },
  { nombre: "más ejercicios en media: falta (sin ayuda) y vocales", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "letra.falta", curso: 1, params: { ayuda: "sin" } }, { tipo: "letra.vocales", curso: 1 }] } },
  { nombre: "más ejercicios en media: orto.elige (sin ayuda) y mayúscula (escribir)", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "orto.elige", curso: 1, params: { ayuda: "sin" } }, { tipo: "orto.mayuscula", curso: 1, params: { tarea: "escribe" } }] } },
  { nombre: "más ejercicios en media: articulo, dibuja e intrusa", semilla: 4, opciones: { cantidad: "mas", paginas: [{ actividades: [{ tipo: "palabra.articulo", curso: 1 }, { tipo: "palabra.intrusa", curso: 1 }] }, { actividades: [{ tipo: "palabra.dibuja", curso: 1 }, { tipo: "escritura.ordena", curso: 1 }] }] } },
  { nombre: "más ejercicios en media: instrucciones (dos) y romanos 3.º", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "lectura.instrucciones", curso: 1, params: { ordenes: "dos" } }, { tipo: "rep.romanos", curso: 3 }] } },
  { nombre: "mayor o menor en media", semilla: 4, opciones: { actividades: [{ tipo: "orden.mayor" }, { tipo: "conteo.serie1" }] } },
  // Lengua 1.º · letra escolar ligada (Escolar_G) en las fichas de caligrafía
  ...[["palabras", "frase"], ["letra", "ordena"], ["libre"]].map((ts) => ({ nombre: "1.º escolar " + ts.join(" + "), semilla: 5, opciones: { actividades: ts.map((t) => ({ tipo: "escritura." + t, curso: 1, params: { grafia: "escolar" } })) } })),
  // Lengua 2.º · lote 1: ♻ reutilizados con las opciones de 2.º (palabras de hasta 5 sílabas, frases de 4 a 8 palabras, banco de contrarios y adivinanzas de 2.º)
  ...["fono.silabas", "fono.larga", "fono.quita", "fono.rimas", "silaba.junta", "silaba.separa", "silaba.ordena", "silaba.falta", "palabra.contrarios", "palabra.sopa",
    "frase.ordena", "frase.separa", "frase.completa", "frase.verdad", "frase.puntua", "lectura.adivinanza"].map((t) => ({ nombre: "2.º por defecto: " + t, semilla: 8, opciones: { actividades: [{ tipo: t, curso: 2 }] } })),
  { nombre: "2.º fono: cuenta (5 sílabas) y quita (5 sílabas)", semilla: 8, opciones: { actividades: [{ tipo: "fono.silabas", curso: 2, params: { largo: 5, tipo: "trabadas" } }, { tipo: "fono.quita", curso: 2, params: { largo: 5, quitar: "mezcla" } }] } },
  { nombre: "2.º sílabas: separa en rayas (5 sílabas) y ordena", semilla: 8, opciones: { actividades: [{ tipo: "silaba.separa", curso: 2, params: { largo: 5, modo: "rayas" } }, { tipo: "silaba.ordena", curso: 2, params: { largo: 5 } }] } },
  { nombre: "2.º sílabas: falta (sin ayuda) y junta (4 sílabas)", semilla: 8, opciones: { actividades: [{ tipo: "silaba.falta", curso: 2, params: { largo: 5, ayuda: "sin" } }, { tipo: "silaba.junta", curso: 2, params: { largo: 4 } }] } },
  { nombre: "2.º silaba.junta: unir con «de 2 a 4 sílabas»", semilla: 8, opciones: { actividades: [{ tipo: "silaba.junta", curso: 2, params: { tarea: "une", largo: "variadas2" } }] } },
  { nombre: "2.º contrarios (unir) y (escribir)", semilla: 8, opciones: { actividades: [{ tipo: "palabra.contrarios", curso: 2 }, { tipo: "palabra.contrarios", curso: 2, params: { tarea: "escribe" } }] } },
  { nombre: "2.º sopa de 9 palabras en minúscula", semilla: 8, opciones: { actividades: [{ tipo: "palabra.sopa", curso: 2, params: { palabras: 9, minus: "minus" } }] } },
  { nombre: "2.º frases de 7 palabras: ordena y completa (el final)", semilla: 8, opciones: { actividades: [{ tipo: "frase.ordena", curso: 2, params: { palabras: 7 } }, { tipo: "frase.completa", curso: 2, params: { palabras: 7, falta: "objeto" } }] } },
  { nombre: "2.º frases de 8 palabras: separa (reescribir) y puntua (escribir)", semilla: 8, opciones: { actividades: [{ tipo: "frase.separa", curso: 2, params: { palabras: 8, tarea: "escribe" } }, { tipo: "frase.puntua", curso: 2, params: { palabras: 8, tarea: "escribe" } }] } },
  { nombre: "2.º puntua: dos frases seguidas", semilla: 8, opciones: { actividades: [{ tipo: "frase.puntua", curso: 2, params: { falta: "dos" } }] } },
  { nombre: "2.º adivinanzas con una casilla por letra y verdad en MAYÚSCULAS", semilla: 8, opciones: { actividades: [{ tipo: "lectura.adivinanza", curso: 2, params: { ayuda: "letras" } }, { tipo: "frase.verdad", curso: 2, params: { caso: "mayus" } }] } },
  { nombre: "2.º orto.elige: reglas nuevas mezcladas y güe", semilla: 8, opciones: { actividades: [{ tipo: "orto.elige", curso: 2, params: {} }] } },
  { nombre: "2.º orto.elige: güe y y final en media", semilla: 8, opciones: { actividades: [{ tipo: "orto.elige", curso: 2, params: { regla: "gue" } }, { tipo: "orto.elige", curso: 2, params: { regla: "y", ayuda: "sin" } }] } },
  { nombre: "2.º orto.mayuscula: después de punto", semilla: 8, opciones: { actividades: [{ tipo: "orto.mayuscula", curso: 2, params: { tarea: "punto" } }] } },
  { nombre: "2.º orto.signos: pregunta o exclamación y escribir signos", semilla: 8, opciones: { actividades: [{ tipo: "orto.signos", curso: 2, params: {} }, { tipo: "orto.signos", curso: 2, params: { tarea: "exclama" } }] } },
  { nombre: "2.º orto.clasifica: güe y br/bl en media", semilla: 8, opciones: { actividades: [{ tipo: "orto.clasifica", curso: 2, params: { pareja: "gue" } }, { tipo: "orto.clasifica", curso: 2, params: { pareja: "brbl" } }] } },
  { nombre: "2.º abecedario: la que va entre y mayúsculas", semilla: 8, opciones: { actividades: [{ tipo: "letra.abecedario", curso: 2, params: { modo: "entre", caso: "mayus" } }] } },
  { nombre: "2.º ordena por el abecedario: nivel 1 y nivel 2 con 5 palabras", semilla: 8, opciones: { actividades: [{ tipo: "palabra.alfabetico", curso: 2, params: {} }, { tipo: "palabra.alfabetico", curso: 2, params: { nivel: 2, palabras: 5 } }] } },
  { nombre: "2.º diccionario: entre qué palabras va", semilla: 8, opciones: { actividades: [{ tipo: "palabra.diccionario", curso: 2, params: {} }] } },
  { nombre: "2.º dicen lo mismo: unir y escribir", semilla: 8, opciones: { actividades: [{ tipo: "palabra.sinonimos", curso: 2, params: {} }, { tipo: "palabra.sinonimos", curso: 2, params: { tarea: "escribe" } }] } },
  { nombre: "2.º familias de palabras: rodear e intrusa", semilla: 8, opciones: { actividades: [{ tipo: "palabra.familia", curso: 2, params: {} }, { tipo: "palabra.familia", curso: 2, params: { tarea: "intrusa" } }] } },
  { nombre: "2.º palabras compuestas: juntar y separar", semilla: 8, opciones: { actividades: [{ tipo: "palabra.compuesta", curso: 2, params: {} }, { tipo: "palabra.compuesta", curso: 2, params: { tarea: "separa" } }] } },
  { nombre: "2.º pequeño y grande: -ito y -azo", semilla: 8, opciones: { actividades: [{ tipo: "palabra.diminutivo", curso: 2, params: {} }, { tipo: "palabra.diminutivo", curso: 2, params: { tarea: "azo" } }] } },
  { nombre: "2.º nombres comunes y propios: rodear y clasificar", semilla: 8, opciones: { actividades: [{ tipo: "gram.nombre", curso: 2, params: {} }, { tipo: "gram.nombre", curso: 2, params: { tarea: "clasifica" } }] } },
  { nombre: "2.º masculino y femenino: regulares y distintas (masculino)", semilla: 8, opciones: { actividades: [{ tipo: "gram.genero", curso: 2, params: {} }, { tipo: "gram.genero", curso: 2, params: { pares: "distintas", sentido: "masculino" } }] } },
  { nombre: "2.º ¿cómo es?: rodear y concuerda", semilla: 8, opciones: { actividades: [{ tipo: "gram.adjetivo", curso: 2, params: {} }, { tipo: "gram.adjetivo", curso: 2, params: { tarea: "concuerda" } }] } },
  { nombre: "2.º acciones: rodear y ayer, hoy, mañana (elige)", semilla: 8, opciones: { actividades: [{ tipo: "gram.verbo", curso: 2, params: {} }, { tipo: "gram.verbo", curso: 2, params: { tarea: "tiempo" } }] } },
  { nombre: "2.º ayer, hoy, mañana: escribir", semilla: 8, opciones: { actividades: [{ tipo: "gram.verbo", curso: 2, params: { tarea: "tiempo", respuesta: "escribe" } }] } },
  { nombre: "2.º ¿cuál va bien?: mezcladas y verbo", semilla: 8, opciones: { actividades: [{ tipo: "gram.concordancia", curso: 2, params: {} }, { tipo: "gram.concordancia", curso: 2, params: { clase: "verbo" } }] } },
  { nombre: "2.º artículos: todos por defecto (con pista) y en mayúsculas", semilla: 8, opciones: { actividades: [{ tipo: "palabra.articulo", curso: 2 }, { tipo: "palabra.articulo", curso: 2, params: { caso: "mayus" } }] } },
  { nombre: "2.º plural: -s y -es por defecto (z → ces) y de muchos a uno", semilla: 8, opciones: { actividades: [{ tipo: "palabra.plural", curso: 2 }, { tipo: "palabra.plural", curso: 2, params: { sentido: "alreves" } }] } },
  { nombre: "más ejercicios: gramática de 2.º", semilla: 4, opciones: { cantidad: "mas", paginas: [{ actividades: [{ tipo: "gram.nombre", curso: 2 }, { tipo: "gram.genero", curso: 2 }] }, { actividades: [{ tipo: "gram.adjetivo", curso: 2, params: { tarea: "concuerda" } }, { tipo: "gram.verbo", curso: 2, params: { tarea: "tiempo" } }] }, { actividades: [{ tipo: "gram.concordancia", curso: 2 }] }] } },
  { nombre: "2.º alarga la frase: ¿cómo es? (por defecto, pauta 4) y ¿dónde?", semilla: 8, opciones: { actividades: [{ tipo: "frase.amplia", curso: 2 }, { tipo: "frase.amplia", curso: 2, params: { pistas: "donde" } }] } },
  { nombre: "2.º alarga la frase: ¿cuándo? y mezcla de dos pistas (pauta de 5 mm)", semilla: 8, opciones: { actividades: [{ tipo: "frase.amplia", curso: 2, params: { pistas: "cuando" } }, { tipo: "frase.amplia", curso: 2, params: { pistas: "mezcla", pauta: null } }] } },
  { nombre: "2.º describe (4 preguntas, pauta 4), mi cuento y describe de 2 preguntas (pauta 5)", semilla: 9, opciones: { paginas: [{ actividades: [{ tipo: "escritura.describe", curso: 2 }] }, { actividades: [{ tipo: "escritura.cuento", curso: 2 }] }, { actividades: [{ tipo: "escritura.describe", curso: 2, params: { preguntas: 2, pauta: null } }] }] } },
  { nombre: "2.º nota, postal e invitación: completa (variadas) y media (postal e invitación)", semilla: 9, opciones: { paginas: [{ actividades: [{ tipo: "escritura.nota", curso: 2 }] }, { actividades: [{ tipo: "escritura.nota", curso: 2, params: { clase: "postal" } }, { tipo: "escritura.nota", curso: 2, params: { clase: "invitacion", pauta: null } }] }] } },
  { nombre: "2.º copia la frase (4 a 8 palabras) y copia el texto en media; dictado con regla", semilla: 9, opciones: { paginas: [{ actividades: [{ tipo: "escritura.frase", curso: 2 }] }, { actividades: [{ tipo: "escritura.frase", curso: 2, params: { copia: "texto" } }, { tipo: "escritura.dictado", curso: 2, params: { regla: "cqu", modo: "frases", numero: 5 } }] }, { actividades: [{ tipo: "escritura.dictado", curso: 2, params: { regla: "brbl" } }] }] } },
  { nombre: "2.º escribe la pregunta: con la palabra para empezar y sin ayuda", semilla: 8, opciones: { actividades: [{ tipo: "frase.pregunta", curso: 2 }, { tipo: "frase.pregunta", curso: 2, params: { ayuda: "sin" } }] } },
  { nombre: "2.º escribe la pregunta: pauta de 3,5 mm", semilla: 4, opciones: { actividades: [{ tipo: "frase.pregunta", curso: 2, params: { pauta: 3.5 } }] } },
  // Lengua 2.º · lote 6: comprensión lectora (niveles 4 y 5 con «¿Por qué…?» y título, Verdadero/Falso, textos de la vida diaria, historias de 5 frases, texto de lectura rápida, órdenes de posición)
  { nombre: "2.º lee y responde: nivel 4 (variadas, con «¿Por qué…?») y nivel 5 con título", semilla: 8, opciones: { actividades: [{ tipo: "lectura.texto", curso: 2, params: { nivel: 4 } }] } },
  { nombre: "2.º lee y responde: nivel 5 con «Elige el título» y verdadero o falso", semilla: 8, opciones: { actividades: [{ tipo: "lectura.texto", curso: 2, params: { nivel: 5, titulo: "elige", preguntas: "vf" } }] } },
  ...["nota", "invitacion", "cartel", "menu", "receta"].map((t) => ({ nombre: "2.º textos de la vida diaria: " + t, semilla: 8, opciones: { actividades: [{ tipo: "lectura.textos", curso: 2, params: { texto: t } }] } })),
  { nombre: "2.º textos de la vida diaria: variado en MAYÚSCULAS", semilla: 8, opciones: { actividades: [{ tipo: "lectura.textos", curso: 2, params: { caso: "mayus" } }] } },
  { nombre: "2.º ordena la historia: 4 o 5 frases (por defecto) y 5 frases", semilla: 8, opciones: { actividades: [{ tipo: "lectura.ordena", curso: 2 }, { tipo: "lectura.ordena", curso: 2, params: { frases: 5 } }] } },
  { nombre: "2.º lectura rápida: un texto con el recuento de palabras", semilla: 8, opciones: { actividades: [{ tipo: "lectura.fluidez", curso: 2, params: { contenido: "texto" } }] } },
  { nombre: "2.º lee y colorea: órdenes de posición", semilla: 8, opciones: { actividades: [{ tipo: "lectura.instrucciones", curso: 2, params: { ordenes: "posicion" } }] } },
  // Lengua 3.º · lote 1: ♻ reutilizados con las opciones de 3.º (frases de 5 a 10 palabras, sopa de 10 con diagonal, historias de 5 frases, adivinanzas de 3.º)
  ...["silaba.separa", "fono.rimas", "palabra.sopa", "frase.ordena", "frase.completa", "frase.puntua", "lectura.ordena", "lectura.adivinanza", "lectura.fluidez", "escritura.frase"].map((t) => ({ nombre: "3.º por defecto: " + t, semilla: 10, opciones: { actividades: [{ tipo: t, curso: 3 }] } })),
  { nombre: "3.º frases de 9 palabras: ordena y completa", semilla: 10, opciones: { actividades: [{ tipo: "frase.ordena", curso: 3, params: { palabras: 9 } }, { tipo: "frase.completa", curso: 3, params: { palabras: 9 } }] } },
  { nombre: "3.º frases de 10 palabras: puntua (escribir) y completa (sin ayuda, el final)", semilla: 10, opciones: { actividades: [{ tipo: "frase.puntua", curso: 3, params: { palabras: 10, tarea: "escribe" } }, { tipo: "frase.completa", curso: 3, params: { palabras: 10, ayuda: "sin", falta: "objeto" } }] } },
  { nombre: "3.º copia la frase: 10 palabras y variadas en media", semilla: 10, opciones: { paginas: [{ actividades: [{ tipo: "escritura.frase", curso: 3, params: { palabras: 10 } }] }, { actividades: [{ tipo: "escritura.frase", curso: 3 }, { tipo: "escritura.frase", curso: 3 }] }] } },
  { nombre: "3.º sopa de 12 palabras (diagonal) y de 10 en minúscula", semilla: 10, opciones: { paginas: [{ actividades: [{ tipo: "palabra.sopa", curso: 3, params: { palabras: 12 } }] }, { actividades: [{ tipo: "palabra.sopa", curso: 3, params: { minus: "minus" } }] }] } },
  { nombre: "3.º ordena la historia (5 frases) y adivinanzas con una casilla por letra", semilla: 11, opciones: { actividades: [{ tipo: "lectura.ordena", curso: 3 }, { tipo: "lectura.adivinanza", curso: 3, params: { ayuda: "letras" } }] } },
  { nombre: "3.º sílabas: separa (5 sílabas, rayas) y rimas desde la vocal fuerte", semilla: 10, opciones: { paginas: [{ actividades: [{ tipo: "silaba.separa", curso: 3, params: { largo: 5, modo: "rayas" } }] }, { actividades: [{ tipo: "fono.rimas", curso: 3, params: { rima: "vocal" } }] }] } },
  { nombre: "3.º ¿sí o no? y puntua: dos frases seguidas", semilla: 10, opciones: { actividades: [{ tipo: "frase.verdad", curso: 3 }, { tipo: "frase.puntua", curso: 3, params: { falta: "dos" } }] } },
  // Lengua 3.º, lote 2 · sílabas y acentuación
  { nombre: "3.º sílaba tónica (rodear)", semilla: 5, opciones: { actividades: [{ tipo: "silaba.tonica", curso: 3 }] } },
  { nombre: "3.º sílaba tónica separando y sin tilde, en media", semilla: 6, opciones: { actividades: [{ tipo: "silaba.tonica", curso: 3, params: { modo: "separa" } }, { tipo: "silaba.tonica", curso: 3, params: { palabras: "sin" } }] } },
  { nombre: "3.º agudas, llanas y esdrújulas y ¿cuántas sílabas?", semilla: 7, opciones: { actividades: [{ tipo: "silaba.clasifica", curso: 3 }, { tipo: "silaba.clasifica", curso: 3, params: { tarea: "silabas" } }] } },
  { nombre: "3.º ¿lleva tilde? (escribir)", semilla: 8, opciones: { actividades: [{ tipo: "orto.tilde", curso: 3 }] } },
  { nombre: "3.º ¿lleva tilde? poner la tilde, solo llanas, más ejercicios", semilla: 9, opciones: { cantidad: "mas", actividades: [{ tipo: "orto.tilde", curso: 3, params: { tarea: "pon", clase: "llana" } }] } },
  // Lengua 3.º, lote 3 · ortografía
  { nombre: "3.º orto.elige: mezcladas (con las reglas de 3.º)", semilla: 11, opciones: { actividades: [{ tipo: "orto.elige", curso: 3 }] } },
  { nombre: "3.º orto.elige: -aba y -bir (sin ayuda) en media", semilla: 11, opciones: { actividades: [{ tipo: "orto.elige", curso: 3, params: { regla: "aba" } }, { tipo: "orto.elige", curso: 3, params: { regla: "bir", ayuda: "sin" } }] } },
  { nombre: "3.º orto.elige: nv, -ger/-gir, -aje", semilla: 12, opciones: { paginas: [{ actividades: [{ tipo: "orto.elige", curso: 3, params: { regla: "nv" } }] }, { actividades: [{ tipo: "orto.elige", curso: 3, params: { regla: "gerg", caso: "mayus" } }] }, { actividades: [{ tipo: "orto.elige", curso: 3, params: { regla: "aje" } }] }] } },
  { nombre: "3.º orto.elige: hum, -illo/-illa y d/z final en media", semilla: 12, opciones: { actividades: [{ tipo: "orto.elige", curso: 3, params: { regla: "hum" } }, { tipo: "orto.elige", curso: 3, params: { regla: "illo" } }] } },
  { nombre: "3.º orto.elige: d o z final, más ejercicios", semilla: 12, opciones: { cantidad: "mas", actividades: [{ tipo: "orto.elige", curso: 3, params: { regla: "dz", ayuda: "sin" } }] } },
  { nombre: "3.º orto.clasifica: d final · z final y -ger/-gir · -aje", semilla: 13, opciones: { actividades: [{ tipo: "orto.clasifica", curso: 3, params: { pareja: "dz" } }, { tipo: "orto.clasifica", curso: 3, params: { pareja: "gj3" } }] } },
  { nombre: "3.º orto.clasifica: -bir, -aba · -vir (más ejercicios)", semilla: 13, opciones: { cantidad: "mas", actividades: [{ tipo: "orto.clasifica", curso: 3, params: { pareja: "bv" } }] } },
  { nombre: "3.º orto.mayuscula: lugares (rodear y escribir)", semilla: 14, opciones: { actividades: [{ tipo: "orto.mayuscula", curso: 3, params: { nombres: "lugares3" } }, { tipo: "orto.mayuscula", curso: 3, params: { nombres: "lugares3", tarea: "escribe" } }] } },
  { nombre: "3.º orto.mayuscula: títulos", semilla: 14, opciones: { paginas: [{ actividades: [{ tipo: "orto.mayuscula", curso: 3, params: { tarea: "titulo" } }] }, { actividades: [{ tipo: "orto.mayuscula", curso: 3, params: { tarea: "titulo" } }, { tipo: "orto.mayuscula", curso: 3, params: { tarea: "titulo" } }] }] } },
  { nombre: "3.º escritura.dictado: reglas de 3.º (palabras y frases)", semilla: 15, opciones: { paginas: [{ actividades: [{ tipo: "escritura.dictado", curso: 3, params: { regla: "aba" } }] }, { actividades: [{ tipo: "escritura.dictado", curso: 3, params: { regla: "nv", numero: 5 } }, { tipo: "escritura.dictado", curso: 3, params: { regla: "dz", modo: "frases", numero: 5 } }] }, { actividades: [{ tipo: "escritura.dictado", curso: 3, params: { regla: "illo" } }] }] } },
  // Lengua 3.º, lote 4 · vocabulario
  { nombre: "3.º ordena por el abecedario: nivel 3 (4 y 6 palabras)", semilla: 16, opciones: { actividades: [{ tipo: "palabra.alfabetico", curso: 3, params: { nivel: 3 } }, { tipo: "palabra.alfabetico", curso: 3, params: { nivel: 3, palabras: 6 } }] } },
  { nombre: "3.º diccionario: guías parecidas (rodear y antes-entre-después)", semilla: 16, opciones: { paginas: [{ actividades: [{ tipo: "palabra.diccionario", curso: 3 }] }, { actividades: [{ tipo: "palabra.diccionario", curso: 3, params: { tarea: "situa" } }] }] } },
  { nombre: "3.º diccionario: guías cualquiera y antes-entre-después, más ejercicios", semilla: 17, opciones: { cantidad: "mas", paginas: [{ actividades: [{ tipo: "palabra.diccionario", curso: 3, params: { guias: null } }] }, { actividades: [{ tipo: "palabra.diccionario", curso: 3, params: { tarea: "situa", guias: null } }] }] } },
  { nombre: "3.º sinónimos (unir y escribir) con el banco de 3.º", semilla: 16, opciones: { actividades: [{ tipo: "palabra.sinonimos", curso: 3 }, { tipo: "palabra.sinonimos", curso: 3, params: { tarea: "escribe" } }] } },
  { nombre: "3.º contrarios con prefijos (unir y escribir)", semilla: 16, opciones: { actividades: [{ tipo: "palabra.contrarios", curso: 3 }, { tipo: "palabra.contrarios", curso: 3, params: { tarea: "escribe" } }] } },
  { nombre: "3.º familias de palabras (rodear e intrusa)", semilla: 16, opciones: { actividades: [{ tipo: "palabra.familia", curso: 3 }, { tipo: "palabra.familia", curso: 3, params: { tarea: "intrusa" } }] } },
  { nombre: "3.º palabras compuestas (juntar y separar)", semilla: 16, opciones: { actividades: [{ tipo: "palabra.compuesta", curso: 3 }, { tipo: "palabra.compuesta", curso: 3, params: { tarea: "separa" } }] } },
  { nombre: "3.º prefijos y sufijos: formar y rodear (mezcla)", semilla: 18, opciones: { paginas: [{ actividades: [{ tipo: "palabra.prefijos", curso: 3 }] }, { actividades: [{ tipo: "palabra.prefijos", curso: 3, params: { tarea: "rodea" } }] }] } },
  { nombre: "3.º prefijos y sufijos: solo -dor y solo re- en media", semilla: 18, opciones: { actividades: [{ tipo: "palabra.prefijos", curso: 3, params: { afijo: "dor" } }, { tipo: "palabra.prefijos", curso: 3, params: { afijo: "re", tarea: "rodea" } }] } },
  { nombre: "3.º prefijos y sufijos: in-/im- y -ería, más ejercicios", semilla: 19, opciones: { cantidad: "mas", paginas: [{ actividades: [{ tipo: "palabra.prefijos", curso: 3, params: { afijo: "in" } }] }, { actividades: [{ tipo: "palabra.prefijos", curso: 3, params: { afijo: "eria", tarea: "rodea" } }] }] } },
  { nombre: "3.º una palabra, varios significados: unir (2 y 3 significados)", semilla: 20, opciones: { paginas: [{ actividades: [{ tipo: "palabra.polisemia", curso: 3 }] }, { actividades: [{ tipo: "palabra.polisemia", curso: 3, params: { significados: 3 } }] }] } },
  { nombre: "3.º una palabra, varios significados: elegir, más ejercicios", semilla: 20, opciones: { cantidad: "mas", actividades: [{ tipo: "palabra.polisemia", curso: 3, params: { tarea: "elige" } }] } },
  { nombre: "3.º frases hechas y refranes (mezcla) y solo refranes", semilla: 21, opciones: { paginas: [{ actividades: [{ tipo: "palabra.hechas", curso: 3 }] }, { actividades: [{ tipo: "palabra.hechas", curso: 3, params: { tipo: "refranes" } }] }] } },
  { nombre: "3.º frases hechas en media (y solo frases)", semilla: 21, opciones: { actividades: [{ tipo: "palabra.hechas", curso: 3, params: { tipo: "frases" } }, { tipo: "palabra.hechas", curso: 3 }] } },
  { nombre: "3.º campo semántico (y en MAYÚSCULA)", semilla: 22, opciones: { paginas: [{ actividades: [{ tipo: "palabra.clasifica", curso: 3, params: { tarea: "campo" } }] }, { actividades: [{ tipo: "palabra.clasifica", curso: 3, params: { tarea: "campo", caso: "mayus" } }] }] } },
  // Lengua 3.º, lote 5 · gramática
  { nombre: "3.º nombres: individual y colectivo (unir y elegir)", semilla: 23, opciones: { paginas: [{ actividades: [{ tipo: "gram.nombre", curso: 3, params: { tarea: "colectivo" } }] }, { actividades: [{ tipo: "gram.nombre", curso: 3, params: { tarea: "colectivo", respuesta: "elige" } }, { tipo: "gram.nombre", curso: 3, params: { tarea: "colectivo" } }] }] } },
  { nombre: "3.º singular y plural: variados y solo -z → -ces", semilla: 23, opciones: { actividades: [{ tipo: "gram.genero", curso: 3, params: { tarea: "numero" } }, { tipo: "gram.genero", curso: 3, params: { tarea: "numero", plurales: "z" } }] } },
  { nombre: "3.º singular y plural: los que no cambian y solo -s y -es", semilla: 24, opciones: { actividades: [{ tipo: "gram.genero", curso: 3, params: { tarea: "numero", plurales: "igual" } }, { tipo: "gram.genero", curso: 3, params: { tarea: "numero", plurales: "ses" } }] } },
  { nombre: "3.º uno y muchos: -z → -ces y los que no cambian (de muchos a uno y MAYÚSCULA)", semilla: 24, opciones: { paginas: [{ actividades: [{ tipo: "palabra.plural", curso: 3, params: { plural: "z" } }] }, { actividades: [{ tipo: "palabra.plural", curso: 3, params: { plural: "igual", sentido: "alreves" } }, { tipo: "palabra.plural", curso: 3, params: { plural: "igual", caso: "mayus" } }] }] } },
  { nombre: "3.º ¿cómo es?: frases largas y unir", semilla: 25, opciones: { paginas: [{ actividades: [{ tipo: "gram.adjetivo", curso: 3, params: { tarea: "larga" } }] }, { actividades: [{ tipo: "gram.adjetivo", curso: 3, params: { tarea: "une" } }] }, { actividades: [{ tipo: "gram.adjetivo", curso: 3, params: { tarea: "une" } }, { tipo: "gram.adjetivo", curso: 3, params: { tarea: "escribe" } }] }] } },
  { nombre: "3.º ¿cómo es?: escribir el adjetivo y frases largas en media", semilla: 25, opciones: { actividades: [{ tipo: "gram.adjetivo", curso: 3, params: { tarea: "escribe" } }, { tipo: "gram.adjetivo", curso: 3, params: { tarea: "larga" } }] } },
  { nombre: "3.º determinantes: rodear todos y solo los demostrativos", semilla: 26, opciones: { actividades: [{ tipo: "gram.determinante", curso: 3 }, { tipo: "gram.determinante", curso: 3, params: { clase: "demostrativo" } }] } },
  { nombre: "3.º determinantes: clasificar y elegir (3 y 2 opciones)", semilla: 26, opciones: { paginas: [{ actividades: [{ tipo: "gram.determinante", curso: 3, params: { tarea: "clasifica" } }] }, { actividades: [{ tipo: "gram.determinante", curso: 3, params: { tarea: "completa" } }, { tipo: "gram.determinante", curso: 3, params: { tarea: "completa", opciones: 2 } }] }] } },
  { nombre: "3.º determinantes: solo posesivos y solo artículos", semilla: 27, opciones: { actividades: [{ tipo: "gram.determinante", curso: 3, params: { clase: "posesivo" } }, { tipo: "gram.determinante", curso: 3, params: { clase: "articulo" } }] } },
  { nombre: "3.º pronombres: escribir y elegir", semilla: 28, opciones: { paginas: [{ actividades: [{ tipo: "gram.pronombre", curso: 3 }] }, { actividades: [{ tipo: "gram.pronombre", curso: 3, params: { respuesta: "elige" } }, { tipo: "gram.pronombre", curso: 3 }] }] } },
  { nombre: "3.º pronombres: rodear en frases", semilla: 28, opciones: { actividades: [{ tipo: "gram.pronombre", curso: 3, params: { tarea: "rodea" } }, { tipo: "gram.pronombre", curso: 3, params: { tarea: "rodea" } }] } },
  { nombre: "3.º verbos: infinitivo y conjugación", semilla: 29, opciones: { paginas: [{ actividades: [{ tipo: "gram.verbo", curso: 3, params: { tarea: "infinitivo" } }] }, { actividades: [{ tipo: "gram.verbo", curso: 3, params: { tarea: "conjugacion" } }, { tipo: "gram.verbo", curso: 3, params: { tarea: "infinitivo" } }] }] } },
  { nombre: "3.º verbos: persona y número", semilla: 30, opciones: { paginas: [{ actividades: [{ tipo: "gram.verbo", curso: 3, params: { tarea: "persona" } }] }, { actividades: [{ tipo: "gram.verbo", curso: 3, params: { tarea: "persona" } }, { tipo: "gram.verbo", curso: 3, params: { tarea: "conjugacion" } }] }] } },
  { nombre: "3.º ayer, hoy, mañana con todas las personas (elegir y escribir)", semilla: 31, opciones: { paginas: [{ actividades: [{ tipo: "gram.verbo", curso: 3, params: { tarea: "tiempo", personas: "todas" } }] }, { actividades: [{ tipo: "gram.verbo", curso: 3, params: { tarea: "tiempo", personas: "todas", respuesta: "escribe" } }, { tipo: "gram.verbo", curso: 3, params: { tarea: "tiempo", personas: "todas" } }] }] } },
  { nombre: "3.º sujeto y predicado: sujeto delante, con pista y en media", semilla: 32, opciones: { paginas: [{ actividades: [{ tipo: "gram.oracion", curso: 3 }] }, { actividades: [{ tipo: "gram.oracion", curso: 3, params: { pista: "quien" } }, { tipo: "gram.oracion", curso: 3, params: { tarea: "predicado" } }] }] } },
  { nombre: "3.º sujeto y predicado: sujeto detrás, ambos y mezcladas", semilla: 33, opciones: { paginas: [{ actividades: [{ tipo: "gram.oracion", curso: 3, params: { orden: "detras", pista: "quien" } }] }, { actividades: [{ tipo: "gram.oracion", curso: 3, params: { tarea: "ambos", orden: "mezcla", pista: "quien" } }, { tipo: "gram.oracion", curso: 3, params: { tarea: "predicado", orden: "detras" } }] }] } },
  { nombre: "más ejercicios: gramática de 3.º", semilla: 4, opciones: { cantidad: "mas", paginas: [{ actividades: [{ tipo: "gram.nombre", curso: 3, params: { tarea: "colectivo", respuesta: "elige" } }, { tipo: "gram.genero", curso: 3, params: { tarea: "numero" } }] }, { actividades: [{ tipo: "gram.determinante", curso: 3, params: { tarea: "completa" } }, { tipo: "gram.pronombre", curso: 3, params: { respuesta: "elige" } }] }, { actividades: [{ tipo: "gram.oracion", curso: 3, params: { pista: "quien" } }, { tipo: "gram.verbo", curso: 3, params: { tarea: "persona" } }] }, { actividades: [{ tipo: "gram.adjetivo", curso: 3, params: { tarea: "larga" } }, { tipo: "palabra.plural", curso: 3, params: { plural: "z" } }] }] } },
  { nombre: "3.º mayúscula y punto: comas de una enumeración y dos puntos", semilla: 34, opciones: { paginas: [{ actividades: [{ tipo: "frase.puntua", curso: 3, params: { falta: "coma" } }] }, { actividades: [{ tipo: "frase.puntua", curso: 3, params: { falta: "dospuntos" } }, { tipo: "frase.puntua", curso: 3, params: { falta: "coma" } }] }] } },
  { nombre: "3.º ¿qué dice la oración? rodear: tres y cuatro clases", semilla: 35, opciones: { paginas: [{ actividades: [{ tipo: "frase.tipos", curso: 3 }] }, { actividades: [{ tipo: "frase.tipos", curso: 3, params: { clases: "cuatro" } }, { tipo: "frase.tipos", curso: 3 }] }] } },
  { nombre: "3.º ¿qué dice la oración? escribir los signos", semilla: 36, opciones: { paginas: [{ actividades: [{ tipo: "frase.tipos", curso: 3, params: { tarea: "signos" } }] }, { actividades: [{ tipo: "frase.tipos", curso: 3, params: { tarea: "signos", clases: "cuatro" } }, { tipo: "frase.tipos", curso: 3, params: { tarea: "signos" } }] }] } },
  { nombre: "3.º dilo al revés: a negativa, a afirmativa y mezcladas", semilla: 37, opciones: { paginas: [{ actividades: [{ tipo: "frase.negativa", curso: 3 }] }, { actividades: [{ tipo: "frase.negativa", curso: 3, params: { sentido: "afirma" } }] }, { actividades: [{ tipo: "frase.negativa", curso: 3, params: { sentido: "mezcla" } }] }] } },
  { nombre: "3.º dilo al revés: pauta de 5 mm y en media", semilla: 38, opciones: { paginas: [{ actividades: [{ tipo: "frase.negativa", curso: 3, params: { pauta: null, sentido: "mezcla" } }] }, { actividades: [{ tipo: "frase.negativa", curso: 3 }, { tipo: "frase.negativa", curso: 3, params: { sentido: "afirma" } }] }] } },
  { nombre: "3.º la raya del diálogo: poner la raya y rodear quién habla", semilla: 39, opciones: { paginas: [{ actividades: [{ tipo: "orto.dialogo", curso: 3 }] }, { actividades: [{ tipo: "orto.dialogo", curso: 3, params: { tarea: "quien" } }] }] } },
  { nombre: "3.º leo un poema: variadas, de autores", semilla: 40, opciones: { actividades: [{ tipo: "lectura.poema", curso: 3, params: { poema: "autores" } }] } },
  { nombre: "3.º leo un poema: inventado, solo forma y solo contenido", semilla: 41, opciones: { paginas: [{ actividades: [{ tipo: "lectura.poema", curso: 3, params: { poema: "inventados", preguntas: "forma" } }] }, { actividades: [{ tipo: "lectura.poema", curso: 3, params: { poema: "margarita", preguntas: "contenido" } }] }] } },
  { nombre: "3.º leo teatro: cualquiera y una escena en concreto", semilla: 42, opciones: { paginas: [{ actividades: [{ tipo: "lectura.teatro", curso: 3 }] }, { actividades: [{ tipo: "lectura.teatro", curso: 3, params: { escena: "carrera" } }] }] } },
  { nombre: "3.º lee y responde: nivel 6 (párrafos, vocabulario e idea principal)", semilla: 48, opciones: { actividades: [{ tipo: "lectura.texto", curso: 3, params: { nivel: 6 } }] } },
  { nombre: "3.º lee y responde: nivel 7 con título y nivel 7 verdadero o falso", semilla: 49, opciones: { paginas: [{ actividades: [{ tipo: "lectura.texto", curso: 3, params: { nivel: 7, titulo: "elige" } }] }, { actividades: [{ tipo: "lectura.texto", curso: 3, params: { nivel: 7, preguntas: "vf" } }] }] } },
  { nombre: "3.º lectura rápida: texto de 12 frases", semilla: 50, opciones: { actividades: [{ tipo: "lectura.fluidez", curso: 3, params: { contenido: "texto" } }] } },
  { nombre: "3.º textos de la vida diaria: noticia", semilla: 43, opciones: { actividades: [{ tipo: "lectura.textos", curso: 3, params: { texto: "noticia" } }] } },
  { nombre: "3.º textos de la vida diaria: carta", semilla: 44, opciones: { actividades: [{ tipo: "lectura.textos", curso: 3, params: { texto: "carta" } }] } },
  { nombre: "3.º textos de la vida diaria: horario", semilla: 45, opciones: { actividades: [{ tipo: "lectura.textos", curso: 3, params: { texto: "horario" } }] } },
  { nombre: "3.º textos de la vida diaria: folleto", semilla: 46, opciones: { actividades: [{ tipo: "lectura.textos", curso: 3, params: { texto: "folleto" } }] } },
  { nombre: "3.º textos de la vida diaria: variado", semilla: 47, opciones: { actividades: [{ tipo: "lectura.textos", curso: 3 }] } },
  { nombre: "más ejercicios: oraciones y puntuación de 3.º", semilla: 4, opciones: { cantidad: "mas", paginas: [{ actividades: [{ tipo: "frase.puntua", curso: 3, params: { falta: "coma" } }, { tipo: "frase.puntua", curso: 3, params: { falta: "dospuntos" } }] }, { actividades: [{ tipo: "frase.tipos", curso: 3 }, { tipo: "frase.tipos", curso: 3, params: { tarea: "signos", clases: "cuatro" } }] }] } },
  { nombre: "más ejercicios en media: 2.º larga (5 sílabas) y quita", semilla: 4, opciones: { cantidad: "mas", actividades: [{ tipo: "fono.larga", curso: 2, params: { caso: "mayus", cual: "mezcla" } }, { tipo: "fono.quita", curso: 2, params: { largo: 5 } }] } },
];

function calcular(c) {
  const ficha = generar(c.opciones, c.semilla);
  const svg = (modo) => hojas(ficha, { nombres: c.nombres || [], bn: !!c.bn, modo }).map((h) => hash(h.svg));
  return { ficha, svgPapel: svg("papel"), svgSolucion: svg("solucion") };
}

const actual = Object.fromEntries(CASOS.map((c) => [c.nombre, calcular(c)]));

if (ACTUALIZAR || !existsSync(RUTA)) {
  writeFileSync(RUTA, JSON.stringify(actual, null, 1) + "\n");
  console.log(`test_doradas: ${CASOS.length} fichas doradas escritas en tests/doradas.json`);
} else {
  const guardadas = JSON.parse(readFileSync(RUTA, "utf8"));
  const t = contador();
  for (const c of CASOS) t.prueba(c.nombre, () => {
    const g = guardadas[c.nombre], a = actual[c.nombre];
    assert.ok(g, "no hay dorada: ejecuta con --actualizar");
    assert.deepEqual(a.ficha, g.ficha, "el JSON de la ficha ha cambiado");
    assert.deepEqual(a.svgPapel, g.svgPapel, "el dibujo (papel) ha cambiado");
    assert.deepEqual(a.svgSolucion, g.svgSolucion, "el dibujo (solución) ha cambiado");
  });
  const sobran = Object.keys(guardadas).filter((k) => !actual[k]);
  if (sobran.length) { console.error("Doradas sin caso:", sobran.join(", ")); process.exitCode = 1; }
  console.log(`test_doradas: ${t.n}/${CASOS.length} fichas iguales a las doradas`);
}
