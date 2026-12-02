// lectura.texto · Lee y responde (Lengua 1.º, lote 5; LENGUA_1.md §3, bloque 7).
// datos:    { texto: [las frases del texto, en el caso elegido; igual en todos los ejercicios], tipo: "elegir" | "sino" | "completar", fuente: nº de la frase de donde sale la respuesta (desde 0),
//             elegir → pregunta: "¿Qué come el gato?", opciones: [3] · sino → frase: "El gato come pescado." · completar → antes: "El gato come", despues: "." }
// solucion: elegir → { huecos: [], rodea: índice de la opción } · sino → { huecos: [], rodea: 0 (Sí) | 1 (No) } · completar → { huecos: ["pescado"] }
// Reglas: el texto sale de plantillas de _lectura.js (personaje, mascota, color, lugar, comida, acción, estado, momento) con concordancia; cada categoría sale UNA vez en el texto, así que cada
//         pregunta tiene una sola respuesta: en «elegir» las otras dos opciones no aparecen en el texto; en «sí o no» el Sí es una frase del texto y el No es esa frase con una sola cosa cambiada
//         (no es verdad según el texto); en «completar» la palabra que falta es la de la frase del texto. Todo con palabras del léxico de 1.º. Nunca «I» mayúscula inicial.
// Opciones: nivel 1 (2 frases) · 2 (4 frases) · 3 (cuento corto, 6 frases) — en media página solo el nivel 1 · tipo de preguntas (variadas / elegir / sí o no / completar) · letra (minúscula / MAYÚSCULAS).
// Preguntas: nivel 1: 3 (media: 2) · nivel 2: 4 · nivel 3: 5. Con «sí o no» solo, mitad Sí y mitad No.
// 2.º (LENGUA_2.md, lote 6): nivel 4 (8 frases, dos personajes, lugar, momento y una causa) y 5 (10 frases) con 6 preguntas cada uno · «Verdadero o falso» (`datos.vf`; con «sí o no» explícito, Sí o No) ·
//         en «variadas» desde el nivel 4, una pregunta «¿Por qué…?» (elegir entre tres; `datos.sub` = "deducir": la razón está en la frase de la causa) · opción «Elige el título»
//         (`titulo: "elige"`; `sub` = "titulo": el animal y su color; las otras dos opciones son otros animales que no salen). Estas dos cuentan dentro del total de preguntas.
import { registrar } from "../nucleo/tipos.js";
import { TOP, ZONA, M, W, T, B } from "../render/papel.js";
import { rodear } from "../lengua/dibujo.js";
import { ajusta } from "./_lengua.js";
import { vistasActivas, permitida, avisoVistas, nivelActivo } from "../lengua/vistas.js";
import { envolver, crearTexto, elegirHuecos, pregunta, preguntaDeducir, preguntaTitulo, preguntaIdea, preguntaVocab, textoDe, palabrasToken, alCaso, ajustaLineas, parrafo } from "./_lectura.js";

const TIPOS = ["elegir", "sino", "completar"];
const CUANTAS = { 1: 3, 2: 4, 3: 5, 4: 6, 5: 6, 6: 6, 7: 7 };

const leibles = (e) => {
  const d = e.datos;
  return [d.texto, d.pregunta, d.opciones, d.frase, d.antes, d.despues, e.solucion.huecos].flat(2).every((x) => typeof x !== "string" || permitida(x));
};

