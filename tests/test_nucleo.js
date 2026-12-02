// Charta · pruebas del núcleo (paso 2.1).  Uso: node tests/test_nucleo.js
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { mulberry32, mezclar, crearAzar } from "../src/nucleo/azar.js";
import { CATALOGO, POR_ID } from "../src/nucleo/catalogo.js";
import { generar, validar, porDefecto, capitalizar, tituloPagina, coloresPagina, cursosDe, rangosDe, rangosTodos, cursoDe, visible, tituloModelo } from "../src/nucleo/ficha.js";
import { erroresFicha, paginasVariante, letraVariante } from "../src/nucleo/lector.js";
import { listaTipos, tipo } from "../src/tipos/index.js";

let n = 0;
const prueba = (nombre, f) => { try { f(); n++; } catch (e) { console.error("FALLA:", nombre, "\n", e.message); process.exitCode = 1; } };
const raiz = new URL("..", import.meta.url).pathname;

prueba("mulberry32 determinista y en [0,1)", () => {
  const a = mulberry32(42), b = mulberry32(42), xs = Array.from({ length: 1000 }, a);
  assert.deepEqual(xs, Array.from({ length: 1000 }, b));
  assert.ok(xs.every((x) => x >= 0 && x < 1));
  assert.notEqual(mulberry32(1)(), mulberry32(2)());
  assert.equal(mulberry32(1)(), 0.6270739405881613);   // valor fijo: si cambia, cambian todas las fichas
});

prueba("varias páginas: numeración seguida, tamaños por página y la página 1 como una ficha suelta", () => {
  const una = generar({ actividades: [{ tipo: "sumar.h20" }, { tipo: "restar.r20" }] }, 5);
  const f = generar({ paginas: [{ actividades: [{ tipo: "sumar.h20" }, { tipo: "restar.r20" }] }, { actividades: [{ tipo: "sumar.h20" }] }, { actividades: [{ tipo: "restar.r20" }] }], variantes: 2 }, 5);
  assert.deepEqual(erroresFicha(f), []);
  assert.equal(f.paginas.length, 3);
  assert.deepEqual(f.paginas.map((p) => p.actividades.map((a) => a.n)), [[1, 2], [3], [4]]);
  assert.deepEqual(f.paginas.map((p) => p.actividades.map((a) => a.tamano)), [["media", "media"], ["completa"], ["completa"]]);
  assert.deepEqual(f.paginas[0], una.paginas[0]);
  assert.equal(f.variantesDatos[0].paginas.length, 3);
  assert.deepEqual(paginasVariante(f, 1).map((p) => p.actividades.map((a) => a.n)), [[1, 2], [3], [4]]);
  const ids = f.paginas.flatMap((p) => p.actividades.flatMap((a) => a.ejercicios.map((e) => e.id)));
  assert.equal(new Set(ids).size, ids.length, "ids de ejercicio repetidos");
  const mala = JSON.parse(JSON.stringify(f)); mala.paginas[1].actividades[0].n = 1;
  assert.ok(erroresFicha(mala).some((e) => /n debe ser 3/.test(e)));
  assert.throws(() => generar({ paginas: [{ actividades: [] }] }), /1 o 2 actividades/);
  assert.throws(() => generar({ paginas: Array(11).fill({ actividades: [{ tipo: "sumar.h20" }] }) }), /de 1 a 10 páginas/);
});

prueba("mezclar y azar", () => {
  assert.equal(mezclar(1, 2), mezclar(1, 2));
  assert.notEqual(mezclar(1, 2), mezclar(2, 1));
  const z = crearAzar(7);
  for (let i = 0; i < 2000; i++) { const v = z.entero(3, 5); assert.ok(v >= 3 && v <= 5 && Number.isInteger(v)); }
  const l = [1, 2, 3, 4, 5, 6]; assert.deepEqual(z.barajar(l).sort(), l);
  assert.equal(new Set(z.muestra(l, 4)).size, 4);
});

