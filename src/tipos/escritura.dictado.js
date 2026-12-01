// escritura.dictado · Hoja de dictado (Lengua 1.º, lote 4; LENGUA_1.md §3, bloque 8).
// datos:    { numero: 1, modo: "palabras" | "frases" }   (cada ejercicio es un renglón numerado en blanco; NO lleva el texto dictado)
// solucion: { huecos: ["mesa"] }   lo que dicta la maestra, en el orden de los renglones. Solo sale en pantalla (solucionario y Fori, modo «solucion»):
//           en el papel no se imprime nada de la lista.
// Reglas: n renglones (5–10, por defecto 10) en completa y la mitad (redondeada hacia arriba: 10 → 5, 5 → 3) en media. Palabras: del léxico, sílabas directas, sin
//         repetir; frases: de _frase.js (3–5 palabras), de sujetos distintos mientras se pueda. Con una letra, todo lo dictado la lleva. Solo caracteres con trazo.
//         Los renglones se separan para llenar la página (hasta 6 mm entre ellos); caben siempre (n ≤ 10 renglones de pauta: filasDe).
// 2.º (LENGUA_2.md, lote 7): opción `regla` (mpb, r, cqu, ggu, cz, brbl, gue, y, gj; las de orto.elige): todo lo dictado lleva al menos una palabra con un hueco de esa regla (huecosBuenos de
//         orto.elige.js); con palabras se pueden dictar hasta 4 sílabas y de cualquier tipo de sílaba (trabadas, mixtas: br, bl, mp…). Si el banco no da para todos los renglones, error «necesita» (güe con frases: solo 8).
// 3.º (LENGUA_3.md, lote 3): reglas nuevas aba, bir, nv, gerg (-ger, -gir), aje, hum, illo y dz (d o z final); con «aba» las palabras son las formas en -aba del léxico de 3.º (categoría «o»).
//         Con pocas palabras (bir, hum) o sin frases con la regla sale el aviso «necesita».
// Opciones: qué se dicta (palabras / frases) · renglones (5–10) · con la letra (todas / a–z; «letras vistas»: de momento no hay orden del método) · pauta (5, 4, 3,5 mm).
import { registrar } from "../nucleo/tipos.js";
import { elegirPalabras, ajusta } from "./_lengua.js";
import { elegirFrases, largosFrase, textoFrase, todasFrases } from "./_frase.js";
import { llevaLetra } from "../lengua/reglas.js";
import { hayTrazo } from "../lengua/trazos.js";
import { huecosBuenos } from "./orto.elige.js";
import { COLOR_SOLUCION } from "../render/papel.js";
import { contexto, mmDe } from "./_escritura.js";
import { renglones } from "../lengua/pauta.js";

export const renglonesDictado = (params, tamano) => { const n = params.numero ?? 10; return tamano === "media" ? Math.ceil(n / 2) : n; };

export default registrar({
  id: "escritura.dictado",
  version: 3,
  generar(params, azar, { tamano }) {
    const n = renglonesDictado(params, tamano), frases = params.modo === "frases";
    let lista;
    if (frases) {
      const filtro = (f) => (!params.letra || llevaLetra(f.palabras.join(""), params.letra)) && [...textoFrase(f.palabras)].every(hayTrazo)
        && (!params.regla || f.palabras.some((w) => huecosBuenos(w, params.regla).length));
      let largos = largosFrase(azar, n);
      if (params.regla) {   // con una regla, los largos que haya (de los que más hay a los que menos), repartidos
        const cuenta = new Map();
        for (const f of todasFrases().filter(filtro)) cuenta.set(f.n, (cuenta.get(f.n) || 0) + 1);
        const bolsa = [...cuenta].sort((a, b) => b[1] - a[1]); largos = [];
        while (largos.length < n && bolsa.some((b) => b[1] > 0)) for (const b of bolsa) if (b[1] > 0 && largos.length < n) { largos.push(b[0]); b[1]--; }
        if (largos.length < n) throw new Error(`«escritura.dictado» necesita más frases: con esa regla solo hay ${largos.length} y hacen falta ${n}. Prueba con palabras o con menos renglones.`);
        largos = azar.barajar(largos);
      }
      const fs = elegirFrases(azar, largos, { id: "escritura.dictado", filtro });
      lista = fs.map((f) => textoFrase(f.palabras));
    } else {
      const extra = { ...(params.letra && { conLetra: params.letra }), ...(params.regla === "aba" && { cat: ["o"] }) };
      const ok = (e) => [...e.p].every(hayTrazo) && (!params.regla || huecosBuenos(e.p, params.regla).length > 0);
      lista = elegirPalabras(azar, n, params.regla ? { ...params, tipo: "mixtas" } : params, params.regla ? [2, 3, 4, 1, 5] : [2, 3, 1, 2], { extra, ok, id: "escritura.dictado" }).map((x) => x.p);
    }
    return {
      enunciado: frases ? "Escucha y escribe las frases que dicta tu maestra.\nEmpieza con mayúscula y acaba con punto." : "Escucha y escribe las palabras que dicta tu maestra.",
      ejercicios: lista.map((t, i) => ({ datos: { numero: i + 1, modo: frases ? "frases" : "palabras" }, solucion: { huecos: [t] } })),
    };
  },
  dibujar(p, act) {
    const ctx = contexto(p, act), { c, paso, x0, x1 } = ctx, es = act.ejercicios, n = es.length;
    const hueco = Math.max(0, Math.min((ctx.alto - n * paso - 2 * c) / n, p.mm(6)));
    const xr = x0 + p.mm(9);
    let y = ctx.yTop;
    es.forEach((e) => p.ejercicio(e.id, () => {
      const { bases } = renglones(p, xr, x1, y, 1, { mm: ctx.mm });
      p.text(x0, bases[0], String(e.datos.numero), 1.3 * c, { f: "PB", gris: 0.3 });
      if (p.solucion) {
        const t = e.solucion.huecos[0], fs = ajusta(p, (q) => p.ancho(t, "PB", q), x1 - xr - c, 1.3 * c, 8);
        p.text(xr + 0.6 * c, bases[0] + 0.2 * c, t, fs, { f: "PB", gris: COLOR_SOLUCION });
      }
      y -= paso + hueco;
    }));
  },
});