function montar(params, azar, { tamano }) {
  const nivel = params.nivel ?? 1, mayus = params.caso === "mayus";
    if (tamano === "media" && nivel !== 1) throw new Error("Lee y responde solo en página completa con los niveles 2 a 5 (en media página, el nivel 1).");
    const n = tamano === "media" ? 2 : CUANTAS[nivel];
    const es2 = nivelActivo() >= 2, pref = params.preguntas ?? null, conTitulo = es2 && params.titulo === "elige";
    if (conTitulo && nivel < 2) throw new Error("«Elige el título» necesita el nivel 2 o más (con dos frases no hay título que elegir).");
    if (nivel >= 6 && nivelActivo() < 3) throw new Error("Los niveles 6 y 7 de «Lee y responde» son de 3.º.");
    const conDeducir = es2 && nivel >= 4 && pref == null, conVocab = nivel >= 6 && pref == null, conIdea = conVocab && !conTitulo;   // 3.º: vocabulario en contexto e idea principal (si no se pide el título)
    const nReg = n - (conTitulo ? 1 : 0) - (conDeducir ? 1 : 0) - (conVocab ? 1 : 0) - (conIdea ? 1 : 0);   // las preguntas especiales cuentan en el total
    const { hechos, parrafos } = crearTexto(azar, nivel);
    const frases = hechos.map((h) => textoDe(h.t)), pal = new Set();
    for (const w of hechos.flatMap((h) => palabrasToken(h.t))) { pal.add(w); if (/[ao]$/.test(w)) pal.add(w.slice(0, -1) + (w.endsWith("a") ? "o" : "a")); }   // negro ≈ negra: ninguna de las dos formas como distractora
    const huecos = elegirHuecos(azar, hechos, nReg);
    // tipos de pregunta: variadas = los tres, repartidos; si no, todas del mismo tipo («vf» = «sí o no» con Verdadero y Falso)
    const unico = pref === "vf" ? "sino" : TIPOS.includes(pref) ? pref : null, vf = es2 && pref !== "sino";
    let tipos;
    if (unico) tipos = Array(nReg).fill(unico);
    else { tipos = []; while (tipos.length < nReg) tipos.push(...azar.barajar(TIPOS)); tipos = tipos.slice(0, nReg); }
    // «sí o no»: mitad verdaderas y mitad falsas (entre las del mismo tipo)
    const idxSino = tipos.flatMap((t, i) => (t === "sino" ? [i] : []));
    const verdades = azar.barajar(idxSino.map((_, k) => k % 2 === 0));
    if (!unico) idxSino.forEach((i, k) => { if (huecos.some((c, j) => j !== i && c.i === huecos[i].i)) verdades[k] = false; });   // un Sí que copia la frase delataría las otras preguntas de esa frase
    else idxSino.forEach((i, k) => { if (verdades[k] && idxSino.some((j, m) => m < k && verdades[m] && huecos[j].i === huecos[i].i)) verdades[k] = false; });   // dos Sí de la misma frase serían la misma pregunta
    const rows = huecos.map((c, i) => {
      const r = pregunta(azar, tipos[i], c, hechos, pal, tipos[i] === "sino" ? verdades[idxSino.indexOf(i)] : true);
      if (tipos[i] === "sino" && vf) r.datos.vf = true;
      return r;
    });
    if (conDeducir) rows.push(preguntaDeducir(azar, hechos, pal));
    if (conVocab) rows.push(preguntaVocab(azar, hechos, pal));
    if (conIdea) rows.push(preguntaIdea(azar, hechos, pal));
    if (conTitulo) rows.push(preguntaTitulo(azar, hechos, pal));
    const todos = [...tipos, ...(conDeducir ? ["elegir"] : []), ...(conVocab ? ["elegir"] : []), ...(conIdea ? ["elegir"] : []), ...(conTitulo ? ["elegir"] : [])];
    const aCaso = (v) => (typeof v === "string" ? alCaso(v, params.caso) : Array.isArray(v) ? v.map(aCaso) : v);
    const texto = frases.map((f) => alCaso(f, params.caso));
    const rodea = todos.includes("elegir") || todos.includes("sino"), escribe = todos.includes("completar");
    const seg = rodea && escribe ? "Rodea la respuesta o escribe la palabra que falta." : escribe ? "Escribe la palabra que falta." : todos.includes("sino") && !todos.includes("elegir") ? (vf ? "Rodea Verdadero o Falso." : "Rodea Sí o No.") : "Rodea la respuesta correcta.";
    return {
      enunciado: mayus ? "LEE EL TEXTO Y CONTESTA.\n" + seg.toUpperCase() : "Lee el texto y contesta.\n" + seg,
      ejercicios: rows.map(({ datos, solucion }) => ({
        datos: { texto, ...(parrafos && { parrafos }), ...Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, k === "tipo" || k === "fuente" || k === "sub" || k === "vf" ? v : aCaso(v)])) },
        solucion: { ...solucion, huecos: solucion.huecos.map(aCaso) },
      })),
    };
}

export default registrar({
  id: "lectura.texto",
  version: 3,
  generar(params, azar, ctx) {
    if (!vistasActivas()) return montar(params, azar, ctx);
    // con letras elegidas: personajes y cosas del texto solo entre los permitidos; se descarta el intento si algo (frases fijas, preguntas, opciones) usa otra letra
    for (let k = 0; k < 120; k++) {
      let r;
      try { r = montar(params, azar, ctx); } catch (e) { if (/necesita/.test(e.message)) continue; throw e; }
      if (r.ejercicios.every(leibles)) return r;
    }
    throw new Error("«lectura.texto» necesita más letras para montar el texto y las preguntas." + avisoVistas());
  },
  dibujar(p, act) { dibujarTextoPreguntas(p, act); },
});