prueba("catálogo generado desde modelos.py y modelos_app.py", () => {
  assert.equal(CATALOGO.modelos.length, 239);   // 94 del motor + 12 solo de la app (4 de problemas y 8 trucos de Calculi) + 34 de Lengua (lote 1: 6 letra.* y 5 silaba.*; lote 2: 6 fono.*, 8 palabra.* y 2 orto.*; lote 3: 5 frase.*; lote 4: 6 escritura.*; lote 5: 5 lectura.*; petición de Iván 12-11-2026: palabra.dibuja y escritura.ordena)   // lote 3b de 2.º: + medida.euros y medida.masa (153); lote 4: + geometria.lados e itinerario (155); lote 5: + problemas.dospasos, problemas.dinero y 10 trucos de 2.º (167); lote 6: + 5 multiplicar.* (172); 3.º lote 0: + rep.romanos (173); lote 2: + orden.redondea y orden.estima (175); lote 3: + multiplicar.vertical, .por10 y .dobletriple (178); lote 4: + dividir.tabla, .vertical, .familia y problemas.division (182); lote 5: + 6 fraccion.* (188); lote 6: + medida.equivale, .unidad y .duracion (191); lote 7: + geometria.angulos, .perimetro y .traslada y estadistica.probable (195); lote 8: + 8 trucos de 3.º y algoritmo.sigue (204); Lengua 1.º: + letra.dictado (205); + letra.consonantes (206); Lengua 2.º lote 2: + orto.signos y orto.clasifica (208); lote 3: + palabra.alfabetico y palabra.diccionario (210); + palabra.sinonimos, .familia, .compuesta y .diminutivo (214); lote 4: + gram.nombre, .genero, .adjetivo, .verbo y .concordancia (219); lote 5: + frase.amplia y frase.pregunta (221); lote 6: + lectura.textos (222); lote 7: + escritura.describe, .nota y .cuento (225); Lengua 3.º lote 2: + silaba.tonica, .clasifica y orto.tilde (228); lote 4: + palabra.prefijos, .polisemia y .hechas (231); lote 5: + gram.determinante, .pronombre y .oracion (234); lote 6: + frase.tipos, .negativa y orto.dialogo (237); lote 7: + lectura.poema y .teatro (239)
  for (const m of CATALOGO.modelos) {
    assert.ok(["amarillo", "rosa", "azul", "verde"].includes(m.color), m.id);
    assert.ok(m.titulo, m.id);
  }
  // los 8 tipos de 2.3 existen en el catálogo
  for (const id of ["rep.dado", "rep.marco", "conteo.serie1", "orden.signos", "sumar.h20", "sumar.vertical", "restar.recta", "medida.reloj"])
    assert.ok(POR_ID[id], id);
});

prueba("validar (igual que modelos.validar)", () => {
  assert.deepEqual(porDefecto("sumar.h20"), { nivel: null, rango: 20 });
  assert.deepEqual(validar("sumar.h20", { nivel: "con" }), { nivel: "con", rango: 20 });
  assert.throws(() => validar("sumar.h20", { nivel: "x" }), /no válido/);
  assert.throws(() => validar("sumar.h20", { rango: 10 }), /rango/);
  assert.throws(() => validar("sumar.h20", { foo: 1 }), /desconocida/);
  assert.throws(() => validar("conteo.camino", {}, "media"), /tamaño/);
  assert.throws(() => validar("nada.nada"), /desconocido/);
});

prueba("títulos y colores como el motor", () => {
  assert.equal(capitalizar("SUMAS HASTA 20"), "Sumas hasta 20");
  assert.equal(capitalizar("¿QUÉ NÚMERO ES?"), "¿Qué número es?");
  const p = { nivel: null, rango: 20 };
  assert.equal(tituloPagina([{ tipo: "sumar.h20", params: p }, { tipo: "restar.recta", params: { rango: 20 } }]),
    "Sumas hasta 20 y " + capitalizar(POR_ID["restar.recta"].titulo)[0].toLowerCase() + capitalizar(POR_ID["restar.recta"].titulo).slice(1));
  assert.deepEqual(coloresPagina([{ tipo: "sumar.h20" }, { tipo: "sumar.h20" }]), ["azul", "verde"]);
  assert.deepEqual(coloresPagina([{ tipo: "sumar.h20", color: "rosa" }, { tipo: "sumar.h20", color: "rosa" }]), ["rosa", "rosa"]);
});

