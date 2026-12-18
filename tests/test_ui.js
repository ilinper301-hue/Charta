// Charta · pruebas de la navegación del catálogo (paso 4.1).  Uso: node tests/test_ui.js
import assert from "node:assert/strict";
import { CATALOGO } from "../src/nucleo/catalogo.js";
import { listaTipos } from "../src/tipos/index.js";
import { cursos, materias, bloques, modelos, miniatura } from "../src/ui/navegacion.js";

const cs = cursos();
assert.ok(cs.length >= 1 && cs[0].nombre);
let total = 0;
const vistos = new Set();
for (const c of cs) for (const m of materias(c.id)) for (const b of bloques(c.id, m.id)) {
  const ms = modelos(c.id, m.id, b.id);
  assert.equal(ms.length, b.n, `nº de modelos del bloque ${b.id}`);
  assert.ok(b.nombre && !b.nombre.startsWith("Bloque "), `bloque ${b.id} sin nombre`);
  for (const x of ms) {
    assert.ok(x.nombre && x.descripcion, `${x.id}: falta nombre o descripción`);
    assert.ok([1, 2, 3].includes(x.dificultad), `${x.id}: dificultad`);
    assert.ok(Number.isInteger(x.minutos) && x.minutos >= 5 && x.minutos <= 30, `${x.id}: minutos`);
    assert.ok(Array.isArray(x.etiquetas) && x.etiquetas.length >= 2 && x.etiquetas.every((t) => t === t.trim().toLowerCase()), `${x.id}: etiquetas`);
    const svg = miniatura(x.id);
    assert.ok(svg.startsWith("<svg") && svg.length > 200 && !/NaN|undefined/.test(svg), `${x.id}: miniatura`);
  }
  total += ms.length; for (const x of ms) vistos.add(x.id);
}
assert.equal(vistos.size, listaTipos().length, "todos los tipos aparecen en el selector");
// MATES_2.md: un modelo en varios cursos. 2.º sale en el selector solo con Matemáticas; rep.letras está en 1.º y en 2.º.
assert.deepEqual(cs.map((c) => c.id), [1, 2, 3]);   // MATES_3.md: 3.º desde el lote 0
assert.deepEqual(materias(2).map((m) => m.id), ["matematicas", "lengua"]);   // LENGUA_2.md, lote 0
assert.deepEqual(materias(3).map((m) => m.id), ["matematicas", "lengua"]);   // LENGUA_3.md, lote 0
assert.ok(modelos(2, "lengua", 3).some((x) => x.id === "silaba.separa") && !modelos(2, "lengua", 3).some((x) => x.id === "silaba.tabla"), "silaba.tabla solo en 1.º");
assert.equal(modelos(3, "matematicas", 1).find((x) => x.id === "rep.du").nombre, "Millares, centenas, decenas y unidades");
for (const c of [1, 2, 3]) assert.ok(modelos(c, "matematicas", 1).some((x) => x.id === "rep.letras"), `rep.letras en ${c}.º`);
assert.ok(!modelos(2, "matematicas", 1).some((x) => x.id === "rep.dedos"), "rep.dedos solo en 1.º");
// En media página, los de solo página completa salen marcados.
const solo = CATALOGO.modelos.filter((m) => !m.tamanos.includes("media"));
for (const m of solo) assert.equal(modelos(m.curso, m.materia, m.bloque, "media").find((x) => x.id === m.id).cabe, false);
console.log(`test_ui: ${total} modelos navegables con miniatura · ${solo.length} solo página completa`);

// Paso 4.3 · alumnos pegados y nº de variantes
import { leerAlumnos, numVariantes } from "../src/ui/alumnos.js";
import { generar } from "../src/nucleo/ficha.js";
import { hojas } from "../src/render/hoja.js";
assert.deepEqual(leerAlumnos("Ana\n\n  Luis  \n"), ["Ana", "Luis"]);
assert.deepEqual(leerAlumnos("Ana, Luis; Eva"), ["Ana", "Luis", "Eva"]);
assert.deepEqual(leerAlumnos("1. Ana García\n2) Luis\n- Eva\n• Iker"), ["Ana García", "Luis", "Eva", "Iker"]);
assert.deepEqual(leerAlumnos("1\tGarcía Pérez\tAna\n2\tRuiz\tLuis"), ["García Pérez Ana", "Ruiz Luis"]);
assert.deepEqual(leerAlumnos("María José\nJosé Mª"), ["María José", "José Mª"]);
assert.deepEqual(leerAlumnos("García Pérez, Ana\nRuiz Gil, Luis María"), ["Ana García Pérez", "Luis María Ruiz Gil"]);
assert.deepEqual(leerAlumnos("1. Ruiz, Luis\n2. Gil, Eva"), ["Luis Ruiz", "Eva Gil"]);
assert.equal(numVariantes("iguales", 20), 1);
assert.equal(numVariantes("2", 20), 2);
assert.equal(numVariantes("3", 2), 2);
assert.equal(numVariantes("distintas", 25), 25);
assert.equal(numVariantes("distintas", 40), 30);
const f = generar({ actividades: [{ tipo: "sumar.h20" }], variantes: 2 }, 5);
const hs = hojas(f, { copias: 4 });
assert.deepEqual(hs.map((h) => [h.nombre, h.variante]), [["", 0], ["", 1], ["", 0], ["", 1]]);
assert.notEqual(hs[0].svg, hs[1].svg); assert.equal(hs[0].svg.replace(/h\d+p/g, ""), hs[2].svg.replace(/h\d+p/g, ""));
assert.equal(hojas(f, { nombres: ["Ana", "Luis", "Eva"] }).length, 3);
console.log("test_ui: alumnos y variantes OK");

