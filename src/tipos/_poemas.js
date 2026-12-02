// Charta · poemas de Lengua 3.º (lote 7; LENGUA_3.md, bloque 6): lectura.poema. Sin DOM.
// Dos clases:
//   · de autores en dominio público en España, publicados antes de 1929 (Machado, Lorca de «Canciones» 1927, Bécquer y Rubén Darío), con el nombre al pie;
//     un «(fragmento)» en el título si no va entero. Nada de autores protegidos (Gloria Fuertes, Juan Ramón Jiménez…).
//   · inventados para Charta (rima consonante, temas cercanos: el huerto, la lluvia, la mochila…), sin autor.
// Cada poema: { id, titulo, autor (null si es inventado), rima: "consonante" | "asonante", estrofas: [[versos]], elegir: [[pregunta, correcta, mala, mala]] (3), vf: [[verdadera, falsa]] (2) }.
// Las preguntas de contenido son literales (la respuesta está en el poema y las otras dos opciones no); las de forma (versos, estrofas, rima, autor) se hacen solas (lectura.poema.js).
import { rima, sinTildes } from "../lengua/reglas.js";

const est = (t) => t.trim().split(/\n\s*\n/).map((e) => e.split("\n").map((v) => v.trim()).filter(Boolean));

export const POEMAS = [
  // ---------------------------------------------------------------- de autores (dominio público)
  {
    id: "recuerdo", titulo: "Recuerdo infantil", autor: "Antonio Machado", rima: "consonante",
    estrofas: est(`Una tarde parda y fría
      de invierno. Los colegiales
      estudian. Monotonía
      de lluvia tras los cristales.

      Es la clase. En un cartel
      se representa a Caín
      fugitivo, y muerto Abel,
      junto a una mancha carmín.

      Con timbre sonoro y hueco
      truena el maestro, un anciano
      mal vestido, enjuto y seco,
      que lleva un libro en la mano.

      Y todo un coro infantil
      va cantando la lección:
      mil veces ciento, cien mil;
      mil veces mil, un millón.

      Una tarde parda y fría
      de invierno. Los colegiales
      estudian. Monotonía
      de la lluvia en los cristales.`),
    elegir: [["¿Cómo es la tarde?", "parda y fría", "clara y templada", "soleada y calurosa"], ["¿Qué hay tras los cristales?", "lluvia", "nieve", "niebla"], ["¿Qué lleva el maestro en la mano?", "un libro", "una regla", "una tiza"]],
    vf: [["Los colegiales estudian en clase.", "Los colegiales juegan en el patio."], ["El maestro es un anciano.", "El maestro es un joven."]],
  },
  {
    id: "primavera", titulo: "La primavera besaba (fragmento)", autor: "Antonio Machado", rima: "consonante",
    estrofas: est(`La primavera besaba
      suavemente la arboleda,
      y el verde nuevo brotaba
      como una verde humareda.

      Las nubes iban pasando
      sobre el campo juvenil...
      Yo vi en las hojas temblando
      las frescas lluvias de abril.`),
    elegir: [["¿Qué besaba la primavera?", "la arboleda", "la montaña", "el río"], ["¿Cómo brotaba el verde nuevo?", "como una verde humareda", "como una ola del mar", "como una nube blanca"], ["¿De qué mes eran las lluvias?", "de abril", "de mayo", "de marzo"]],
    vf: [["Las nubes iban pasando sobre el campo.", "Las nubes estaban quietas sobre el campo."], ["La primavera besaba suavemente la arboleda.", "La primavera besaba con fuerza la arboleda."]],
  },
  {
    id: "caminante", titulo: "Proverbios y cantares, XXIX", autor: "Antonio Machado", rima: "asonante",
    estrofas: est(`Caminante, son tus huellas
      el camino y nada más;
      caminante, no hay camino,
      se hace camino al andar.
      Al andar se hace el camino,
      y al volver la vista atrás
      se ve la senda que nunca
      se ha de volver a pisar.
      Caminante, no hay camino
      sino estelas en la mar.`),
    elegir: [["¿Qué son las huellas del caminante?", "el camino", "la casa", "el río"], ["¿Cómo se hace el camino?", "al andar", "al dormir", "al cantar"], ["¿Qué hay en la mar?", "estelas", "barcos", "peces"]],
    vf: [["El poema habla de un caminante.", "El poema habla de un marinero."], ["Al volver la vista atrás se ve la senda.", "Al volver la vista atrás se ve el mar."]],
  },
  {
    id: "cancion-tonta", titulo: "Canción tonta", autor: "Federico García Lorca", rima: "asonante",
    estrofas: est(`Mamá.
      Yo quiero ser de plata.
      Hijo,
      tendrás mucho frío.

      Mamá.
      Yo quiero ser de agua.
      Hijo,
      tendrás mucho frío.

      Mamá.
      Bórdame en tu almohada.
      ¡Eso sí!
      ¡Ahora mismo!`),
    elegir: [["¿Quién habla con su mamá?", "el hijo", "el padre", "la abuela"], ["¿De qué quiere ser primero?", "de plata", "de oro", "de piedra"], ["¿Dónde quiere que lo borde su mamá?", "en su almohada", "en su pañuelo", "en su vestido"]],
    vf: [["La mamá dice que tendrá mucho frío.", "La mamá dice que tendrá mucho calor."], ["El hijo quiere ser de agua.", "El hijo quiere ser de fuego."]],
  },
  {
    id: "lagarto", titulo: "El lagarto está llorando", autor: "Federico García Lorca", rima: "asonante",
    estrofas: est(`El lagarto está llorando.
      La lagarta está llorando.

      El lagarto y la lagarta
      con delantalitos blancos.

      Han perdido sin querer
      su anillo de desposados.

      ¡Ay, su anillito de plomo,
      ay, su anillito plomado!

      Un cielo grande y sin gente
      monta en su globo a los pájaros.

      El sol, capitán redondo,
      lleva un chaleco de raso.

      ¡Miradlos qué viejos son!
      ¡Qué viejos son los lagartos!

      ¡Ay, cómo lloran y lloran,
      ¡ay!, ¡ay!, cómo están llorando!`),
    elegir: [["¿Qué han perdido los lagartos?", "su anillo", "su sombrero", "su casa"], ["¿Cómo son los delantalitos?", "blancos", "negros", "verdes"], ["¿Qué lleva el sol?", "un chaleco de raso", "un sombrero de paja", "una capa de lana"]],
    vf: [["El anillo es de plomo.", "El anillo es de oro."], ["Los lagartos son viejos.", "Los lagartos son jóvenes."]],
  },
  {
    id: "rima7", titulo: "Rima VII", autor: "Gustavo Adolfo Bécquer", rima: "asonante",
    estrofas: est(`Del salón en el ángulo oscuro,
      de su dueña tal vez olvidada,
      silenciosa y cubierta de polvo,
      veíase el arpa.

      ¡Cuánta nota dormía en sus cuerdas,
      como el pájaro duerme en las ramas,
      esperando la mano de nieve
      que sabe arrancarlas!

      ¡Ay!, pensé; ¡cuántas veces el genio
      así duerme en el fondo del alma,
      y una voz como Lázaro espera
      que le diga «Levántate y anda»!`),
    elegir: [["¿Dónde estaba el arpa?", "en el salón", "en el jardín", "en la cocina"], ["¿Cómo estaba el arpa?", "cubierta de polvo", "llena de flores", "rota en pedazos"], ["¿Dónde duerme el pájaro?", "en las ramas", "en el nido", "en el tejado"]],
    vf: [["El arpa estaba silenciosa.", "El arpa sonaba muy fuerte."], ["Las notas dormían en las cuerdas.", "Las notas dormían en el salón."]],
  },
  {
    id: "margarita", titulo: "A Margarita Debayle (fragmento)", autor: "Rubén Darío", rima: "consonante",
    estrofas: est(`Margarita, está linda la mar,
      y el viento
      lleva esencia sutil de azahar;
      yo siento
      en el alma una alondra cantar:
      tu acento.
      Margarita, te voy a contar
      un cuento.

      Este era un rey que tenía
      un palacio de diamantes,
      una tienda hecha del día
      y un rebaño de elefantes,

      un kiosco de malaquita,
      un gran manto de tisú,
      y una gentil princesita,
      tan bonita,
      Margarita,
      tan bonita como tú.`),
    elegir: [["¿Cómo está la mar?", "linda", "oscura", "enfadada"], ["¿De qué era el palacio del rey?", "de diamantes", "de oro", "de cristal"], ["¿De qué era el rebaño del rey?", "de elefantes", "de ovejas", "de caballos"]],
    vf: [["El poeta le va a contar un cuento a Margarita.", "Margarita le va a contar un cuento al poeta."], ["La princesita era tan bonita como Margarita.", "La princesita era más alta que Margarita."]],
  },
  // ---------------------------------------------------------------- inventados para Charta
  {
    id: "caracol", titulo: "El caracol", autor: null, rima: "consonante",
    estrofas: est(`Por el muro del jardín
      sube despacio un caracol,
      lleva su casa a cuestas
      y se esconde si hay sol.

      Cuando llueve por la tarde
      saca los cuernos a pasear,
      deja un camino de plata
      que brilla como el mar.

      Nadie le mete prisa,
      nadie le dice «¡corre!»,
      y llega siempre a su hora
      a lo alto de la torre.`),
    elegir: [["¿Por dónde sube el caracol?", "por el muro del jardín", "por el tronco del pino", "por la reja de la ventana"], ["¿Qué lleva a cuestas?", "su casa", "una hoja", "una piedra"], ["¿Cuándo saca los cuernos?", "cuando llueve", "cuando hace frío", "por la noche"]],
    vf: [["El caracol deja un camino de plata.", "El caracol deja un camino de oro."], ["El caracol se esconde si hay sol.", "El caracol sale a pasear si hay sol."]],
  },
  {
    id: "luna-pozo", titulo: "La luna en el pozo", autor: null, rima: "consonante",
    estrofas: est(`Esta noche la luna
      se ha caído en el pozo,
      la ha visto Juan el pastor
      y ha dado un salto de gozo.

      Ha bajado un cubo viejo
      con una cuerda de lino,
      pero la luna, traviesa,
      ya se ha vuelto a su camino.

      Mañana por la mañana
      la buscará en el cielo,
      y estará allí, muy blanca,
      jugando con su pañuelo.`),
    elegir: [["¿Dónde se ha caído la luna?", "en el pozo", "en el río", "en el tejado"], ["¿Quién ha visto la luna?", "Juan el pastor", "la abuela", "el gato"], ["¿De qué es la cuerda?", "de lino", "de lana", "de plástico"]],
    vf: [["Juan ha bajado un cubo viejo.", "Juan ha bajado un cubo nuevo."], ["Mañana la luna estará en el cielo.", "Mañana la luna estará en el pozo."]],
  },
  {
    id: "mochila", titulo: "Mi mochila", autor: null, rima: "consonante",
    estrofas: est(`Mi mochila es de colores
      y va conmigo a la escuela;
      lleva un libro de cuentos
      y la merienda de la abuela.

      Tiene un bolsillo pequeño
      donde guardo mi tesoro:
      una concha de la playa
      y un botón de color oro.

      Cuando llego por la tarde
      la cuelgo junto a la puerta,
      y allí se queda dormida
      hasta que el sol la despierta.`),
    elegir: [["¿Adónde va la mochila?", "a la escuela", "al parque", "al mercado"], ["¿Qué hay en el bolsillo pequeño?", "una concha y un botón", "un lápiz y una goma", "una llave y una moneda"], ["¿Dónde se cuelga la mochila?", "junto a la puerta", "en la silla", "en la ventana"]],
    vf: [["La mochila lleva un libro de cuentos.", "La mochila lleva un libro de dibujos."], ["La merienda es de la abuela.", "La merienda es del abuelo."]],
  },
  {
    id: "viento", titulo: "El viento", autor: null, rima: "consonante",
    estrofas: est(`El viento sopla en la sierra,
      silba por el olivar,
      mueve las ramas del pino
      y se marcha hacia el mar.

      Se lleva las hojas secas,
      juega con mi cometa,
      despeina a los girasoles
      y empuja mi bicicleta.

      Por la noche, ya cansado,
      se esconde detrás del monte,
      y duerme sin hacer ruido
      al otro lado del horizonte.`),
    elegir: [["¿Dónde sopla el viento?", "en la sierra", "en el patio", "en la playa"], ["¿Qué mueve el viento?", "las ramas del pino", "las olas del río", "las nubes grises"], ["¿Dónde se esconde por la noche?", "detrás del monte", "debajo del puente", "dentro de la casa"]],
    vf: [["El viento juega con mi cometa.", "El viento juega con mi pelota."], ["El viento despeina a los girasoles.", "El viento despeina a las amapolas."]],
  },
  {
    id: "gata", titulo: "La gata Mora", autor: null, rima: "consonante",
    estrofas: est(`Mi gata se llama Mora
      y es negra como el carbón,
      duerme toda la mañana
      encima del sillón.

      Por la tarde sale al patio
      a perseguir mariposas,
      pero nunca atrapa una
      y se enfada con las rosas.

      Por la noche, en el tejado,
      le maúlla a la luna llena,
      y baja corriendo a casa
      cuando ya huele la cena.`),
    elegir: [["¿De qué color es Mora?", "negra", "blanca", "gris"], ["¿Dónde duerme por la mañana?", "encima del sillón", "debajo de la mesa", "dentro de una caja"], ["¿Qué persigue por la tarde?", "mariposas", "ratones", "pájaros"]],
    vf: [["Mora le maúlla a la luna.", "Mora le maúlla al perro."], ["Mora nunca atrapa una mariposa.", "Mora atrapa muchas mariposas."]],
  },
  {
    id: "huerto", titulo: "El huerto del abuelo", autor: null, rima: "consonante",
    estrofas: est(`En el huerto del abuelo
      crecen tomates y habas,
      lechugas como sombreros
      y caracoles con babas.

      El abuelo se levanta
      antes de que salga el sol,
      riega las plantas despacio
      y me regala una col.

      Yo le ayudo los domingos
      a coger las fresas rojas,
      y volvemos con la cesta
      tapada con unas hojas.`),
    elegir: [["¿Qué crece en el huerto?", "tomates y habas", "naranjas y limones", "patatas y cebollas"], ["¿Cuándo se levanta el abuelo?", "antes de que salga el sol", "a la hora de comer", "cuando sale la luna"], ["¿Qué cogen los domingos?", "fresas rojas", "manzanas verdes", "uvas negras"]],
    vf: [["El abuelo me regala una col.", "El abuelo me regala una lechuga."], ["Las lechugas son como sombreros.", "Las calabazas son como sombreros."]],
  },
  {
    id: "reloj", titulo: "El reloj de la cocina", autor: null, rima: "consonante",
    estrofas: est(`El reloj de la cocina
      nunca deja de contar:
      tic, tac, por la mañana,
      tic, tac, hora de cenar.

      Cuando espero la merienda
      va despacio, sin motor,
      y cuando juego en el parque
      corre más que un corredor.

      Mi abuela dice que el tiempo
      es como el agua clara:
      se escapa entre los dedos
      y nunca, nunca se para.`),
    elegir: [["¿Dónde está el reloj?", "en la cocina", "en el salón", "en el colegio"], ["¿Cómo va el reloj cuando espero la merienda?", "despacio", "muy deprisa", "hacia atrás"], ["¿Con qué compara la abuela el tiempo?", "con el agua clara", "con el viento", "con un pájaro"]],
    vf: [["El reloj nunca deja de contar.", "El reloj se para por la noche."], ["En el parque, el reloj corre mucho.", "En el parque, el reloj va despacio."]],
  },
  {
    id: "lluvia", titulo: "La lluvia", autor: null, rima: "consonante",
    estrofas: est(`Repiquetea la lluvia
      en los cristales del salón,
      y las gotas hacen carreras
      que gana la del rincón.

      Los caracoles se asoman,
      cantan las ranas del río,
      y yo miro desde casa
      con un poco de frío.

      Cuando por fin sale el sol
      y el cielo se pone azul,
      salgo a saltar en los charcos
      con mi amigo Raúl.`),
    elegir: [["¿Dónde repiquetea la lluvia?", "en los cristales del salón", "en el tejado de la escuela", "en el paraguas de mamá"], ["¿Qué gota gana la carrera?", "la del rincón", "la más grande", "la más pequeña"], ["¿Qué hacen las ranas del río?", "cantan", "duermen", "nadan"]],
    vf: [["Los caracoles se asoman.", "Los caracoles se esconden."], ["Salgo a saltar en los charcos con Raúl.", "Salgo a saltar en los charcos con Pablo."]],
  },
];