prueba("registro de tipos", () => {
  assert.ok(listaTipos().includes("sumar.h20"));
  for (const id of listaTipos()) assert.ok(POR_ID[id], `tipo sin modelo en el catálogo: ${id}`);
  assert.equal(tipo("nada"), null);
});

prueba("generar: esquema, reproducible y aritmética", () => {
  for (const nivel of [null, "con", "mezcla"]) for (let s = 1; s <= 30; s++) {
    const op = { actividades: [{ tipo: "sumar.h20", params: { nivel } }] };
    const f = generar(op, s);
    assert.deepEqual(erroresFicha(f), []);
    assert.deepEqual(f, generar(op, s), "misma semilla, misma ficha");
    const a = f.paginas[0].actividades[0];
    assert.equal(a.tamano, "completa"); assert.equal(a.ejercicios.length, 24); assert.equal(a.color, "azul");
    assert.equal(new Set(a.ejercicios.map((e) => `${e.datos.a}+${e.datos.b}`)).size, 24, "sin repetidos");
    for (const e of a.ejercicios) {
      const { a: x, b: y } = e.datos, r = e.solucion.huecos[0];
      assert.equal(r, x + y); assert.ok(x >= 1 && y >= 1 && r <= 20);
      const lleva = x < 10 && y < 10 && r > 10;
      if (nivel === null) assert.ok(!lleva, `sin llevadas: ${x}+${y}`);
      if (nivel === "con") assert.ok(lleva, `con llevadas: ${x}+${y}`);
    }
  }
  assert.notDeepEqual(generar({ actividades: [{ tipo: "sumar.h20" }] }, 1), generar({ actividades: [{ tipo: "sumar.h20" }] }, 2));
});

prueba("generar: dos actividades, variantes y errores", () => {
  const f = generar({ actividades: [{ tipo: "sumar.h20" }, { tipo: "sumar.h20", params: { nivel: "con" } }], variantes: 3 }, 5);
  assert.deepEqual(erroresFicha(f), []);
  const [a1, a2] = f.paginas[0].actividades;
  assert.equal(a1.tamano, "media"); assert.equal(a1.ejercicios.length, 12);
  assert.deepEqual([a1.n, a2.n, a1.color, a2.color], [1, 2, "azul", "verde"]);
  assert.equal(a2.ejercicios[0].id, "a2e1");
  assert.equal(f.titulo, "Sumas hasta 20");
  assert.equal(f.variantesDatos.length, 2);
  assert.notDeepEqual(paginasVariante(f, 0), paginasVariante(f, 1));
  assert.equal(letraVariante(2), "C");
  assert.ok(!("id" in f) && !("creada" in f) && !("autor" in f), "determinista: sin id ni fecha");
  assert.throws(() => generar({ actividades: [] }), /1 o 2/);
  assert.throws(() => generar({ actividades: [{ tipo: "conteo.camino" }, { tipo: "sumar.h20" }] }), /página completa/);
});

prueba("lector detecta fichas mal formadas", () => {
  const f = generar({ actividades: [{ tipo: "sumar.h20" }] }, 1);
  assert.ok(erroresFicha({ ...f, schemaVersion: 9 }).length);
  assert.ok(erroresFicha({ ...f, alumnos: ["Ana"] }).length);
  assert.ok(erroresFicha({ ...f, variantes: 2 }).length);
  assert.ok(erroresFicha(null).length);
});

