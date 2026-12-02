// Bancos de vocabulario de Lengua 3.º (lote 4; LENGUA_3.md): prefijos y sufijos, polisemia, frases hechas y refranes, campos semánticos.
// Todo hecho a mano; `tests/inv/palabra.js` comprueba que no se repiten palabras y que las reglas se cumplen. Solo se leen desde 3.º.
const lista = (t) => t.split(",").map((s) => s.trim());
const pares = (t) => lista(t).map((s) => s.split(">"));

/**
 * Prefijos y sufijos. AFIJOS[id] = { tipo: "pre" | "suf", items: [[forma, base, palabra], …] }; forma = el afijo tal como se ve («des-», «-ero»).
 * Prefijo: palabra = forma sin guion + base. Sufijo: palabra = base sin su última vocal (o sin la -r del infinitivo en -dor) + forma sin guion.
 * Una sola respuesta por hueco: cada (forma, base) da una sola palabra. Las bases y las palabras no se repiten dentro de un afijo (sí entre afijos: hacer → deshacer, rehacer).
 */
const pre = (forma, t) => pares(t).map(([b, p]) => [forma, b, p]);
const suf = (forma, t) => pares(t).map(([b, p]) => [forma, b, p]);
export const AFIJOS = {
  des: { tipo: "pre", items: pre("des-", "hacer>deshacer,armar>desarmar,atar>desatar,cubrir>descubrir,pegar>despegar,confiar>desconfiar,obedecer>desobedecer,ordenar>desordenar,aparecer>desaparecer,montar>desmontar,enchufar>desenchufar,congelar>descongelar,cargar>descargar,abrochar>desabrochar,peinar>despeinar,tapar>destapar,conocido>desconocido,contento>descontento,atento>desatento,calzar>descalzar,inflar>desinflar,enrollar>desenrollar,igual>desigual,leal>desleal") },
  in: { tipo: "pre", items: [
    ...pre("in-", "útil>inútil,capaz>incapaz,feliz>infeliz,seguro>inseguro,correcto>incorrecto,completo>incompleto,activo>inactivo,visible>invisible,justo>injusto,cómodo>incómodo,humano>inhumano,decente>indecente,sensible>insensible,estable>inestable,directo>indirecto,dependiente>independiente,eficaz>ineficaz,móvil>inmóvil,mortal>inmortal,formal>informal"),
    ...pre("im-", "posible>imposible,paciente>impaciente,perfecto>imperfecto,puro>impuro,probable>improbable,previsto>imprevisto,parcial>imparcial,propio>impropio,pensable>impensable,prudente>imprudente,puntual>impuntual,preciso>impreciso"),
  ] },
  re: { tipo: "pre", items: pre("re-", "hacer>rehacer,leer>releer,escribir>reescribir,pasar>repasar,cargar>recargar,llenar>rellenar,construir>reconstruir,unir>reunir,calentar>recalentar,pintar>repintar,doblar>redoblar,formar>reformar,mojar>remojar,cortar>recortar,coger>recoger,tocar>retocar,abrir>reabrir,aparecer>reaparecer,elegir>reelegir,iniciar>reiniciar,utilizar>reutilizar,ordenar>reordenar,organizar>reorganizar") },
  pre: { tipo: "pre", items: pre("pre-", "ver>prever,decir>predecir,historia>prehistoria,escolar>preescolar,calentar>precalentar,juicio>prejuicio,aviso>preaviso,estreno>preestreno,venta>preventa,natal>prenatal,cocinado>precocinado,fabricado>prefabricado,seleccionar>preseleccionar,sentir>presentir,adolescente>preadolescente,lavado>prelavado,ceder>preceder,juzgar>prejuzgar") },
  sub: { tipo: "pre", items: pre("sub-", "marino>submarino,suelo>subsuelo,título>subtítulo,rayar>subrayar,director>subdirector,campeón>subcampeón,conjunto>subconjunto,grupo>subgrupo,dividir>subdividir,tema>subtema,tropical>subtropical,acuático>subacuático,apartado>subapartado,urbano>suburbano,especie>subespecie,mundo>submundo") },
  ero: { tipo: "suf", items: [
    ...suf("-ero", "zapato>zapatero,leche>lechero,carta>cartero,joya>joyero,cocina>cocinero,pastel>pastelero,libro>librero,fruta>frutero,basura>basurero,ganado>ganadero,barba>barbero,jardín>jardinero,reloj>relojero"),
    ...suf("-era", "pan>panera,ensalada>ensaladera,sopa>sopera,huevo>huevera,carta>cartera,leche>lechera,cocina>cocinera,zapato>zapatera,pastel>pastelera,joya>joyera,fruta>frutera,libro>librera,jardín>jardinera"),
  ] },
  eria: { tipo: "suf", items: suf("-ería", "zapato>zapatería,libro>librería,fruta>frutería,papel>papelería,pastel>pastelería,joya>joyería,reloj>relojería,juguete>juguetería,perfume>perfumería,sastre>sastrería,helado>heladería,pizza>pizzería,leche>lechería,dulce>dulcería,pájaro>pajarería") },
  dor: { tipo: "suf", items: [
    ...suf("-dor", "jugar>jugador,nadar>nadador,trabajar>trabajador,ganar>ganador,soñar>soñador,vender>vendedor,correr>corredor,perder>perdedor,vencer>vencedor,cazar>cazador,pescar>pescador,patinar>patinador,luchar>luchador,pensar>pensador,bailar>bailador"),
    ...suf("-dora", "lavar>lavadora,secar>secadora,batir>batidora,aspirar>aspiradora,calcular>calculadora,grabar>grabadora,jugar>jugadora,correr>corredora,trabajar>trabajadora,cazar>cazadora,pescar>pescadora,patinar>patinadora,luchar>luchadora"),
  ] },
  oso: { tipo: "suf", items: [
    ...suf("-oso", "miedo>miedoso,peligro>peligroso,nube>nuboso,lluvia>lluvioso,gusto>gustoso,cariño>cariñoso,orgullo>orgulloso,ruido>ruidoso,mentira>mentiroso,fama>famoso,furia>furioso,maravilla>maravilloso,gracia>gracioso,cuidado>cuidadoso,lujo>lujoso,misterio>misterioso,milagro>milagroso"),
    ...suf("-osa", "pereza>perezosa,lluvia>lluviosa,nube>nubosa,cariño>cariñosa,ruido>ruidosa,rabia>rabiosa,mentira>mentirosa,fama>famosa,gracia>graciosa,maravilla>maravillosa,espacio>espaciosa,peligro>peligrosa,furia>furiosa"),
  ] },
  al: { tipo: "suf", items: suf("-al", "centro>central,fruta>frutal,música>musical,persona>personal,tradición>tradicional,socio>social,oficio>oficial,inicio>inicial,cultura>cultural,materia>material,espacio>espacial,ambiente>ambiental,oriente>oriental,provincia>provincial,continente>continental,comercio>comercial,especie>especial") },
};
/** Todos los afijos (lista de pares [id, tipo]) y los trozos que se confunden con un afijo del otro lado (se evitan al mezclar prefijos y sufijos). */
export const FORMAS_PRE = ["des", "in", "im", "re", "pre", "sub"];
export const FORMAS_SUF = ["ero", "era", "eria", "dor", "dora", "oso", "osa", "al"];

