// gram.verbo · Palabras que dicen acciones (Lengua 2.º, lote 4; LENGUA_2.md, bloque 4). Bancos de _gram.js (FRASES_VERBO, VERBOS), hechos a mano.
// Tarea «rodea» (por defecto)  datos: { palabras: ["El", "niño", "come", "pan."] }  solucion: { huecos: [], rodea: [2] }
//     Frase corta con UN solo verbo conjugado (la invariante lo comprueba con el léxico): se rodea la acción. 1 columna: 8 frases (media 4); «Más ejercicios» las que caben con 46 pt.
// Tarea «tiempo» («Ayer, hoy, mañana»): verbo en 1.ª persona del singular, de la tabla VERBOS de _gram.js (26: regulares en -ar, -er, -ir y los irregulares más usados),
//     pretérito perfecto simple (comí), presente (como) y futuro (comeré). Un tercio de cada tiempo; ningún verbo repetido (ni «ser» e «ir» juntos: los dos hacen «fui»).
//     respuesta «elige» (por defecto)  datos: { texto: "Ayer yo ____ (comer)", opciones: ["como", "comí", "comeré"] }  solucion: { huecos: [], rodea: [1] }   las tres formas del mismo verbo, en otro orden.
//     respuesta «escribe»              datos: { tiempo: "Ayer", verbo: "comer" }  solucion: { huecos: ["comí"] }
//     1 columna: 8 (media 4); «Más ejercicios» las que caben con 46 pt. Opciones: tarea · respuesta (solo con «Ayer, hoy, mañana»).
// Desde 3.º (`_gram3.js`: DESINENCIAS, IRREGULARES_V escritos a mano y conjuga(); 15 regulares y ser, ir, tener, hacer, con las seis personas en pasado, presente y futuro):
// Tarea «infinitivo»    datos: { palabras: [6] }  solucion: { huecos: [], rodea: [posiciones de los infinitivos] }   fila de seis formas con 2 o 3 infinitivos y el resto verbos conjugados (ninguno acaba en -ar, -er, -ir). Sin repetir en la ficha.
// Tarea «conjugacion»   datos: { texto: "cantar →", opciones: ["1.ª (-ar)", "2.ª (-er)", "3.ª (-ir)"] }  solucion: { huecos: [], rodea: [0 | 1 | 2] }   las tres conjugaciones repartidas.
// Tarea «persona»       datos: { texto: "Hoy cantamos", opciones: [6 personas] }  solucion: { huecos: [], rodea: [persona] }   persona y número de una forma (con Ayer, Hoy o Mañana delante: no se confunde con el imperativo); la forma solo vale para una persona del verbo.
// «Ayer, hoy, mañana» con `personas: "todas"`: Ayer / Hoy / Mañana + yo, tú, él, nosotros, vosotros, ellos (con elige no salen las formas de nosotros en -ar e -ir, que son iguales en pasado y en presente; con escribe sí). Datos { tiempo, verbo, sujeto }.
import { registrar } from "../nucleo/tipos.js";
import { TOP, B, T, cuantosRejilla } from "../render/papel.js";
import { cuantas, conTope, crece } from "./_lengua.js";
import { FRASES_VERBO, VERBOS, TIEMPOS, partirFrase } from "./_gram.js";
import { textoYOpciones, frasePalabras } from "./_gram_dibujo.js";
import { rodear } from "../lengua/dibujo.js";
import { dosFilas } from "./_lengua.js";
import { VERBOS_P, conjuga, conjugacionDe, PERSONAS, TIEMPOS_V, SUJETOS_PERSONA } from "./_gram3.js";

const MIN_ALTO = 46;

export default registrar({
  id: "gram.verbo",
  version: 2,
  cantidad: true,
  generar(params, azar, ctx) {
    const t = params.tarea, hacer = t === "tiempo" ? (params.personas === "todas" ? elegirTiempoTodas : elegirTiempo) : t === "infinitivo" ? elegirInfinitivo : t === "conjugacion" ? elegirConjugacion : t === "persona" ? elegirPersona : (par, az, n) => elegirRodea(az, n);
    return conTope(cuantosRejilla(ctx, 1, t === "persona" ? 70 : MIN_ALTO, [8, 4]), cuantas(ctx.tamano, 8), (n) => hacer(params, azar, n));
  },
  dibujar(p, act) {
    const { cel, cw, ch } = p.rejilla(TOP, 1, act.ejercicios.length), k = crece(ch, 70);
    act.ejercicios.forEach((e, i) => p.ejercicio(e.id, () => {
      const [x, y] = cel[i], d = e.datos;
      p.marco(x, y, cw, ch, i);
      if (d.palabras) frasePalabras(p, x, y, cw, ch, d.palabras, e.solucion.rodea, k);
      else if (d.opciones?.length === 6) {   // persona
        const { arriba, abajo } = dosFilas(y, ch, 0.42), fs = Math.min(24 * k, arriba.h * 0.55);
        p.text(x + cw / 2, arriba.y + arriba.h / 2 - fs * 0.35, d.texto, fs, { f: "PB", anchor: "middle" });
        rodear(p, x + 8, abajo.y, cw - 16, abajo.h, d.opciones, e.solucion.rodea, { fs: Math.min(15 * k, abajo.h * 0.42), gap: 8, tarjeta: true, relleno: 0.4 });
      }
      else if (d.opciones) textoYOpciones(p, x, y, cw, ch, d.texto, d.opciones, e.solucion.rodea, k);
      else {
        const fs = Math.min(24 * k, ch * 0.45);
        p.linea(x + 10, y, cw - 10, ch, [T(`${d.tiempo} ${d.sujeto ?? "yo"}`, fs), B(Math.min(150 * k, cw * 0.35), Math.min(38 * k, ch * 0.7), e.solucion.huecos[0]), T(`(${d.verbo})`, fs)], 14);
      }
    }));
  },
});