// Paso 4.4 · recientes y favoritos
import { crearGuardadas, MAX_RECIENTES } from "../src/ui/guardadas.js";
const mem = () => { const d = {}; return { getItem: (k) => d[k] ?? null, setItem: (k, v) => { d[k] = v; }, d }; };
const al = mem(), g = crearGuardadas(al);
const c1 = { actividades: [{ tipo: "sumar.h20", params: { nivel: "con" } }], semilla: 3, titulo: "", variaciones: "2", bn: false, nombres: ["Ana"] };
g.anotarReciente(c1, "Sumas"); g.anotarReciente({ ...c1, semilla: 9 }, "Sumas");
assert.equal(g.recientes().length, 1); assert.equal(g.recientes()[0].semilla, 9);
assert.ok(!JSON.stringify(al.d).includes("Ana"), "nunca se guardan nombres");
for (let i = 0; i < 12; i++) g.anotarReciente({ ...c1, titulo: "t" + i }, "x");
assert.equal(g.recientes().length, MAX_RECIENTES); assert.equal(g.recientes()[0].titulo, "t11");
assert.equal(g.alternarFavorito(c1, "Sumas"), true); assert.ok(g.esFavorito(c1)); assert.ok(!g.esFavorito({ ...c1, semilla: 4 }));
assert.equal(g.alternarFavorito(c1, "Sumas"), false); assert.equal(g.favoritos().length, 0);
al.setItem("charta:favoritos", "{roto"); assert.deepEqual(g.favoritos(), []);
console.log("test_ui: recientes y favoritos OK");

// Paso 5.2 · enlace con Tabula (mismo contrato que tabula/js/charta.js)
import { b64url, deB64url, leerEntrada, urlVolver, gruposDeTabula, leerTabula, composicionValida } from "../src/ui/tabula.js";
{
  const t = "Señora Muñoz: «sumas» ¿qué? 😀";
  assert.equal(deB64url(b64url(t)), t);
  assert.ok(!/[+/=]/.test(b64url(t + "??>>")));
  const comp = { actividades: [{ tipo: "sumar.h20", params: { rango: 20 } }], semilla: 7, titulo: "Sumas", variaciones: "iguales", bn: false };
  const e = leerEntrada(`?desde=tabula&grupo=g1&sesion=s1&comp=${b64url(JSON.stringify(comp))}`);
  assert.deepEqual([e.desdeTabula, e.grupo, e.sesion, e.tarea], [true, "g1", "s1", null]);
  assert.deepEqual(e.comp, comp);
  assert.equal(leerEntrada("?comp=%%%").comp, null);
  assert.equal(leerEntrada(`?comp=${b64url('{"actividades":[]}')}`).comp, null);
  assert.equal(composicionValida(comp, (id) => id !== "sumar.h20"), null, "tipo desconocido");
  const u = urlVolver({ id: "f1", titulo: "Sumas", tipos: ["sumar.h20"], comp, grupo: "g1", sesion: null });
  assert.ok(u.startsWith("/tabula/?charta="));
  const p = JSON.parse(deB64url(new URLSearchParams(u.split("?")[1]).get("charta")));
  assert.deepEqual(p, { v: 1, id: "f1", titulo: "Sumas", tipos: ["sumar.h20"], comp, grupo: "g1" });
  assert.ok(!("id" in JSON.parse(deB64url(urlVolver({ titulo: "x", comp }).split("=")[1]))));
  // Grupos: sin archivados, alumnado en su orden, «Nombre Apellidos»
  const gs = gruposDeTabula(
    [{ id: "b", nombre: "2º A", curso: 2 }, { id: "a", nombre: "1º A", curso: 1 }, { id: "z", nombre: "Viejo", archivado: true }],
    [{ id: 1, groupId: "a", nombre: "Luis", apellidos: "Pérez", orden: 2 }, { id: 2, groupId: "a", nombre: "Ana", apellidos: "Ruiz López", orden: 1 },
     { id: 3, groupId: "z", nombre: "X" }, { id: 4, groupId: "b", nombre: "Eva", apellidos: "" }]);
  assert.deepEqual(gs, [{ id: "a", nombre: "1º A", alumnos: ["Ana Ruiz López", "Luis Pérez"] }, { id: "b", nombre: "2º A", alumnos: ["Eva"] }]);
  assert.deepEqual(leerAlumnos(gs[0].alumnos.join("\n")), ["Ana Ruiz López", "Luis Pérez"], "los nombres pasan tal cual al cuadro de alumnos");
  // Lectura del almacén: IndexedDB (sin crear la base si no existe) y, si no, localStorage
  const ls = (o) => ({ getItem: (k) => o[k] ?? null });
  const r1 = await leerTabula(null, ls({ "tabula:v1:groups": '[{"id":"a"}]', "tabula:v1:students": "[]" }));
  assert.deepEqual(r1, { groups: [{ id: "a" }], students: [] });
  assert.equal(await leerTabula(null, ls({})), null);
  const falsa = (cols) => ({ open() {
    const req = {}; let abortada = false;
    setTimeout(() => {
      if (!cols) { req.transaction = { abort() { abortada = true; } }; req.onupgradeneeded(); if (abortada) return req.onerror(); }
      req.result = { close() {}, objectStoreNames: { contains: (n) => n === "cols" },
        transaction: () => ({ objectStore: () => ({ get(k) { const g = {}; setTimeout(() => { g.result = cols[k]; g.onsuccess(); }); return g; } }) }) };
      req.onsuccess();
    });
    return req; } });
  const r2 = await leerTabula(falsa({ groups: [{ id: "g" }], students: [{ id: 1, groupId: "g" }] }), ls({}));
  assert.deepEqual(r2, { groups: [{ id: "g" }], students: [{ id: 1, groupId: "g" }] });
  assert.equal(await leerTabula(falsa(null), ls({})), null, "sin base de Tabula: no se crea");
  console.log("test_ui: enlace con Tabula OK");
}