prueba("build.py: dist/index.html autocontenido y el paquete funciona", () => {
  const js = execFileSync("python3", [raiz + "tools/build.py", "--js"], { encoding: "utf-8", maxBuffer: 64 << 20 });
  const ctx = {}; vm.createContext(ctx); vm.runInContext(js, ctx);
  const f = ctx.Charta.generar({ actividades: [{ tipo: "sumar.h20", params: { nivel: "mezcla" } }] }, 3);
  assert.deepEqual(JSON.parse(JSON.stringify(f)), generar({ actividades: [{ tipo: "sumar.h20", params: { nivel: "mezcla" } }] }, 3));
  assert.deepEqual([...ctx.Charta.erroresFicha(f)], []);
  // El paquete dibuja igual que los módulos (detecta exports perdidos al empaquetar).
  for (const t of ctx.Charta.listaTipos()) {
    const media = ctx.Charta.modelo(t).tamanos.includes("media");
    const g = ctx.Charta.generar({ actividades: media ? [{ tipo: t }, { tipo: t }] : [{ tipo: t }] }, 2);
    const svg = ctx.Charta.hojas(g, { nombres: ["Ana"] })[0].svg;
    assert.ok(!/NaN|undefined/.test(svg), `paquete: NaN/undefined en la hoja de ${t}`);
  }
  execFileSync("python3", [raiz + "tools/build.py"]);
  const html = readFileSync(raiz + "dist/index.html", "utf-8");
  assert.ok(!/src="app\.js"|href="estilos\.css"|^\s*import\s/m.test(html), "quedan referencias externas o import");
  assert.match(html, /<style>/); assert.match(html, /__req\("app\.js"\)/);
});

prueba("un modelo en varios cursos (MATES_2.md): rangos y curso de la ficha", () => {
  const m = POR_ID["rep.letras"];
  assert.deepEqual(cursosDe(m), [1, 2, 3]);
  assert.deepEqual(cursosDe(POR_ID["rep.dedos"]), [1]);
  assert.deepEqual(rangosDe("rep.letras", 1), m.rangos);
  assert.deepEqual(rangosDe("rep.letras", 2), [100, 200, 300, 400, 500, 600, 700, 800, 900, 999]);
  assert.deepEqual(rangosDe("rep.dedos", 2), POR_ID["rep.dedos"].rangos);       // no está en 2.º: los suyos
  assert.ok(rangosTodos("rep.letras").includes(10) && rangosTodos("rep.letras").includes(999));
  assert.equal(porDefecto("rep.letras").rango, m.rango);
  assert.equal(porDefecto("rep.letras", 2).rango, 999);
  assert.equal(cursoDe("rep.letras", { curso: 2 }), 2);
  assert.equal(cursoDe("rep.letras", { rango: 500 }), 2);                        // guardada sin curso: por el rango
  assert.equal(cursoDe("rep.letras", { rango: 50 }), 1);
  assert.equal(cursoDe("rep.dedos", { curso: 2 }), 1);                           // no está en 2.º
  assert.throws(() => validar("rep.letras", { rango: 150 }), /rango/);
  // Sin curso, la ficha es de 1.º e idéntica a la de antes; con curso 2, solo cambia ficha.curso.
  const a = generar({ actividades: [{ tipo: "rep.letras", params: { rango: 100 } }] }, 5);
  const b = generar({ actividades: [{ tipo: "rep.letras", curso: 2, params: { rango: 100 } }] }, 5);
  assert.equal(a.curso, 1); assert.equal(b.curso, 2);
  assert.deepEqual({ ...b, curso: 1 }, a);
  assert.equal(generar({ actividades: [{ tipo: "rep.dedos", curso: 2 }] }, 5).curso, 1);
});

prueba("3.º (MATES_3.md, lote 0): millares y romanos", () => {
  assert.equal(CATALOGO.cursos[3], "3.º de Primaria");
  assert.deepEqual(rangosDe("rep.letras", 3), [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 9999]);
  assert.equal(porDefecto("rep.letras", 3).rango, 9999);
  assert.equal(cursoDe("rep.letras", { rango: 4000 }), 3);
  assert.deepEqual(rangosDe("combinada.combinada", 3)[0], 2000);
  assert.deepEqual(cursosDe(POR_ID["rep.romanos"]), [3]);
  assert.equal(generar({ actividades: [{ tipo: "rep.du", curso: 3, params: { rango: 9999 } }] }, 5).titulo, "Millares, centenas, decenas y unidades");
  const f = generar({ actividades: [{ tipo: "rep.letras", curso: 3, params: { rango: 9999 } }] }, 5);
  assert.equal(f.curso, 3);
  assert.ok(f.paginas[0].actividades[0].ejercicios.every((e) => e.datos.millares === true && e.datos.n <= 9999));
  assert.ok(!JSON.stringify(f).match(/\d\.\d{3}\b/), "sin punto de millares");
});

