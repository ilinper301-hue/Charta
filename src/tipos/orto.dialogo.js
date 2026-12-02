// orto.dialogo · La raya del diálogo (Lengua 3.º, lote 6; LENGUA_3.md, bloque 6; solo 3.º y solo página completa).
// datos:    { tarea: "raya" | "quien", nombres: ["Ana", "Luis"], lineas: [{ texto, habla: 0 | 1 | null }] }   habla = quién dice la línea (índice en `nombres`) o null si es el narrador.
//   «raya»  las intervenciones van SIN raya y cada línea empieza con una caja gris pequeña (también las del narrador).
//   «quien» las intervenciones llevan ya la raya («—¿Quieres jugar?») y a la derecha van los dos nombres para rodear el que habla (el narrador no lleva nombres).
// solucion: «raya»  { huecos: ["", "—", "—", "", …] }   una respuesta por línea: «—» si habla un personaje y la caja vacía (sin nada) si es el narrador
//           «quien» { huecos: [], rodea: [0, 1, 0, …] }   el nombre que se rodea en cada intervención, en orden (el narrador no cuenta)
// Reglas: los diálogos de _dialogos.js (14, inventados, de 8 a 10 líneas con 2 o 3 del narrador); los personajes se alternan y alguna línea llama al otro por su nombre, así que solo hay una manera de repartirlas.
//   Los nombres son dos nombres propios distintos de NINOS/NINAS (_orto.js).
// Opciones: tarea (poner la raya / rodear quién habla). Solo una actividad por página (un diálogo).
import { registrar } from "../nucleo/tipos.js";
import { TOP } from "../render/papel.js";
import { rodear } from "../lengua/dibujo.js";
import { ajusta } from "./_lengua.js";
import { DIALOGOS, nombresDialogo, poner } from "./_dialogos.js";

export const RAYA = "—";
const GRIS_ROTULO = 0.5;

export default registrar({
  id: "orto.dialogo",
  version: 1,
  generar(params, azar) {
    const quien = params.tarea === "quien", nombres = nombresDialogo(azar), lineas = poner(azar.elegir(DIALOGOS), nombres);
    const habla = (l) => (l.quien === "N" ? null : l.quien === "A" ? 0 : 1);
    return {
      enunciado: quien ? "Rodea el nombre de quién habla\nen cada línea." : "Escribe la raya (—) donde habla un personaje.\nDeja la caja vacía si es el narrador.",
      ejercicios: [{
        datos: { tarea: quien ? "quien" : "raya", nombres, lineas: lineas.map((l) => ({ texto: l.texto, habla: habla(l) })) },
        solucion: quien ? { huecos: [], rodea: lineas.filter((l) => l.quien !== "N").map((l) => habla(l)) } : { huecos: lineas.map((l) => (l.quien === "N" ? "" : RAYA)) },
      }],
    };
  },
  dibujar(p, act) {
    const e = act.ejercicios[0], d = e.datos, quien = d.tarea === "quien", L = d.lineas.length;
    const { cel, cw, ch } = p.rejilla(TOP, 1, 1), [x, y] = cel[0];
    p.ejercicio(e.id, () => {
      p.marco(x, y, cw, ch, 0);
      const rh = Math.min(ch / (L + 0.5), 88), y0 = y + ch - (ch - rh * L) / 2;   // alto de cada línea; el bloque va centrado en la tarjeta
      const bs = Math.min(rh * 0.6, 44), xt = x + 16 + (quien ? 0 : bs + 12);
      const zonaNombres = quien ? 184 : 0;
      const textos = d.lineas.map((l) => (quien && l.habla !== null ? RAYA + l.texto : l.texto));
      const fs = Math.min(26, rh * 0.4, ...textos.map((t, i) => ajusta(p, (q) => p.ancho(t, "PB", q) * 1.04, x + cw - 14 - (d.lineas[i].habla !== null ? zonaNombres : 0) - xt, 26, 12)));
      let hueco = 0;
      d.lineas.forEach((l, i) => {
        const cy = y0 - rh * (i + 0.5);
        if (!quien) p.caja(x + 16, cy - bs / 2, bs, bs, null, bs * 0.7, e.solucion.huecos[hueco++]);
        p.text(xt, cy - fs * 0.35, textos[i], fs, { f: "PB" });
        if (quien && l.habla !== null) rodear(p, x + cw - 14 - zonaNombres, cy - rh / 2, zonaNombres, rh, d.nombres, [e.solucion.rodea[d.lineas.slice(0, i).filter((q) => q.habla !== null).length]], { fs: Math.min(fs, 16, rh * 0.32), gap: 10, tarjeta: true, relleno: 0.5 });
      });
    });
  },
});
