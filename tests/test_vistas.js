// Charta · mapa de letras (Lengua de 1.º): con `params.vistas`, lo que lee o escribe el alumno usa solo esas letras.
// `node tests/test_vistas.js [prefijo] [--full]`. Sin `vistas` las fichas no cambian (lo comprueban las doradas).
import "../src/tipos/index.js";
import { generar, modelo, validar } from "../src/nucleo/ficha.js";
import { listaTipos } from "../src/nucleo/tipos.js";
import { normalizarVistas, conVistas, permitida } from "../src/lengua/vistas.js";
import { sinTildes } from "../src/lengua/reglas.js";
import { combinaciones, contador, cursosDePrueba } from "./comun.js";
import { INVARIANTES, comunes } from "./invariantes.js";
import { conPropias, USA_FRASES } from "../src/lengua/frases.js";
import { conLetras, letrasDe, vistasDe, resumenLetras, hayLengua1 } from "../src/ui/letras.js";

const args = process.argv.slice(2), FULL = args.includes("--full"), SOLO = args.find((a) => !a.startsWith("--"));
const t = contador();

// Campos de `datos` que no son texto para el alumno (opciones internas, rótulos fijos de la maqueta, títulos de grupos).
const INTERNOS = new Set(["modo", "tipo", "respuesta", "posicion", "cual", "campo", "genero", "sentido", "falta", "tema", "ayuda",
  "contenido", "familia", "variante", "nombre", "forma", "color", "tam", "estilo", "caso", "regla", "nivel", "cajas", "pista", "numero", "dir"]);
// Tipos sin palabras que filtrar (trazos) o que tratan del abecedario entero (letra.abecedario, letra.parejas: ver ESTADO.md).
const OBJETIVO = new Set(["letra.busca", "letra.enpalabras", "silaba.tabla"]);   // tienen una opción «letra» = objetivo de la ficha
const EXENTOS = new Set(["escritura.trazos", "letra.abecedario"]);

function textos(x, k, out) {
  if (typeof x === "string") { if (!INTERNOS.has(k)) out.push([k, x]); }
  else if (Array.isArray(x)) x.forEach((y) => textos(y, k, out));
  else if (x && typeof x === "object") for (const [kk, v] of Object.entries(x)) textos(v, kk, out);
}

t.prueba("normalizarVistas", () => {
  if (normalizarVistas("MÁpa") !== "amp") throw new Error(normalizarVistas("MÁpa"));
  if (normalizarVistas("abcdefghijklmnñopqrstuvwxyz") !== null) throw new Error("todas → null");
  if (normalizarVistas("") !== null) throw new Error("vacía → null");
  conVistas("ampso", () => { if (!permitida("¡Mamá, sapo!") || permitida("pato")) throw new Error("permitida"); });
  if (!permitida("pato")) throw new Error("sin vistas todo vale");
});
t.prueba("validar: solo Lengua de 1.º", () => {
  if (validar("letra.busca", { vistas: "mapsoiue" }).vistas !== "aeimopsu") throw new Error("lengua");
  if ("vistas" in validar("letra.busca", { vistas: "abcdefghijklmnñopqrstuvwxyz" })) throw new Error("todas");
  if ("vistas" in validar("sumar.h20", { vistas: "ams" })) throw new Error("mates");
});

t.prueba("ui/letras.js", () => {
  const acts = [{ tipo: "silaba.separa", params: {} }, { tipo: "sumar.h20", params: { vistas: "x" } }];
  const r = conLetras(acts, "ampso");
  if (r[0].params.vistas !== "ampso" || "vistas" in r[1].params) throw new Error("conLetras");
  if ("vistas" in conLetras(r, null)[0].params) throw new Error("todas");
  let falla = false; try { conLetras(acts, ""); } catch { falla = true; } if (!falla) throw new Error("ninguna");
  if (!hayLengua1(acts) || hayLengua1([acts[1]])) throw new Error("hayLengua1");
  if (letrasDe({ actividades: r }) !== "amops") throw new Error("letrasDe");
  if (vistasDe(new Set("aeiou")) !== "aeiou" || resumenLetras(new Set("aeiou")) !== "Solo vocales") throw new Error("resumen");
});

const JUEGOS = ["aeioulms", "aeioumpslt", "aeioumpslntdcrbgf", "aeiouyñmpslntdcrbgfvjhz"];
const ids = listaTipos().filter((id) => modelo(id).materia === "lengua" && modelo(id).curso === 1 && /* los nuevos de 2.º no tienen mapa de letras */ !EXENTOS.has(id) && (!SOLO || id.startsWith(SOLO)));
let fichas = 0, errores = 0;