function elegirRodea(azar, n) {
  const fs = azar.barajar(FRASES_VERBO);
  if (fs.length < n) throw new Error(`«gram.verbo» necesita más frases: solo hay ${fs.length} y hacen falta ${n}.`);
  return {
    enunciado: "Rodea la palabra que dice\nqué hace.",
    ejercicios: fs.slice(0, n).map((f) => { const { palabras, k } = partirFrase(f); return { datos: { palabras }, solucion: { huecos: [], rodea: [k] } }; }),
  };
}

function elegirTiempo(params, azar, n) {
  const escribe = params.respuesta === "escribe", vs = [];
  for (const v of azar.barajar(VERBOS)) {
    if (vs.length === n) break;
    if ((v[0] === "ser" && vs.some((x) => x[0] === "ir")) || (v[0] === "ir" && vs.some((x) => x[0] === "ser"))) continue;
    vs.push(v);
  }
  if (vs.length < n) throw new Error(`«gram.verbo» necesita más verbos: solo hay ${vs.length} y hacen falta ${n}.`);
  const tiempos = azar.barajar(Array.from({ length: n }, (_, i) => TIEMPOS[i % 3]));
  return {
    enunciado: escribe ? "Escribe el verbo en el tiempo que va bien\ncon ayer, hoy o mañana." : "Rodea la palabra que va bien\ncon ayer, hoy o mañana.",
    ejercicios: vs.map((v, i) => {
      const [tiempo, j] = tiempos[i];
      if (escribe) return { datos: { tiempo, verbo: v[0] }, solucion: { huecos: [v[j]] } };
      const ops = azar.barajar([1, 2, 3]);
      return { datos: { texto: `${tiempo} yo ____ (${v[0]})`, opciones: ops.map((o) => v[o]) }, solucion: { huecos: [], rodea: [ops.indexOf(j)] } };
    }),
  };
}

const elegirSinRepetir = (banco, n, q) => { if (banco.length < n) throw new Error(`«gram.verbo» necesita más ${q}: solo hay ${banco.length} y hacen falta ${n}.`); return banco.slice(0, n); };

/** «infinitivo» (3.º): 2 o 3 infinitivos y el resto formas conjugadas de otros verbos; sin repetir palabras en la ficha (hay 19 infinitivos). */
function elegirInfinitivo(params, azar, n) {
  const infs = azar.barajar(VERBOS_P), usadas = new Set();
  const formas = azar.barajar(VERBOS_P.flatMap((v) => Object.values(conjuga(v)).flatMap((fs) => fs.map((f) => ({ f, v })))).filter((x) => !/(ar|er|ir)$/.test(x.f)));
  const k3 = Math.max(0, Math.min(Math.floor(n / 2), 19 - 2 * n)), cuantos = azar.barajar([...Array(k3).fill(3), ...Array(n - k3).fill(2)]);
  let i = 0; const ejercicios = [];
  for (const c of cuantos) {
    const mis = elegirSinRepetir(infs.slice(i, i + c), c, "verbos"); i += c;
    const otras = [], deEllos = new Set(mis.flatMap((v) => Object.values(conjuga(v)).flat()));   // ninguna forma de un verbo que ya está en infinitivo en la fila
    for (const x of formas) { if (otras.length === 6 - c) break; if (usadas.has(x.f) || deEllos.has(x.f) || mis.includes(x.v) || otras.some((o) => o.v === x.v)) continue; otras.push(x); usadas.add(x.f); }
    if (otras.length < 6 - c) throw new Error("«gram.verbo» necesita más formas verbales.");
    const fila = azar.barajar([...mis.map((w) => ({ w, inf: true })), ...otras.map((x) => ({ w: x.f, inf: false }))]);
    ejercicios.push({ datos: { palabras: fila.map((x) => x.w) }, solucion: { huecos: [], rodea: fila.flatMap((x, j) => (x.inf ? [j] : [])) } });
  }
  return { enunciado: "Rodea en cada fila los verbos\nen infinitivo (terminan en -ar, -er, -ir).", ejercicios };
}

