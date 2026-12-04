// DELE A1 practice content. Original texts written for this site in the DELE task formats.
// mc items: answer = index of the correct option. match items: answer = option id.

const MX = (a = 0, b = 1) => ({ A: ['es-MX', a], B: ['es-MX', b] });
const ONE = (n = 0) => ({ A: ['es-MX', n] });

const READING = [
  {
    id: 't1', title: 'Tarea 1', type: 'mc',
    instructions: 'Lea el correo electrónico y conteste a las preguntas (1–5). Seleccione la respuesta correcta (a, b o c).',
    texts: [{ title: 'Correo de Sofía', body:
`Hola, Ana:

Me llamo Sofía y soy tu nueva compañera de clase de español. Tengo veinticuatro años y soy de Lima, Perú. Ahora vivo en Guadalajara con mi tía.

Estudio Turismo en la universidad por las mañanas. Por las tardes trabajo en una tienda de ropa, de cuatro a ocho. Los sábados no trabajo y voy a la piscina.

¿Quieres tomar un café el sábado por la tarde? Hay una cafetería muy bonita al lado de la escuela.

Un beso,
Sofía` }],
    items: [
      { q: 'Sofía es…', options: ['de Guadalajara.', 'de Perú.', 'de España.'], answer: 1 },
      { q: 'Sofía vive con…', options: ['su tía.', 'su madre.', 'una amiga.'], answer: 0 },
      { q: 'Por las mañanas, Sofía…', options: ['trabaja en una tienda.', 'va a la piscina.', 'estudia en la universidad.'], answer: 2 },
      { q: 'Los sábados, Sofía…', options: ['nada.', 'trabaja.', 'estudia español.'], answer: 0 },
      { q: 'Sofía quiere…', options: ['ir a la piscina con Ana.', 'tomar un café con Ana.', 'comprar ropa con Ana.'], answer: 1 },
    ],
  },
  {
    id: 't2', title: 'Tarea 2', type: 'mc',
    instructions: 'Lea los textos (6–11) y conteste a las preguntas. Seleccione la respuesta correcta (a, b o c).',
    items: [
      { text: 'PANADERÍA LA ESPIGA\nHorario: de 7:00 a 14:00.\nCerrado los lunes.',
        q: 'La panadería…', options: ['abre por la tarde.', 'cierra los lunes.', 'abre a las 14:00.'], answer: 1 },
      { text: 'Mamá: voy al cine con Pedro. Vuelvo a las diez. La cena está en la cocina. Besos, Lucía',
        q: 'Lucía…', options: ['está en casa.', 'cena con Pedro.', 'vuelve a las diez.'], answer: 2 },
      { text: 'SE VENDE BICICLETA\nRoja, casi nueva. 900 pesos.\nTeléfono: 33 1234 5678',
        q: 'La bicicleta…', options: ['es vieja.', 'cuesta 900 pesos.', 'es azul.'], answer: 1 },
      { text: 'MUSEO DE LA CIUDAD\nEntrada: 50 pesos.\nNiños y estudiantes: gratis.',
        q: 'Los estudiantes…', options: ['no pagan.', 'pagan 50 pesos.', 'no pueden entrar.'], answer: 0 },
      { text: 'CLASE DE YOGA\nMartes y jueves, 19:00. Sala 2.\nTraiga una toalla.',
        q: 'Para la clase, hay que llevar…', options: ['zapatos.', 'agua.', 'una toalla.'], answer: 2 },
      { text: 'HOTEL SOL: desayuno de 7:30 a 10:30 en el restaurante del primer piso.',
        q: 'El desayuno es…', options: ['en la habitación.', 'en el primer piso.', 'a las 11:00.'], answer: 1 },
    ],
  },
  {
    id: 't3', title: 'Tarea 3', type: 'match',
    instructions: 'Lea los anuncios (A–I) y lo que necesitan seis personas (12–17). Relacione a cada persona con un anuncio. Hay tres anuncios que no debe seleccionar.',
    options: [
      { id: 'A', text: 'CLASES DE INGLÉS para adultos. Grupos pequeños. Lunes y miércoles por la noche.' },
      { id: 'B', text: 'RESTAURANTE MAR AZUL. Pescado fresco todos los días. Menú del día: 120 pesos.' },
      { id: 'C', text: 'SE ALQUILA DEPARTAMENTO cerca de la universidad. Dos habitaciones, con muebles.' },
      { id: 'D', text: 'VETERINARIA AMIGO. Cuidamos a su perro o gato. Abierto 24 horas.' },
      { id: 'E', text: 'TIENDA DEPORTIVA GOL. Zapatillas para correr con descuento esta semana.' },
      { id: 'F', text: 'FARMACIA SALUD. Servicio a domicilio. Llame al 33 8765 4321.' },
      { id: 'G', text: 'LIBRERÍA LETRAS. Libros en español y en inglés. Diccionarios para estudiantes.' },
      { id: 'H', text: 'AUTOBUSES RÁPIDOS. Viajes a la playa todos los fines de semana.' },
      { id: 'I', text: 'PELUQUERÍA ESTILO. Corte de pelo para hombres y mujeres. Sin cita.' },
    ],
    items: [
      { q: 'Carlos quiere comer pescado.', answer: 'B' },
      { q: 'Marta busca un lugar para vivir cerca de sus clases.', answer: 'C' },
      { q: 'Juan quiere aprender inglés después del trabajo.', answer: 'A' },
      { q: 'Elena necesita un diccionario para la escuela.', answer: 'G' },
      { q: 'Luis quiere comprar zapatos para hacer deporte.', answer: 'E' },
      { q: 'Rosa quiere ir al mar el sábado.', answer: 'H' },
    ],
  },
  {
    id: 't4', title: 'Tarea 4', type: 'mc',
    instructions: 'Lea el texto y conteste a las preguntas (18–25). Seleccione la respuesta correcta (a, b o c).',
    texts: [{ title: 'Un día de Tomás', body:
`Tomás es enfermero. Trabaja en un hospital en el centro de Monterrey. Se levanta todos los días a las seis de la mañana. Desayuna café con leche y pan tostado, y después va al trabajo en metro. El viaje es de veinte minutos.

Empieza a trabajar a las siete y media. Al mediodía come en la cafetería del hospital con sus compañeros. Termina a las tres de la tarde.

Por la tarde, Tomás va al gimnasio o juega al tenis con su hermano. Por la noche cocina, ve la televisión y lee un poco. Se acuesta a las once.

Los domingos no trabaja. Visita a sus padres, que viven en un pueblo cerca de la ciudad. Su madre cocina muy bien y siempre comen juntos.` }],
    items: [
      { q: 'Tomás trabaja en…', options: ['una escuela.', 'un hospital.', 'una cafetería.'], answer: 1 },
      { q: 'Tomás se levanta a las…', options: ['seis.', 'siete y media.', 'tres.'], answer: 0 },
      { q: 'Para desayunar, Tomás toma…', options: ['jugo y fruta.', 'té y galletas.', 'café con leche y pan.'], answer: 2 },
      { q: 'Tomás va al trabajo…', options: ['en coche.', 'en metro.', 'a pie.'], answer: 1 },
      { q: 'Al mediodía, Tomás come…', options: ['en casa.', 'con su hermano.', 'en el hospital.'], answer: 2 },
      { q: 'Por la tarde, Tomás…', options: ['hace deporte.', 'trabaja.', 'estudia.'], answer: 0 },
      { q: 'Tomás se acuesta a las…', options: ['diez.', 'once.', 'doce.'], answer: 1 },
      { q: 'Los domingos, Tomás…', options: ['trabaja en el hospital.', 'cocina para sus padres.', 'come con sus padres.'], answer: 2 },
    ],
  },
];