/** Texto (en una tarjeta, con título opcional en `datos.titulo`) y preguntas debajo: elegir, sí o no / verdadero o falso y completar. Lo usan lectura.texto y lectura.textos (2.º). */
export function dibujarTextoPreguntas(p, act) {
    const es = act.ejercicios, texto = es[0].datos.texto, titulo = es[0].datos.titulo, mayus = act.params.caso === "mayus";
    const alto = ZONA.alto * p.parte, w = W - 2 * M, gap = 10, nQ = es.length;
    const minimo = (e) => (e.datos.tipo === "elegir" ? 84 : 62);
    const sumaMin = es.reduce((t, e) => t + minimo(e), 0);
    // tamaño del texto: el mayor que deja sitio a las preguntas
    const estrofas = es[0].datos.estrofas;
    const parrafos = es[0].datos.parrafos;
    const textoCard = estrofas ? (fs) => cardPoema(p, es[0].datos, w, fs) : parrafos ? (fs) => cardParrafos(p, texto, parrafos, w, fs, titulo) : (fs) => { const l = texto.map((f) => ajustaLineas(p, f, w - 84, fs, 2, fs)); const lineas = l.reduce((t, x) => t + x.lineas.length, 0); return { lineas: l.flatMap((x) => x.lineas), h: lineas * fs * 1.45 + 26 + (titulo ? fs * 1.9 : 0) }; };
    let fs = 28, mf = 1, tc = textoCard(fs);
    const cabe = () => tc.h + sumaMin * mf + gap * nQ <= alto;
    while (fs > (estrofas || parrafos || es[0].datos.escena ? 13 : 16) && !cabe()) { fs -= 1; tc = textoCard(fs); }   // el poema y el teatro (3.º) se encogen antes que las preguntas
    while (mf > 0.8 && !cabe()) mf = Math.round((mf - 0.02) * 100) / 100;   // textos largos (2.º, nivel 4 y 5): las tarjetas de las preguntas se aprietan un poco
    while (fs > 14 && !cabe()) { fs -= 1; tc = textoCard(fs); }
    const libre = alto - tc.h - gap * nQ, k = Math.min(2.6, Math.max(mf, libre / sumaMin));
    let y = TOP - tc.h;
    p.tarjeta(M, y, w, tc.h);
    if (estrofas || parrafos) tc.pintar(M, y);
    else if (titulo) { p.text(M + w / 2, TOP - 13 - fs * 1.1, titulo, fs * 1.25, { f: "PB", anchor: "middle" }); parrafo(p, M + 26, y, tc.h - fs * 1.9, tc.lineas, fs, { k: 1.45 }); }
    else parrafo(p, M + 26, y, tc.h, tc.lineas, fs, { k: 1.45 });
    es.forEach((e, i) => p.ejercicio(e.id, () => {
      const h = minimo(e) * k; y -= gap + h;
      const x = M, { tipo } = e.datos, sol = e.solucion;
      p.marco(x, y, w, h, i);
      if (tipo === "elegir") {
        const fsq = ajusta(p, (q) => p.ancho(e.datos.pregunta, "PB", q), w - 60, 21);
        p.text(x + 36, y + h - 27, e.datos.pregunta, fsq, { f: "PB" });
        const fo = ajusta(p, (q) => e.datos.opciones.reduce((t, o) => t + p.ancho(o, "PB", q) + q * 0.9, 0) + 18 * 2, w - 30, 21, e.datos.sub === "idea" || e.datos.sub === "vocab" ? 12 : 14);   // 3.º: opciones largas
        rodear(p, x + 10, y + 6, w - 20, (h - 30), e.datos.opciones, sol.rodea, { fs: fo, gap: 18, tarjeta: true });
      } else if (tipo === "sino") {
        const vf = e.datos.vf, aw = vf ? 235 : 180, ops = vf ? (mayus ? ["VERDADERO", "FALSO"] : ["Verdadero", "Falso"]) : mayus ? ["SÍ", "NO"] : ["Sí", "No"];
        const ancho = w - aw - 70, { fs: fsf, lineas } = ajustaLineas(p, e.datos.frase, ancho, 21, 2, 15);
        parrafo(p, x + 36, y, h, lineas, fsf, { k: 1.3 });
        rodear(p, x + w - aw - 20, y, aw, h, ops, sol.rodea, { fs: vf ? 19 : 21, gap: vf ? 16 : 22 });
      } else {
        const { antes, despues } = e.datos, resp = sol.huecos[0], bw = Math.max(110, p.ancho(resp, "PB", 22) + 30);
        const fsc = ajusta(p, (q) => p.ancho(antes, "PB", q) + p.ancho(despues, "PB", q) + bw + 24, w - 50, 22);
        p.linea(x + 14, y, w - 28, h, [...(antes ? [T(antes, fsc)] : []), B(bw, 36, resp), T(despues, fsc)], despues === "." ? 4 : 7);
      }
    }));
}