// Fase 6 · metadatos propios de la ficha (dificultad = la mayor, minutos = suma, etiquetas sin repetir)
import { metadatosDe } from "../src/nucleo/ficha.js";
{
  const uno = metadatosDe(["sumar.h10"]), dos = metadatosDe(["sumar.h10", "sumar.vertical"]);
  assert.deepEqual(uno, { dificultad: 1, minutos: 10, etiquetas: ["sumar", "hasta 10", "cálculo"] });
  assert.equal(dos.dificultad, 3);
  assert.equal(dos.minutos, 5 + 8);
  assert.equal(new Set(dos.etiquetas).size, dos.etiquetas.length);
  const f = generar({ actividades: [{ tipo: "sumar.h10" }], metadatos: uno }, 1);
  assert.deepEqual(f.metadatos, uno);
  console.log("test_ui: metadatos OK");
}

// Fase 6 · letra grande y lectura fácil: se dibujan todos los modelos, la cabecera crece y los enunciados caben.
import { hoja, estiloLectura } from "../src/render/hoja.js";
{
  let n = 0;
  for (const m of CATALOGO.modelos) {
    const f = generar({ actividades: [{ tipo: m.id }], presentacion: { lecturaFacil: true } }, 5);
    const el = estiloLectura(f); assert.equal(el.grande, false); assert.equal(el.facil, true); assert.equal(el.fuente.id, "andika");
    const normal = hoja(f.paginas[0], { titulo: f.titulo });
    for (const est of [{ grande: true }, { facil: true }]) {
      const g = hoja(f.paginas[0], { titulo: f.titulo, ...est });
      assert.ok(g.startsWith("<svg") && !/NaN|undefined/.test(g), `${m.id}: hoja grande`);
      assert.notEqual(g, normal, `${m.id}: la letra grande cambia la hoja`);
    }
    n++;
  }
  const f = generar({ actividades: [{ tipo: "sumar.h20" }, { tipo: "restar.r20" }], presentacion: { letraGrande: true } }, 2);
  assert.ok(hoja(f.paginas[0], { titulo: f.titulo, ...estiloLectura(f) }).includes("font-size"));
  console.log(`test_ui: letra grande y lectura fácil OK (${n} modelos)`);
}

