// Charta · selector de actividad a pantalla completa (paso 4.1).
// abrirSelector({ actual, curso, tamano, alElegir(id, curso, params) }) — los niveles con una sola opción se saltan solos,
// pero quedan en la ruta (migas) para poder volver. Fase 6: buscador de modelos y último curso/materia recordados.
import { modelo } from "../nucleo/ficha.js";
import { PALETA } from "../render/hoja.js";
import { cursos, materias, bloques, modelos, miniatura, buscar, materiaDe } from "./navegacion.js";
import { abrirCapa } from "./capas.js";
import { modal, ICONOS } from "./piezas.js";

function el(tag, props = {}, ...hijos) { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; }

// Fase 6: el selector recuerda el último curso y materia elegidos (solo ids, en este dispositivo).
const ULTIMA_RUTA = "charta:ultimaRuta";
export const leerUltimaRuta = () => { try { const r = JSON.parse(localStorage.getItem(ULTIMA_RUTA) || "null"); return r && typeof r === "object" ? r : null; } catch { return null; } };
const guardarUltimaRuta = (curso, materia) => { try { localStorage.setItem(ULTIMA_RUTA, JSON.stringify({ curso, materia })); } catch {} };

const NIVELES = ["curso", "materia", "bloque", "modelo"];
const TITULOS = { curso: "Elige el curso", materia: "Elige la materia", bloque: "Elige el contenido", modelo: "Elige el modelo" };

