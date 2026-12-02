// lectura.fluidez · Lectura rápida (Lengua 1.º, lote 5; LENGUA_1.md §3, bloque 7). Solo página completa.
// datos:    { items: [las palabras o frases numeradas, en el caso elegido], contenido: "palabras" | "frases", total: nº de palabras de la lista }
// solucion: { huecos: [total] }   la casilla «Palabras leídas» (no hay respuesta que corregir: en pantalla, el total de palabras de la lista)
// Reglas: palabras del léxico (nombres, adjetivos y verbos del tipo de sílabas elegido, hasta 8 letras, sin repetir; sin «I» mayúscula inicial con «Mayúscula inicial») o frases del banco de
//         _frase.js (3 a 5 palabras, distintas). 40 palabras (4 columnas × 10) o 12 frases. El total cuenta todas las palabras de la lista.
// Opciones: qué se lee (palabras / frases) · tipo de sílabas y sílabas de cada palabra (solo palabras) · letra (minúscula / Mayúscula inicial / MAYÚSCULAS; las frases, minúscula o MAYÚSCULAS).
// 2.º (LENGUA_2.md, lote 6): «Un texto corto» (`contenido: "texto"`): el texto de 10 frases del nivel 5 de lectura.texto cortado en líneas de 7 palabras (3.º: el de 12 frases del nivel 7, lote 7 de LENGUA_3.md), con el recuento de palabras (acumulado) al final de cada línea
//         (`datos.cuentas`); `total` = todas las palabras del texto. El alumno escribe el número del final de la línea donde llega al cabo del minuto.
import { registrar } from "../nucleo/tipos.js";
import { TOP, M, W, B } from "../render/papel.js";
import { alCaso, elegirPalabras, largosDe, ajusta, desde3 } from "./_lengua.js";
import { elegirFrases, largosFrase, textoFrase } from "./_frase.js";
import { crearTexto, textoDe } from "./_lectura.js";

export const PALABRAS_FLUIDEZ = 40;
export const FRASES_FLUIDEZ = 12;
export const PALABRAS_LINEA = 7;   // «texto»: palabras de cada línea

export default registrar({
  id: "lectura.fluidez",
  version: 3,
  generar(params, azar, { tamano }) {
    if (tamano === "media") throw new Error("La lectura rápida solo en página completa.");
    const frases = params.contenido === "frases", texto = params.contenido === "texto", mayus = params.caso === "mayus";
    let items, total, cuentas;
    if (texto) {
      const ws = crearTexto(azar, desde3() ? 7 : 5).hechos.map((h) => textoDe(h.t)).join(" ").split(" "), lineas = []; cuentas = [];
      for (let i = 0; i < ws.length; i += PALABRAS_LINEA) { lineas.push(ws.slice(i, i + PALABRAS_LINEA).join(" ")); cuentas.push(Math.min(i + PALABRAS_LINEA, ws.length)); }
      items = lineas.map((l) => (mayus ? l.toUpperCase() : l)); total = ws.length;
    } else if (frases) {
      const fs = elegirFrases(azar, largosFrase(azar, FRASES_FLUIDEZ, null), { id: "lectura.fluidez" });
      items = fs.map((f) => (mayus ? textoFrase(f.palabras).toUpperCase() : textoFrase(f.palabras))); total = fs.reduce((t, f) => t + f.palabras.length, 0);
    } else {
      const ps = elegirPalabras(azar, PALABRAS_FLUIDEZ, params, largosDe(params, [1, 2, 3, 2, 2, 3, 4, 2]), { extra: { maxLetras: 8 }, id: "lectura.fluidez" });
      items = ps.map(({ p }) => alCaso(p, params.caso)); total = items.length;
    }
    const enun = texto ? "Lee en voz alta durante un minuto.\nEscribe el número del final de la línea donde llegas." : "Lee en voz alta durante un minuto.\nEscribe cuántas palabras has leído.";
    return {
      enunciado: mayus ? enun.toUpperCase() : enun,
      ejercicios: [{ datos: { items, contenido: texto ? "texto" : frases ? "frases" : "palabras", total, ...(cuentas && { cuentas }) }, solucion: { huecos: [total] } }],
    };
  },
  dibujar(p, act) {
    const e = act.ejercicios[0], { items, contenido } = e.datos, w = W - 2 * M, hCaja = 70, gap = 10;
    p.ejercicio(e.id, () => {
      const hLista = TOP - M - hCaja - gap, cols = contenido === "palabras" ? 4 : 1, filas = Math.ceil(items.length / cols), texto = contenido === "texto";
      p.tarjeta(M, M + hCaja + gap, w, hLista);
      const ancho = (w - 24) / cols, alto = (hLista - 20) / filas;
      let fs = texto ? 28 : contenido === "frases" ? 24 : 27;
      fs = ajusta(p, (q) => Math.max(...items.map((t) => p.ancho(t, "PB", q))), ancho - (texto ? 110 : 52), fs, 14);
      items.forEach((t, i) => {
        const c = Math.floor(i / filas), r = i % filas, x = M + 12 + c * ancho, yc = M + hCaja + gap + hLista - 10 - alto * (r + 0.5);
        if (texto) p.text(x + ancho - 30, yc - 7, String(e.datos.cuentas[i]), 20, { f: "PB", gris: 0.4, anchor: "end" });   // recuento al final de la línea
        else p.text(x + 26, yc - 4 - fs * 0.35 + 4, String(i + 1), 11, { f: "PB", gris: 0.45, anchor: "end" });
        p.text(x + (texto ? 24 : 34), yc - fs * 0.35, t, fs, { f: "PB" });
      });
      // casilla de palabras leídas
      p.tarjeta(M, M, w, hCaja);
      p.text(M + 24, M + hCaja / 2 - 7, "Palabras leídas:", 22, { f: "PB" });
      p.caja(M + 24 + p.ancho("Palabras leídas:", "PB", 22) + 16, M + (hCaja - 46) / 2, 110, 46, null, 28, e.solucion.huecos[0]);
      p.text(M + w - 24, M + hCaja / 2 - 7, "1 minuto", 16, { f: "PM", anchor: "end", gris: 0.35 });
    });
  },
});
