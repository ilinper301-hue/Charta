// Charta · invariantes de la familia «palabra» (Lengua 1.º, bloque 4; ver tests/invariantes.js).
import assert from "node:assert/strict";
import { unicos, cuantos, cuantosEntre } from "./_ayuda.js";
import { enCaso, palabraValida, PALABRAS, lexicoCurso, sesion } from "./_lengua.js";
import { LEXICO } from "../../src/lengua/lexico.js";
import { articulo, plural, sinTildes, compararAbc } from "../../src/lengua/reglas.js";
import { BANCO, BANCO_2 } from "../../src/tipos/palabra.contrarios.js";
import { SINONIMOS, FAMILIAS, COMPUESTAS, AUMENTATIVOS } from "../../src/tipos/_vocab.js";

const ENT = new Map(LEXICO.map((e) => [e.p, e]));
const CAMPOS = ["animales", "comida", "ropa", "casa", "escuela", "cuerpo", "juguetes", "transportes", "familia", "naturaleza", "colores"];
const enLexico = (m, q = "palabra") => assert.ok(ENT.has(m), `${q}: «${m}» no está en el léxico`);
const sinI = (m, p) => { if (p.caso === "inicial") assert.ok(!/^[iíì]/.test(m), `«${m}» empieza por i con mayúscula inicial`); };
const comunes = (es) => es[0].k.filter((c) => es.every((e) => e.k.includes(c)));
const tildes = (s) => (s.match(/[áéíóú]/g) || []).length;

