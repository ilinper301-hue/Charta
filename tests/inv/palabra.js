// Charta · invariantes de la familia «palabra» (Lengua 1.º, bloque 4; ver tests/invariantes.js).
import assert from "node:assert/strict";
import { unicos, cuantos, cuantosEntre } from "./_ayuda.js";
import { enCaso, palabraValida, PALABRAS, lexicoCurso, sesion } from "./_lengua.js";
import { LEXICO } from "../../src/lengua/lexico.js";
import { articulo, plural, sinTildes, compararAbc } from "../../src/lengua/reglas.js";
import { BANCO, BANCO_2, BANCO_3, GRUPOS_3 } from "../../src/tipos/palabra.contrarios.js";
import { SINONIMOS, SINONIMOS_3, FAMILIAS, FAMILIAS_3, COMPUESTAS, COMPUESTAS_3, AUMENTATIVOS } from "../../src/tipos/_vocab.js";
import { AFIJOS, FORMAS_PRE, FORMAS_SUF, POLISEMIA, HECHAS, CAMPOS_SEM, afines } from "../../src/tipos/_vocab3.js";
import { confusa } from "../../src/tipos/palabra.prefijos.js";
import { NUMEROS } from "../../src/tipos/_gram3.js";
import { bancoNumeros } from "./gram.js";

const ENT = new Map(LEXICO.map((e) => [e.p, e]));
const CAMPOS = ["animales", "comida", "ropa", "casa", "escuela", "cuerpo", "juguetes", "transportes", "familia", "naturaleza", "colores"];
const enLexico = (m, q = "palabra") => assert.ok(ENT.has(m), `${q}: «${m}» no está en el léxico`);
const sinI = (m, p) => { if (p.caso === "inicial") assert.ok(!/^[iíì]/.test(m), `«${m}» empieza por i con mayúscula inicial`); };
const comunes = (es) => es[0].k.filter((c) => es.every((e) => e.k.includes(c)));
const tildes = (s) => (s.match(/[áéíóú]/g) || []).length;

