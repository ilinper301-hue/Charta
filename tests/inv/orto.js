// Charta · invariantes de la familia «orto» (Lengua 1.º, bloque 6; ver tests/invariantes.js).
import assert from "node:assert/strict";
import { unicos, cuantos, cuantosEntre } from "./_ayuda.js";
import { enCaso, palabraValida, PALABRAS, sesion } from "./_lengua.js";
import { huecosOrto, REGLAS_ORTO, REGLAS_ORTO_2, REGLAS_ORTO_3, EXCEPCIONES_VIR, silabas, acentuacion, sinTildes } from "../../src/lengua/reglas.js";
import { LEXICO } from "../../src/lengua/lexico.js";

const ENTRADA = new Map(LEXICO.map((e) => [e.p, e]));
const SIN_TILDE = new Set(LEXICO.filter((e) => !/[áéíóú]/.test(e.p)).map((e) => e.p));
import { NOMBRES, nombresDe, LUGARES_3, TITULOS, PREGUNTAS, EXCLAMACIONES, PAREJAS, cajaDe } from "../../src/tipos/_orto.js";
import { todasFrases } from "../../src/tipos/_frase.js";
import { DIALOGOS } from "../../src/tipos/_dialogos.js";
import { RAYA } from "../../src/tipos/orto.dialogo.js";

const OPC = { mpb: ["m", "n"], r: ["r", "rr"], cqu: ["c", "qu"], ggu: ["g", "gu"], cz: ["c", "z"], gue: ["u", "ü"], brbl: ["br", "bl"], y: ["y", "i"], h: ["h", "j"], gj: ["g", "j"], rn: ["r", "rr"],
  aba: ["b", "v"], bir: ["b", "v"], nv: ["n", "m"], gerg: ["g", "j"], aje: ["g", "j"], hum: ["h", "j"], illo: ["ll", "y"], dz: ["d", "z"] };
const NOMBRE = new Map(NOMBRES.map((x) => [x.n, x]));
const NOMBRE_3 = new Map(LUGARES_3.map((x) => [x.n, x]));   // 3.º: «lugares3» (Granada, Cádiz… también están en NOMBRES, con otra pista)
const DEL_BANCO = (cat) => (cat === "lugares3" ? NOMBRE_3 : NOMBRE);


// ---- Lengua 3.º, lote 6 · orto.dialogo
let dialogosOk = false;
/** Banco de diálogos (una vez): de 8 a 10 líneas con 2 o 3 del narrador; los personajes se alternan (ignorando al narrador) y alguna línea llama al otro por su nombre (una sola solución en «quién habla»);
 *  cada intervención con mayúscula, ¿? ¡! y punto bien puestos; sin raya ni comillas en el banco; largos que caben en una línea. */