/** Polisemia: [palabra, [[significado, frase corta], …]]. Con 2 o 3 significados claros; la frase solo encaja con uno de ellos. */
export const POLISEMIA = [
  ["banco", [["asiento largo de un parque", "Me siento en el banco del parque."], ["sitio donde se guarda el dinero", "Mamá saca dinero en el banco."], ["grupo grande de peces", "Un banco de peces nada en el mar."]]],
  ["hoja", [["parte verde de un árbol", "Una hoja cae del árbol."], ["papel de un cuaderno", "Escribo en una hoja del cuaderno."], ["parte de un cuchillo que corta", "La hoja del cuchillo está afilada."]]],
  ["gato", [["animal que maúlla", "El gato duerme en el sofá."], ["aparato para subir el coche", "Con el gato se cambia la rueda."]]],
  ["vela", [["barra de cera que se enciende", "Soplo la vela de la tarta."], ["tela grande de un barco", "El barco tiene una vela blanca."]]],
  ["copa", [["vaso con pie", "Bebo zumo en una copa."], ["parte alta de un árbol", "El pájaro está en la copa del pino."], ["premio de una competición", "Nuestro equipo ganó la copa."]]],
  ["llave", [["sirve para abrir una puerta", "Abro la puerta con la llave."], ["sirve para abrir el agua", "Cierro la llave del agua."]]],
  ["pie", [["parte del cuerpo para andar", "Me duele el pie."], ["parte de abajo de algo", "Acampamos al pie de la montaña."]]],
  ["ratón", [["animal pequeño de cola larga", "El ratón come queso."], ["aparato del ordenador", "Muevo el ratón del ordenador."]]],
  ["sierra", [["herramienta para cortar madera", "El carpintero corta con una sierra."], ["conjunto de montañas", "Vamos de excursión a la sierra."]]],
  ["cola", [["parte de atrás de un animal", "El perro mueve la cola."], ["fila de personas que esperan", "Hay cola en la taquilla."], ["pegamento", "Pego el papel con cola."]]],
  ["plato", [["recipiente para comer", "Pongo la sopa en el plato."], ["comida preparada", "Mi plato favorito es la paella."]]],
  ["lengua", [["parte de la boca", "El médico me mira la lengua."], ["idioma", "El español es una lengua."]]],
  ["ala", [["parte del ave para volar", "El pájaro mueve el ala."], ["parte plana de un sombrero", "El sombrero tiene un ala ancha."]]],
  ["cabo", [["trozo de cuerda", "Ato el barco con un cabo."], ["punta de tierra en el mar", "El faro está en el cabo."]]],
  ["nota", [["sonido musical", "Toco una nota en el piano."], ["calificación", "Saqué buena nota en el examen."], ["mensaje corto", "Dejo una nota en la nevera."]]],
  ["tabla", [["pieza plana de madera", "Clavo una tabla en la pared."], ["lista de multiplicaciones", "Aprendo la tabla del tres."]]],
  ["mono", [["animal que trepa", "El mono come un plátano."], ["prenda de trabajo de una pieza", "El mecánico lleva un mono azul."], ["bonito", "¡Qué mono es tu gorrito!"]]],
  ["pico", [["boca de un ave", "El pájaro abre el pico."], ["punta de una montaña", "Subimos al pico más alto."], ["herramienta para cavar", "El obrero cava con el pico."]]],
  ["pila", [["aparato que da electricidad", "El mando necesita una pila."], ["montón de cosas", "Hay una pila de libros."], ["lavabo para fregar", "Lavo los platos en la pila."]]],
  ["tronco", [["parte gruesa de un árbol", "El leñador corta el tronco."], ["cuerpo sin cabeza ni miembros", "Giro el tronco a la derecha."]]],
  ["tapa", [["cubierta de un bote", "Cierro el bote con la tapa."], ["comida pequeña de un bar", "Pedimos una tapa de tortilla."]]],
  ["diente", [["pieza blanca de la boca", "Me lavo los dientes."], ["trozo de la cabeza del ajo", "Pelo un diente de ajo."]]],
  ["carta", [["papel que se envía", "Escribo una carta a mi abuela."], ["lista de comidas de un restaurante", "El camarero trae la carta."], ["cartulina de la baraja", "Saco una carta del mazo."]]],
  ["mina", [["lugar de donde se saca carbón", "Los mineros trabajan en la mina."], ["barra del lápiz que pinta", "Se rompió la mina del lápiz."]]],
  ["regla", [["sirve para medir y trazar rectas", "Trazo una raya con la regla."], ["norma que hay que cumplir", "Esa es una regla del juego."]]],
  ["pasta", [["comida como los macarrones", "Hoy comemos pasta con tomate."], ["crema para lavarse los dientes", "Pongo pasta en el cepillo."]]],
  ["estación", [["cada parte del año", "El verano es mi estación favorita."], ["lugar donde para el tren", "Esperamos el tren en la estación."]]],
  ["falda", [["prenda que cubre las piernas", "Lleva una falda roja."], ["parte baja de un monte", "La casa está en la falda del monte."]]],
  ["ojo", [["órgano de la vista", "Me entró una pestaña en el ojo."], ["agujero de la aguja", "El hilo no pasa por el ojo de la aguja."]]],
  ["red", [["malla para pescar", "El pescador tira la red."], ["internet", "Busco información en la red."]]],
  ["planta", [["ser vivo con raíces y hojas", "Riego la planta del salón."], ["cada piso de un edificio", "Vivo en la tercera planta."], ["parte de abajo del pie", "Me duele la planta del pie."]]],
  ["cuenta", [["operación de matemáticas", "Hago la cuenta con la calculadora."], ["bolita de un collar", "El collar tiene cuentas rojas."], ["lo que se paga en un restaurante", "Pedimos la cuenta al camarero."]]],
  ["ficha", [["pieza de un juego de mesa", "Muevo la ficha del parchís."], ["hoja con ejercicios", "La maestra reparte una ficha."]]],
  ["boca", [["parte de la cara para comer", "Abro la boca para comer."], ["entrada de un lugar", "La boca del metro está cerca."]]],
  ["pata", [["pierna de un animal", "El perro tiene cuatro patas."], ["pie de un mueble", "A la mesa se le rompió una pata."]]],
  ["mango", [["parte por donde se agarra", "Cojo la sartén por el mango."], ["fruta tropical", "El mango es una fruta dulce."]]],
  ["barra", [["pan alargado", "Compro una barra de pan."], ["mostrador de un bar", "Me siento en la barra del bar."]]],
  ["rosa", [["flor con espinas", "La rosa tiene espinas."], ["color entre el rojo y el blanco", "Mi camiseta es rosa."]]],
  ["lima", [["fruta parecida al limón", "Echo zumo de lima al agua."], ["herramienta para arreglar las uñas", "Me arreglo las uñas con la lima."]]],
  ["fuente", [["sitio de donde sale agua", "Bebo agua en la fuente de la plaza."], ["plato grande para servir", "Pongo la ensalada en una fuente."]]],
  ["pluma", [["pelo suave de un ave", "El pájaro pierde una pluma."], ["sirve para escribir con tinta", "Escribo con una pluma."]]],
];

