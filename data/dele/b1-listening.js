// DELE B1 listening practice. Original scripts with speakers from several countries.
// Clip format: see a2-listening.js.

const one = (lang, n = 0) => ({ A: [lang, n] });

export const LISTENING = [
  {
    id: 't1', title: 'Tarea 1', type: 'mc',
    instructions: 'Va a escuchar seis mensajes y conversaciones breves. Escuchará cada uno dos veces. Seleccione la respuesta correcta (1–6).',
    items: [
      { q: '¿Por qué llama la mujer?', options: ['Para cambiar una cita.', 'Para pedir una cita nueva.', 'Para anular una cita.'], answer: 0,
        audio: { speakers: one('es-ES'), script: 'A: Buenos días, llamo de parte de Elena Soto. Tenía cita con la doctora Prieto el jueves a las diez, pero me ha surgido un viaje de trabajo. ¿Sería posible pasarla al viernes por la tarde? Pueden llamarme a este número. Gracias.' } },
      { q: '¿Qué le pasa al hombre?', options: ['Ha perdido el tren.', 'Ha olvidado su cartera.', 'Va a llegar tarde a una reunión.'], answer: 2,
        audio: { speakers: { A: ['es-AR', 0], B: ['es-AR', 1] }, script: 'A: Hola, Laura, soy Martín. Estoy en el subte, pero se quedó parado entre dos estaciones y no sé cuándo arranca. Decile a la jefa que empiecen la reunión sin mí, que llego en cuanto pueda.\nB: Tranquilo, yo le aviso.' } },
      { q: '¿Qué deciden hacer al final?', options: ['Ir a un concierto.', 'Quedarse en casa.', 'Ir a cenar fuera.'], answer: 1,
        audio: { speakers: { A: ['es-CO', 0], B: ['es-CO', 1] }, script: 'A: ¿Entonces vamos al concierto esta noche?\nB: Ay, no sé, las entradas están carísimas y mañana madrugo.\nA: Bueno, ¿y si pedimos algo de comer y vemos una película aquí?\nB: Mucho mejor. Yo pongo el postre.' } },
      { q: '¿Qué tiene que hacer el cliente?', options: ['Volver otro día con el recibo.', 'Llenar un formulario.', 'Llamar al servicio técnico.'], answer: 0,
        audio: { speakers: { A: ['es-MX', 0], B: ['es-MX', 1] }, script: 'A: Quería devolver esta licuadora, no funciona bien.\nB: Claro. ¿Tiene el ticket de compra?\nA: Ay, no, lo dejé en casa.\nB: Sin el ticket no puedo hacer la devolución. Tráigalo cuando pueda; tiene treinta días.' } },
      { q: 'Según el mensaje, la clase de yoga…', options: ['se cancela esta semana.', 'cambia de sala.', 'empieza más temprano.'], answer: 1,
        audio: { speakers: one('es-CL'), script: 'A: Aviso para los alumnos de yoga: a partir del lunes la clase ya no será en la sala dos, sino en la sala cinco, en el segundo piso, porque están pintando. El horario es el mismo de siempre.' } },
      { q: '¿Qué opina la mujer del piso?', options: ['Que es demasiado caro.', 'Que está lejos del trabajo.', 'Que es oscuro.'], answer: 2,
        audio: { speakers: { A: ['es-ES', 1], B: ['es-ES', 0] }, script: 'A: ¿Qué tal el piso que viste ayer?\nB: Bien de precio y está a diez minutos de la oficina, pero apenas entra luz. Todas las ventanas dan a un patio interior. Creo que voy a seguir buscando.' } },
    ],
  },
  {
    id: 't2', title: 'Tarea 2', type: 'mc',
    instructions: 'Va a escuchar a una mujer que cuenta una experiencia. La escuchará dos veces. Seleccione la respuesta correcta (7–12).',
    audio: { speakers: one('es-AR'), script:
`A: Hace tres años decidí hacer el Camino de Santiago sola. Mis amigos me decían que estaba loca, que era peligroso caminar sola tantos días, pero yo necesitaba un cambio: acababa de dejar un trabajo que no me gustaba y quería pensar con tranquilidad.
Empecé en León, en el norte de España, y caminé unos veinte kilómetros por día. La primera semana fue la más difícil. Me dolían los pies y una noche llegué a un albergue que estaba completo y tuve que dormir en el suelo de un polideportivo.
Pero lo que más recuerdo es a la gente. En el segundo día conocí a Hans, un señor alemán de setenta años que hacía el camino por cuarta vez. Caminamos juntos casi dos semanas y me enseñó muchísimo: cómo cuidarme los pies, cómo organizar la mochila para que pesara menos...
Al llegar a Santiago me puse a llorar, no sé si de cansancio o de emoción. Cuando volví a Buenos Aires, tomé una decisión: me apunté a un curso de guía turística. Ahora trabajo organizando viajes a pie por la Patagonia. Y Hans y yo seguimos escribiéndonos cada mes.` },
    items: [
      { q: 'La mujer decidió hacer el Camino porque…', options: ['sus amigos se lo recomendaron.', 'quería reflexionar sobre su vida.', 'su empresa le dio vacaciones.'], answer: 1 },
      { q: 'Cada día caminaba…', options: ['unos veinte kilómetros.', 'unos diez kilómetros.', 'unos cuarenta kilómetros.'], answer: 0 },
      { q: 'Una noche tuvo que dormir en un polideportivo porque…', options: ['se perdió.', 'el albergue estaba cerrado.', 'no había sitio en el albergue.'], answer: 2 },
      { q: 'Hans…', options: ['era guía del Camino.', 'ya había hecho el Camino antes.', 'caminó con ella hasta Santiago.'], answer: 1 },
      { q: 'Hans le enseñó a…', options: ['llevar menos peso.', 'hablar alemán.', 'encontrar albergues baratos.'], answer: 0 },
      { q: 'Después del viaje, la mujer…', options: ['volvió a su antiguo trabajo.', 'se fue a vivir a España.', 'cambió de profesión.'], answer: 2 },
    ],
  },
  {
    id: 't3', title: 'Tarea 3', type: 'mc',
    instructions: 'Va a escuchar seis noticias de un programa de radio. Escuchará cada noticia dos veces. Seleccione la respuesta correcta (13–18).',
    items: [
      { q: 'Según la noticia, la biblioteca municipal…', options: ['cierra en agosto.', 'amplía su horario.', 'se traslada a otro edificio.'], answer: 1,
        audio: { speakers: one('es-ES', 1), script: 'A: A partir del próximo lunes, la biblioteca municipal abrirá también los sábados por la tarde y los domingos por la mañana, para que los estudiantes puedan preparar sus exámenes de junio.' } },
      { q: 'El festival de cine de este año…', options: ['tendrá menos películas.', 'será gratuito.', 'se celebrará al aire libre.'], answer: 2,
        audio: { speakers: one('es-MX', 1), script: 'A: Por primera vez, el festival de cine de la ciudad se celebrará en el parque central. Las proyecciones serán por la noche, al aire libre, y las entradas costarán cincuenta pesos.' } },
      { q: 'Según el estudio, los jóvenes…', options: ['leen más que hace diez años.', 'prefieren leer en papel.', 'leen sobre todo en el móvil.'], answer: 0,
        audio: { speakers: one('es-CO', 1), script: 'A: Un estudio publicado esta semana revela que los jóvenes de entre quince y veinticuatro años leen más libros que hace una década. Sorprendentemente, el sesenta por ciento sigue prefiriendo el libro en papel frente al formato digital.' } },
      { q: 'El nuevo carril bici…', options: ['ya está terminado.', 'unirá la universidad y el centro.', 'ha recibido críticas de los vecinos.'], answer: 1,
        audio: { speakers: one('es-CL', 1), script: 'A: El ayuntamiento empezará en marzo las obras del nuevo carril para bicicletas, que conectará el campus universitario con el centro de la ciudad. Se espera que esté terminado antes del verano.' } },
      { q: 'El equipo de baloncesto…', options: ['perdió la final.', 'ganó su primer campeonato.', 'cambió de entrenador.'], answer: 1,
        audio: { speakers: one('es-AR', 1), script: 'A: Noche histórica para el club de básquet de la ciudad, que ganó ayer el primer campeonato nacional de su historia tras vencer en la final por apenas dos puntos.' } },
      { q: 'Mañana, según el pronóstico,…', options: ['bajarán las temperaturas.', 'lloverá en todo el país.', 'hará más calor que hoy.'], answer: 0,
        audio: { speakers: one('es-PE'), script: 'A: Y el tiempo: mañana llega aire frío desde el sur y las temperaturas bajarán entre cinco y siete grados. No se esperan lluvias, pero conviene salir abrigado.' } },
    ],
  },
  {
    id: 't4', title: 'Tarea 4', type: 'match',
    instructions: 'Va a escuchar a seis personas que hablan sobre cómo aprendieron un idioma. Escuchará a cada persona dos veces. Relacione a cada persona (19–24) con el enunciado correspondiente (A–J). Hay cuatro enunciados que no debe seleccionar.',
    options: [
      { id: 'A', text: 'Aprendió el idioma viendo series.' },
      { id: 'B', text: 'Se enamoró de alguien que hablaba ese idioma.' },
      { id: 'C', text: 'Lo aprendió por obligación en el trabajo.' },
      { id: 'D', text: 'Tuvo un profesor que le hizo querer el idioma.' },
      { id: 'E', text: 'Vivió con una familia del país.' },
      { id: 'F', text: 'Usa una aplicación del móvil todos los días.' },
      { id: 'G', text: 'Abandonó el idioma y luego volvió a estudiarlo.' },
      { id: 'H', text: 'Lo aprendió de niño en casa.' },
      { id: 'I', text: 'Estudió el idioma en la universidad.' },
      { id: 'J', text: 'Prefiere la gramática a la conversación.' },
    ],
    items: [
      { q: 'Persona 1', answer: 'A', audio: { speakers: one('es-MX'), script: 'A: Yo nunca fui a clases de inglés. Lo que hice fue ver series americanas con subtítulos, primero en español y luego en inglés. Al final, ya ni los necesitaba.' } },
      { q: 'Persona 2', answer: 'E', audio: { speakers: one('es-ES'), script: 'A: Pasé un verano en Lyon, en casa de una familia francesa. Ellos no hablaban nada de español, así que no me quedó más remedio que lanzarme a hablar.' } },
      { q: 'Persona 3', answer: 'G', audio: { speakers: one('es-CO'), script: 'A: Empecé alemán en el colegio, pero lo dejé porque me parecía dificilísimo. Diez años después, cuando me ofrecieron un trabajo en Múnich, tuve que retomarlo desde cero.' } },
      { q: 'Persona 4', answer: 'B', audio: { speakers: one('es-AR'), script: 'A: Mi esposa es brasileña. Cuando la conocí, yo no sabía ni decir «obrigado». Ahora hablamos en portugués en casa y nuestros hijos son bilingües.' } },
      { q: 'Persona 5', answer: 'D', audio: { speakers: one('es-CL'), script: 'A: En el liceo tuve una profesora de italiano que nos hacía cantar ópera y cocinar pasta en clase. Gracias a ella me encantó el idioma y hoy soy traductor.' } },
      { q: 'Persona 6', answer: 'F', audio: { speakers: one('es-PE'), script: 'A: No tengo tiempo para ir a clase, así que practico japonés quince minutos al día con una app en el celular, en el autobús, camino al trabajo.' } },
    ],
  },
  {
    id: 't5', title: 'Tarea 5', type: 'match',
    instructions: 'Va a escuchar una conversación entre dos amigos, Javier y Camila. La escuchará dos veces. Indique si los enunciados (25–30) se refieren a Javier (A), a Camila (B) o a ninguno de los dos (C).',
    audio: { speakers: { A: ['es-ES', 1], B: ['es-MX', 0] }, script:
`A: ¡Camila! Cuánto tiempo. ¿Qué tal por Madrid?
B: Muy bien, Javier. Ya llevo seis meses aquí y me encanta, aunque echo de menos la comida de mi mamá.
A: Te entiendo. ¿Y el trabajo?
B: Genial. Estoy en una empresa de diseño y mis compañeros son muy amables. Lo malo es que tardo casi una hora en llegar.
A: Pues yo he cambiado de trabajo hace poco. Ahora trabajo en un hotel, en recepción.
B: ¿En serio? ¿Y te gusta?
A: Sí, aunque los horarios son un poco raros: esta semana trabajo de noche. Pero hablo inglés y francés todos los días, y eso me encanta.
B: Qué envidia. Yo quiero apuntarme a clases de francés, pero no encuentro tiempo.
A: Oye, ¿y vas a volver a México en Navidad?
B: Sí, ya compré el boleto. Mis papás están felices.
A: Yo este año me quedo aquí; me toca trabajar el veinticinco.` },
    options: [{ id: 'A', text: 'Javier' }, { id: 'B', text: 'Camila' }, { id: 'C', text: 'Ninguno de los dos' }],
    items: [
      { q: 'Echa de menos la comida de su familia.', answer: 'B' },
      { q: 'Empezó un trabajo nuevo recientemente.', answer: 'A' },
      { q: 'Vive cerca de su trabajo.', answer: 'C' },
      { q: 'Usa otros idiomas en su trabajo.', answer: 'A' },
      { q: 'Ya tiene el billete para las vacaciones.', answer: 'B' },
      { q: 'Estudia francés por las tardes.', answer: 'C' },
    ],
  },
];
