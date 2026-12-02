// Charta · diálogos de Lengua 3.º (lote 6; LENGUA_3.md, bloque 6): orto.dialogo. Inventados y hechos a mano.
// Cada línea: «N|…» (el narrador), «A|…» (habla el personaje A) o «B|…» (habla el personaje B). {A} y {B} se sustituyen por dos nombres propios del banco de _orto.js.
// Reglas (las comprueba tests/inv/orto.js): de 8 a 10 líneas, 2 o 3 del narrador; los personajes se alternan (A y B, ignorando al narrador) y alguna línea llama al otro por su nombre,
// así que en «Rodear quién habla» solo cabe una solución; lo que dice cada uno lleva su mayúscula y sus signos ¿? ¡! y punto; sin género (nada de «contenta»): valen niñas y niños.
// Las intervenciones tienen como mucho 42 letras y las del narrador 44 (caben en una línea de la ficha).
import { NINOS, NINAS } from "./_orto.js";

const d = (t) => t.split("\n").map((s) => s.trim()).filter(Boolean).map((s) => ({ quien: s[0], texto: s.slice(2) }));

export const DIALOGOS = [
  d(`N|{A} y {B} salieron al patio en el recreo.
     A|¿Quieres jugar conmigo al pilla pilla?
     B|¡Claro que sí!
     N|{B} dejó la mochila en el banco.
     A|{B}, ¿te la quedas tú primero?
     B|Vale, pero cuenta hasta diez.
     A|¡Uno, dos, tres!
     N|Los dos echaron a correr.`),
  d(`N|{A} y {B} entraron en la biblioteca.
     A|Mira, {B}, aquí hay un libro de dinosaurios.
     B|¡Qué bien! Me encantan los dinosaurios.
     A|¿Lo leemos juntos en la mesa?
     B|Sí, pero hablemos en voz baja.
     N|{A} abrió el libro con cuidado.
     A|Este se llama tiranosaurio.
     B|¡Qué dientes tan grandes!
     N|Los dos se rieron en silencio.`),
  d(`N|Hoy es el cumpleaños de {B}.
     A|¡Feliz cumpleaños, {B}!
     B|¡Gracias, {A}! ¿Quieres un trozo de tarta?
     A|Sí, por favor. ¡Qué buena pinta tiene!
     B|La hizo mi abuela de chocolate.
     A|Y yo te he traído un regalo.
     N|{A} le dio un paquete de papel azul.
     B|¡Qué sorpresa! ¿Qué es?
     A|Ábrelo y lo verás.
     N|{B} rompió el papel con muchas ganas.`),
  d(`N|{A} y {B} fueron a la tienda de la esquina.
     B|{A}, ¿qué tenemos que comprar?
     A|Mi madre quiere pan y un litro de leche.
     B|Yo también necesito un cuaderno.
     A|Pues los cuadernos están al fondo.
     N|{B} cogió un cuaderno de color verde.
     B|Este me gusta mucho. ¿Cuánto cuesta?
     A|Mira la etiqueta. Cuesta dos euros.
     N|Los dos pagaron y volvieron a casa.`),
  d(`N|La clase fue de excursión a la sierra.
     A|¡Mira, {B}! Hay un río muy cerca.
     B|¿Podemos mojarnos los pies?
     A|Pregunta primero a la maestra.
     N|{B} levantó la mano.
     B|Seño, ¿podemos acercarnos al río?
     A|Seguro que dice que sí, pero con cuidado.
     B|¡Qué agua tan fría!
     N|Los dos se rieron mucho.`),
  d(`N|Llovía mucho a la salida del colegio.
     B|¡Qué lluvia, {A}! Yo no tengo paraguas.
     A|No pasa nada. Yo tengo uno grande.
     B|¿Puedo ir debajo contigo?
     A|Claro, ven a mi lado.
     N|{B} se metió bajo el paraguas.
     B|Gracias, {A}. ¡Eres un sol!
     A|De nada. ¡Corramos, que ya llegamos!
     N|Los dos cruzaron la calle corriendo.`),
  d(`N|{A} visitó a {B} para conocer a su perro.
     A|¿Cómo se llama tu perro, {B}?
     B|Se llama Toby y le encanta jugar.
     A|¿Puedo darle de comer?
     B|Sí, pero solo un poquito de pienso.
     N|{A} llenó el cuenco con cuidado.
     A|¡Mira cómo mueve la cola!
     B|Está muy contento contigo.
     N|El perro saltó a los brazos de {A}.`),
  d(`N|{A} y {B} jugaban al fútbol en el parque.
     B|¡Pásame la pelota, {A}!
     A|¡Allá va! ¡Corre!
     B|¡Gol! ¡He metido un gol!
     A|¡Qué bien jugamos hoy!
     N|De repente, la pelota rodó a la calle.
     B|Yo voy a buscarla. Tú espera aquí.
     A|Ten cuidado con los coches, {B}.
     N|{B} volvió enseguida con la pelota.`),
  d(`N|En plástica, {A} y {B} pintaban un mural.
     A|¿Qué color usamos para el cielo?
     B|Yo pondría azul claro, {A}.
     A|¡Buena idea! ¿Me pasas el pincel?
     B|Toma, y no mojes demasiado.
     N|{A} empezó a pintar las nubes.
     A|¡Uy! Ya me he manchado la mano.
     B|No importa, se quita con agua.
     N|Al final, el mural quedó precioso.`),
  d(`N|{A} fue a casa de {B} a hacer los deberes.
     B|Pasa, {A}. Mi cuarto está al fondo.
     A|¡Qué bonito es! ¿Tienes muchos libros?
     B|Sí, me gusta mucho leer.
     A|A mí también. ¿Empezamos por las mates?
     N|{B} sacó el cuaderno de la mochila.
     B|Primero hay que hacer las sumas.
     A|Me parece bien. Yo las hago rápido.
     N|Pronto terminaron todos los deberes.`),
  d(`N|{A} y {B} visitaron el zoo con su familia.
     A|¡Mira, {B}! Ese elefante es enorme.
     B|¿Crees que se enfada si le gritamos?
     A|No, pero es mejor no asustarlo.
     B|Vamos a ver los monos.
     N|Los monos saltaban de rama en rama.
     A|¡Qué graciosos son! Los miraría todo el día.
     B|Mi animal preferido es la jirafa.
     N|{A} sacó una foto de las jirafas.`),
  d(`N|{A} y {B} hicieron galletas en la cocina.
     B|¿Cuántos huevos echamos, {A}?
     A|La receta dice que dos.
     B|Yo los rompo. Tú mezcla la harina.
     A|¡Qué bien huele la masa!
     N|{B} metió la bandeja en el horno.
     B|Ya solo falta esperar diez minutos.
     A|¡Qué ganas de probarlas!
     N|Las galletas salieron doradas y crujientes.`),
  d(`N|{A} y {B} construían un castillo en la playa.
     A|{B}, trae agua del mar con el cubo.
     B|Ahora voy. ¡Está muy lejos!
     A|Date prisa, que viene la ola.
     B|¡Ya estoy aquí! ¿Dónde echo el agua?
     N|{A} señaló el foso del castillo.
     A|Aquí, en el foso. Así será un río.
     B|¡Qué castillo tan alto!
     N|Entonces llegó una ola y se lo llevó.`),
  d(`N|{A} llamó por teléfono a {B}.
     A|Hola, {B}. ¿Qué haces esta tarde?
     B|Estoy haciendo un dibujo. ¿Y tú?
     A|Voy al parque con mi hermano.
     B|¿Puedo ir con vosotros?
     N|{A} pensó un momento.
     A|¡Claro! Nos vemos a las cinco.
     B|¡Genial! Llevo mi balón.
     N|Los dos colgaron muy contentos.`),
];

/** Dos nombres propios distintos (niña o niño) para {A} y {B}. */
export function nombresDialogo(azar) {
  const [a, b] = azar.muestra([...NINAS, ...NINOS], 2);
  return [a.n, b.n];
}
/** El diálogo con los nombres puestos: [{ quien: "N" | "A" | "B", texto }]. */
export const poner = (dialogo, [a, b]) => dialogo.map((l) => ({ quien: l.quien, texto: l.texto.replaceAll("{A}", a).replaceAll("{B}", b) }));