function bancoDialogos() {
  if (dialogosOk) return; dialogosOk = true;
  assert.ok(DIALOGOS.length >= 14, "pocos diálogos"); unicos(DIALOGOS, (d) => d.map((l) => l.texto).join("|"), "diálogos repetidos");
  for (const d of DIALOGOS) {
    const q = d[0].texto; assert.ok(d.length >= 8 && d.length <= 10, `«${q}»: ${d.length} líneas`);
    const narr = d.filter((l) => l.quien === "N").length; assert.ok(narr >= 2 && narr <= 3, `«${q}»: ${narr} líneas del narrador`); assert.equal(d[0].quien, "N", "empieza el narrador");
    const habla = d.filter((l) => l.quien !== "N").map((l) => l.quien);
    habla.forEach((h, i) => { assert.ok(h === "A" || h === "B"); if (i) assert.notEqual(h, habla[i - 1], `«${q}»: no se alternan`); });
    assert.ok(d.some((l) => l.quien !== "N" && l.texto.includes(l.quien === "A" ? "{B}" : "{A}")), `«${q}»: nadie llama al otro por su nombre`);
    assert.ok(d.some((l) => l.quien === "N" && (l.texto.includes("{A}") || l.texto.includes("{B}"))), `«${q}»: el narrador no nombra a nadie`);
    for (const l of d) {
      const t = l.texto; assert.ok(!/[—«»"-]/.test(t), `«${t}»: raya o comillas dentro del banco`);
      assert.ok(t.length <= (l.quien === "N" ? 46 : 44), `«${t}»: ${t.length} letras`); assert.match(t, /^[¿¡]?[A-ZÁÉÍÓÚÑ{]/, `«${t}»: sin mayúscula`);
      assert.equal((t.match(/¿/g) || []).length, (t.match(/\?/g) || []).length, `«${t}»: ¿ ?`); assert.equal((t.match(/¡/g) || []).length, (t.match(/!/g) || []).length, `«${t}»: ¡ !`);
      assert.match(t, /[.?!]$/, `«${t}»: sin signo final`); assert.ok(!/[.?!] [a-záéíóúñ]/.test(t), `«${t}»: minúscula tras el punto`);
      if (l.quien === "N") assert.ok(!/[¿?¡!]/.test(t), `«${t}»: el narrador no pregunta ni exclama`);
    }
  }
}

export default {
  "orto.elige"(act, tam) {
    const es = act.ejercicios, p = act.params, ayuda = p.ayuda !== "sin";
    // 2.º: con una sola regla de banco pequeño (güe, y final, h, rn…) salen las palabras que haya (mínimo 4 o 2 en media)
    if (sesion.curso >= 2 && p.regla && !REGLAS_ORTO.includes(p.regla) && p.regla !== "brbl" && p.regla !== "gj") cuantosEntre(es, tam === "media" ? 8 : 16, tam === "media" ? 2 : 4); else cuantos(es, tam === "media" ? 8 : 16);
    unicos(es, (e) => e.datos.palabra.toLowerCase(), "palabras repetidas");
    const porRegla = {};
    for (const e of es) {
      const { palabra, pos, largo, regla, opciones } = e.datos, m = enCaso(palabra, p.caso, "palabra");
      palabraValida(m, { ...p, tipo: "mixtas" }, { maxLetras: 8 });
      assert.ok(REGLAS_ORTO_3.includes(regla)); if (!REGLAS_ORTO.includes(regla)) assert.ok(Number(sesion.curso) >= (REGLAS_ORTO_2.includes(regla) ? 2 : 3), `«${regla}» es solo de 2.º o de 3.º`); if (p.regla) assert.equal(regla, p.regla, "regla distinta de la pedida");
      porRegla[regla] = (porRegla[regla] || 0) + 1;
      // La solución sale de la regla ortográfica (huecosOrto), no de lo que escribe el generador.
      const h = huecosOrto(m, regla).find((x) => x.pos === pos);
      assert.ok(h, `«${m}»: no hay hueco de «${regla}» en la posición ${pos}`);
      assert.equal(h.largo, largo);
      const hacia = (t) => (p.caso === "mayus" ? t.toUpperCase() : p.caso === "inicial" && pos === 0 ? t[0].toUpperCase() + t.slice(1) : t);
      assert.deepEqual(e.solucion.huecos, [hacia(h.correcta)], "la solución no es la que dice la regla");
      assert.equal(palabra.slice(pos, pos + largo), e.solucion.huecos[0], "la solución no es lo que quitamos de la palabra");
      if (regla === "r" || regla === "rn") assert.ok(pos + largo < m.length, "r: el hueco no puede ir al final de la palabra");
      if (regla === "mpb") assert.ok("pb".includes(m[pos + 1]), "mpb: no es ante p o b");
      if (regla === "gue") assert.ok(m[pos] === "ü" && "ei".includes(m[pos + 1]), "gue: la ü va ante e o i");
      if (regla === "brbl") assert.ok(["br", "bl"].includes(m.slice(pos, pos + 2)), "brbl: no es br ni bl");
      if (regla === "y") assert.ok(pos === m.length - 1 && m[pos] === "y", "y: no es la y final");
      if (regla === "h") assert.ok(pos === 0 && /^h[ui]e/.test(m), "h: no es hue-/hie-");
      if (regla === "gj") assert.ok("gj".includes(m[pos]) && "eéií".includes(m[pos + 1]), "gj: ge, gi, je o ji");
      if (regla === "rn") assert.ok("nls".includes(m[pos - 1]) && m[pos] === "r", "rn: r tras n, l o s");
      // 3.º, escritas aquí aparte de huecosOrto (lote 3 de LENGUA_3.md)
      const entrada = ENTRADA.get(m), fin = (n) => m.length - n;
      if (regla === "aba") assert.ok(pos === fin(2) && m.endsWith("aba") && m[pos] === "b" && entrada.c === "o", "aba: no es la b del pretérito imperfecto en -aba");
      if (regla === "bir") assert.ok(pos === fin(3) && (m.endsWith("bir") ? m[pos] === "b" : EXCEPCIONES_VIR.includes(m) && m[pos] === "v"), "bir: -bir con b (hervir, servir y vivir con v)");
      if (regla === "nv") assert.ok(m[pos] === "n" && m[pos + 1] === "v", "nv: n ante v");
      if (regla === "gerg") assert.ok(pos === fin(3) && m[pos] === "g" && /(er|ir)$/.test(m), "gerg: g de -ger o -gir (no tejer ni crujir)");
      if (regla === "aje") assert.ok(pos === fin(2) && m.endsWith("aje") && m[pos] === "j", "aje: j de -aje");
      if (regla === "hum") assert.ok(pos === 0 && sinTildes(m).startsWith("hum"), "hum: h de hum-");
      if (regla === "illo") assert.ok(largo === 2 && pos === fin(3) && /ill[oa]$/.test(m) && palabra.slice(pos, pos + 2).toLowerCase() === "ll", "illo: ll de -illo o -illa");
      if (regla === "dz") assert.ok(pos === fin(1) && /[dz]$/.test(m), "dz: d o z al final");
      // Solo una opción forma una palabra del léxico.
      const otra = h.opciones.find((o) => o !== h.correcta);
      assert.ok(!PALABRAS.has(m.slice(0, pos) + otra + m.slice(pos + largo)), `«${m}»: con «${otra}» también es una palabra`);
      if (!ayuda) { assert.equal(opciones, null); continue; }
      assert.equal(opciones.length, 2); assert.equal(new Set(opciones).size, 2);
      assert.deepEqual([...opciones].map((o) => o.toLowerCase()).sort(), [...OPC[regla]].sort(), "opciones ≠ las de la regla");
      assert.ok(opciones.includes(e.solucion.huecos[0]), "falta la correcta entre las opciones");
      for (const o of opciones) assert.equal(o, hacia(o.toLowerCase()), "opción en otro caso");
    }
    if (!p.regla && tam === "completa") assert.ok(Object.keys(porRegla).length >= (Number(sesion.curso) >= 3 ? 9 : Number(sesion.curso) >= 2 ? 6 : 4), `mezcladas: solo ${Object.keys(porRegla)}`);
  },

  "orto.mayuscula"(act, tam) {
    const es = act.ejercicios, p = act.params, escribe = p.tarea === "escribe", cat = p.nombres || null;
    if (p.tarea === "punto") {   // 2.º: dos frases seguidas; se rodea la primera palabra de la segunda
      assert.ok(sesion.curso >= 2, "«punto» es solo de 2.º"); cuantos(es, tam === "media" ? 4 : 8);
      const FRASES = new Set(todasFrases().map((f) => f.palabras.join(" ")));
      for (const e of es) {
        const w = e.datos.palabras, i = w.findIndex((x) => x.endsWith("."));
        assert.deepEqual(e.solucion.huecos, []); assert.deepEqual(e.solucion.rodea, [i + 1], "rodea ≠ la palabra que sigue al punto");
        assert.ok(w.slice(0, i + 1).join(" ").endsWith(".") && w[w.length - 1].endsWith(".") && w.filter((x) => x.endsWith(".")).length === 2, "dos frases con su punto");
        assert.ok(/^[A-ZÁÉÍÓÚÑ]/.test(w[0]) && w.slice(1).every((x) => x === x.toLowerCase()), "solo la primera palabra lleva mayúscula");
        assert.ok(FRASES.has(w[0].toLowerCase() + " " + w.slice(1, i + 1).join(" ").replace(".", "")), "la primera frase no es del banco");
        assert.ok(FRASES.has(w.slice(i + 1).join(" ").replace(".", "")), "la segunda frase no es del banco");
      }
      unicos(es, (e) => e.datos.palabras.join(" "), "parejas repetidas");
      return;
    }
    if (p.tarea === "titulo") {   // 3.º: un título en minúscula; se rodean la primera palabra y los nombres propios
      assert.ok(sesion.curso >= 3, "«titulo» es solo de 3.º"); cuantos(es, tam === "media" ? 4 : 8);
      assert.equal(new Set(TITULOS).size, TITULOS.length, "títulos repetidos en el banco");
      const BANCO = new Map(TITULOS.map((t) => [t.toLowerCase(), t]));
      for (const t of TITULOS) t.split(" ").forEach((w, i) => { if (/^[A-ZÁÉÍÓÚÑ]/.test(w)) { assert.ok(i === 0 || NOMBRE.has(w) || NOMBRE_3.has(w), `«${w}» en «${t}»: mayúscula que no es de un nombre propio del banco`); assert.ok(!/^[IÍ]/.test(w), `«${w}» empieza por I`); } else assert.equal(w, w.toLowerCase()); });
      for (const e of es) {
        const w = e.datos.palabras, t = BANCO.get(w.join(" "));
        assert.ok(t, `«${w.join(" ")}» no es un título del banco`); assert.ok(w.every((x) => x === x.toLowerCase()), "el título va en minúscula");
        assert.deepEqual(e.solucion.huecos, []); assert.deepEqual(e.solucion.rodea, t.split(" ").flatMap((x, i) => (x !== x.toLowerCase() ? [i] : [])), "rodea ≠ primera palabra y nombres propios"); assert.ok(e.solucion.rodea[0] === 0);
      }
      unicos(es, (e) => e.datos.palabras.join(" "), "títulos repetidos");
      return;
    }
    cuantos(es, tam === "media" ? 6 : 12);
    if (cat === "lugares3") { assert.ok(sesion.curso >= 3, "«lugares3» es solo de 3.º"); assert.ok(LUGARES_3.length >= 60 && LUGARES_3.every((x) => x.cat === "lugares3" && !/^[IÍ]/.test(x.n) && !PALABRAS.has(x.n.toLowerCase()) && x.n === x.n[0].toUpperCase() + x.n.slice(1).toLowerCase()), "banco LUGARES_3"); assert.equal(new Set(LUGARES_3.map((x) => x.n)).size, LUGARES_3.length, "lugares repetidos"); }
    for (const n of NOMBRES) {
      assert.ok(!/^[IÍ]/.test(n.n), `«${n.n}» empieza por I`);
      assert.ok(!PALABRAS.has(n.n.toLowerCase()), `«${n.n}» es también una palabra común`);
      assert.equal(n.n, n.n[0].toUpperCase() + n.n.slice(1).toLowerCase(), `«${n.n}» mal escrito`);
    }
    assert.ok(NOMBRES.filter((x) => x.hint.includes("niñ")).length >= 40 && nombresDe("mascotas").length >= 15 && nombresDe("lugares").length >= 15);
    assert.equal(new Set(NOMBRES.map((x) => x.n)).size, NOMBRES.length, "nombres repetidos en el banco");
    const vistos = new Set();
    for (const e of es) {
      const d = e.datos;
      if (escribe) {
        const n = DEL_BANCO(cat).get(d.nombre); assert.ok(n, `«${d.nombre}» no está en el banco`);
        if (cat) assert.equal(n.cat, cat);
        assert.equal(d.palabra, d.nombre.toLowerCase(), "la palabra se da en minúscula"); assert.equal(d.pista, n.hint);
        assert.deepEqual(e.solucion.huecos, [d.nombre]); assert.ok(!("rodea" in e.solucion));
        assert.ok(!vistos.has(d.nombre), "nombres repetidos"); vistos.add(d.nombre);
      } else {
        assert.ok(d.palabras.length === 3, "tres palabras por fila");
        assert.deepEqual(e.solucion.huecos, []);
        const rodea = d.palabras.flatMap((w, i) => (/^[A-ZÁÉÍÓÚÑ]/.test(w) ? [i] : []));
        assert.deepEqual(e.solucion.rodea, rodea, "rodea ≠ palabras con mayúscula");
        assert.ok(rodea.length >= 1 && rodea.length <= 2, "1 o 2 nombres por fila");
        d.palabras.forEach((w, i) => {
          if (rodea.includes(i)) { const n = DEL_BANCO(cat).get(w); assert.ok(n, `«${w}» no es un nombre del banco`); if (cat) assert.equal(n.cat, cat); }
          else { assert.ok(PALABRAS.has(w), `«${w}» no es del léxico`); assert.equal(w, w.toLowerCase()); assert.ok(!DEL_BANCO(cat).has(w[0].toUpperCase() + w.slice(1))); }
          assert.ok(!vistos.has(w), `«${w}» repetida`); vistos.add(w);
        });
      }
    }
  },

  "orto.signos"(act, tam) {
    const es = act.ejercicios, p = act.params, tarea = p.tarea || "tipo";
    assert.ok(sesion.curso >= 2, "orto.signos es de 2.º"); cuantos(es, tarea === "tipo" ? (tam === "media" ? 6 : 12) : (tam === "media" ? 4 : 8));
    for (const t of [...PREGUNTAS, ...EXCLAMACIONES]) assert.ok(/^[A-ZÁÉÍÓÚÑ]/.test(t) && !/[¿?¡!.,]/.test(t), `«${t}»: sin signos y con mayúscula`);
    for (const t of PREGUNTAS) assert.ok(/^(Con quién|Por qué|Dónde|Cómo|Cuánt|Qué|Quién|Cuándo)/.test(t), `«${t}»: no empieza por una palabra interrogativa con tilde`);
    unicos(es, (e) => e.datos.texto, "frases repetidas");
    for (const e of es) {
      const d = e.datos;
      if (tarea === "tipo") {
        assert.deepEqual(d.opciones, ["pregunta", "exclamación"]);
        const pre = /^¿.+\?$/.test(d.texto), ex = /^¡.+!$/.test(d.texto); assert.ok(pre !== ex, "la frase lleva los dos signos de una clase");
        const sin = d.texto.slice(1, -1); assert.ok((pre ? PREGUNTAS : EXCLAMACIONES).includes(sin), `«${sin}» no está en su banco`);
        assert.deepEqual(e.solucion.rodea, [pre ? 0 : 1]); assert.deepEqual(e.solucion.huecos, []);
        const n = es.filter((x) => x.datos.texto[0] === "¿").length; assert.equal(n, Math.ceil(es.length / 2), "mitad de preguntas");
      } else {
        const ex = tarea === "exclama";
        assert.ok((ex ? EXCLAMACIONES : PREGUNTAS).includes(d.texto), `«${d.texto}» no es de ese tipo`);
        assert.deepEqual(e.solucion.huecos, ex ? ["¡", "!"] : ["¿", "?"]); assert.ok(!("rodea" in e.solucion));
      }
    }
  },

  "orto.clasifica"(act, tam) {
    const es = act.ejercicios, p = act.params, pareja = es[0].datos.pareja;
    assert.ok(sesion.curso >= 2, "orto.clasifica es de 2.º");
    assert.ok(Object.keys(PAREJAS).includes(pareja) && (!PAREJAS[pareja].curso || sesion.curso >= PAREJAS[pareja].curso), `la pareja «${pareja}» no es de este curso`); cuantosEntre(es, tam === "media" ? 6 : 12, tam === "media" ? 4 : 6);
    if (p.pareja) assert.equal(pareja, p.pareja); assert.ok(PAREJAS[pareja]);
    const nombres = [PAREJAS[pareja].a.nombre, PAREJAS[pareja].b.nombre];
    unicos(es, (e) => e.datos.palabra, "palabras repetidas");
    let c0 = 0;
    for (const e of es) {
      const d = e.datos; assert.equal(d.pareja, pareja); assert.deepEqual(d.opciones, nombres);
      palabraValida(d.palabra, { tipo: "mixtas" }, { maxLetras: PAREJAS[pareja].max || 9 });
      if (pareja === "bv" && d.palabra.endsWith("aba") && d.palabra !== "sílaba") assert.equal(ENTRADA.get(d.palabra).c, "o");
      const caja = cajaDe(d.palabra, pareja); assert.ok(caja, `«${d.palabra}» no va en una sola caja`);
      assert.deepEqual(e.solucion.rodea, [caja === "a" ? 0 : 1], "la caja no es la que dice la regla"); assert.deepEqual(e.solucion.huecos, []);
      if (caja === "a") c0++;
    }
    assert.ok(Math.abs(c0 - (es.length - c0)) <= 2 + (pareja === "gue" ? 4 : 0), `cajas desequilibradas: ${c0} y ${es.length - c0}`);
  },

  "orto.tilde"(act, tam) {
    const es = act.ejercicios, p = act.params, pon = p.tarea === "pon";
    assert.ok(sesion.curso >= 3, "orto.tilde es de 3.º"); cuantos(es, tam === "media" ? 6 : 12); unicos(es, (e) => e.datos.palabra, "palabras repetidas");
    let conTilde = 0;
    for (const e of es) {
      const d = e.datos, s = e.solucion;
      // La palabra bien escrita: la del hueco, o la del papel con la tilde en `tilde`.
      const bien = pon ? (s.tilde >= 0 ? d.palabra.slice(0, s.tilde) + { a: "á", e: "é", i: "í", o: "ó", u: "ú" }[d.palabra[s.tilde]] + d.palabra.slice(s.tilde + 1) : d.palabra) : s.huecos[0];
      assert.equal(d.tarea, pon ? "pon" : "escribe"); assert.deepEqual(s.huecos, pon ? [] : [bien]);
      const x = ENTRADA.get(bien); assert.ok(x && PALABRAS.has(bien) && x.c === "n", `«${bien}» no es un nombre del léxico`);
      assert.equal(d.palabra, bien.replace(/[áéíóú]/g, (c) => "aeiou"["áéíóú".indexOf(c)])); assert.equal(d.articulo, x.g === "f" ? "la" : "el");
      const n = silabas(bien).length, ac = acentuacion(bien), fin = /[aeiouáéíóúns]$/.test(bien), tiene = /[áéíóú]/.test(bien);
      assert.ok(n >= 2, `«${bien}»: monosílabo`); assert.ok(!/[aeoáéó][íú]|[íú][aeoáéó]/.test(bien), `«${bien}»: hiato con tilde`);
      assert.ok(!/y$/.test(bien) && !/[^aeiouáéíóú][^aeiouáéíóú]$/.test(bien), `«${bien}»: final dudoso`);
      // Reglas generales, escritas aquí aparte: esdrújulas siempre; agudas en n, s o vocal; llanas en otra letra.
      assert.equal(tiene, ac === "esdrujula" || (ac === "aguda" && fin) || (ac === "llana" && !fin), `«${bien}»: la tilde no sigue la regla`);
      if (tiene) assert.ok(!SIN_TILDE.has(d.palabra), `«${d.palabra}» también es palabra sin tilde`);
      assert.deepEqual(d.opciones, ["aguda", "llana", "esdrújula"]); assert.deepEqual(s.rodea, [["aguda", "llana", "esdrujula"].indexOf(ac)]);
      if (p.clase) assert.equal(ac, p.clase);
      if (tiene) conTilde++;
    }
    if (!p.clase) assert.ok(Math.abs(conTilde - (es.length - conTilde)) <= 2, `mezcla: ${conTilde} con tilde de ${es.length}`);
    if (p.clase === "esdrujula") assert.equal(conTilde, es.length);
  },

  "orto.dialogo"(act, tam) {
    assert.ok(sesion.curso >= 3, "orto.dialogo es de 3.º"); assert.equal(tam, "completa", "orto.dialogo solo en página completa"); bancoDialogos();
    const es = act.ejercicios, p = act.params, quien = p.tarea === "quien"; cuantos(es, 1);
    const { datos: d, solucion: s } = es[0]; assert.equal(d.tarea, quien ? "quien" : "raya");
    assert.equal(d.nombres.length, 2); assert.notEqual(d.nombres[0], d.nombres[1]); d.nombres.forEach((n) => assert.ok(NOMBRES.some((x) => x.n === n && x.cat === "personas"), `«${n}» no es un nombre de persona del banco`));
    // el diálogo del banco con esos nombres
    const pon = (t) => t.replaceAll(d.nombres[0], "{A}").replaceAll(d.nombres[1], "{B}");
    const banco = DIALOGOS.find((b) => b.length === d.lineas.length && b.every((l, i) => l.texto === pon(d.lineas[i].texto)));
    assert.ok(banco, "el diálogo no es del banco");
    d.lineas.forEach((l, i) => { assert.equal(l.habla, banco[i].quien === "N" ? null : banco[i].quien === "A" ? 0 : 1, "quién habla"); assert.ok(!l.texto.startsWith(RAYA), "la raya va en la solución, no en los datos"); });
    const hablan = d.lineas.filter((l) => l.habla !== null);
    assert.ok(d.lineas.length >= 8 && d.lineas.length <= 10); assert.ok(d.lineas.length - hablan.length >= 2 && d.lineas.length - hablan.length <= 3);
    if (quien) { assert.deepEqual(s.huecos, []); assert.deepEqual(s.rodea, hablan.map((l) => l.habla), "nombre rodeado de cada intervención"); }
    else { assert.equal(s.huecos.length, d.lineas.length, "una respuesta por línea"); assert.deepEqual(s.huecos, d.lineas.map((l) => (l.habla === null ? "" : RAYA)), "raya solo en las intervenciones"); assert.ok(!("rodea" in s)); }
  },
};