// Letra de las fichas: Andika, Fredoka y las subidas por la maestra
import { fuentePorId, fuenteDe, registrarFuenteUsuario, quitarFuenteUsuario, nombreFuente, todasLasFuentes } from "../src/render/fuentes.js";
import { validarArchivo, cssFuente, MAX_BYTES, MAX_FUENTES } from "../src/ui/fuentes.js";
import { crearGuardadas as crearG, limpiar as limp } from "../src/ui/guardadas.js";
{
  // MATES_2.md: el curso de la actividad se guarda (solo si es un entero)
  assert.equal(limp({ actividades: [{ tipo: "rep.letras", curso: 2, params: { rango: 500 } }] }).actividades[0].curso, 2);
  assert.ok(!("curso" in limp({ actividades: [{ tipo: "rep.letras", curso: "x", params: {} }] }).actividades[0]));
  // nombres y validación de archivos
  assert.equal(nombreFuente("Mi_Letra-Bonita (1).ttf"), "Mi Letra-Bonita 1");
  assert.equal(nombreFuente("###.ttf"), "Mi letra");
  assert.equal(validarArchivo({ name: "a.ttf", size: 1000 }).formato, "truetype");
  assert.equal(validarArchivo({ name: "a.woff2", size: 1000 }).mime, "font/woff2");
  assert.equal(validarArchivo({ name: "a.pdf", size: 1000 }).ok, false);
  assert.equal(validarArchivo({ name: "a.ttf", size: MAX_BYTES + 1 }).ok, false);
  assert.equal(validarArchivo({ name: "a.ttf", size: 0 }).ok, false);
  const llenas = Array.from({ length: MAX_FUENTES }, (_, i) => "L" + i);
  assert.equal(validarArchivo({ name: "nueva.ttf", size: 10 }, llenas).ok, false);
  assert.equal(validarArchivo({ name: "L1.ttf", size: 10 }, llenas).ok, true, "reemplazar una existente sí se puede");
  assert.ok(cssFuente({ nombre: "X", formato: "woff", mime: "font/woff", b64: "AAAA" }).includes('font-family:"X"'));

  // Fredoka y letra de usuario en las fichas: todos los modelos se dibujan y la ficha solo guarda el id
  assert.equal(fuentePorId("fredoka").nombre, "Fredoka");
  assert.equal(fuentePorId("fredoka-medium").nombre, "Fredoka Medium");
  assert.ok(fuentePorId("fredoka-medium").css.startsWith('"Fredoka Medium"') && fuentePorId("fredoka-medium").ancho("Hola", true, 20) === fuentePorId("fredoka-medium").ancho("Hola", false, 20) && fuentePorId("fredoka-medium").ancho("Hola", false, 20) > 0, "Fredoka Medium: ancho estático");
  assert.equal(fuentePorId("fredoka-light").nombre, "Fredoka Light");
  assert.ok(fuentePorId("fredoka-light").css.startsWith('"Fredoka Light"') && fuentePorId("fredoka-light").ancho("Hola", true, 20) === fuentePorId("fredoka-light").ancho("Hola", false, 20) && fuentePorId("fredoka-light").ancho("Hola", false, 20) > 0, "Fredoka Light: ancho estático");
  assert.equal(fuentePorId("usuario:No existe").id, "andika", "letra desconocida → Andika");
  const f1 = fuentePorId("fredoka"), a1 = fuentePorId("andika");
  assert.ok(f1.ancho("Hola", false, 20) > 0 && Math.abs(f1.ancho("Hola", true, 20) / f1.ancho("Hola", false, 20) - 1) < 0.1);   // la negrita de Fredoka casi no cambia el ancho
  assert.notEqual(f1.ancho("Lengua", false, 20), a1.ancho("Lengua", false, 20));
  registrarFuenteUsuario("Mi letra");
  assert.equal(fuentePorId("usuario:Mi letra").usuario, true);
  let n = 0;
  for (const m of CATALOGO.modelos) {
    const por = (fuente) => generar({ actividades: [{ tipo: m.id }], presentacion: fuente ? { fuente } : {} }, 3);
    const fr = por("fredoka"), us = por("usuario:Mi letra"), base = por();
    assert.equal(base.presentacion.fuente, undefined);
    assert.equal(fr.presentacion.fuente, "fredoka"); assert.equal(fuenteDe(fr).id, "fredoka");
    const sFr = hojas(fr)[0].svg, sUs = hojas(us)[0].svg, sBase = hojas(base)[0].svg;
    assert.ok(sFr.includes("Fredoka") && !sFr.includes("Andika, Poppins"), `${m.id}: Fredoka en el SVG`);
    assert.ok(sUs.includes("&quot;Mi letra&quot;") && !/NaN|undefined/.test(sUs), `${m.id}: letra subida`);
    assert.ok(sBase.includes("Andika, Poppins") && !sBase.includes("Fredoka"), `${m.id}: Andika por defecto`);
    n++;
  }
  quitarFuenteUsuario("Mi letra");
  assert.equal(todasLasFuentes().some((f) => f.usuario), false);

  // favoritas: la letra se guarda como nombre; las guardadas antes (sin campos nuevos) se siguen reconociendo
  assert.equal(limp({ actividades: [], fuente: "andika" }).fuente, undefined);
  assert.equal(limp({ actividades: [], fuente: "fredoka" }).fuente, "fredoka");
  const mem = new Map(), alm = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  mem.set("charta:favoritos", JSON.stringify([{ actividades: [{ tipo: "sumar.h20", params: {} }], semilla: 4, titulo: "", variaciones: "iguales", bn: false, nombre: "x", fecha: "2026-11-01" }]));
  assert.equal(crearG(alm).esFavorito({ actividades: [{ tipo: "sumar.h20", params: {} }], semilla: 4, titulo: "", variaciones: "iguales", bn: false, grande: false, facil: false, fuente: "andika" }), true);
  console.log(`test_ui: letras (Andika, Fredoka, subida) OK en ${n} modelos`);
}

// Lengua (lote 0): bloques por materia y letra por materia.
{
  const { fuenteMateria } = await import("../src/ui/navegacion.js");
  assert.equal(CATALOGO.materias.lengua, "Lengua");
  assert.equal(CATALOGO.bloques.lengua[3], "Sílabas");
  assert.equal(CATALOGO.bloques.matematicas[5], "Sumar");
  assert.equal(fuenteMateria("sumar.h20"), "andika");
  assert.equal(CATALOGO.fuentes.lengua, "fredoka");
  console.log("test_ui: bloques y letra por materia OK");
}