export default {
  // Leo y dibujo (petición de Iván, 12-11-2026): palabras dibujables, sin corrección, sin repetir; el dibujo es libre.
  "palabra.dibuja"(act, tam) {
    const es = act.ejercicios, p = act.params;
    cuantos(es, tam === "media" ? 6 : 12);
    unicos(es, (e) => e.datos.palabra.toLowerCase(), "palabras repetidas");
    for (const e of es) {
      assert.deepEqual(Object.keys(e.datos), ["palabra"]); assert.deepEqual(e.solucion, { huecos: [] }, "el dibujo es libre: no hay corrección");
      const m = enCaso(e.datos.palabra, p.caso, "palabra"); palabraValida(m, p, { largos: [1, 2, 3, 4] }); sinI(m, p);
      assert.ok(ENT.get(m).d, `«${m}» no se puede dibujar`);
      if (p.obligatorias) assert.ok([...p.obligatorias].some((o) => sinTildes(m).includes(o)), `«${m}» no lleva la obligatoria`); assert.equal(ENT.get(m).c, "n", `«${m}» no es un nombre`);
    }
  },

  "palabra.intrusa"(act, tam) {
    const es = act.ejercicios, p = act.params;
    cuantos(es, tam === "media" ? 4 : 8);
    unicos(es.flatMap((e) => e.datos.palabras), (x) => x.toLowerCase(), "palabras repetidas en la ficha");
    assert.equal(new Set(es.flatMap((e) => e.datos.palabras.map((w) => w.toLowerCase()))).size, es.length * 4, "palabras repetidas en la ficha");
    if (!p.campo) assert.equal(new Set(es.map((e) => e.datos.campo)).size, es.length, "campos repetidos con «varios»");
    for (const e of es) {
      const { palabras, campo } = e.datos, k = e.solucion.rodea;
      assert.equal(palabras.length, 4); assert.deepEqual(e.solucion.huecos, []);
      assert.ok(Number.isInteger(k) && k >= 0 && k <= 3);
      if (p.campo) assert.equal(campo, p.campo); assert.ok(CAMPOS.includes(campo));
      const ms = palabras.map((w) => enCaso(w, p.caso)), en = ms.map((m) => { enLexico(m); sinI(m, p); return ENT.get(m); });
      en.forEach((x, i) => assert.equal(x.k.includes(campo), i !== k, `«${ms[i]}»: ${i === k ? "la intrusa es del campo " + campo : "no es del campo " + campo}`));
      // solución única: solo las tres del campo comparten un campo; cualquier otra terna con la intrusa no
      for (let i = 0; i < 4; i++) { const resto = en.filter((_, j) => j !== i); if (i === k) assert.ok(comunes(resto).includes(campo)); else assert.deepEqual(comunes(resto), [], `«${ms[i]}» también podría ser la intrusa`); }
      assert.deepEqual(comunes(en), [], "las cuatro comparten campo");
    }
  },

  "palabra.clasifica"(act) {
    const es = act.ejercicios, p = act.params, nc = p.cajas === 3 ? 3 : 2, n = nc === 2 ? 4 : 3;
    cuantos(es, 3);
    const todas = es.flatMap((e) => e.datos.banco);
    assert.equal(new Set(todas.map((w) => w.toLowerCase())).size, todas.length, "palabras repetidas en la ficha");
    const titulos = es.flatMap((e) => e.datos.cajas);
    assert.equal(new Set(titulos.map((t) => t.toLowerCase())).size, titulos.length, "campos repetidos entre cajas");
    for (const e of es) {
      const { banco, cajas } = e.datos, cl = e.solucion.clasifica;
      assert.equal(cajas.length, nc); assert.equal(e.datos.n, n); assert.equal(banco.length, nc * n);
      assert.equal(cl.length, nc);
      const campos = cajas.map((t) => enCaso(t, p.caso === "mayus" ? "mayus" : "inicial", "título").toLowerCase());
      campos.forEach((c) => assert.ok(CAMPOS.includes(c), `campo «${c}»`));
      cl.forEach((ws, c) => {
        assert.equal(ws.length, n);
        for (const w of ws) {
          const m = enCaso(w, p.caso, "palabra"); enLexico(m); sinI(m, p);
          campos.forEach((cc, o) => assert.equal(ENT.get(m).k.includes(cc), o === c, `«${m}» ${o === c ? "no es" : "es"} de «${cc}»`));
        }
        assert.deepEqual(ws.map((w) => banco.indexOf(w)), ws.map((w) => banco.indexOf(w)).sort((a, b) => a - b), "cajas fuera del orden del banco");
      });
      assert.deepEqual(e.solucion.huecos, cl.flat());
      assert.deepEqual([...cl.flat()].sort(), [...banco].sort(), "el banco no es la unión de las cajas");
    }
  },

  "palabra.letras"(act, tam) {
    const es = act.ejercicios, p = act.params, marca = p.marca === "primera";
    cuantosEntre(es, tam === "media" ? 10 : 20, tam === "media" ? 5 : 10);
    unicos(es, (e) => e.datos.palabra.toLowerCase(), "palabras repetidas");
    for (const e of es) {
      const m = enCaso(e.datos.palabra, p.caso, "palabra"), ls = e.datos.letras;
      palabraValida(m, p);
      assert.ok(m.length >= 3 && m.length <= 5, "3 a 5 letras"); if (Number.isInteger(p.letras)) assert.equal(m.length, p.letras);
      assert.ok(!/[áéíóúü]|ch|ll|rr|qu|gu[ei]/.test(m), `«${m}»: dígrafo o tilde`);
      assert.equal(ls.length, m.length); assert.equal(e.datos.marca, marca);
      const minus = ls.map((l) => l.toLowerCase());
      assert.deepEqual([...minus].sort(), [...m].sort(), "las letras no son las de la palabra");
      assert.notEqual(minus.join(""), m, "letras ya ordenadas");
      if (marca) assert.equal(minus[0], m[0], "la letra marcada va la primera");
      if (p.caso === "mayus") ls.forEach((l) => assert.equal(l, l.toUpperCase()));
      if (p.caso === "inicial") { assert.equal(ls.filter((l) => l !== l.toLowerCase()).length, 1); assert.equal(ls.findIndex((l) => l !== l.toLowerCase()) === 0 || !marca, true); assert.ok(ls.includes(m[0].toUpperCase())); }
      if (!p.caso) ls.forEach((l) => assert.equal(l, l.toLowerCase()));
      const clave = (w) => [...sinTildes(w)].sort().join("");
      const otras = lexicoCurso().filter((o) => o.p !== m && clave(o.p) === clave(m) && (!marca || o.p[0] === m[0]));
      assert.deepEqual(otras.map((o) => o.p), [], "otra palabra se forma con esas letras");
      assert.deepEqual(e.solucion.huecos, [e.datos.palabra]);
    }
  },

  "palabra.cuenta"(act, tam) {
    const es = act.ejercicios, p = act.params, cas = p.respuesta === "casillas";
    cuantos(es, cas ? (tam === "media" ? 5 : 10) : (tam === "media" ? 10 : 20));   // «Más ejercicios» (24/12 y 12/6) lo cubre la dorada
    unicos(es, (e) => e.datos.palabra.toLowerCase(), "palabras repetidas");
    for (const e of es) {
      const m = enCaso(e.datos.palabra, p.caso, "palabra"), ls = [...e.datos.palabra];
      palabraValida(m, p, { maxLetras: 7 }); assert.ok(ls.length >= 3);
      if (Number.isInteger(p.letras)) assert.equal(ls.length, p.letras);
      assert.equal(e.datos.n, ls.length); assert.equal(e.datos.respuesta, cas ? "casillas" : "numero");
      assert.deepEqual(e.solucion.huecos, cas ? [...ls, ls.length] : [ls.length]);
    }
    if (!Number.isInteger(p.letras) && tam !== "media") assert.ok(new Set(es.map((e) => e.datos.n)).size >= 3, "poca variedad de longitudes");
  },

  "palabra.articulo"(act, tam) {
    const es = act.ejercicios, p = act.params, mod = p.articulos || "el", todos = mod === "todos", indef = mod === "un" || mod === "unplural", conPl = mod === "plural" || mod === "unplural";
    cuantos(es, tam === "media" ? 6 : 12);
    unicos(es, (e) => e.datos.palabra.toLowerCase(), "palabras repetidas");
    const mayus = p.caso === "mayus", pls = es.filter((e) => e.datos.numero === "p").length;
    if (todos) {   // 2.º: los ocho casos (género × número × grupo) por tandas de ocho; la pista (grupo) deja una sola respuesta
      assert.ok(sesion.curso >= 2, "«todos» es de 2.º");
      const cuenta = {}; for (const e of es) { const c = `${e.datos.genero}${e.datos.numero}${e.datos.grupo}`; cuenta[c] = (cuenta[c] || 0) + 1; }
      for (const c of Object.values(cuenta)) assert.ok(c <= Math.ceil(es.length / 8), "casos repetidos: " + JSON.stringify(cuenta));
      if (es.length === 12) assert.equal(Object.keys(cuenta).length, 8, "faltan casos: " + JSON.stringify(cuenta));
    } else { assert.equal(pls, conPl ? es.length / 2 : 0, "mitad plurales"); assert.equal(es.filter((e) => e.datos.genero === "f").length, es.length / 2, "mitad femeninos"); }
    for (const e of es) {
      const { palabra, numero, genero } = e.datos, m = enCaso(palabra, mayus ? "mayus" : null, "palabra");
      assert.equal(e.datos.grupo, todos ? (e.solucion.huecos[0].toLowerCase().startsWith("un") ? "indef" : "def") : undefined, "grupo (pista) solo en «todos»");
      const s = numero === "p" ? LEXICO.find((o) => plural(o.p) === m) : ENT.get(m);
      assert.ok(s, `«${m}» no sale de un nombre del léxico`); assert.equal(s.c, "n"); assert.equal(s.g, genero);
      if (numero === "p") assert.equal(plural(s.p), m);
      assert.equal(tildes(plural(s.p)), tildes(s.p), "cambio de tilde");
      if (genero === "f") assert.ok(!/^h?[aá]/.test(s.p), `«${s.p}»: femenino con a tónica (el agua)`);
      const art = articulo(genero, { plural: numero === "p", indefinido: todos ? e.datos.grupo === "indef" : indef });
      assert.deepEqual(e.solucion.huecos, [mayus ? art.toUpperCase() : art]);
    }
  },

  "palabra.plural"(act, tam) {
    const es = act.ejercicios, p = act.params, reves = p.sentido === "alreves", conEs = p.plural === "es", n = tam === "media" ? 12 : 24;
    cuantos(es, n);
    const sing = [];
    for (const e of es) {
      const mayus = p.caso === "mayus", vista = enCaso(e.datos.palabra, mayus ? "mayus" : null, "palabra"), resp = enCaso(e.solucion.huecos[0], mayus ? "mayus" : null, "respuesta");
      const s = reves ? resp : vista, pl = reves ? vista : resp;
      enLexico(s); assert.equal(ENT.get(s).c, "n"); assert.equal(plural(s), pl, `plural de «${s}»`); assert.notEqual(pl, s);
      assert.equal(tildes(pl), tildes(s)); assert.ok(s.length <= 8);
      assert.equal(e.datos.sentido, reves ? "singular" : "plural");
      sing.push(s);
      if (!conEs) assert.equal(pl, s + "s", `«${s}»: no es -s`);
    }
    assert.equal(new Set(sing).size, sing.length, "palabras repetidas");
    assert.equal(sing.filter((s) => plural(s) !== s + "s").length, conEs ? Math.round(n / 3) : 0, "nº de plurales en -es");
  },

  "palabra.contrarios"(act, tam) {
    const es = act.ejercicios, p = act.params, une = p.tarea !== "escribe";
    const TODOS = [...BANCO, ...BANCO_2], banco = sesion.curso >= 2 ? TODOS : BANCO;   // los 14 de BANCO_2 solo desde 2.º
    assert.equal(BANCO.length, 55); assert.equal(BANCO_2.length, 12); assert.equal(TODOS.length, 67, "67 pares en total");
    for (const [a, b] of TODOS) { enLexico(a, "banco"); enLexico(b, "banco"); assert.ok((ENT.get(a).n || 1) <= 2 && (ENT.get(b).n || 1) <= 2); }
    for (const [a, b] of BANCO_2) assert.ok(!ENT.get(a).n || ENT.get(a).n === 2, `«${a}»`);
    assert.equal(new Set(TODOS.map(([a, b]) => [a, b].sort().join())).size, TODOS.length, "pares repetidos en el banco");
    // un solo contrario por palabra: si una palabra está en dos pares, esos pares son del mismo grupo (casi sinónimos)
    for (const w of new Set(TODOS.flat().filter((x) => x))) {
      const ps = TODOS.filter(([a, b]) => a === w || b === w);
      if (ps.length > 1) assert.ok(ps.every((x) => x[2] && x[2] === ps[0][2]), `«${w}» tiene más de un contrario posible: ${ps.map((x) => x[0] + "–" + x[1])}`);
    }
    const par = (a, b) => banco.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
    cuantos(es, une ? (tam === "media" ? 4 : 8) : (tam === "media" ? 12 : 24));
    const pares = [];
    if (une) {
      const izq = es.map((e) => enCaso(e.datos.izq, p.caso, "izq")), der = es.map((e) => enCaso(e.datos.derecha, p.caso, "derecha"));
      assert.equal(new Set(der).size, der.length); assert.deepEqual([...es.map((e) => e.solucion.une)].sort(), es.map((_, i) => i), "une no es una permutación");
      assert.notDeepEqual(es.map((e) => e.solucion.une), es.map((_, i) => i), "columnas sin mezclar");
      es.forEach((e, i) => { assert.deepEqual(e.solucion.huecos, []); pares.push(par(izq[i], der[e.solucion.une])); assert.ok(pares.at(-1), `«${izq[i]}» – «${der[e.solucion.une]}» no es un par del banco`); });
    } else {
      for (const e of es) { const a = enCaso(e.datos.palabra, p.caso, "palabra"), b = enCaso(e.solucion.huecos[0], p.caso, "respuesta"); pares.push(par(a, b)); assert.ok(pares.at(-1), `«${a}» – «${b}» no es un par del banco`); }
    }
    const ws = pares.flatMap(([a, b]) => [a, b]);
    assert.equal(new Set(ws).size, ws.length, "palabras repetidas");
    const gs = pares.map((x) => x[2]).filter(Boolean); assert.equal(new Set(gs).size, gs.length, "dos pares casi sinónimos en la misma ficha");
    ws.forEach((w) => sinI(w, p));
  },

  "palabra.sopa"(act) {
    const es = act.ejercicios, p = act.params, n = p.palabras ?? 8, N = 10, dirs = p.direcciones === "diagonal" ? ["h", "v", "d"] : ["h", "v"], mayus = !p.minus;
    cuantos(es, 1);
    const { filas, palabras } = es[0].datos, sopa = es[0].solucion.sopa;
    assert.equal(es[0].datos.n, N); assert.deepEqual(es[0].solucion.huecos, []);
    assert.equal(filas.length, N);
    filas.forEach((f) => { assert.equal(f.length, N); assert.equal(f, mayus ? f.toUpperCase() : f.toLowerCase()); });
    assert.equal(palabras.length, n); assert.equal(sopa.length, n);
    const ps = palabras.map((w) => { assert.equal(w, mayus ? w.toUpperCase() : w.toLowerCase()); return w.toLowerCase(); });
    assert.equal(new Set(ps).size, n, "palabras repetidas");
    ps.forEach((m) => { enLexico(m); assert.ok(m.length >= 3 && m.length <= 8 && !/[áéíóúü]/.test(m)); ps.forEach((o) => { if (o !== m) assert.ok(!o.includes(m), `«${m}» está dentro de «${o}»`); }); });
    if (p.campo) ps.forEach((m) => assert.ok(ENT.get(m).k.includes(p.campo), `«${m}» no es de ${p.campo}`));
    else assert.ok(CAMPOS.some((c) => ps.every((m) => ENT.get(m).k.includes(c))), "las palabras no comparten campo");
    assert.deepEqual(sopa.map((s) => s.p.toLowerCase()).sort(), [...ps].sort(), "sopa ≠ palabras");
    const D = { h: [0, 1], v: [1, 0], d: [1, 1] }, lista = filas.map((f) => f.toLowerCase());
    for (const s of sopa) {
      assert.ok(dirs.includes(s.dir), `dirección ${s.dir} no pedida`);
      const [df, dc] = D[s.dir], w = s.p.toLowerCase();
      assert.ok(s.f >= 0 && s.c >= 0 && s.f + df * (w.length - 1) < N && s.c + dc * (w.length - 1) < N, "no cabe");
      [...w].forEach((l, i) => assert.equal(lista[s.f + df * i][s.c + dc * i], l, `«${w}» no está donde dice`));
    }
    for (const w of ps) { let c = 0; for (const [df, dc] of Object.values(D)) for (let f = 0; f < N; f++) for (let k = 0; k < N; k++) if (f + df * (w.length - 1) < N && k + dc * (w.length - 1) < N && [...w].every((l, i) => lista[f + df * i][k + dc * i] === l)) c++; assert.equal(c, 1, `«${w}» aparece ${c} veces`); }
    for (const d of dirs) assert.ok(sopa.some((s) => s.dir === d), `ninguna palabra en ${d}`);
  },

  "palabra.alfabetico"(act, tam) {
    const es = act.ejercicios, p = act.params, nivel = Number(p.nivel) === 2 ? 2 : 1, n = Number(p.palabras) || 4;
    assert.ok(sesion.curso >= 2, "palabra.alfabetico es de 2.º"); cuantos(es, tam === "media" ? 3 : 5);
    const todas = es.flatMap((e) => e.datos.palabras); assert.equal(new Set(todas).size, todas.length, "palabras repetidas en la ficha");
    for (const e of es) {
      const ps = e.datos.palabras, orden = e.solucion.huecos; assert.equal(ps.length, n); assert.deepEqual([...ps].sort(), [...orden].sort());
      for (let i = 1; i < n; i++) assert.ok(compararAbc(orden[i - 1], orden[i]) < 0, `«${orden[i - 1]}» y «${orden[i]}» no van en ese orden`);
      assert.notDeepEqual(ps, orden, "ya vienen ordenadas");
      const a = ps.map((q) => sinTildes(q)[0]), b = ps.map((q) => sinTildes(q)[1]);
      if (nivel === 1) assert.equal(new Set(a).size, n, "iniciales repetidas");
      else { assert.equal(new Set(a).size, 1, "no todas empiezan igual"); assert.equal(new Set(b).size, n, "segundas letras repetidas"); }
      for (const q of ps) palabraValida(q, { tipo: "mixtas" }, { maxLetras: 7 });
    }
  },

  "palabra.diccionario"(act, tam) {
    const es = act.ejercicios;
    assert.ok(sesion.curso >= 2, "palabra.diccionario es de 2.º"); cuantos(es, tam === "media" ? 3 : 5);
    const todas = es.flatMap((e) => [...e.datos.guia, ...e.datos.palabras]); assert.equal(new Set(todas).size, todas.length, "palabras repetidas en la ficha");
    for (const e of es) {
      const [a, b] = e.datos.guia, ps = e.datos.palabras, r = e.solucion.rodea;
      assert.ok(compararAbc(a, b) < 0); assert.equal(ps.length, 6); assert.ok(r.length >= 2 && r.length <= 3, "2 o 3 palabras de la página");
      ps.forEach((q, j) => assert.equal(r.includes(j), compararAbc(a, q) < 0 && compararAbc(q, b) < 0, `«${q}» entre «${a}» y «${b}»: mal rodeada`));
      assert.deepEqual(e.solucion.huecos, []);
    }
  },

  "palabra.sinonimos"(act, tam) {
    const es = act.ejercicios, p = act.params, une = p.tarea !== "escribe", par = new Map();
    for (const [a, b] of SINONIMOS) { par.set(a, b); par.set(b, a); }
    assert.equal(par.size, SINONIMOS.length * 2, "palabras repetidas en el banco");
    if (une) {
      cuantos(es, tam === "media" ? 4 : 8);
      const der = es.map((e) => e.datos.derecha); assert.equal(new Set(der).size, der.length);
      es.forEach((e) => assert.equal(es[e.solucion.une].datos.derecha, par.get(e.datos.izq), "la solución no es el sinónimo"));
      assert.ok(es.some((e, i) => e.solucion.une !== i), "la columna de la derecha está en el mismo orden");
    } else {
      cuantos(es, tam === "media" ? 12 : 24, true);
      for (const e of es) assert.equal(par.get(e.datos.palabra), e.solucion.huecos[0]);
    }
    const todas = es.flatMap((e) => (une ? [e.datos.izq] : [e.datos.palabra, e.solucion.huecos[0]])); if (!une) assert.equal(new Set(todas).size, todas.length, "palabras repetidas");
  },

  "palabra.familia"(act, tam) {
    const es = act.ejercicios, rodea = act.params.tarea !== "intrusa";
    cuantos(es, tam === "media" ? 3 : 5);
    const todas = es.flatMap((e) => e.datos.palabras); assert.equal(new Set(todas).size, todas.length, "palabras repetidas");
    for (const e of es) {
      const ps = e.datos.palabras, r = e.solucion.rodea;
      if (rodea) {
        const f = FAMILIAS.find(([x]) => x === e.datos.raiz); assert.ok(f); assert.equal(ps.length, 6); assert.equal(r.length, 3);
        ps.forEach((q, j) => assert.equal(r.includes(j), f[1].includes(q), `«${q}» de la familia de «${f[0]}»: mal rodeada`)); ps.forEach((q) => assert.ok(f[1].includes(q) || f[2].includes(q)));
      } else {
        assert.equal(ps.length, 4); assert.equal(r.length, 1);
        const f = FAMILIAS.find(([, m]) => ps.filter((q) => m.includes(q)).length === 3); assert.ok(f, "tres de la misma familia");
        assert.ok(!f[1].includes(ps[r[0]]) && f[2].includes(ps[r[0]]), "la intrusa no es de las parecidas");
      }
      assert.deepEqual(e.solucion.huecos, []);
    }
  },

  "palabra.compuesta"(act, tam) {
    const es = act.ejercicios, separa = act.params.tarea === "separa";
    cuantos(es, tam === "media" ? 4 : 8, true);
    for (const [a, b, c] of COMPUESTAS) assert.equal(a + b, c);
    const cs = es.map((e) => (separa ? e.datos.compuesta : e.solucion.huecos[0])); assert.equal(new Set(cs).size, cs.length, "repetidas");
    for (const e of es) {
      const c = separa ? e.datos.compuesta : e.solucion.huecos[0], f = COMPUESTAS.find((x) => x[2] === c); assert.ok(f);
      if (separa) assert.deepEqual(e.solucion.huecos, [f[0], f[1]]); else assert.deepEqual([e.datos.a, e.datos.b], [f[0], f[1]]);
    }
  },

  "palabra.diminutivo"(act, tam) {
    const es = act.ejercicios, azo = act.params.tarea === "azo";
    cuantos(es, azo ? (tam === "media" ? 4 : 8) : (tam === "media" ? 8 : 16), true);
    const ps = es.map((e) => e.datos.palabra); assert.equal(new Set(ps).size, ps.length, "palabras repetidas");
    for (const e of es) {
      const q = e.datos.palabra, r = e.solucion.huecos[0];
      if (azo) assert.ok(AUMENTATIVOS.some(([a, b]) => a === q && b === r));
      else {
        assert.ok(/[oa]$/.test(q) && r === q.slice(0, -1) + "it" + q.slice(-1), `«${q}» → «${r}»`); assert.ok(!/[cgzq]it[oa]$/.test(r), "c, g, z o q ante -ito");
        assert.ok(PALABRAS.has(q)); assert.ok(!/it[oa]$/.test(q), "ya es un diminutivo");
      }
    }
  },
};