/** palabra.plural desde 3.º: «-z → -ces» y «los que no cambian» (banco NUMEROS de _gram3.js, hecho a mano; sin léxico). */
function pluralNumeros(act, tam) {
  assert.ok(sesion.curso >= 3, "«z» e «igual» son de 3.º"); bancoNumeros();
  const es = act.ejercicios, p = act.params, z = p.plural === "z", reves = p.sentido === "alreves", mayus = p.caso === "mayus", tipo = z ? "z" : "igual";
  cuantosEntre(es, tam === "media" ? 12 : 24, tam === "media" ? 6 : 12);
  const f = (x) => (mayus ? x.toUpperCase() : x), sing = [];
  for (const e of es) {
    const vista = e.datos.palabra, resp = e.solucion.huecos[0], s = reves ? resp : vista, pl = reves ? vista : resp, x = NUMEROS.find((y) => f(y.sg) === s);
    assert.ok(x && x.tipo === tipo, `«${s}»`); assert.equal(pl, f(plural(x.sg))); assert.equal(pl, f(x.pl)); assert.equal(e.datos.sentido, reves ? "singular" : "plural"); assert.deepEqual(Object.keys(e.datos).sort(), ["palabra", "sentido"]);
    if (z) { assert.notEqual(pl, s); assert.ok(/ces$/i.test(pl) && /z$/i.test(s)); } else assert.equal(pl, s);
    sing.push(s);
  }
  assert.equal(new Set(sing).size, sing.length, "palabras repetidas");
}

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
    if (p.tarea === "campo") {   // 3.º · campo semántico: rodear las 7 palabras del campo y escribir la intrusa
      assert.ok(sesion.curso >= 3, "«campo» es solo de 3.º"); cuantos(es, 4);
      assert.ok(CAMPOS_SEM.length >= 10 && CAMPOS_SEM.every(([, , ws]) => ws.length >= 8), "banco CAMPOS_SEM: ≥ 10 campos de ≥ 8 palabras");
      const bw = CAMPOS_SEM.flatMap(([, , ws]) => ws); assert.equal(new Set(bw).size, bw.length, "una palabra en dos campos"); assert.equal(new Set(CAMPOS_SEM.map((c) => c[0])).size, CAMPOS_SEM.length);
      const mayus = p.caso === "mayus", bajo = (t) => t.toLowerCase(), todas = es.flatMap((e) => e.datos.palabras.map(bajo)); assert.equal(new Set(todas).size, todas.length, "palabras repetidas en la ficha");
      assert.equal(new Set(es.map((e) => bajo(e.datos.campo))).size, es.length, "campos repetidos");
      for (const e of es) {
        const { campo, palabras } = e.datos, r = e.solucion.rodea, c = CAMPOS_SEM.find((x) => x[0] === bajo(campo)); assert.ok(c, `campo «${campo}» no está en el banco`);
        assert.equal(palabras.length, 8); assert.equal(r.length, 7); assert.equal(e.solucion.huecos.length, 1); assert.ok(!("clasifica" in e.solucion));
        if (mayus) { assert.equal(campo, campo.toUpperCase()); palabras.forEach((w) => assert.equal(w, w.toUpperCase())); } else { assert.equal(campo, campo[0].toUpperCase() + campo.slice(1)); palabras.forEach((w) => assert.equal(w, p.caso === "inicial" ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase())); }
        palabras.forEach((w, j) => assert.equal(c[2].includes(bajo(w)), r.includes(j), `«${w}» ${r.includes(j) ? "no es" : "es"} de «${campo}»`));
        const k = palabras.findIndex((_, j) => !r.includes(j)), intr = palabras[k], otro = CAMPOS_SEM.find((x) => x[2].includes(bajo(intr)));
        assert.deepEqual(e.solucion.huecos, [intr], "el hueco no es la intrusa"); assert.ok(otro && !afines(otro[1], c[1]), `«${intr}» es de un campo parecido a «${campo}»`);
        assert.deepEqual(e.solucion.rodea, [...r].sort((x, y) => x - y)); assert.deepEqual(Object.keys(e.datos), ["campo", "palabras"]);
      }
      return;
    }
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
    if (act.params.plural === "z" || act.params.plural === "igual") return pluralNumeros(act, tam);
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
    const TODOS = [...BANCO, ...BANCO_2], conGrupo = ([a, b, g]) => [a, b, g ?? (sesion.curso >= 3 ? GRUPOS_3[a + "|" + b] : null) ?? null];
    const TODOS_3 = [...TODOS, ...BANCO_3].map(conGrupo), banco = (sesion.curso >= 3 ? TODOS_3 : sesion.curso >= 2 ? TODOS : BANCO).map(conGrupo);   // BANCO_2 solo desde 2.º y BANCO_3 solo desde 3.º
    assert.equal(BANCO.length, 55); assert.equal(BANCO_2.length, 12); assert.equal(TODOS.length, 67, "67 pares en total");
    for (const [a, b] of TODOS) { enLexico(a, "banco"); enLexico(b, "banco"); assert.ok((ENT.get(a).n || 1) <= 2 && (ENT.get(b).n || 1) <= 2); }
    for (const [a, b] of BANCO_2) assert.ok(!ENT.get(a).n || ENT.get(a).n === 2, `«${a}»`);
    assert.equal(new Set(TODOS.map(([a, b]) => [a, b].sort().join())).size, TODOS.length, "pares repetidos en el banco");
    assert.ok(BANCO_3.length >= 40 && new Set(BANCO_3.map(([a, b]) => [a, b].sort().join())).size === BANCO_3.length, "BANCO_3: pares repetidos"); assert.ok(BANCO_3.every(([a, b]) => a !== b && /^[a-záéíóúñ]+$/.test(a + b)));
    assert.ok(BANCO_3.filter(([a, b]) => /^(in|im|des)/.test(b) && b.endsWith(a.replace(/^(in|im|des)/, "")) || /^(in|im|des|i)/.test(a)).length >= 25, "BANCO_3: faltan pares con prefijo in-/des-");
    // un solo contrario por palabra: si una palabra está en dos pares, esos pares son del mismo grupo (casi sinónimos)
    for (const w of new Set(TODOS_3.flatMap(([a, b]) => [a, b]))) {
      const ps = TODOS_3.filter(([a, b]) => a === w || b === w);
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
    const es = act.ejercicios, p = act.params, nivel = [2, 3].includes(Number(p.nivel)) ? Number(p.nivel) : 1, n = Number(p.palabras) || 4;
    assert.ok(sesion.curso >= 2, "palabra.alfabetico es de 2.º"); if (nivel === 3) assert.ok(sesion.curso >= 3, "el nivel 3 es solo de 3.º"); cuantos(es, tam === "media" ? 3 : 5);
    const todas = es.flatMap((e) => e.datos.palabras); assert.equal(new Set(todas).size, todas.length, "palabras repetidas en la ficha");
    for (const e of es) {
      const ps = e.datos.palabras, orden = e.solucion.huecos; assert.equal(ps.length, n); assert.deepEqual([...ps].sort(), [...orden].sort());
      for (let i = 1; i < n; i++) assert.ok(compararAbc(orden[i - 1], orden[i]) < 0, `«${orden[i - 1]}» y «${orden[i]}» no van en ese orden`);
      assert.notDeepEqual(ps, orden, "ya vienen ordenadas");
      const a = ps.map((q) => sinTildes(q)[0]), b = ps.map((q) => sinTildes(q)[1]);
      if (nivel === 1) assert.equal(new Set(a).size, n, "iniciales repetidas");
      else if (nivel === 3) {   // 3.º: las dos primeras letras iguales; la tercera las ordena (la cuarta nunca decide)
        assert.equal(new Set(ps.map((q) => sinTildes(q).slice(0, 2))).size, 1, "no todas empiezan por las mismas dos letras");
        assert.equal(new Set(ps.map((q) => sinTildes(q)[2])).size, n, "terceras letras repetidas");
      } else { assert.equal(new Set(a).size, 1, "no todas empiezan igual"); assert.equal(new Set(b).size, n, "segundas letras repetidas"); }
      for (const q of ps) palabraValida(q, { tipo: "mixtas" }, { maxLetras: 7 });
    }
  },

  "palabra.diccionario"(act, tam) {
    const es = act.ejercicios, p = act.params, situa = p.tarea === "situa", parecidas = p.guias === "parecidas";
    assert.ok(sesion.curso >= 2, "palabra.diccionario es de 2.º"); if (situa || parecidas) assert.ok(sesion.curso >= 3, "«¿antes, entre o después?» y las guías parecidas son de 3.º");
    cuantos(es, tam === "media" ? 3 : 5);
    const todas = es.flatMap((e) => [...e.datos.guia, ...(situa ? [e.datos.palabra] : e.datos.palabras)]); assert.equal(new Set(todas).size, todas.length, "palabras repetidas en la ficha");
    const dos = (q) => sinTildes(q).slice(0, 2);
    for (const e of es) {
      const [a, b] = e.datos.guia, r = e.solucion.rodea;
      assert.ok(compararAbc(a, b) < 0); assert.deepEqual(e.solucion.huecos, []);
      for (const q of [a, b, ...(situa ? [e.datos.palabra] : e.datos.palabras)]) palabraValida(q, { tipo: "mixtas" }, { maxLetras: 8 });
      if (parecidas) assert.equal(dos(a), dos(b), "guías que no empiezan igual");
      if (situa) {   // la palabra va antes, entre o después de las guías (0, 1 o 2)
        const q = e.datos.palabra; assert.deepEqual(Object.keys(e.datos), ["guia", "palabra"]); assert.equal(r.length, 1);
        assert.equal(r[0], compararAbc(q, a) < 0 ? 0 : compararAbc(q, b) > 0 ? 2 : 1, `«${q}» entre «${a}» y «${b}»: mal situada`);
        if (compararAbc(q, a) > 0 && compararAbc(q, b) < 0) assert.equal(r[0], 1);
        continue;
      }
      const ps = e.datos.palabras;
      assert.equal(ps.length, 6); assert.ok(r.length >= 2 && r.length <= 3, "2 o 3 palabras de la página");
      ps.forEach((q, j) => assert.equal(r.includes(j), compararAbc(a, q) < 0 && compararAbc(q, b) < 0, `«${q}» entre «${a}» y «${b}»: mal rodeada`));
    }
    if (situa && es.length >= 3) assert.equal(new Set(es.map((e) => e.solucion.rodea[0])).size, 3, "las tres respuestas (antes, entre y después) tienen que salir");
  },

  "palabra.sinonimos"(act, tam) {
    const es = act.ejercicios, p = act.params, une = p.tarea !== "escribe", par = new Map(), BANCO_S = sesion.curso >= 3 ? [...SINONIMOS, ...SINONIMOS_3] : SINONIMOS;
    for (const [a, b] of BANCO_S) { par.set(a, b); par.set(b, a); }
    assert.equal(par.size, BANCO_S.length * 2, "palabras repetidas en el banco"); assert.ok(SINONIMOS_3.length >= 30);   // los de 3.º solo desde 3.º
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
    const es = act.ejercicios, rodea = act.params.tarea !== "intrusa", FAM = sesion.curso >= 3 ? [...FAMILIAS, ...FAMILIAS_3] : FAMILIAS;
    cuantos(es, tam === "media" ? 3 : 5);
    const miembros = FAM.flatMap(([, m]) => m); assert.equal(new Set(miembros).size, miembros.length, "una palabra en dos familias");
    for (const [r, m, x] of FAMILIAS_3) { assert.ok(m.length >= 4 && x.length >= 4 || m.length >= 4 && x.length >= 3, `familia «${r}»: pocas palabras`); assert.ok(x.every((q) => !miembros.includes(q)), `familia «${r}»: una parecida es de otra familia`); }
    const todas = es.flatMap((e) => e.datos.palabras); assert.equal(new Set(todas).size, todas.length, "palabras repetidas");
    for (const e of es) {
      const ps = e.datos.palabras, r = e.solucion.rodea;
      if (rodea) {
        const f = FAM.find(([x]) => x === e.datos.raiz); assert.ok(f); assert.equal(ps.length, 6); assert.equal(r.length, 3);
        ps.forEach((q, j) => assert.equal(r.includes(j), f[1].includes(q), `«${q}» de la familia de «${f[0]}»: mal rodeada`)); ps.forEach((q) => assert.ok(f[1].includes(q) || f[2].includes(q)));
      } else {
        assert.equal(ps.length, 4); assert.equal(r.length, 1);
        const f = FAM.find(([, m]) => ps.filter((q) => m.includes(q)).length === 3); assert.ok(f, "tres de la misma familia");
        assert.ok(!f[1].includes(ps[r[0]]) && f[2].includes(ps[r[0]]), "la intrusa no es de las parecidas");
      }
      assert.deepEqual(e.solucion.huecos, []);
    }
  },

  "palabra.compuesta"(act, tam) {
    const es = act.ejercicios, separa = act.params.tarea === "separa", COMP = sesion.curso >= 3 ? [...COMPUESTAS, ...COMPUESTAS_3] : COMPUESTAS;
    cuantos(es, tam === "media" ? 4 : 8, true);
    for (const [a, b, c] of COMP) assert.equal(a + b, c); assert.equal(new Set(COMP.map((x) => x[2])).size, COMP.length, "compuestas repetidas en el banco"); assert.ok(COMPUESTAS_3.length >= 30);
    const cs = es.map((e) => (separa ? e.datos.compuesta : e.solucion.huecos[0])); assert.equal(new Set(cs).size, cs.length, "repetidas");
    for (const e of es) {
      const c = separa ? e.datos.compuesta : e.solucion.huecos[0], f = COMP.find((x) => x[2] === c); assert.ok(f);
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
  // 3.º · prefijos y sufijos (lote 4 de LENGUA_3.md): formar la palabra o rodear la parte añadida; banco a mano en _vocab3.js
  "palabra.prefijos"(act, tam) {
    const es = act.ejercicios, p = act.params, rodea = p.tarea === "rodea", af = p.afijo, ids = Object.keys(AFIJOS), todos = ids.flatMap((i) => AFIJOS[i].items.map(([forma, base, palabra]) => ({ id: i, tipo: AFIJOS[i].tipo, forma, base, palabra })));
    assert.ok(sesion.curso >= 3, "palabra.prefijos es de 3.º"); cuantos(es, tam === "media" ? 4 : 8);
    // banco: ≥ 12 palabras por afijo; la palabra sale de la base y el afijo; una sola palabra por (afijo, base); sin repetidos dentro de un afijo
    for (const id of ids) {
      const its = AFIJOS[id].items, ws = its.map((x) => x[2]); assert.ok(ws.length >= 12, `${id}: solo ${ws.length} palabras`); assert.equal(new Set(ws).size, ws.length, `${id}: palabras repetidas`);
      assert.equal(new Set(its.map((x) => x[0] + "|" + x[1])).size, its.length, `${id}: dos palabras para un mismo hueco`);
    }
    assert.deepEqual([...new Set(todos.map((x) => x.forma))].sort(), ["-al", "-dor", "-dora", "-era", "-ero", "-osa", "-oso", "-ería", "des-", "im-", "in-", "pre-", "re-", "sub-"].sort());
    for (const { forma, base, palabra, tipo } of todos) {
      assert.ok(/^[a-záéíóúñ]+$/.test(base + palabra), `«${base}»/«${palabra}»: letras raras`); assert.equal(tipo === "pre", forma.endsWith("-"), `${forma}: guion mal`);
      if (tipo === "pre") assert.equal(palabra, forma.slice(0, -1) + base, `${forma} + ${base}`);
      else {
        const f = forma.slice(1), tronco = f.startsWith("d") ? (assert.ok(base.endsWith("r"), `${base}: infinitivo`), base.slice(0, -1)) : /[aeiou]$/.test(base) ? base.slice(0, -1) : base;
        assert.equal(sinTildes(palabra), sinTildes(tronco + f), `${base} + ${forma}`); assert.ok(palabra.endsWith(f.replace("eria", "ería")) || sinTildes(palabra).endsWith(f), `${palabra} no acaba en ${forma}`);
      }
      assert.ok(!todos.some((x) => x.forma === forma && x.palabra === base), `${base}: base que es palabra del banco`);
    }
    const bases = es.map((e) => (rodea ? null : e.datos.base)).filter(Boolean), ws = es.map((e) => (rodea ? e.datos.palabra : e.solucion.huecos[0])); assert.equal(new Set(ws).size, ws.length, "palabras repetidas"); if (!rodea) assert.equal(new Set(bases).size, bases.length, "bases repetidas");
    const lados = new Set(); const afijosVistos = new Set();
    for (const e of es) {
      const d = e.datos; lados.add(d.lado);
      if (rodea) {
        assert.deepEqual(Object.keys(d), ["palabra", "lado"]); assert.deepEqual(e.solucion.huecos, []);
        const cands = todos.filter((x) => x.palabra === d.palabra && x.tipo === d.lado); assert.equal(cands.length, 1, `«${d.palabra}»: no está en el banco o está dos veces`);
        const c = cands[0], r = e.solucion.rodea; afijosVistos.add(c.forma);
        assert.deepEqual(r, Array.from({ length: r.length }, (_, i) => r[0] + i), "rodea no es un trozo seguido"); assert.equal(r.length, c.forma.replace("-", "").length);
        assert.equal(d.palabra.slice(r[0], r.at(-1) + 1), c.forma.replace("-", ""), "lo rodeado no es el afijo"); assert.equal(c.tipo === "pre" ? r[0] : r.at(-1), c.tipo === "pre" ? 0 : d.palabra.length - 1);
        if (!af) assert.ok(!confusa(c.tipo, d.palabra), `«${d.palabra}» se confunde con un afijo del otro lado`);   // prefijos y sufijos mezclados
      } else {
        assert.deepEqual(Object.keys(d), ["afijo", "lado", "base"]); const c = todos.filter((x) => x.forma === d.afijo && x.base === d.base && x.tipo === d.lado); assert.equal(c.length, 1, `«${d.afijo} + ${d.base}» no está en el banco`);
        assert.deepEqual(e.solucion.huecos, [c[0].palabra]); afijosVistos.add(d.afijo);
        const otros = todos.filter((x) => x.forma === d.afijo && x.base === d.base); assert.equal(otros.length, 1, "dos respuestas para el hueco");
      }
      if (AFIJOS[af]) assert.equal(AFIJOS[af].tipo, d.lado), assert.ok(AFIJOS[af].items.some(([f]) => f === (rodea ? todos.find((x) => x.palabra === d.palabra && x.tipo === d.lado).forma : d.afijo)), "afijo que no es el pedido");
    }
    if (af === "prefijos") assert.deepEqual([...lados], ["pre"]); if (af === "sufijos") assert.deepEqual([...lados], ["suf"]);
    if (!af && tam === "completa") { assert.ok(lados.size === 2, "mezcla sin prefijos o sin sufijos"); assert.ok(afijosVistos.size >= 5, `poca variedad de afijos: ${[...afijosVistos]}`); }
  },

  // 3.º · una palabra, varios significados (lote 4): unir cada frase con su significado o elegir el de la frase; banco a mano en _vocab3.js
  "palabra.polisemia"(act, tam) {
    const es = act.ejercicios, p = act.params, elige = p.tarea === "elige", k = Number(p.significados) === 3 ? 3 : 2, BANCO_P = new Map(POLISEMIA);
    assert.ok(sesion.curso >= 3, "palabra.polisemia es de 3.º"); assert.ok(POLISEMIA.length >= 25 && POLISEMIA.every(([, ss]) => ss.length >= 2 && ss.length <= 3), "banco: ≥ 25 palabras con 2 o 3 significados");
    assert.equal(BANCO_P.size, POLISEMIA.length, "palabras repetidas en el banco"); assert.ok(POLISEMIA.filter(([, ss]) => ss.length === 3).length >= 8, "pocas palabras con 3 significados");
    const frases = POLISEMIA.flatMap(([, ss]) => ss.map((x) => x[1])); assert.equal(new Set(frases).size, frases.length, "frases repetidas");
    for (const [w, ss] of POLISEMIA) {
      assert.equal(new Set(ss.map((x) => x[0])).size, ss.length, `«${w}»: significados repetidos`);
      for (const [sig, fr] of ss) { assert.ok(sig && fr && sig.length <= 36 && fr.length <= 42, `«${w}»: texto vacío o largo`); assert.ok(new RegExp(`\\b${w.replace(/[áéíóú]/g, ".")}`, "i").test(fr.replace(/[ÁÉÍÓÚ]/g, ".")) || fr.toLowerCase().includes(w.slice(0, -1)), `«${w}» no está en «${fr}»`); }
    }
    cuantos(es, elige ? (tam === "media" ? 4 : 8) : k === 3 ? (tam === "media" ? 2 : 4) : (tam === "media" ? 2 : 5));
    unicos(es, (e) => e.datos.palabra, "palabras repetidas");
    for (const e of es) {
      const d = e.datos, ss = BANCO_P.get(d.palabra); assert.ok(ss, `«${d.palabra}» no está en el banco`); assert.deepEqual(e.solucion.huecos, []);
      if (elige) {
        assert.deepEqual(Object.keys(d), ["palabra", "frase", "opciones"]); assert.equal(d.opciones.length, 2); assert.equal(new Set(d.opciones).size, 2);
        d.opciones.forEach((o) => assert.ok(ss.some((x) => x[0] === o), `«${o}» no es un significado de «${d.palabra}»`));
        const s = ss.filter((x) => x[1] === d.frase); assert.equal(s.length, 1, "la frase no es de la palabra"); assert.equal(e.solucion.rodea.length, 1); assert.equal(d.opciones[e.solucion.rodea[0]], s[0][0], "rodea ≠ significado de la frase");
      } else {
        assert.deepEqual(Object.keys(d), ["palabra", "frases", "significados"]); assert.equal(d.frases.length, k); assert.equal(d.significados.length, k); assert.equal(new Set(d.significados).size, k);
        assert.deepEqual([...e.solucion.une].sort(), d.frases.map((_, i) => i), "une no es una permutación");
        d.frases.forEach((f, j) => { const s = ss.find((x) => x[1] === f); assert.ok(s, `«${f}» no es una frase de «${d.palabra}»`); assert.equal(d.significados[e.solucion.une[j]], s[0], `«${f}» mal unida`); });
        d.significados.forEach((s) => assert.ok(ss.some((x) => x[0] === s)));
        assert.equal(new Set(d.frases).size, k);
      }
    }
    if (!elige && es.length > 2) assert.ok(es.some((e) => e.solucion.une.some((u, j) => u !== j)), "significados sin mezclar");
  },

  // 3.º · frases hechas y refranes (lote 4): unir con lo que quieren decir; una sola correspondencia (grupos de significados casi iguales)
  "palabra.hechas"(act, tam) {
    const es = act.ejercicios, p = act.params, tipo = p.tipo === "frases" ? "f" : p.tipo === "refranes" ? "r" : null;
    assert.ok(sesion.curso >= 3, "palabra.hechas es de 3.º"); cuantos(es, tam === "media" ? 4 : 8);
    assert.ok(HECHAS.length >= 40 && HECHAS.filter((h) => h[2] === "f").length >= 20 && HECHAS.filter((h) => h[2] === "r").length >= 20, "banco: ≥ 40, con al menos 20 de cada");
    const fr = HECHAS.map((h) => h[0]); assert.equal(new Set(fr).size, fr.length, "frases repetidas en el banco");
    const mg = new Map(); for (const [, s, , g] of HECHAS) { if (mg.has(s)) assert.ok(g && mg.get(s) === g, `«${s}» con dos frases fuera de su grupo`); mg.set(s, g); }
    for (const [f, s, t, g] of HECHAS) { assert.ok(["f", "r"].includes(t)); assert.ok(f.length >= 6 && s.length >= 4 && s.length <= 60, `«${f}»`); assert.equal(f, f.trim()); assert.ok(!/ — |\(|autor/i.test(f)); assert.ok(g === null || /^[a-z]+$/.test(g)); }
    const der = es.map((e) => e.datos.derecha); assert.equal(new Set(der).size, der.length, "significados repetidos"); assert.deepEqual([...es.map((e) => e.solucion.une)].sort(), es.map((_, i) => i), "une no es una permutación");
    assert.notDeepEqual(es.map((e) => e.solucion.une), es.map((_, i) => i), "columnas sin mezclar");
    const usadas = es.map((e, i) => { const h = HECHAS.filter((x) => x[0] === e.datos.izq); assert.equal(h.length, 1, `«${e.datos.izq}» no está en el banco`); assert.deepEqual(e.solucion.huecos, []); assert.equal(es[e.solucion.une].datos.derecha, h[0][1], "la solución no es el significado"); assert.deepEqual(Object.keys(e.datos), ["izq", "derecha"]); return h[0]; });
    if (tipo) usadas.forEach((h) => assert.equal(h[2], tipo)); else assert.deepEqual(new Set(usadas.map((h) => h[2])), new Set(["f", "r"]), "faltan frases hechas o refranes");
    const gs = usadas.map((h) => h[3]).filter(Boolean); assert.equal(new Set(gs).size, gs.length, "dos frases del mismo grupo (significado parecido) en la ficha");
    assert.equal(new Set(usadas.map((h) => h[1])).size, usadas.length);
  },
};