// Paso 4.8 · pantalla de inicio: saludo, usos, accesos rápidos y «Seguir con la última» (sin DOM).
{
  const { saludo, fechaCorta, crearUsos, accesosRapidos, ultimaComposicion, materiasDisponibles, DEFECTO, MAX_RAPIDOS } = await import("../src/ui/inicio.js");
  const { hayTipo } = await import("../src/nucleo/tipos.js");
  assert.equal(saludo(9), "Buenos días"); assert.equal(saludo(13), "Buenas tardes"); assert.equal(saludo(17, "Iván Manuel Liñán"), "Buenas tardes, Iván");
  assert.equal(saludo(21), "Buenas noches"); assert.equal(saludo(3, "  "), "Buenas noches"); assert.equal(saludo(6), "Buenos días");
  assert.equal(fechaCorta("2026-11-05"), "5-11-2026"); assert.equal(fechaCorta(""), ""); assert.equal(fechaCorta("2026-11-05T10:00:00Z"), "5-11-2026");
  const mem = new Map(), alm = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const u = crearUsos(alm);
  assert.deepEqual(u.mapa(), {});
  u.anotar("sumar.h20"); u.anotar("sumar.h20"); u.anotar("rep.dado"); u.anotar(null);
  assert.deepEqual(u.mapa(), { "sumar.h20": 2, "rep.dado": 1 });
  mem.set("charta:usos", "{no es json"); assert.deepEqual(crearUsos(alm).mapa(), {});
  for (let i = 0; i < 60; i++) u.anotar("x" + i); assert.ok(Object.keys(JSON.parse(mem.get("charta:usos"))).length <= 40);

  // sin historial: los de DEFECTO que existan
  const vacio = accesosRapidos({ hayTipo });
  assert.equal(vacio.length, MAX_RAPIDOS); assert.deepEqual(vacio, DEFECTO.filter(hayTipo).slice(0, MAX_RAPIDOS));
  // el más usado va primero; recientes y último modelo cuentan; no se repiten ni se cuelan tipos que no existen
  const rec = [{ actividades: [{ tipo: "restar.recta" }, { tipo: "sumar.h20" }] }, { actividades: [{ tipo: "tipo.inexistente" }] }];
  const r = accesosRapidos({ usos: { "rep.dado": 5, "sumar.h20": 1 }, recientes: rec, ultimo: "orden.signos", hayTipo });
  assert.equal(r[0], "rep.dado"); assert.equal(new Set(r).size, r.length); assert.ok(r.every(hayTipo)); assert.equal(r.length, MAX_RAPIDOS);
  assert.ok(r.includes("sumar.h20") && r.includes("restar.recta") && r.includes("orden.signos"));
  assert.equal(accesosRapidos({ hayTipo, max: 2 }).length, 2);

  // Seguir con la última: la última impresa con tipos existentes; si no, el último modelo; si no, nada
  const buena = { actividades: [{ tipo: "sumar.h20", params: {} }], nombre: "A" };
  assert.deepEqual(ultimaComposicion({ recientes: [{ actividades: [{ tipo: "nada.no" }] }, buena], ultimo: "rep.dado", hayTipo }), { composicion: buena });
  assert.deepEqual(ultimaComposicion({ recientes: [], ultimo: "rep.dado", hayTipo }), { modelo: "rep.dado" });
  assert.equal(ultimaComposicion({ recientes: [], ultimo: "nada.no", hayTipo }), null);
  assert.equal(ultimaComposicion({ hayTipo }), null);

  const ms = materiasDisponibles(cursos, materias);
  assert.ok(ms.some((m) => m.id === "matematicas") && ms.some((m) => m.id === "lengua"), "Matemáticas y Lengua en el inicio");
  assert.equal(new Set(ms.map((m) => m.id)).size, ms.length);
  console.log("test_ui: inicio (saludo, usos, accesos rápidos, seguir) OK");
}