// Primeras letras (orden de Iván: vocales, l, m, s, n…): las actividades de frases ya salen con el banco de frases iniciales.
t.prueba("frases iniciales", () => {
  for (const v of ["aeioulm", "aeioulms", "aeioulmsn"]) for (const id of ["escritura.frase", "escritura.dictado", "frase.ordena", "lectura.fluidez"]) {
    const params = id === "escritura.dictado" ? { modo: "frases", vistas: v } : id === "lectura.fluidez" ? { contenido: "frases", vistas: v } : { vistas: v };
    const f = generar({ actividades: [{ tipo: id, params }] }, 1);
    if (!f.paginas[0].actividades[0].ejercicios.length) throw new Error(`${id} ${v}`);
  }
  if (!conVistas("aeioulm", () => permitida("Mamá y Lola"))) throw new Error("la «y» suelta vale siempre");
  if (conVistas("aeioulm", () => permitida("yo"))) throw new Error("la «y» de «yo» no");
});
// Invariantes de los tipos con frases, con frases libres en juego (primeras letras y «Mis frases»).
t.prueba("invariantes con frases libres", () => {
  const MIAS = ["Pepa pinta con Pablo.", "Mi mamá me mima.", "Lola sale sola.", "Lalo y Lola leen."];
  let n = 0;
  for (const id of USA_FRASES) for (const combo of combinaciones(id, cursosDePrueba(id)[0])) for (const tam of modelo(id).tamanos)
    for (const [v, mias] of [["aeioulms", null], ["aeioulmsnhdfp", MIAS], [null, MIAS]]) {
      const params = { ...combo, ...(v && { vistas: v }), ...(mias && { misFrases: mias }) };
      let f; try { f = generar({ actividades: tam === "media" ? [{ tipo: id, params }, { tipo: id, params }] : [{ tipo: id, params }] }, 7); }
      catch (e) { if (!/necesita|solo en|no hay/i.test(e.message)) throw e; continue; }
      for (const a of f.paginas[0].actividades) conPropias(a.params.misFrases, () => conVistas(a.params.vistas || null, () => { comunes(a); INVARIANTES[id](a, tam); n++; }));
    }
  if (n < 50) throw new Error("pocas actividades comprobadas: " + n);
});
// «Mis frases»: viajan en params.misFrases y salen en la ficha aunque no haya letras elegidas.
t.prueba("mis frases", () => {
  const misFrases = ["Pepa pinta con Pablo", "el loro de Rocío habla."];
  const f = generar({ actividades: [{ tipo: "escritura.dictado", params: { modo: "frases", numero: 10, misFrases, vistas: "abcdefghijklmnopqrstu" } }] }, 3);
  const a = f.paginas[0].actividades[0];
  if (JSON.stringify(a.params.misFrases) !== JSON.stringify(["Pepa pinta con Pablo.", "El loro de Rocío habla."])) throw new Error("normalizar: " + JSON.stringify(a.params.misFrases));
  const g = generar({ actividades: [{ tipo: "frase.verdad", params: { misFrases } }] }, 3);
  if ("misFrases" in g.paginas[0].actividades[0].params) throw new Error("frase.verdad no usa frases libres");
});
for (const id of ids) t.prueba(id, () => {
  const m = modelo(id), combos = combinaciones(id, cursosDePrueba(id)[0]), paso = FULL ? 1 : Math.max(1, Math.floor(combos.length / 40));
  const fallos = [];
  for (const v of JUEGOS) for (let i = 0; i < combos.length; i += paso) for (const tam of m.tamanos) for (const s of FULL ? [1, 2, 3] : [1]) {
    const act = { tipo: id, params: { ...combos[i], vistas: v } };
    // una letra concreta elegida por la maestra se respeta aunque no esté en el mapa de letras (escritura.letra): no es un fallo
    if (id === "escritura.letra" && combos[i].letra && combos[i].letra !== "palabra" && !v.includes(combos[i].letra)) continue;
    // ídem con la letra objetivo de letra.busca / letra.enpalabras / silaba.tabla (los distractores y las demás letras sí siguen filtrados)
    if (OBJETIVO.has(id) && combos[i].letra && !v.includes(combos[i].letra)) continue;
    let f;
    try { f = generar({ actividades: tam === "media" ? [act, act] : [act] }, s); fichas++; }
    catch (e) { errores++; if (!/necesita|solo en|no hay/i.test(e.message)) throw e; continue; }   // pocas letras: error claro, no una ficha mala
    for (const a of f.paginas[0].actividades) for (const e of a.ejercicios) {
      const out = []; textos(e.datos, "", out);
      const ok = new Set(v);
      for (const [k, x] of out) {
        const malas = [...sinTildes(x.toLowerCase()).replace(/(^|[^\p{L}])y(?![\p{L}])/gu, "$1")].filter((c) => /\p{L}/u.test(c) && !ok.has(c));
        if (malas.length && fallos.length < 3) fallos.push(`${v} ${JSON.stringify(combos[i])} ${tam}: ${k}=«${x.slice(0, 40)}» (${[...new Set(malas)].join("")})`);
      }
    }
  }
  if (fallos.length) throw new Error(fallos.join("\n"));
});
// Letras obligatorias (pulsación larga en el mapa): cada palabra o frase lleva al menos una.
t.prueba("letras obligatorias", () => {
  const v = validar("palabra.dibuja", { obligatorias: "Qq" }); if (v.obligatorias !== "q") throw new Error("normalizar");
  if ("obligatorias" in validar("sumar.h20", { obligatorias: "q" })) throw new Error("mates");
  const r = conLetras([{ tipo: "palabra.dibuja", params: {} }, { tipo: "sumar.h20", params: {} }], null, "q");
  if (r[0].params.obligatorias !== "q" || "obligatorias" in r[1].params) throw new Error("conLetras");
  if (resumenLetras(new Set("aeioumq"), new Set("q")) !== "7 de 27 · obligatoria: q") throw new Error("resumen");
  for (const [id, ob, campo] of [["palabra.dibuja", "q", (e) => e.datos.palabra], ["escritura.ordena", "q", (e) => e.datos.palabra], ["palabra.letras", "m", (e) => e.datos.palabra],
    ["escritura.dictado", "m", (e) => e.solucion.huecos[0]], ["silaba.separa", "m", (e) => e.solucion.huecos.join("")]]) {
    for (const s of [1, 2, 3, 4, 5]) for (const tam of ["completa", "media"]) {
      const acts = Array(tam === "media" ? 2 : 1).fill({ tipo: id, params: { obligatorias: ob } });
      const f = generar({ actividades: acts }, s);
      for (const a of f.paginas[0].actividades) { INVARIANTES[id]?.(a, tam); for (const e of a.ejercicios) if (!campo(e).toLowerCase().includes(ob)) throw new Error(`${id}: «${campo(e)}» sin la «${ob}»`); }
    }
  }
  // 2-12-2026 (Iván: «La que no es del grupo» con la «h» obligatoria sacaba palabras sin «h»): cada palabra la lleva
  for (const [id, ob, palabras] of [["palabra.intrusa", "h", (e) => e.datos.palabras], ["palabra.intrusa", "m", (e) => e.datos.palabras],
    ["palabra.articulo", "h", (e) => [e.datos.palabra ?? e.solucion.huecos.join(" ")]], ["palabra.plural", "m", (e) => [e.solucion.huecos.join(" ") + (e.datos.palabra ?? "")]],
    ["frase.verdad", "h", (e) => [e.datos.frase]], ["lectura.adivinanza", "m", (e) => [e.solucion.huecos.join("")]]]) {
    for (const s of [1, 2, 3]) {
      const f = generar({ actividades: [{ tipo: id, params: { obligatorias: ob } }] }, s);
      for (const e of f.paginas[0].actividades[0].ejercicios) for (const w of palabras(e)) if (!sinTildes(String(w).toLowerCase()).includes(ob)) throw new Error(`${id}: «${w}» sin la «${ob}»`);
    }
  }
  // dictado de frases con la «m» obligatoria
  const f = generar({ actividades: [{ tipo: "escritura.dictado", params: { modo: "frases", obligatorias: "m" } }] }, 1);
  for (const e of f.paginas[0].actividades[0].ejercicios) if (!/m/i.test(e.solucion.huecos[0])) throw new Error("frase sin m");
  // con obligatoria y pocas letras: error claro
  try { generar({ actividades: [{ tipo: "palabra.dibuja", params: { vistas: "aeiouq", obligatorias: "q" } }] }, 1); throw new Error("debía fallar"); }
  catch (e) { if (!/obligatoria/.test(e.message)) throw e; }
});

console.log(`test_vistas: ${t.n} pruebas OK · ${fichas} fichas · ${errores} con «faltan letras» (esperado con pocas letras)`);
