// Charta · escenas de teatro de Lengua 3.º (lote 7; LENGUA_3.md, bloque 6): lectura.teatro. Inventadas y hechas a mano (la de la liebre y la tortuga, con la fábula popular).
// Cada escena: { id, titulo, personajes: [3 nombres, en mayúsculas, como en el guion], lineas: «(acotación inicial)» y «PERSONAJE|(acotación) Lo que dice.», elegir: [[pregunta, correcta, mala, mala]] (3; la primera, «¿Dónde…?»), vf: [[verdadera, falsa]] (2) }.
// Reglas (tests/inv/lectura.js): 7 intervenciones y los tres personajes hablan; acotaciones entre paréntesis con mayúscula y punto; las respuestas de elegir salen en la escena y las otras opciones no.
const esc = (t) => t.trim().split("\n").map((s) => s.trim()).filter(Boolean).map((s) => (s.startsWith("(") ? { quien: null, texto: s } : { quien: s.slice(0, s.indexOf("|")), texto: s.slice(s.indexOf("|") + 1) }));

export const ESCENAS = [
  {
    id: "regalo", titulo: "El regalo de la abuela", personajes: ["LUCÍA", "PABLO", "LA ABUELA"],
    lineas: esc(`(Un salón. Lucía y Pablo esconden una caja detrás del sofá.)
      LUCÍA|(En voz baja.) ¡Que viene la abuela!
      PABLO|Escóndela bien, que no la vea.
      LA ABUELA|(Entra con las gafas en la mano.) ¿Qué hacéis tan callados?
      LUCÍA|Nada, abuela. Estamos leyendo.
      LA ABUELA|(Sonríe.) ¿Leyendo sin libro?
      PABLO|(Saca la caja.) ¡Sorpresa! ¡Feliz cumpleaños!
      LA ABUELA|(Abre la caja y se ríe.) ¡Unas gafas nuevas! ¡Qué buena idea!`),
    elegir: [["¿Dónde ocurre la escena?", "en un salón", "en la cocina", "en el colegio"], ["¿Dónde esconden la caja?", "detrás del sofá", "debajo de la mesa", "en el armario"], ["¿Qué hay dentro de la caja?", "unas gafas nuevas", "un pañuelo de seda", "un reloj de pulsera"]],
    vf: [["Es el cumpleaños de la abuela.", "Es el cumpleaños de Pablo."], ["La abuela entra con las gafas en la mano.", "La abuela entra con un libro en la mano."]],
  },
  {
    id: "perro", titulo: "El perro perdido", personajes: ["MARCOS", "SARA", "EL GUARDA"],
    lineas: esc(`(Un parque por la tarde. Marcos busca debajo de los bancos.)
      MARCOS|(Muy preocupado.) ¡Toby! ¡Toby! ¿Dónde estás?
      SARA|(Se acerca corriendo.) ¿Qué te pasa, Marcos?
      MARCOS|Se me ha escapado el perro.
      SARA|¿Cómo es? Te ayudo a buscarlo.
      MARCOS|Es pequeño, marrón y lleva un collar azul.
      EL GUARDA|(Llega con un perro en brazos.) ¿Es este vuestro amigo?
      MARCOS|(Abraza al perro.) ¡Toby! ¡Muchas gracias!`),
    elegir: [["¿Dónde ocurre la escena?", "en un parque", "en una playa", "en una tienda"], ["¿Cómo se llama el perro?", "Toby", "Rufo", "Chispa"], ["¿De qué color es el collar?", "azul", "rojo", "verde"]],
    vf: [["El perro es pequeño y marrón.", "El perro es grande y negro."], ["Sara ayuda a Marcos.", "Sara se va a su casa."]],
  },
  {
    id: "ratones", titulo: "La cena de los ratones", personajes: ["RATÓN", "RATITA", "GATO"],
    lineas: esc(`(Una cocina de noche. Encima de la mesa hay un queso.)
      RATITA|(Asoma la nariz.) ¡Qué bien huele ese queso!
      RATÓN|Cuidado, que el gato duerme junto a la puerta.
      RATITA|(Sube a la mesa de puntillas.) No hagas ruido.
      GATO|(Abre un ojo.) Mmm... ¿Quién anda por ahí?
      RATÓN|(Muy bajito.) ¡No te muevas!
      GATO|(Bosteza y se da la vuelta.) Será el viento...
      RATITA|(Corta un trozo de queso.) ¡Vamos, a casa!`),
    elegir: [["¿Dónde ocurre la escena?", "en una cocina", "en un granero", "en un jardín"], ["¿Qué hay encima de la mesa?", "un queso", "un pastel", "una manzana"], ["¿Dónde duerme el gato?", "junto a la puerta", "en el sillón", "en el sótano"]],
    vf: [["El gato piensa que es el viento.", "El gato ve a los ratones."], ["La ratita sube a la mesa de puntillas.", "La ratita sube a la mesa dando saltos."]],
  },
  {
    id: "clase", titulo: "La golondrina", personajes: ["HUGO", "NURIA", "LA MAESTRA"],
    lineas: esc(`(Una clase. Hugo mira por la ventana. Nuria le da un codazo.)
      NURIA|(Bajito.) Hugo, la maestra te está mirando.
      HUGO|(Da un salto en la silla.) ¿Eh? ¿Qué pasa?
      LA MAESTRA|Hugo, ¿cuánto son siete por ocho?
      HUGO|(Se rasca la cabeza.) Pues... ¿cincuenta y seis?
      LA MAESTRA|(Sonríe.) ¡Muy bien! ¿Y qué mirabas por la ventana?
      HUGO|Una golondrina que hace su nido en el tejado.
      LA MAESTRA|Entonces mañana estudiaremos las golondrinas.`),
    elegir: [["¿Dónde ocurre la escena?", "en una clase", "en un parque", "en una biblioteca"], ["¿Qué mira Hugo por la ventana?", "una golondrina", "un avión", "la lluvia"], ["¿Cuánto son siete por ocho?", "cincuenta y seis", "cuarenta y dos", "sesenta y tres"]],
    vf: [["Nuria le avisa a Hugo.", "Nuria se ríe de Hugo."], ["Hugo contesta bien a la maestra.", "Hugo no sabe contestar a la maestra."]],
  },
  {
    id: "tesoro", titulo: "El tesoro de la playa", personajes: ["CARLA", "DIEGO", "EL ABUELO"],
    lineas: esc(`(Una playa. Carla y Diego cavan un agujero en la arena.)
      DIEGO|(Deja la pala.) ¡He tocado algo duro!
      CARLA|¡A lo mejor es un tesoro pirata!
      DIEGO|(Saca una caja oxidada.) Pesa mucho. Ábrela tú.
      CARLA|(Abre la caja despacio.) Hay... ¡botones y una carta!
      EL ABUELO|(Se acerca con una sombrilla.) ¡Mi caja de cuando era niño!
      DIEGO|¿Era tuya, abuelo?
      EL ABUELO|(Lee la carta y se ríe.) Sí. La enterré aquí hace muchos años.`),
    elegir: [["¿Dónde ocurre la escena?", "en una playa", "en un bosque", "en un jardín"], ["¿Qué hay dentro de la caja?", "botones y una carta", "monedas de oro", "conchas y piedras"], ["¿De quién era la caja?", "del abuelo", "de un pescador", "de la vecina"]],
    vf: [["Diego toca algo duro con la pala.", "Carla toca algo duro con la pala."], ["El abuelo lleva una sombrilla.", "El abuelo lleva un cubo."]],
  },
  {
    id: "girasol", titulo: "El girasol que habla", personajes: ["ELENA", "MATEO", "EL GIRASOL"],
    lineas: esc(`(Una terraza con macetas. Elena riega una maceta sin flores.)
      ELENA|(Triste.) Mi girasol no crece nada.
      MATEO|Quizá le falta sol. Aquí hay mucha sombra.
      ELENA|(Mueve la maceta junto a la barandilla.) ¿Así mejor?
      EL GIRASOL|(Estira sus hojas.) ¡Ah, qué calorcito!
      MATEO|(Se frota los ojos.) ¿Has oído eso?
      ELENA|Sí. ¡Mi girasol habla!
      EL GIRASOL|Y también tengo sed. ¡Más agua, por favor!`),
    elegir: [["¿Dónde ocurre la escena?", "en una terraza", "en un huerto", "en una clase"], ["¿Qué le falta al girasol, según Mateo?", "sol", "tierra", "abono"], ["¿Dónde pone Elena la maceta?", "junto a la barandilla", "dentro de casa", "debajo de un árbol"]],
    vf: [["El girasol tiene sed.", "El girasol tiene frío."], ["Mateo se frota los ojos.", "Mateo se tapa los oídos."]],
  },
  {
    id: "panaderia", titulo: "En la panadería", personajes: ["RAÚL", "LA MADRE", "EL PANADERO"],
    lineas: esc(`(Una panadería por la mañana. Huele a pan recién hecho.)
      EL PANADERO|¡Buenos días! ¿Qué os pongo?
      LA MADRE|Una barra de pan y cuatro magdalenas, por favor.
      RAÚL|(Señala el escaparate.) Mamá, ¿y una napolitana?
      LA MADRE|Hoy no, Raúl. Ya llevamos magdalenas.
      EL PANADERO|(Le guiña un ojo a Raúl.) Toma, esta te la regalo yo.
      RAÚL|(Muy contento.) ¡Gracias! ¡Es usted el mejor panadero!
      LA MADRE|(Paga y se ríe.) Venga, que llegamos tarde al colegio.`),
    elegir: [["¿Dónde ocurre la escena?", "en una panadería", "en un supermercado", "en una frutería"], ["¿Cuántas magdalenas compran?", "cuatro", "dos", "seis"], ["¿Qué le regala el panadero a Raúl?", "una napolitana", "un bollo", "una galleta"]],
    vf: [["Huele a pan recién hecho.", "Huele a café recién hecho."], ["La madre dice que llegan tarde al colegio.", "La madre dice que hoy no hay colegio."]],
  },
  {
    id: "tormenta", titulo: "La noche de la tormenta", personajes: ["JULIA", "LEO", "EL PADRE"],
    lineas: esc(`(Un dormitorio de noche. Fuera llueve mucho.)
      JULIA|(Se tapa con la manta.) ¡Ha sonado un trueno enorme!
      LEO|(Desde la otra cama.) Yo no tengo miedo... Un poquito solo.
      EL PADRE|(Entra con una linterna.) Se ha ido la luz. ¿Estáis bien?
      JULIA|Papá, ¿te quedas un rato con nosotros?
      EL PADRE|(Se sienta entre las dos camas.) Claro. ¿Os cuento un cuento?
      LEO|¡Sí! El del dragón que tenía hipo.
      EL PADRE|(Apaga la linterna.) Había una vez un dragón...`),
    elegir: [["¿Dónde ocurre la escena?", "en un dormitorio", "en una cocina", "en un coche"], ["¿Con qué entra el padre?", "con una linterna", "con una vela", "con un paraguas"], ["¿Qué cuento quiere Leo?", "el del dragón que tenía hipo", "el del lobo y los cerditos", "el de la princesa y el sapo"]],
    vf: [["Se ha ido la luz.", "La luz sigue encendida."], ["Fuera llueve mucho.", "Fuera hace sol."]],
  },
  {
    id: "partido", titulo: "El partido del recreo", personajes: ["PEPA", "DANIEL", "EL ÁRBITRO"],
    lineas: esc(`(El patio del colegio en el recreo. Juegan un partido de fútbol.)
      DANIEL|(Corre con el balón.) ¡Pepa, pásamela!
      PEPA|(Chuta muy fuerte.) ¡Allá va!
      EL ÁRBITRO|(Toca el silbato.) ¡Gol! ¡Uno a cero!
      DANIEL|¡Qué golazo, Pepa!
      PEPA|(Se tira al suelo de la risa.) ¡Ha entrado por la escuadra!
      EL ÁRBITRO|(Mira el reloj.) Se acabó el recreo. ¡Todos a clase!
      DANIEL|(Coge el balón.) Mañana jugamos la revancha.`),
    elegir: [["¿Dónde ocurre la escena?", "en el patio del colegio", "en un estadio", "en la playa"], ["¿Cómo va el partido?", "uno a cero", "dos a dos", "tres a uno"], ["¿Con qué avisa el árbitro?", "con el silbato", "con una campana", "con un altavoz"]],
    vf: [["Se acaba el recreo.", "El recreo acaba de empezar."], ["Daniel coge el balón.", "El árbitro coge el balón."]],
  },
  {
    id: "carrera", titulo: "La liebre y la tortuga", personajes: ["LA LIEBRE", "LA TORTUGA", "EL BÚHO"],
    lineas: esc(`(Un bosque. La liebre y la tortuga esperan en la línea de salida.)
      LA LIEBRE|(Se ríe.) ¿De verdad quieres echar una carrera conmigo?
      LA TORTUGA|Sí. Llegaré despacio, pero llegaré.
      EL BÚHO|(Desde una rama.) Preparadas... ¡Ya!
      LA LIEBRE|(Corre muy deprisa y se para.) Voy a dormir una siesta.
      LA TORTUGA|(Camina sin parar.) Paso a paso...
      EL BÚHO|(Abre mucho los ojos.) ¡La tortuga ha llegado a la meta!
      LA LIEBRE|(Se despierta de un salto.) ¡No puede ser!`),
    elegir: [["¿Dónde ocurre la escena?", "en un bosque", "en una granja", "en un río"], ["¿Desde dónde da la salida el búho?", "desde una rama", "desde una piedra", "desde el suelo"], ["¿Qué hace la liebre en mitad de la carrera?", "dormir una siesta", "comer zanahorias", "beber agua"]],
    vf: [["La tortuga llega a la meta.", "La liebre llega a la meta."], ["La tortuga camina sin parar.", "La tortuga se para a descansar."]],
  },
];

/** Lo que dice un personaje, sin las acotaciones: «(Sonríe.) ¡Muy bien!» → «¡Muy bien!». */
export const dice = (texto) => texto.replace(/\([^)]*\)\s*/g, "").trim();
/** La línea tal como se lee: «LUCÍA: (En voz baja.) ¡Que viene la abuela!» (la acotación inicial, sola). */
export const lineaTexto = (l) => (l.quien ? `${l.quien}: ${l.texto}` : l.texto);