/** Tarjeta del poema (lectura.poema, 3.º): título, versos en una columna (o dos si pasa de 12 versos, cortando entre estrofas) con hueco entre estrofas y el autor al pie, a la derecha. */
function cardPoema(p, d, w, fs) {
  const st = [];
  let k = 0;
  for (const n of d.estrofas) { st.push(d.texto.slice(k, k + n)); k += n; }
  const cols = d.texto.length > 12 && st.length > 1 ? 2 : 1, colW = cols === 2 ? (w - 84) / 2 : w - 80;
  const u = Math.max(...d.texto.map((v) => p.ancho(v, "PB", 100) / 100));
  const fv = Math.min(fs, colW / u), lh = fv * 1.32, gap = fv * 0.6;
  const alto = (ss) => ss.reduce((t, e) => t + e.length * lh, 0) + Math.max(0, ss.length - 1) * gap;
  let partes = [st];
  if (cols === 2) {
    let mejor = null;
    for (let i = 1; i < st.length; i++) { const m = Math.max(alto(st.slice(0, i)), alto(st.slice(i))); if (!mejor || m < mejor.m) mejor = { m, i }; }
    partes = [st.slice(0, mejor.i), st.slice(mejor.i)];
  }
  const ft = Math.min(fs * 1.15, (w - 60) / (p.ancho(d.titulo, "PB", 100) / 100)), fa = fs * 0.8;
  const h = 16 + ft * 1.7 + Math.max(...partes.map(alto)) + (d.autor ? fa * 2 : 0) + 12;
  return {
    h, lineas: [],
    pintar(x, y) {
      const top = y + h;
      p.text(x + w / 2, top - 14 - ft, d.titulo, ft, { f: "PB", anchor: "middle" });
      partes.forEach((ss, c) => {
        const bw = Math.max(...ss.flat().map((v) => p.ancho(v, "PB", fv)));
        const xx = x + (cols === 2 ? 30 + c * (colW + 24) : 40) + (colW - bw) / 2;
        let yy = top - 16 - ft * 1.7;
        ss.forEach((e, i) => {
          if (i) yy -= gap;
          e.forEach((v) => { yy -= lh; p.text(xx, yy + (lh - fv) / 2 + fv * 0.12, v, fv, { f: "PB" }); });
        });
      });
      if (d.autor) p.text(x + w - 26, y + 12 + fa * 0.4, d.autor, fa, { f: "PM", anchor: "end", gris: 0.35 });
    },
  };
}

/** Tarjeta de un texto en párrafos (lectura.texto, niveles 6 y 7 de 3.º): las frases de cada párrafo seguidas, con sangría en la primera línea y un hueco entre párrafos. */
function cardParrafos(p, texto, parrafos, w, fs, titulo) {
  const ancho = w - 84, sangria = fs * 1.6, lh = fs * 1.45, gap = fs * 0.55, bloques = [];
  let k = 0;
  for (const n of parrafos) {
    const t = texto.slice(k, k + n).join(" "); k += n;
    // la primera línea, más corta por la sangría
    const prim = envolver(p, t, ancho - sangria, fs), l0 = prim[0], resto = t.slice(l0.length).trim();
    bloques.push([l0, ...(resto ? envolver(p, resto, ancho, fs) : [])]);
  }
  const ft = titulo ? fs * 1.25 : 0, h = 26 + (titulo ? fs * 1.9 : 0) + bloques.reduce((t, b) => t + b.length * lh, 0) + gap * (bloques.length - 1);
  return {
    h, lineas: [],
    pintar(x, y) {
      let yy = y + h - 13 - (titulo ? fs * 1.9 : 0);
      if (titulo) p.text(x + w / 2, y + h - 13 - fs * 1.1, titulo, ft, { f: "PB", anchor: "middle" });
      bloques.forEach((b, i) => {
        if (i) yy -= gap;
        b.forEach((l, j) => { yy -= lh; p.text(x + 26 + (j === 0 ? sangria : 0), yy + (lh - fs) / 2 + fs * 0.12, l, fs, { f: "PB" }); });
      });
    },
  };
}
