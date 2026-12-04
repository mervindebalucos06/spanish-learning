// DELE A2 listening practice. Original scripts, read by the browser's speech engine.
// A clip is { speakers: { A: [lang, voiceIndex], ... }, script: 'A: line\nB: line' }.
// A clip on the task is heard once for all questions; a clip on an item belongs to that question.

const MX = (a = 0, b = 1) => ({ A: ['es-MX', a], B: ['es-MX', b] });

export const LISTENING = [
  {
    id: 't1', title: 'Tarea 1', type: 'mc',
    instructions: 'Va a escuchar seis diálogos breves. Escuchará cada diálogo dos veces. Seleccione la respuesta correcta (1–6).',
    items: [
      { q: '¿Qué va a comprar la mujer?', options: ['Pan y leche.', 'Fruta y pan.', 'Leche y huevos.'], answer: 1,
        audio: { speakers: MX(), script: 'A: Voy al mercado. ¿Necesitas algo?\nB: Sí, compra pan, por favor. Y leche.\nA: Leche ya hay, compré ayer. Voy a traer también fruta, que no queda nada.\nB: Perfecto, gracias.' } },
      { q: '¿A qué hora sale el autobús?', options: ['A las 10:15.', 'A las 10:30.', 'A las 10:50.'], answer: 2,
        audio: { speakers: MX(), script: 'A: Perdone, ¿a qué hora sale el autobús para Puebla?\nB: Normalmente sale a las diez y cuarto, pero hoy hay un problema y sale a las once menos diez.\nA: Vale, gracias.' } },
      { q: '¿Dónde está la farmacia?', options: ['Al lado del banco.', 'Enfrente del cine.', 'Detrás del mercado.'], answer: 0,
        audio: { speakers: MX(), script: 'A: Disculpe, ¿hay una farmacia por aquí?\nB: Sí, siga todo recto y en la segunda calle, a la derecha, junto al banco.\nA: ¿Enfrente del cine?\nB: No, el cine está más adelante.' } },
      { q: '¿Qué tiempo va a hacer el fin de semana?', options: ['Sol todo el fin de semana.', 'Lluvia el sábado y sol el domingo.', 'Sol el sábado y lluvia el domingo.'], answer: 2,
        audio: { speakers: MX(), script: 'A: ¿Vamos a la playa el sábado?\nB: Sí, el sábado va a hacer sol, pero el domingo dicen que va a llover.\nA: Entonces mejor el sábado.' } },
      { q: '¿Cuánto cuesta la camiseta?', options: ['Doscientos pesos.', 'Trescientos pesos.', 'Ciento cincuenta pesos.'], answer: 0,
        audio: { speakers: MX(), script: 'A: Buenas tardes. ¿Cuánto cuesta esta camiseta azul?\nB: Cuesta trescientos pesos, pero hoy tiene un descuento y se queda en doscientos.\nA: ¡Qué bien! Me la llevo.' } },
      { q: '¿Qué hace el hombre los domingos?', options: ['Juega al fútbol.', 'Visita a sus padres.', 'Trabaja en un restaurante.'], answer: 1,
        audio: { speakers: MX(1, 0), script: 'A: ¿Quieres jugar al fútbol con nosotros el domingo?\nB: Lo siento, los domingos siempre como con mis padres. Pero el sábado sí puedo.' } },
    ],
  },
  {
    id: 't2', title: 'Tarea 2', type: 'mc',
    instructions: 'Va a escuchar seis anuncios de radio y avisos. Escuchará cada uno dos veces. Seleccione la respuesta correcta (7–12).',
    items: [
      { q: 'La oferta del supermercado es para…', options: ['toda la semana.', 'el lunes y el martes.', 'solo el fin de semana.'], answer: 2,
        audio: { speakers: { A: ['es-MX', 0] }, script: 'A: Supermercados Lupita. Este sábado y domingo, todas las frutas y verduras a mitad de precio. ¡No se lo pierda!' } },
      { q: 'Los pasajeros del vuelo a Cancún tienen que ir…', options: ['a la puerta doce.', 'a la puerta veinte.', 'al mostrador de información.'], answer: 1,
        audio: { speakers: { A: ['es-MX', 1] }, script: 'A: Atención, pasajeros del vuelo 304 con destino a Cancún: la salida ya no es por la puerta doce. Por favor, diríjanse a la puerta veinte.' } },
      { q: 'El museo…', options: ['cierra los lunes.', 'es gratis los martes.', 'abre por la noche los viernes.'], answer: 0,
        audio: { speakers: { A: ['es-MX', 0] }, script: 'A: El Museo de Arte Popular abre de martes a domingo, de diez de la mañana a seis de la tarde. Los lunes permanece cerrado. La entrada es gratuita los domingos.' } },
      { q: 'En la academia Hablamos, las clases…', options: ['son solo por la mañana.', 'tienen pocos alumnos.', 'son gratis el primer mes.'], answer: 1,
        audio: { speakers: { A: ['es-MX', 1] }, script: 'A: ¿Quiere aprender inglés? En la academia Hablamos tenemos clases de mañana y de tarde, con un máximo de seis alumnos por grupo. Llame al cincuenta y cinco, veinte, treinta, cuarenta.' } },
      { q: 'El restaurante Los Arcos…', options: ['busca camareros.', 'abre un nuevo local.', 'cambia de horario.'], answer: 1,
        audio: { speakers: { A: ['es-MX', 0] }, script: 'A: Restaurante Los Arcos les informa: el próximo viernes inauguramos nuestro nuevo restaurante en la calle Juárez. Los primeros cincuenta clientes tendrán un postre de regalo.' } },
      { q: 'El mensaje dice que mañana…', options: ['no hay clase de natación.', 'la piscina abre más tarde.', 'hay que llevar gorro.'], answer: 0,
        audio: { speakers: { A: ['es-MX', 1] }, script: 'A: Aviso para los alumnos del curso de natación: mañana miércoles la piscina estará cerrada por limpieza, así que no habrá clase. Nos vemos el jueves a la hora de siempre.' } },
    ],
  },
  {
    id: 't3', title: 'Tarea 3', type: 'match',
    instructions: 'Va a escuchar una conversación entre dos amigos, Diego y Ana, sobre lo que hace Ana cada día de la semana. La escuchará dos veces. Relacione cada día (13–18) con la actividad correspondiente (A–I). Hay tres actividades que no debe seleccionar.',
    audio: { speakers: MX(1, 0), script:
`A: Ana, ¿cuándo podemos quedar esta semana? Quiero enseñarte las fotos del viaje.
B: Uf, tengo una semana muy ocupada. El lunes por la tarde voy al dentista.
A: ¿Y el martes?
B: El martes tengo clase de guitarra, como todas las semanas.
A: ¿El miércoles?
B: El miércoles ayudo a mi hermana con la mudanza. Se cambia de casa.
A: Vaya. ¿Y el jueves?
B: El jueves tengo una cena con los compañeros del trabajo, es el cumpleaños de mi jefa.
A: ¿Y el viernes?
B: El viernes voy al cine con mi primo; ya tenemos las entradas.
A: Bueno, ¿y el sábado?
B: El sábado por la mañana voy a correr al parque, pero por la tarde estoy libre. ¿Quieres venir a mi casa a tomar un café y me enseñas las fotos?
A: ¡Perfecto!` },
    options: [
      { id: 'A', text: 'ir al médico de los dientes' },
      { id: 'B', text: 'clase de música' },
      { id: 'C', text: 'ayudar a una familiar' },
      { id: 'D', text: 'cena de trabajo' },
      { id: 'E', text: 'ver una película' },
      { id: 'F', text: 'hacer deporte' },
      { id: 'G', text: 'ir de compras' },
      { id: 'H', text: 'clase de inglés' },
      { id: 'I', text: 'visitar a sus abuelos' },
    ],
    items: [
      { q: 'Lunes', answer: 'A' },
      { q: 'Martes', answer: 'B' },
      { q: 'Miércoles', answer: 'C' },
      { q: 'Jueves', answer: 'D' },
      { q: 'Viernes', answer: 'E' },
      { q: 'Sábado por la mañana', answer: 'F' },
    ],
  },
  {
    id: 't4', title: 'Tarea 4', type: 'match',
    instructions: 'Va a escuchar a seis personas que hablan de su trabajo. Escuchará a cada persona dos veces. Relacione a cada persona (19–24) con el enunciado correspondiente (A–I). Hay tres enunciados que no debe seleccionar.',
    options: [
      { id: 'A', text: 'Trabaja de noche.' },
      { id: 'B', text: 'Trabaja desde casa.' },
      { id: 'C', text: 'Viaja mucho por su trabajo.' },
      { id: 'D', text: 'Trabaja con niños.' },
      { id: 'E', text: 'Empezó a trabajar hace poco.' },
      { id: 'F', text: 'Trabaja al aire libre.' },
      { id: 'G', text: 'Quiere cambiar de trabajo.' },
      { id: 'H', text: 'Tiene su propia tienda.' },
      { id: 'I', text: 'Trabaja solo los fines de semana.' },
    ],
    items: [
      { q: 'Persona 1', answer: 'A', audio: { speakers: { A: ['es-MX', 0] }, script: 'A: Soy enfermera en un hospital. Entro a las diez de la noche y salgo a las seis de la mañana. Duermo durante el día.' } },
      { q: 'Persona 2', answer: 'B', audio: { speakers: { A: ['es-MX', 1] }, script: 'A: Soy traductor. No tengo oficina: trabajo en mi escritorio, en el salón de mi casa, con mi computadora.' } },
      { q: 'Persona 3', answer: 'D', audio: { speakers: { A: ['es-MX', 0] }, script: 'A: Soy maestra en una escuela primaria. Mis alumnos tienen siete años y son muy divertidos.' } },
      { q: 'Persona 4', answer: 'F', audio: { speakers: { A: ['es-MX', 1] }, script: 'A: Soy jardinero. Paso el día en los parques de la ciudad, con frío o con calor. No me gustaría trabajar en una oficina.' } },
      { q: 'Persona 5', answer: 'H', audio: { speakers: { A: ['es-MX', 0] }, script: 'A: Hace diez años abrí una pequeña librería en el centro. Es mía y la atiendo con mi hija.' } },
      { q: 'Persona 6', answer: 'G', audio: { speakers: { A: ['es-MX', 1] }, script: 'A: Trabajo en un banco desde hace quince años, pero estoy cansado. Estoy buscando un trabajo diferente, algo más creativo.' } },
    ],
  },
  {
    id: 't5', title: 'Tarea 5', type: 'mc',
    instructions: 'Va a escuchar un mensaje de voz que Marta deja a su amiga Lucía. Lo escuchará dos veces. Seleccione la respuesta correcta (25–30).',
    audio: { speakers: { A: ['es-MX', 0] }, script:
`A: Hola, Lucía, soy Marta. Te llamo por lo de la excursión del domingo. Al final no vamos en coche, vamos en tren, porque Pablo tiene el coche en el taller. El tren sale a las ocho y media de la estación central, así que quedamos a las ocho en la cafetería de la estación. Lleva ropa cómoda y zapatos para caminar, porque vamos a subir a la montaña. No hace falta llevar comida: comemos en un restaurante del pueblo que conoce mi madre, es muy barato. Ah, y lleva el traje de baño, porque por la tarde podemos bañarnos en el río. Volvemos en el tren de las siete. Llámame esta noche, después de las nueve. ¡Un beso!` },
    items: [
      { q: 'Van a ir a la excursión en…', options: ['coche.', 'tren.', 'autobús.'], answer: 1 },
      { q: 'Quedan a las…', options: ['ocho.', 'ocho y media.', 'nueve.'], answer: 0 },
      { q: 'Lucía tiene que llevar…', options: ['comida.', 'zapatos cómodos.', 'un mapa.'], answer: 1 },
      { q: 'Van a comer…', options: ['en el campo.', 'en casa de la madre de Marta.', 'en un restaurante.'], answer: 2 },
      { q: 'Por la tarde pueden…', options: ['bañarse.', 'visitar un museo.', 'montar en bicicleta.'], answer: 0 },
      { q: 'Lucía tiene que llamar a Marta…', options: ['por la mañana.', 'el domingo.', 'esta noche.'], answer: 2 },
    ],
  },
];