/** «conjugacion» (3.º): 1.ª -ar, 2.ª -er o 3.ª -ir, repartidas (se diferencian como mucho en uno). */
function elegirConjugacion(params, azar, n) {
  const por = [1, 2, 3].map((c) => azar.barajar(VERBOS_P.filter((v) => conjugacionDe(v) === c)));
  const orden = azar.barajar([0, 1, 2]), cs = Array.from({ length: n }, (_, i) => orden[i % 3]), vs = [];
  for (const c of cs) { const v = por[c].shift(); if (!v) throw new Error("«gram.verbo» necesita más verbos."); vs.push([v, c]); }
  return {
    enunciado: "Rodea la conjugación de cada verbo:\n1.ª -ar, 2.ª -er, 3.ª -ir.",
    ejercicios: azar.barajar(vs).map(([v, c]) => ({ datos: { texto: `${v}  →`, opciones: ["1.ª (-ar)", "2.ª (-er)", "3.ª (-ir)"] }, solucion: { huecos: [], rodea: [c] } })),
  };
}

/** «persona» (3.º): quién hace la forma verbal (seis personas repartidas); solo formas que valen para una sola persona del verbo. */
function elegirPersona(params, azar, n) {
  const verbos = azar.barajar(VERBOS_P), pers = azar.barajar(Array.from({ length: n }, (_, i) => i % 6)), tiempos = azar.barajar(Array.from({ length: n }, (_, i) => TIEMPOS_V[i % 3]));
  const usados = new Set(), textos = new Set(), ejercicios = [];
  pers.forEach((per, i) => {
    const [adv, tiempo] = tiempos[i];
    const v = verbos.find((x) => !usados.has(x) && unica(x, conjuga(x)[tiempo][per], per) && !textos.has(`${adv} ${conjuga(x)[tiempo][per]}`));
    if (!v) throw new Error("«gram.verbo» necesita más verbos.");
    usados.add(v); textos.add(`${adv} ${conjuga(v)[tiempo][per]}`);
    ejercicios.push({ datos: { texto: `${adv} ${conjuga(v)[tiempo][per]}`, opciones: PERSONAS }, solucion: { huecos: [], rodea: [per] } });
  });
  return { enunciado: "Rodea quién hace la acción.", ejercicios };
}
/** ¿La forma `f` del verbo vale solo para esa persona (en cualquier tiempo)? */
const unica = (v, f, per) => Object.values(conjuga(v)).every((fs) => fs.every((g, j) => g !== f || j === per));

/** «Ayer, hoy, mañana» con todas las personas (3.º). */
function elegirTiempoTodas(params, azar, n) {
  const escribe = params.respuesta === "escribe", vs = [];
  for (const v of azar.barajar(VERBOS_P)) {
    if (vs.length === n) break;
    if ((v === "ser" && vs.includes("ir")) || (v === "ir" && vs.includes("ser"))) continue;
    vs.push(v);
  }
  elegirSinRepetir(vs, n, "verbos");
  const tiempos = azar.barajar(Array.from({ length: n }, (_, i) => TIEMPOS_V[i % 3])), pers = azar.barajar(Array.from({ length: n }, (_, i) => i % 6));
  return {
    enunciado: escribe ? "Escribe el verbo en el tiempo que va bien\ncon ayer, hoy o mañana." : "Rodea la palabra que va bien\ncon ayer, hoy o mañana.",
    ejercicios: vs.map((v, i) => {
      const [adv, tiempo] = tiempos[i], c = conjuga(v);
      let per = pers[i];
      // con elegir, las tres formas de la persona tienen que ser distintas (nosotros en -ar e -ir: cantamos, cantamos)
      if (!escribe && new Set([c.pasado[per], c.presente[per], c.futuro[per]]).size < 3) per = [0, 1, 2, 4, 5].find((q) => new Set([c.pasado[q], c.presente[q], c.futuro[q]]).size === 3);
      const sujeto = azar.elegir(SUJETOS_PERSONA[per]), buena = c[tiempo][per];
      if (escribe) return { datos: { tiempo: adv, verbo: v, sujeto }, solucion: { huecos: [buena] } };
      const ops = azar.barajar([c.pasado[per], c.presente[per], c.futuro[per]]);
      return { datos: { texto: `${adv} ${sujeto} ____ (${v})`, opciones: ops }, solucion: { huecos: [], rodea: [ops.indexOf(buena)] } };
    }),
  };
}
