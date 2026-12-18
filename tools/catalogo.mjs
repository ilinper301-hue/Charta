// Obtener las cifras de la versión actual sin mantener recuentos en la documentación.
import { CATALOGO } from "../src/nucleo/catalogo.js";
import { listaTipos } from "../src/tipos/index.js";
import { cursos, materias, bloques, modelos } from "../src/ui/navegacion.js";

console.log(`${CATALOGO.modelos.length} modelos en el catálogo · ${listaTipos().length} tipos registrados`);
for (const curso of cursos()) {
  for (const materia of materias(curso.id)) {
    const ids = bloques(curso.id, materia.id).flatMap(b =>
      modelos(curso.id, materia.id, b.id, "completa").map(m => m.id));
    console.log(`${curso.nombre} · ${materia.nombre} · ${new Set(ids).size} modelos`);
  }
}