/** Autores del banco (para las opciones de «¿Quién escribió el poema?»): todos en dominio público. */
export const AUTORES = ["Antonio Machado", "Federico García Lorca", "Gustavo Adolfo Bécquer", "Rubén Darío", "Rosalía de Castro"];
/** Palabras que van con mayúscula aunque no empiecen el verso. */
const PROPIOS = new Set(["margarita", "lázaro", "raúl", "abel", "caín", "juan", "mora"]);

/** Última palabra de un verso, sin signos, en minúscula (salvo los nombres propios). */
export function finalDe(verso) {
  const w = (verso.match(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g) || []).at(-1) || "";
  const b = w.toLowerCase();
  return PROPIOS.has(b) ? b[0].toUpperCase() + b.slice(1) : b;
}

/** Rima de una palabra: «consonante» (desde la vocal tónica: plata → ata) o «asonante» (solo vocales; en la esdrújula, la tónica y la última; sin las débiles de los diptongos: agua → aa). */
export function rimaDe(palabra, modo) {
  const r = rima(palabra.toLowerCase());
  if (modo === "consonante") return r;
  const cs = [...r], v = [];
  cs.forEach((c, i) => {
    if (!"aeiou".includes(c)) return;
    const debil = (c === "i" || c === "u") && i > 0 && ("aeiou".includes(cs[i - 1] ?? "") || "aeiou".includes(cs[i + 1] ?? ""));
    const tras = c === "u" && i > 0 && "qg".includes(cs[i - 1]) && "ei".includes(cs[i + 1] ?? "");   // «que», «gui»: la u no suena
    if (!debil && !tras) v.push(c);
  });
  return v.length > 1 ? v[0] + v.at(-1) : v.join("");
}
/** ¿Riman a y b? (palabras distintas con la misma rima en ese modo). */
export const rimanEn = (a, b, modo) => sinTildes(a.toLowerCase()) !== sinTildes(b.toLowerCase()) && rimaDe(a, modo) === rimaDe(b, modo);
/** Riman de alguna manera (consonante o asonante): para que las opciones malas no rimen ni de lejos. */
export const rimanAlgo = (a, b) => rimanEn(a, b, "consonante") || rimanEn(a, b, "asonante");

export const versosDe = (poema) => poema.estrofas.flat();