/** Frases hechas («f») y refranes («r»): [frase, significado, tipo, grupo]. De un mismo grupo (significados casi iguales) sale como mucho una en la ficha. */
const H = (tipo, t) => t.split("\n").filter(Boolean).map((l) => { const [a, b, g] = l.split("|").map((s) => s.trim()); return [a, b, tipo, g || null]; });
export const HECHAS = [
  ...H("f", `
estar en las nubes|estar distraído|dist
tirar la toalla|rendirse|rend
ser pan comido|ser muy fácil|fac
echar una mano|ayudar|ayu
arrimar el hombro|trabajar con los demás en lo mismo|ayu
meter la pata|equivocarse|equi
costar un ojo de la cara|ser muy caro|caro
no tener pelos en la lengua|decir lo que se piensa|hab
ponerse las pilas|esforzarse con muchas ganas|esf
hacer la vista gorda|fingir que no se ve algo|ign
dar en el clavo|acertar|acert
estar hecho polvo|estar muy cansado|cans
ser uña y carne|ser muy amigos|amis
hacer buenas migas|llevarse bien|amis
tener mala pata|tener mala suerte|suer
dormir como un lirón|dormir muy bien|dorm
no pegar ojo|no poder dormir|dorm
llover a cántaros|llover muchísimo|llov
perder los papeles|enfadarse mucho|enf
quedarse de piedra|quedarse muy sorprendido|sorp
estar sin blanca|no tener dinero|din
hablar por los codos|hablar mucho|hab
tomar el pelo|gastar una broma o burlarse|burla
andarse por las ramas|no ir al grano|ram
romper el hielo|empezar a hablar con alguien|hielo
estar como una cabra|estar un poco loco|loco
ser un lince|ser muy listo|listo
tener manos de mantequilla|dejar caer las cosas|caer
estar en el séptimo cielo|estar muy feliz|feliz
ver todo de color de rosa|ser muy optimista|opt
hacer castillos en el aire|soñar con cosas imposibles|imp
pedir la luna|pedir algo imposible|imp
ahogarse en un vaso de agua|agobiarse por muy poco|agob
tener la mosca detrás de la oreja|sospechar|sosp
cantar las cuarenta|regañar a alguien|reg
tener paciencia de santo|tener mucha paciencia|pac
pasarlo en grande|divertirse mucho|feliz
quemarse las pestañas|estudiar mucho|esf
dejar plantado|no ir a una cita|plant
echar de menos|sentir que alguien nos falta|menos
llevarse como el perro y el gato|llevarse muy mal|mal
ser como dos gotas de agua|ser iguales|igual
en un abrir y cerrar de ojos|muy deprisa|rap
a todo gas|muy deprisa|rap
de higos a brevas|muy de vez en cuando|veces
hacer oídos sordos|no hacer caso|ign
estar de bote en bote|estar lleno de gente|lleno
con pelos y señales|con todos los detalles|detalle
tener un nudo en la garganta|sentir mucha pena|pena
estar con el agua al cuello|tener muchos problemas|din
dar la lata|molestar|molest
ir de punta en blanco|ir muy elegante|eleg
poner los pelos de punta|dar mucho miedo|miedo
morirse de risa|reírse mucho|feliz
tener sangre fría|mantener la calma|calma
no dar un palo al agua|no trabajar nada|vago
pillar con las manos en la masa|descubrir a alguien haciendo algo malo|masa
`),
  ...H("r", `
A buen entendedor, pocas palabras bastan|a quien entiende no hay que explicarle mucho
Más vale pájaro en mano que ciento volando|es mejor lo seguro que lo que quizá llegue
No hay mal que por bien no venga|de algo malo puede salir algo bueno|bien
Después de la tempestad viene la calma|tras los problemas llega la tranquilidad|bien
Camarón que se duerme se lo lleva la corriente|quien se descuida pierde la ocasión
A caballo regalado no le mires el diente|a un regalo no se le ponen peros
Quien mucho abarca poco aprieta|quien hace demasiado no lo hace bien|abarca
Aprendiz de todo, maestro de nada|quien hace de todo no es experto en nada|abarca
En casa del herrero, cuchillo de palo|a veces falta en casa lo que mejor se sabe hacer
Dime con quién andas y te diré quién eres|los amigos dicen cómo es una persona|amigos
Del dicho al hecho hay mucho trecho|decir es fácil y hacer cuesta más
No por mucho madrugar amanece más temprano|las cosas llegan a su hora aunque tengas prisa
Al mal tiempo, buena cara|ante los problemas hay que tener buen ánimo|bien
Perro ladrador, poco mordedor|quien grita mucho suele hacer poco daño
Ojos que no ven, corazón que no siente|lo que no se sabe no hace sufrir
Más vale tarde que nunca|es mejor hacer algo tarde que no hacerlo
El que la sigue la consigue|quien insiste logra lo que quiere|const
Poco a poco se va lejos|con paciencia y constancia se llega a la meta|const
Cada oveja con su pareja|cada uno se junta con los que se le parecen|amigos
Donde fueres, haz lo que vieres|hay que adaptarse a las costumbres de cada sitio
La unión hace la fuerza|juntos conseguimos más|union
Dos cabezas piensan mejor que una|entre dos se encuentran mejores ideas|union
No dejes para mañana lo que puedas hacer hoy|no hay que dejar las tareas para más tarde
Quien a buen árbol se arrima, buena sombra le cobija|estar con gente buena nos beneficia
En boca cerrada no entran moscas|a veces es mejor callar|callar
Por la boca muere el pez|quien habla de más se mete en líos|callar
Cuando el río suena, agua lleva|si se dice algo, algo de verdad habrá
No es oro todo lo que reluce|las apariencias engañan|apar
El hábito no hace al monje|no hay que fiarse de cómo viste alguien|apar
Zapatero, a tus zapatos|cada uno debe ocuparse de lo suyo|cada
Obras son amores y no buenas razones|el cariño se demuestra con hechos
Gato escaldado del agua fría huye|quien lo pasó mal teme repetirlo
Más vale prevenir que curar|conviene evitar los problemas antes de que lleguen
Quien guarda, halla|ahorrar sirve para cuando hace falta
De tal palo, tal astilla|los hijos se parecen a sus padres
Lo prometido es deuda|hay que cumplir lo que se promete
No hay rosa sin espinas|hasta lo bueno tiene algo malo|bien
A palabras necias, oídos sordos|no hay que hacer caso de tonterías|ign
Haz bien y no mires a quién|hay que ayudar a todos|ayu
Cada maestrillo tiene su librillo|cada uno tiene su forma de hacer las cosas|cada
Quien siembra vientos recoge tempestades|las malas acciones traen malas consecuencias|callar
`),
];