prueba("opciones solo con tres cifras (rmin, 2.º)", () => {
  const ops = POR_ID["sumar.vertical"].opciones, nivel = ops.find((o) => o.id === "nivel");
  assert.ok(nivel.valores.some((v) => v.valor === "ud" && v.rmin === 200) && ops.some((o) => o.id === "sumandos" && o.rmin === 200));
  assert.ok(!visible(nivel.valores.find((v) => v.valor === "u"), 100) && visible(nivel.valores.find((v) => v.valor === "u"), 999));
  assert.throws(() => validar("sumar.vertical", { rango: 100, nivel: "u" }), /solo con números/);
  assert.throws(() => validar("sumar.vertical", { rango: 30, sumandos: 3 }), /solo con números/);
  assert.throws(() => validar("restar.vertical", { rango: 100, prueba: true }), /solo con números/);
  assert.deepEqual(validar("sumar.vertical", { rango: 30 }), { nivel: null, rango: 30 });
  assert.equal(validar("restar.vertical", { rango: 999, nivel: "d", prueba: true }).prueba, true);
});

prueba("lote 2b: saltos, sumandos, mitades y dibujos solo hasta 20 (rmax)", () => {
  assert.throws(() => validar("sumar.dobles", { rango: 100, modo: "dibujo" }), /hasta 20 o menos/);
  assert.equal(validar("sumar.dobles", { rango: 20, modo: "dibujo" }).modo, "dibujo");
  assert.throws(() => validar("sumar.recta", { rango: 400, salto: 100 }), /solo con números/);
  assert.throws(() => validar("sumar.recta", { rango: 30, salto: 100 }), /solo con números/);
  assert.throws(() => validar("restar.encadenadas", { rango: 600, salto: 100 }), /solo con números/);
  assert.equal(validar("sumar.encadenadas", { rango: 100, sumandos: 4 }).sumandos, 4);
  assert.deepEqual(validar("sumar.recta", { rango: 20 }), { rango: 20 });
  assert.equal(tituloModelo(POR_ID["valor.agrupa"], { rango: 300 }), "AGRUPA EN CENTENAS");
  assert.equal(tituloModelo(POR_ID["sumar.dobles"], { rango: 100, operacion: "mitades" }), "LAS MITADES");
  assert.equal(tituloModelo(POR_ID["sumar.dobles"], { rango: 20 }), "LOS DOBLES");
});

prueba("lote 3: valores solo de 2.º en modelos sin rango (curso)", () => {
  const modo = POR_ID["medida.reloj"].opciones.find((o) => o.id === "modo"), todas = modo.valores.find((v) => v.valor === "todas");
  assert.equal(todas.curso, 2);
  assert.ok(!visible(todas, null, 1) && visible(todas, null, 2) && visible(todas, null));
  assert.throws(() => validar("medida.reloj", { modo: "todas" }, "completa", 1), /solo desde 2/);
  assert.equal(validar("medida.reloj", { modo: "todas" }, "completa", 2).modo, "todas");
  assert.equal(cursoDe("medida.tiempo", { params: { modo: "horas" } }), 2);
  assert.equal(cursoDe("medida.tiempo", { params: { modo: "meses" } }), 1);
  assert.equal(generar({ actividades: [{ tipo: "medida.reloj", params: { modo: "cuarto" } }] }).curso, 2);
  assert.equal(generar({ actividades: [{ tipo: "medida.reloj" }] }).curso, 1);
  assert.equal(tituloModelo(POR_ID["medida.tiempo"], { modo: "horas" }), "ANTES Y DESPUÉS");
});

console.log(process.exitCode ? "Pruebas con errores." : `OK: ${n} pruebas.`);