// Varias páginas en la composición (cuentas por página) y «Mis frases».
import { cuentasDe, paginasValidas, agrupar, paginaDe, inicioDe } from "../src/ui/paginas.js";
import { conFrases, frasesDe, resumenFrases, hayFrases, ORDEN_CLASE, hastaLetra } from "../src/ui/letras.js";
import { ABECEDARIO as ABC_ORDEN } from "../src/lengua/reglas.js";
{ // orden de la clase (25-11-2026): las 27 letras una vez; «Hasta la n» = a e i o u l m s n
  if ([...ORDEN_CLASE].sort().join("") !== [...ABC_ORDEN].sort().join("")) throw new Error("ORDEN_CLASE no tiene las 27 letras");
  if (hastaLetra("n") !== "aeioulmsn" || hastaLetra("x").length !== 27 || hastaLetra("?") !== "") throw new Error("hastaLetra");
  console.log("test_ui: orden de las letras de la clase OK");
}
import { leerPropias } from "../src/lengua/frases.js";
{
  const A = (tipo) => ({ tipo, params: {} });
  const c = { actividades: [A("sumar.h20"), A("restar.r20"), A("sumar.h10"), A("restar.r10")], paginas: [2, 1, 1] };
  assert.deepEqual(cuentasDe(c), [2, 1, 1]); assert.ok(paginasValidas(c));
  assert.deepEqual(cuentasDe({ actividades: [A("sumar.h20")] }), [1]);
  assert.ok(!paginasValidas({ ...c, paginas: [2, 1] })); assert.ok(!paginasValidas({ ...c, paginas: [1, 3] })); assert.ok(!paginasValidas({ actividades: c.actividades }));
  assert.deepEqual(agrupar([1, 2, 3, 4], [2, 1, 1]), [{ actividades: [1, 2] }, { actividades: [3] }, { actividades: [4] }]);
  assert.deepEqual([0, 1, 2, 3].map((i) => paginaDe([2, 1, 1], i)), [0, 0, 1, 2]); assert.equal(inicioDe([2, 1, 1], 2), 3);
  assert.ok(composicionValida(c)); assert.equal(composicionValida({ ...c, paginas: [1, 1] }), null);
  const g = crearGuardadas({ m: {}, getItem(k) { return this.m[k] ?? null; }, setItem(k, v) { this.m[k] = v; } });
  g.alternarFavorito({ ...c, semilla: 3 }, "x"); assert.deepEqual(g.favoritos()[0].paginas, [2, 1, 1]); assert.ok(g.esFavorito({ ...c, semilla: 3 }));
  const f = generar({ paginas: agrupar(c.actividades, cuentasDe(c)) }, 2);
  const hs = hojas(f, { nombres: ["Ana", "Luis"] });
  assert.deepEqual(hs.map((h) => `${h.nombre}${h.pagina + 1}/${h.total}`), ["Ana1/3", "Ana2/3", "Ana3/3", "Luis1/3", "Luis2/3", "Luis3/3"]);
  assert.equal(new Set(hs.map((h) => h.svg.match(/clipPath id="([^"]+)"/)[1])).size, hs.length, "ids de recorte repetidos entre páginas");
  // Mis frases
  const { frases, errores } = leerPropias("mi mamá me mima\n\nPepe, Pepa.\nLola sale sola.\nmi mamá me mima.");
  assert.deepEqual(frases, ["Mi mamá me mima.", "Lola sale sola."]); assert.equal(errores.length, 1);
  const acts = conFrases([A("escritura.frase"), A("frase.verdad"), A("sumar.h20")], frases);
  assert.deepEqual(acts.map((a) => !!a.params.misFrases), [true, false, false]);
  assert.deepEqual(frasesDe({ actividades: acts }), frases); assert.ok(hayFrases(acts)); assert.ok(!hayFrases([A("frase.verdad")]));
  assert.match(resumenFrases("Pepe pinta un pato.", "aeioulms").info, /no sale/);
  console.log("test_ui: varias páginas y «Mis frases» OK");
}

// PLAN-DISENO fase 1: borrador (R1), «Mis frases» una sola vez (R4) y enlace largo a Tabula.
import { crearBorrador, CLAVE_BORRADOR } from "../src/ui/borrador.js";
import { dejarParaTabula, CLAVE_A_TABULA } from "../src/ui/miniatura_ficha.js";
import { MAX_ENLACE } from "../src/ui/tabula.js";
import { hayTipo as existeTipo } from "../src/nucleo/tipos.js";
{
  const mem = () => ({ m: {}, getItem(k) { return this.m[k] ?? null; }, setItem(k, v) { this.m[k] = String(v); }, removeItem(k) { delete this.m[k]; } });
  const A = (tipo, params = {}) => ({ tipo, params });
  const frases = ["Mi mamá me mima.", "Lola sale sola."];
  // R4: la composición lleva las frases una vez; las antiguas (en cada actividad) se leen igual.
  const vieja = { actividades: [A("escritura.frase", { misFrases: frases }), A("frase.ordena", { misFrases: frases })], paginas: [1, 1], semilla: 2 };
  const l = limp(vieja);
  assert.deepEqual(l.misFrases, frases); assert.ok(l.actividades.every((a) => !("misFrases" in a.params)), "frases fuera de las actividades");
  assert.deepEqual(frasesDe(l), frases); assert.deepEqual(frasesDe(vieja), frases);
  assert.deepEqual(limp({ ...l, misFrases: [...frases, 3, "no vale"] }).misFrases, frases);
  assert.ok(!("misFrases" in limp({ actividades: [A("sumar.h20")] })));
  // 20 actividades con 60 frases: antes 60 × 20 en el enlace a Tabula; ahora una vez.
  const N = ["Ana", "Lola", "Pepe", "Susi", "Toni", "Nuria"], V = ["pinta", "lava", "mira", "toca", "pisa"], O = ["la mesa", "la sopa", "el pato", "la lata"];
  const muchas = Array.from({ length: 60 }, (_, i) => `${N[i % 6]} ${V[Math.floor(i / 6) % 5]} ${O[Math.floor(i / 30) + (i % 2)]}.`);
  assert.equal(new Set(leerPropias(muchas.join("\n")).frases).size, 60);
  const grande = { actividades: Array.from({ length: 20 }, () => A("escritura.frase")), paginas: Array(10).fill(2), misFrases: muchas, semilla: 1 };
  const u = urlVolver({ titulo: "x", tipos: [], comp: limp(grande) });
  assert.ok(u.length < MAX_ENLACE, `enlace de ${u.length}`);   // antes, unos 36 KB
  const ul = JSON.parse(deB64url(urlVolver({ titulo: "x", tipos: [], comp: limp(grande), compLocal: true }).split("=")[1]));
  assert.equal(ul.compLocal, true); assert.ok(!("comp" in ul));
  const al = mem(); assert.ok(dejarParaTabula("T", null, al, { a: 1 })); assert.deepEqual(JSON.parse(al.getItem(CLAVE_A_TABULA)), { v: 1, titulo: "T", comp: { a: 1 } });
  assert.equal(dejarParaTabula("T", null, al), false); assert.equal(al.getItem(CLAVE_A_TABULA), null);

  // R1: borrador con los nombres SOLO en charta:borrador; la composición pasa por limpiar().
  const alm = mem(), b = crearBorrador(alm);
  assert.equal(b.leer(), null); assert.ok(!b.hay());
  const comp = { actividades: [A("sumar.h20", { rango: 20 })], semilla: 5, titulo: "Sumas", variaciones: "distintas", nombres: ["Colada"], alumnos: "Colada" };
  assert.ok(b.guardar(comp, { alumnos: "Ana Pérez\nLuis Gil", copias: 4, grupo: "g1" }));
  const r = b.leer(existeTipo);
  assert.equal(r.alumnos, "Ana Pérez\nLuis Gil"); assert.equal(r.copias, 4); assert.equal(r.grupo, "g1");
  assert.deepEqual(limp({ ...comp, orden: true }).orden, true); assert.ok(!("orden" in limp(comp)), "sin «orden», la composición no cambia (favoritas antiguas)");
  assert.deepEqual(r.composicion, limp(comp)); assert.ok(!JSON.stringify(r.composicion).includes("Colada"), "nada fuera de limpiar()");
  assert.deepEqual(Object.keys(alm.m), [CLAVE_BORRADOR], "una sola clave");
  assert.ok(!JSON.stringify(JSON.parse(alm.m[CLAVE_BORRADOR]).composicion).includes("Ana"), "los nombres van aparte de la composición");
  assert.equal(b.leer((id) => id !== "sumar.h20"), null, "modelo que ya no existe");
  alm.m[CLAVE_BORRADOR] = "{roto"; assert.equal(b.leer(), null);
  b.guardar(comp, {}); b.descartar(); assert.equal(alm.getItem(CLAVE_BORRADOR), null);
  console.log("test_ui: borrador, «Mis frases» una vez y enlace largo a Tabula OK");
}

// Fase 4 de PLAN-DISENO · vista previa de una hoja: lista sin dibujar, resúmenes, etiquetas y «no regenerar».
import { listaHojas, dibujarHoja } from "../src/render/hoja.js";
import { resumenAlumnos, resumenImpresion, etiquetaHoja, listaSoluciones, etiquetaSolucion, claveGeneracion, conPresentacion, solucionDe, avisoOrden } from "../src/ui/previa_datos.js";
{
  const pags = [{ actividades: [{ tipo: "sumar.h20" }] }, { actividades: [{ tipo: "restar.r20" }, { tipo: "sumar.h10" }] }];
  const md = metadatosDe(pags.map((p) => p.actividades.map((a) => a.tipo)));
  const pres = { color: false, fuente: "fredoka", letraGrande: true };
  // Generar sin título ni presentación y ponérselos después da la misma ficha que generarla con ellos.
  const base = generar({ paginas: pags, metadatos: md, variantes: 3 }, 7);
  assert.deepEqual(conPresentacion(base, { titulo: "Repaso", presentacion: pres }), generar({ paginas: pags, metadatos: md, variantes: 3, titulo: "Repaso", presentacion: pres }, 7));
  assert.deepEqual(conPresentacion(base, { titulo: undefined, presentacion: {} }), base);
  assert.equal(JSON.stringify(conPresentacion(base, { titulo: "X", presentacion: pres })), JSON.stringify(generar({ paginas: pags, metadatos: md, variantes: 3, titulo: "X", presentacion: pres }, 7)), "mismo orden de claves");
  assert.equal(claveGeneracion({ paginas: pags, variantes: 3, semilla: 7 }), claveGeneracion({ paginas: structuredClone(pags), variantes: 3, semilla: 7 }));
  assert.notEqual(claveGeneracion({ paginas: pags, variantes: 3, semilla: 7 }), claveGeneracion({ paginas: pags, variantes: 2, semilla: 7 }));
  assert.notEqual(claveGeneracion({ paginas: pags, variantes: 3, semilla: 7 }), claveGeneracion({ paginas: pags, variantes: 3, semilla: 8 }));
  // listaHojas + dibujarHoja = hojas() (la vista previa dibuja solo una; al imprimir, todas, iguales).
  const f = conPresentacion(base, { titulo: "Repaso", presentacion: pres }), nombres = ["Ana", "Luis", "Eva", "Leo"];
  const l = listaHojas(f, { nombres }), hs = hojas(f, { nombres, bn: true });
  assert.equal(l.length, 8); assert.equal(hs.length, 8);
  l.forEach((h, j) => { assert.equal(dibujarHoja(f, h, { bn: true }), hs[j].svg); assert.deepEqual({ ...hs[j], svg: 0 }, { nombre: h.nombre, variante: h.variante, pagina: h.pagina, total: h.total, svg: 0 }); });
  assert.deepEqual(l.map((h) => h.variante), [0, 0, 1, 1, 2, 2, 0, 0]);
  assert.equal(listaHojas(f, { copias: 3 }).length, 6);
  assert.equal(etiquetaHoja(l[3], { variantes: 3 }), "Luis · B · pág. 2 de 2");
  assert.equal(etiquetaHoja(listaHojas(f, { copias: 3 })[2], { variantes: 1, copias: 3 }), "Copia 2 · pág. 1 de 2");
  assert.equal(etiquetaHoja({ nombre: "", i: 0, variante: 0, pagina: 0, total: 1 }), "Sin nombre");
  const s = listaSoluciones(f);
  assert.equal(s.length, 6); assert.equal(etiquetaSolucion(s[3], 3), "Variante B · pág. 2 de 2");
  assert.equal(solucionDe(s, l[5]), 5); assert.equal(etiquetaSolucion({ variante: 0, pagina: 0, total: 1 }), "Soluciones");
  assert.equal(resumenAlumnos({ alumnos: 25, variaciones: "2" }), "25 alumnos · variantes A y B");
  assert.equal(resumenAlumnos({ alumnos: 1 }), "1 alumno · todas iguales");
  // Variantes «solo el orden» (23-11-2026)
  assert.equal(resumenAlumnos({ alumnos: 20, variaciones: "3", orden: true }), "20 alumnos · variantes A, B y C (otro orden)");
  assert.equal(resumenAlumnos({ alumnos: 20, variaciones: "iguales", orden: true }), "20 alumnos · todas iguales");
  assert.notEqual(claveGeneracion({ paginas: [], variantes: 2, semilla: 7, orden: true }), claveGeneracion({ paginas: [], variantes: 2, semilla: 7 }));
  assert.equal(claveGeneracion({ paginas: [], variantes: 2, semilla: 7, orden: false }), claveGeneracion({ paginas: [], variantes: 2, semilla: 7 }));
  assert.equal(avisoOrden(["palabra.dibuja", "escritura.ordena"]), "");
  assert.match(avisoOrden(["palabra.dibuja", "rep.dedos", "rep.dedos"]), /^«[^»]+» sale igual en todas las variantes/);
  assert.equal(resumenAlumnos({ copias: 1 }), "Sin nombres · 1 copia");
  assert.equal(resumenAlumnos({ copias: 4, variaciones: "distintas" }), "Sin nombres · 4 copias · una distinta para cada copia");
  assert.equal(resumenImpresion({ fuente: "Andika" }), "Color · Andika");
  assert.equal(resumenImpresion({ bn: true, fuente: "Fredoka", grande: true, facil: true }), "Blanco y negro · Fredoka · lectura fácil");
  console.log("test_ui: vista previa de una hoja (fase 4) OK");
}

// Fase 6: buscador de modelos y «Duplicar» una guardada.
{
  const { buscar, plano } = await import("../src/ui/navegacion.js");
  const { crearGuardadas } = await import("../src/ui/guardadas.js");
  assert.equal(plano("Dominó ÁBACO"), "domino abaco");
  assert.deepEqual(buscar(1, undefined, "   "), []);
  const r = buscar(1, undefined, "DOMINO");
  assert.ok(r.some((m) => m.id === "rep.domino") && r.every((m) => m.donde.includes("·")), "busca sin tildes ni mayúsculas y dice de dónde es");
  assert.ok(buscar(1, "matematicas", "dado")[0].nombre.toLowerCase().includes("dado"), "los que llevan la palabra en el nombre, primero");
  assert.ok(buscar(1, "matematicas", "dado").every((m) => !m.donde.includes("Matem")), "con la materia elegida, solo el bloque");
  assert.deepEqual(buscar(1, undefined, "dado zzzqq"), [], "todas las palabras deben aparecer");
  assert.ok(buscar(1, undefined, "decenas unidades").length >= 1, "también por etiquetas");
  const mem = new Map(), alm = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const g = crearGuardadas(alm);
  const c = { actividades: [{ tipo: "rep.dedos", params: {} }], semilla: 5, titulo: "Dedos", variaciones: "iguales" };
  g.alternarFavorito(c, "Dedos");
  const n1 = g.duplicar(c, "Dedos"), n2 = g.duplicar(c, "Dedos");
  const fs = g.favoritos();
  assert.equal(n1, "Dedos (copia)"); assert.equal(fs.length, 3);
  assert.deepEqual(fs.map((f) => f.semilla).sort(), [5, 6, 7], "cada copia, con otra semilla");
  assert.ok(g.esFavorito(c), "la original sigue como favorita");
  assert.ok(!JSON.stringify(fs).includes("alumnos"), "sin nombres");
  console.log("test_ui: buscador y duplicar (fase 6) OK");
}

{
  const { buscar } = await import("../src/ui/navegacion.js");
  const buscarMates = (q, filtros) => buscar(1, "matematicas", q, "completa", filtros);
  const sumas = buscarMates("SUMAS sin llevar hasta el 100");
  assert.deepEqual(sumas.find(m => m.id === "sumar.h100").params, { rango: 100, nivel: null });
  assert.equal(buscarMates("restas con llevadas").find(m => m.id === "restar.r100").params.nivel, "con");
  assert.deepEqual(buscarMates("sumas hasta 9999"), []);
  const breves = buscarMates("", { minutos: 10, dificultad: 1 });
  assert.ok(breves.length && breves.every(m => m.minutos <= 10 && m.dificultad === 1));
  console.log("Búsqueda por opciones y filtros OK");
}