/** Campos semánticos: [campo, tema, palabras]. Ninguna palabra está en dos campos; la intrusa sale de un campo de otro tema. */
const C = (campo, tema, t) => [campo, tema, lista(t)];
export const CAMPOS_SEM = [
  C("animales de la granja", "animales", "vaca,cerdo,gallina,oveja,caballo,pato,burro,conejo,cabra,pavo"),
  C("animales del mar", "animales", "delfín,ballena,tiburón,pulpo,medusa,cangrejo,calamar,foca"),
  C("frutas", "alimentos", "manzana,pera,plátano,naranja,fresa,uva,sandía,melón,cereza,melocotón,limón,kiwi"),
  C("verduras", "alimentos", "zanahoria,lechuga,cebolla,patata,judía,calabacín,espinaca,pimiento,coliflor,berenjena,guisante,brócoli"),
  C("instrumentos musicales", "objetos", "guitarra,violín,flauta,tambor,trompeta,piano,arpa,clarinete,batería,saxofón,xilófono,pandereta"),
  C("prendas de ropa", "objetos", "camisa,pantalón,falda,jersey,calcetín,bufanda,abrigo,chaqueta,vestido,gorro,guante,camiseta"),
  C("herramientas", "objetos", "martillo,destornillador,sierra,taladro,alicates,pala,rastrillo,hacha,tenazas,serrucho"),
  C("material escolar", "objetos", "lápiz,goma,regla,sacapuntas,cuaderno,tijeras,rotulador,pegamento,compás,mochila,estuche,pincel"),
  C("muebles", "objetos", "silla,mesa,sofá,armario,cama,estantería,cómoda,sillón,escritorio,mesilla"),
  C("profesiones", "personas", "médico,maestro,panadero,bombero,policía,cocinero,albañil,pintor,carpintero,electricista,cartero,pescador"),
  C("deportes", "actividades", "fútbol,baloncesto,tenis,natación,ciclismo,balonmano,voleibol,atletismo,gimnasia,judo,esquí,patinaje"),
  C("partes del cuerpo", "cuerpo", "brazo,pierna,cabeza,rodilla,codo,hombro,tobillo,muñeca,cuello,espalda"),
  C("el cielo y el espacio", "espacio", "sol,luna,estrella,planeta,cometa,galaxia,asteroide,satélite"),
  C("fenómenos del tiempo", "naturaleza", "lluvia,nieve,viento,niebla,tormenta,granizo,rayo,trueno,relámpago,escarcha"),
  C("partes de la casa", "lugares", "cocina,salón,dormitorio,baño,pasillo,terraza,garaje,buhardilla,sótano,balcón,comedor,azotea"),
  C("flores", "plantas", "margarita,tulipán,clavel,girasol,violeta,amapola,lirio,orquídea,azucena,jazmín,geranio,rosa"),
  C("árboles", "plantas", "pino,encina,roble,olivo,abeto,álamo,nogal,almendro,haya,palmera,sauce"),
  C("medios de transporte", "vehículos", "coche,tren,avión,barco,bicicleta,autobús,moto,tranvía,metro,helicóptero,camión,patinete"),
  C("sentimientos", "sentimientos", "alegría,tristeza,miedo,rabia,sorpresa,vergüenza,cariño,envidia,celos,orgullo"),
];
/** Temas que se parecen demasiado para sacar la intrusa de uno cuando el campo es del otro (cama en las partes de la casa, ciclismo entre los transportes…). */
export const AFINES = [["animales", "alimentos"], ["alimentos", "plantas"], ["plantas", "naturaleza"], ["espacio", "naturaleza"], ["vehículos", "actividades"],
  ["personas", "objetos"], ["cuerpo", "objetos"], ["lugares", "objetos"], ["personas", "actividades"], ["cuerpo", "actividades"], ["animales", "naturaleza"]];
export const afines = (a, b) => a === b || AFINES.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