const LISTENING = [
  {
    id: 't1', title: 'Tarea 1', type: 'mc',
    instructions: 'Va a escuchar cinco diálogos breves. Escuchará cada diálogo dos veces. Seleccione la respuesta correcta (1–5).',
    items: [
      { q: '¿Qué quiere tomar el hombre?', options: ['Un café.', 'Un té.', 'Un jugo.'], answer: 1,
        audio: { speakers: MX(0, 1), script: 'A: Buenos días, ¿qué va a tomar?\nB: Un café, por favor… No, mejor un té. Con limón.\nA: Muy bien.' } },
      { q: '¿Cuántos años tiene la hermana de Pablo?', options: ['Ocho.', 'Doce.', 'Quince.'], answer: 1,
        audio: { speakers: MX(), script: 'A: Pablo, ¿cuántos hermanos tienes?\nB: Tengo una hermana, Clara.\nA: ¿Y cuántos años tiene?\nB: Doce. Yo tengo quince.' } },
      { q: '¿Dónde está el baño?', options: ['Al final del pasillo.', 'En el primer piso.', 'Al lado de la cocina.'], answer: 0,
        audio: { speakers: MX(), script: 'A: Perdón, ¿dónde está el baño?\nB: Al final del pasillo, a la izquierda.\nA: Gracias.' } },
      { q: '¿A qué hora es la clase?', options: ['A las cinco.', 'A las seis.', 'A las siete.'], answer: 2,
        audio: { speakers: MX(), script: 'A: ¿La clase de baile es a las seis?\nB: No, es a las siete. A las seis es la clase de yoga.' } },
      { q: '¿Qué compra la mujer?', options: ['Manzanas.', 'Naranjas.', 'Plátanos.'], answer: 0,
        audio: { speakers: MX(1, 0), script: 'A: ¿Qué desea?\nB: Un kilo de manzanas, por favor.\nA: ¿Algo más? Las naranjas están muy buenas hoy.\nB: No, gracias. Solo eso.' } },
    ],
  },
  {
    id: 't2', title: 'Tarea 2', type: 'mc',
    instructions: 'Va a escuchar cinco avisos y mensajes. Escuchará cada uno dos veces. Seleccione la respuesta correcta (6–10).',
    items: [
      { q: 'La tienda cierra a las…', options: ['ocho.', 'nueve.', 'diez.'], answer: 1,
        audio: { speakers: ONE(0), script: 'A: Señores clientes, la tienda cierra a las nueve. Por favor, pasen a las cajas.' } },
      { q: 'El tren para Puebla sale del andén…', options: ['dos.', 'cuatro.', 'seis.'], answer: 1,
        audio: { speakers: ONE(1), script: 'A: El tren con destino a Puebla sale del andén número cuatro. Repetimos: andén cuatro.' } },
      { q: 'Carmen llama porque…', options: ['está enferma.', 'llega tarde.', 'no tiene llaves.'], answer: 0,
        audio: { speakers: ONE(0), script: 'A: Hola, Pedro, soy Carmen. Hoy no voy a la oficina porque estoy enferma. Mañana te llamo.' } },
      { q: 'Hoy en el restaurante hay…', options: ['pizza.', 'sopa de pollo.', 'pescado.'], answer: 2,
        audio: { speakers: ONE(1), script: 'A: Hoy, en el menú del día, tenemos pescado con arroz y, de postre, flan. Solo cien pesos.' } },
      { q: 'Mañana va a hacer…', options: ['frío.', 'calor.', 'viento.'], answer: 1,
        audio: { speakers: ONE(0), script: 'A: El tiempo para mañana: sol y mucho calor en toda la ciudad, con treinta y cinco grados.' } },
    ],
  },
  {
    id: 't3', title: 'Tarea 3', type: 'match',
    instructions: 'Va a escuchar a Raúl hablar de su familia. Lo escuchará dos veces. Relacione a cada persona (11–17) con la información correspondiente (A–J). Hay tres informaciones que no debe seleccionar.',
    audio: { speakers: ONE(1), script:
`A: Hola, soy Raúl. Les presento a mi familia. Mi padre se llama Jorge y es médico. Mi madre, Isabel, es profesora de música. Tengo dos hermanos. Mi hermano Andrés es el mayor: vive en Canadá y trabaja en un banco. Mi hermana Paula es la pequeña: tiene diez años y le encanta pintar. También vive con nosotros mi abuela Elena: cocina muy bien y hace los mejores tamales del mundo. Mi tío Mario tiene un restaurante en Cancún. Y mi prima Laura estudia Medicina, como mi padre.` },
    options: [
      { id: 'A', text: 'es médico' },
      { id: 'B', text: 'enseña música' },
      { id: 'C', text: 'vive en otro país' },
      { id: 'D', text: 'le gusta pintar' },
      { id: 'E', text: 'cocina muy bien' },
      { id: 'F', text: 'tiene un restaurante' },
      { id: 'G', text: 'estudia Medicina' },
      { id: 'H', text: 'trabaja en una tienda' },
      { id: 'I', text: 'juega al fútbol' },
      { id: 'J', text: 'es estudiante de música' },
    ],
    items: [
      { q: 'Jorge, el padre', answer: 'A' },
      { q: 'Isabel, la madre', answer: 'B' },
      { q: 'Andrés, el hermano', answer: 'C' },
      { q: 'Paula, la hermana', answer: 'D' },
      { q: 'Elena, la abuela', answer: 'E' },
      { q: 'Mario, el tío', answer: 'F' },
      { q: 'Laura, la prima', answer: 'G' },
    ],
  },
  {
    id: 't4', title: 'Tarea 4', type: 'mc',
    instructions: 'Va a escuchar a una guía que explica el programa de un viaje. La escuchará dos veces. Seleccione la respuesta correcta (18–25).',
    audio: { speakers: ONE(0), script:
`A: Buenos días a todos y bienvenidos a Oaxaca. Me llamo Gabriela y soy su guía. Les explico el programa. Hoy, lunes, visitamos el centro de la ciudad a pie. Comemos a las dos en un restaurante típico. El martes vamos en autobús a Monte Albán, unas ruinas muy antiguas. Hay que llevar sombrero y agua, porque hace mucho sol. El miércoles por la mañana tienen tiempo libre y por la tarde hay una clase de cocina: vamos a preparar mole. El jueves visitamos un mercado de artesanía. El viernes, a las diez de la mañana, sale el autobús al aeropuerto. Si tienen preguntas, mi teléfono está en el folleto. Ahora, ¡vamos!` },
    items: [
      { q: 'La guía se llama…', options: ['Gabriela.', 'Graciela.', 'Daniela.'], answer: 0 },
      { q: 'El lunes visitan…', options: ['unas ruinas.', 'el centro.', 'un mercado.'], answer: 1 },
      { q: 'El lunes comen…', options: ['a la una.', 'a las dos.', 'a las tres.'], answer: 1 },
      { q: 'A Monte Albán van…', options: ['a pie.', 'en tren.', 'en autobús.'], answer: 2 },
      { q: 'El martes hay que llevar…', options: ['sombrero.', 'paraguas.', 'abrigo.'], answer: 0 },
      { q: 'El miércoles por la tarde hay…', options: ['una clase de baile.', 'una clase de cocina.', 'tiempo libre.'], answer: 1 },
      { q: 'El jueves visitan un mercado de…', options: ['frutas.', 'ropa.', 'artesanía.'], answer: 2 },
      { q: 'El autobús al aeropuerto sale…', options: ['el jueves por la tarde.', 'el viernes a las diez.', 'el viernes a las doce.'], answer: 1 },
    ],
  },
];