export function abrirSelector({ actual = null, curso = null, tamano = "completa", ruta: inicial = null, alElegir, alCerrar } = {}) {
  // Ruta inicial: la del modelo actual (se abre en su bloque), una parcial (p. ej. { materia } desde el inicio) o vacía.
  const ruta = {};
  if (actual) { const m = modelo(actual); Object.assign(ruta, { curso: curso ?? m.curso, materia: m.materia, bloque: m.bloque }); }
  else if (inicial) Object.assign(ruta, inicial);
  // Si la materia pedida no existe en el curso elegido, se vuelve a preguntar.
  const cuadra = () => { if (ruta.curso !== undefined && ruta.materia !== undefined && !materias(ruta.curso).some((m) => m.id === ruta.materia)) { delete ruta.materia; delete ruta.bloque; } };
  cuadra();
  // Recordar: si no se pide nada concreto, se abre en el último curso y materia (las migas permiten cambiarlos).
  if (!actual && ruta.curso === undefined) {
    const ul = leerUltimaRuta();
    if (ul && cursos().some((c) => c.id === ul.curso) && (ruta.materia === undefined || materias(ul.curso).some((m) => m.id === ruta.materia))) {
      ruta.curso = ul.curso;
      if (ruta.materia === undefined && materias(ul.curso).some((m) => m.id === ul.materia)) ruta.materia = ul.materia;
    }
  }

  const migas = el("nav", { className: "migas" });
  migas.setAttribute("aria-label", "Ruta elegida");
  const titulo = el("h2", { id: "selTitulo" });
  const rejilla = el("div", { className: "rejilla" });
  // Buscador de modelos (fase 6): en todo el curso (o la materia) elegido; aparece cuando ya hay curso.
  const buscador = el("input", { type: "search", className: "sel-buscar", placeholder: "Buscar modelo: dado, reloj, sumas…", autocomplete: "off", enterKeyHint: "search" });
  buscador.setAttribute("aria-label", "Buscar modelo");
  function filtro(nombre, opciones) {
    const s = el("select");
    s.setAttribute("aria-label", nombre);
    for (const [valor, texto] of opciones) s.add(new Option(texto, valor));
    s.onchange = () => pintarOpciones(nivelActual());
    return s;
  }
  const nivelFiltro = filtro("Dificultad", [["", "Todos los niveles"], [1, "Refuerzo"], [2, "Estándar"], [3, "Ampliación"]]);
  const tiempo = filtro("Duración máxima", [["", "Cualquier duración"], ...[5, 10, 15, 20].map(n => [n, "Hasta " + n + " min"])]);
  const caja = el("div", { className: "sel-buscador", hidden: true }, buscador, el("div", { className: "sel-filtros" }, nivelFiltro, tiempo));
  // Cabecera única (fase 3): atrás + título + cerrar, botones de 44 px con nombre.
  const atras = el("button", { className: "sel-atras fantasma icono", title: "Atrás" });
  const cerrar = el("button", { className: "sel-cerrar fantasma icono", title: "Cerrar", textContent: "✕" });
  atras.innerHTML = ICONOS.atras; atras.setAttribute("aria-label", "Atrás"); cerrar.setAttribute("aria-label", "Cerrar");
  const capa = el("div", { className: "selector", role: "dialog" },
    el("div", { className: "sel-cab" }, atras, titulo, cerrar), migas, caja, rejilla);
  capa.setAttribute("aria-modal", "true"); capa.setAttribute("aria-labelledby", titulo.id);
  document.body.append(capa);
  document.body.classList.add("con-selector");
  const soltar = modal(capa);   // fase 3: lo de detrás, inerte; el tabulador no se escapa
  // Fase 1 (R2): el selector es una capa con su entrada de historial; Atrás de Android lo cierra.
  const enHistorial = abrirCapa(() => { capa.remove(); document.body.classList.remove("con-selector"); soltar(); });

  // Si ya hay materia (Crear ficha → Lengua), solo los cursos que la tienen.
  const opciones = (nivel) => nivel === "curso" ? cursos().filter((c) => ruta.materia === undefined || materias(c.id).some((m) => m.id === ruta.materia))
    : nivel === "materia" ? materias(ruta.curso)
    : nivel === "bloque" ? bloques(ruta.curso, ruta.materia)
    : modelos(ruta.curso, ruta.materia, ruta.bloque, tamano);
  const nombreDe = (nivel) => opciones(nivel).find((o) => o.id === ruta[nivel])?.nombre ?? "";

  // Primer nivel sin elegir; los de una sola opción se eligen solos.
  function nivelActual() {
    for (const n of NIVELES.slice(0, 3)) {
      if (ruta[n] === undefined) {
        const os = opciones(n);
        if (os.length === 1) { ruta[n] = os[0].id; cuadra(); } else return n;
      }
    }
    return "modelo";
  }
  const automatico = (n) => opciones(n).length === 1;

  // Lo elegido se aplica cuando el historial ya ha vuelto (así el diseño puede apuntar su propia entrada).
  // Atrás de Android cierra sin elegir (alCerrar no se llama: no hay nada que deshacer).
  function fin(id, params) {
    const c = ruta.curso;   // con el curso elegido (2.º: sus rangos)
    if (id && c !== undefined) guardarUltimaRuta(c, ruta.materia ?? materiaDe(id));
    enHistorial.cerrar(() => { if (id) alElegir?.(id, c, params); else alCerrar?.(); });
  }

  function pintar() {
    const nivel = nivelActual(), i = NIVELES.indexOf(nivel);
    titulo.textContent = TITULOS[nivel];
    migas.replaceChildren(...NIVELES.slice(0, i).flatMap((n, k) => {
      const b = el("button", {}, el("span", { textContent: nombreDe(n) }));
      b.onclick = () => { for (const x of NIVELES.slice(k)) delete ruta[x]; pintar(); };
      return k ? [el("span", { textContent: "›" }), b] : [b];
    }));
    // Atrás: al nivel anterior que no sea automático; si no hay, cierra.
    atras.onclick = () => {
      const previos = NIVELES.slice(0, i).filter((n) => !automatico(n));
      if (!previos.length) return fin(null);
      for (const x of NIVELES.slice(NIVELES.indexOf(previos.at(-1)))) delete ruta[x];
      pintar();
    };
    caja.hidden = ruta.curso === undefined; buscador.value = nivelFiltro.value = tiempo.value = "";
    pintarOpciones(nivel);
  }
  function pintarOpciones(nivel) {
    const q = buscador.value.trim();
    const filtros = { dificultad: nivelFiltro.value, minutos: tiempo.value };
    if ((q || filtros.dificultad || filtros.minutos) && ruta.curso !== undefined) {
      const rs = buscar(ruta.curso, ruta.materia, q, tamano, filtros);
      rejilla.scrollTop = 0;
      rejilla.className = "rejilla modelos";
      rejilla.replaceChildren(...(rs.length ? rs.map(tarjetaModelo) : [el("p", { className: "sel-vacio", textContent: `Sin resultados${q ? " para «" + q + "»" : ""}. Prueba con menos palabras o amplía los filtros.` })]));
      rejilla.setAttribute("aria-live", "polite");
      cargarMiniaturas();
      return;
    }
    rejilla.className = "rejilla" + (nivel === "modelo" ? " modelos" : "");
    rejilla.removeAttribute("aria-live");
    rejilla.replaceChildren(...opciones(nivel).map((o) => nivel === "modelo" ? tarjetaModelo(o) : tarjetaNivel(nivel, o)));
    rejilla.scrollTop = 0;
    if (nivel === "modelo") cargarMiniaturas();
  }
  buscador.addEventListener("input", () => pintarOpciones(nivelActual()));

  function tarjetaNivel(nivel, o) {
    const b = el("button", { className: "sel-tarjeta" }, el("strong", { textContent: o.nombre }));
    if (o.n) b.append(el("small", { textContent: `${o.n} modelo${o.n > 1 ? "s" : ""}` }));
    b.onclick = () => { ruta[nivel] = o.id; cuadra(); pintar(); };
    return b;
  }

  function tarjetaModelo(o) {
    const [fondo, borde] = PALETA[o.color] ?? PALETA.verde;
    const mini = el("div", { className: "mini" });
    mini.style.background = fondo; mini.style.borderColor = borde;
    mini.dataset.id = o.id;
    const b = el("button", { className: "sel-tarjeta modelo" + (o.id === actual ? " actual" : ""), disabled: !o.cabe },
      mini, el("strong", { textContent: o.nombre }), ...(o.donde ? [el("small", { className: "donde", textContent: o.donde })] : []), el("small", { textContent: o.cabe ? o.descripcion : "Solo en página completa (una actividad)." }),
      el("small", { className: "meta", textContent: `${"●".repeat(o.dificultad)}${"○".repeat(3 - o.dificultad)} · ${o.minutos} min`, title: `Dificultad ${o.dificultad} de 3 (${["refuerzo", "estándar", "ampliación"][o.dificultad - 1]}) · unos ${o.minutos} minutos` }));
    if (o.ajustes?.length) b.append(el("small", { className: "donde", textContent: o.ajustes.join(" · ") }));
    b.onclick = () => fin(o.id, o.params);
    return b;
  }

  // Miniaturas de una en una, sin bloquear la pantalla.
  function cargarMiniaturas() {
    const pend = [...rejilla.querySelectorAll(".mini")];
    const paso = () => {
      const m = pend.shift();
      if (!m || !m.isConnected) return;
      try { m.innerHTML = miniatura(m.dataset.id); } catch { m.textContent = "—"; }
      setTimeout(paso, 0);
    };
    setTimeout(paso, 0);
  }

  cerrar.onclick = () => fin(null);
  capa.addEventListener("keydown", (e) => { if (e.key === "Escape" && e.target.closest(".selector") === capa) fin(null); });
  pintar();
  atras.focus();
}