const WRITING = [
  {
    id: 't1', title: 'Tarea 1', minutes: 10, minWords: 20, maxWords: 30,
    prompt: 'Usted quiere inscribirse en un gimnasio. Escriba una nota breve para la recepción. En ella debe:',
    points: ['decir su nombre y su edad;', 'decir qué deporte quiere hacer;', 'decir qué días y a qué hora puede ir.'],
    model: 'Hola, me llamo Daniel García y tengo treinta años. Quiero hacer natación y yoga. Puedo ir los lunes y los miércoles a las siete de la tarde. Gracias.',
  },
  {
    id: 't2', title: 'Tarea 2', minutes: 15, minWords: 30, maxWords: 40,
    prompt: 'Escriba un correo a un amigo sobre su nueva casa. En él debe:',
    points: ['saludar;', 'decir dónde está la casa y cómo es;', 'decir qué hay cerca;', 'invitar a su amigo a visitarla;', 'despedirse.'],
    model: '¡Hola, Marcos!\n\nTengo casa nueva. Está en el centro y es pequeña pero muy bonita. Tiene dos habitaciones y una terraza. Cerca hay un parque y un supermercado. ¿Vienes a visitarme el sábado?\n\nUn abrazo,\nAna',
  },
];

const SPEAKING = [
  {
    id: 't1', title: 'Tarea 1 · Presentación personal', prep: 7, speak: 2,
    prompt: 'Preséntese durante 1 o 2 minutos.',
    points: ['su nombre, su edad y su nacionalidad;', 'dónde vive y con quién;', 'qué idiomas habla;', 'su trabajo o sus estudios.'],
    tips: ['Me llamo… y tengo… años.', 'Soy de… / Soy filipino/a.', 'Vivo en… con…', 'Hablo… y un poco de español.', 'Trabajo en… / Estudio…'],
  },
  {
    id: 't2', title: 'Tarea 2 · Exposición de un tema', prep: 8, speak: 3,
    prompt: 'Hable durante 2 o 3 minutos sobre este tema: «Mi casa y mi barrio».',
    points: ['cómo es su casa;', 'qué hay en su barrio;', 'qué hace en su barrio;', 'qué le gusta y qué no le gusta.'],
    tips: ['Mi casa es grande / pequeña / bonita.', 'Tiene… habitaciones.', 'En mi barrio hay…', 'Me gusta… / No me gusta…', 'Normalmente voy a…'],
  },
  {
    id: 't3', title: 'Tarea 3 · Conversación', prep: 0, speak: 4,
    prompt: 'El examinador le hace preguntas sobre sus presentaciones. Responda con frases sencillas.',
    voice: 'es-MX',
    examiner: ['¿Cuál es su comida favorita?', '¿Qué hace los fines de semana?', '¿Tiene hermanos? ¿Cómo se llaman?', '¿A qué hora se levanta normalmente?', '¿Le gusta su barrio? ¿Por qué?'],
    points: ['responda a cada pregunta;', 'dé un detalle más (cuándo, con quién, por qué).'],
    tips: ['Mi comida favorita es…', 'Los fines de semana…', 'Sí, tengo… / No, no tengo…', 'Me levanto a las…', 'Sí, porque… / No mucho, porque…'],
  },
  {
    id: 't4', title: 'Tarea 4 · Diálogos breves', prep: 0, speak: 3,
    prompt: 'Usted está en una cafetería. El examinador es el camarero. Pida algo para tomar y para comer, y pregunte el precio.',
    voice: 'es-MX',
    examiner: ['Hola, buenas tardes. ¿Qué va a tomar?', '¿Y para comer?', '¿Algo más?', 'Muy bien. Aquí tiene.', 'Son ochenta pesos.'],
    points: ['salude y pida una bebida;', 'pida algo para comer;', 'pregunte cuánto es y despídase.'],
    tips: ['Buenas tardes.', 'Quiero un café / un jugo, por favor.', 'Para comer, un sándwich / una torta.', 'Nada más, gracias.', '¿Cuánto es?', 'Gracias, adiós.'],
  },
];

export const SETS = [{
  id: 'a1-1',
  title: 'Modelo 1',
  tests: { reading: READING, listening: LISTENING, writing: WRITING, speaking: SPEAKING },
}];
