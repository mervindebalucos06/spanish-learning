// DELE B2 listening practice. Original scripts with speakers from several countries.
// Clip format: see a2-listening.js.

const one = (lang, n = 0) => ({ A: [lang, n] });

export const LISTENING = [
  {
    id: 't1', title: 'Tarea 1', type: 'mc',
    instructions: 'Va a escuchar seis conversaciones breves. Escuchará cada conversación dos veces. Seleccione la respuesta correcta (1–6).',
    items: [
      { q: '¿Qué le reprocha la mujer al hombre?', options: ['Que no la avisara del cambio de planes.', 'Que llegara tarde a la cena.', 'Que olvidara su cumpleaños.'], answer: 0,
        audio: { speakers: { A: ['es-ES', 0], B: ['es-ES', 1] }, script: 'A: Te estuve esperando media hora en el restaurante.\nB: Pero si te dije que al final cenábamos en casa de Luis...\nA: ¿Que me lo dijiste? Me lo comentaste de pasada, sin confirmar nada. Podrías haberme mandado un mensaje, por lo menos.' } },
      { q: '¿Qué piensa el hombre del proyecto?', options: ['Que es demasiado caro.', 'Que es buena idea, pero precipitada.', 'Que no tiene ninguna utilidad.'], answer: 1,
        audio: { speakers: { A: ['es-MX', 0], B: ['es-MX', 1] }, script: 'A: Entonces, ¿apruebas que abramos la sucursal en Monterrey este año?\nB: A ver, la idea me parece muy acertada, no te lo niego. Pero lanzarla antes de tener el equipo formado me parece arriesgarnos demasiado. Yo esperaría al año que viene.' } },
      { q: '¿Por qué no ha ido la chica a clase?', options: ['Estaba enferma.', 'Tenía una entrevista de trabajo.', 'Se quedó dormida.'], answer: 1,
        audio: { speakers: { A: ['es-AR', 1], B: ['es-AR', 0] }, script: 'A: ¿Qué pasó que no viniste a la clase de estadística? ¿Estabas enferma?\nB: No, nada que ver. Me llamaron de una empresa de marketing para hacer una entrevista, justo a esa hora. No la podía rechazar.\nA: ¡Qué bien! ¿Y cómo te fue?' } },
      { q: '¿Qué le aconseja la farmacéutica?', options: ['Que vaya al médico si no mejora.', 'Que tome el medicamento con el estómago vacío.', 'Que deje de tomar café.'], answer: 0,
        audio: { speakers: { A: ['es-CO', 0], B: ['es-CO', 1] }, script: 'A: Tómese una pastilla cada ocho horas, siempre después de comer. Y si en tres días sigue con fiebre, no espere más: pida cita con su médico.\nB: Perfecto. ¿Y puedo tomar café?\nA: Sí, eso no afecta.' } },
      { q: 'La mujer está…', options: ['satisfecha con el resultado de la obra.', 'molesta porque la obra se ha retrasado.', 'sorprendida por el bajo precio.'], answer: 1,
        audio: { speakers: { A: ['es-CL', 0], B: ['es-CL', 1] }, script: 'A: Me dijeron que la cocina iba a estar lista en dos semanas y ya llevamos un mes y medio. Llevo semanas comiendo sándwiches.\nB: Lo siento mucho, señora; hemos tenido problemas con los proveedores.\nA: Ese no es mi problema. Necesito una fecha concreta, por favor.' } },
      { q: '¿Qué van a hacer finalmente con el regalo?', options: ['Comprar un viaje entre todos.', 'Regalarle una cena.', 'Comprarle un libro cada uno.'], answer: 0,
        audio: { speakers: { A: ['es-PE', 0], B: ['es-MX', 1] }, script: 'A: ¿Y si cada uno le compra un libro a Teresa por su jubilación?\nB: Terminará con diez libros iguales. Mejor ponemos dinero entre todos y le regalamos ese viaje a Cusco que siempre quiso hacer.\nA: Tienes razón. Hablo yo con los demás.' } },
    ],
  },
  {
    id: 't2', title: 'Tarea 2', type: 'match',
    instructions: 'Va a escuchar una conversación entre dos compañeros de trabajo, Andrés y Valeria. La escuchará dos veces. Indique si los enunciados (7–12) se refieren a Andrés (A), a Valeria (B) o a ninguno de los dos (C).',
    audio: { speakers: { A: ['es-ES', 1], B: ['es-AR', 0] }, script:
`A: Valeria, ¿has leído el correo de dirección? Quieren que volvamos a la oficina los cinco días.
B: Sí, lo leí anoche y me puse de mal humor. Yo tardo una hora y media en llegar; con el teletrabajo por fin podía llevar a mis hijos al colegio.
A: Pues a mí, sinceramente, no me parece tan mal. En casa me cuesta concentrarme: mi compañero de piso trabaja de noche y pone la música altísima por la mañana.
B: Te entiendo, pero eso tiene solución. ¿Por qué no alquilás un escritorio en un espacio de coworking?
A: Ya lo pensé, pero son carísimos en esta zona.
B: Yo voy a pedir una reunión con recursos humanos. Por lo menos quiero negociar dos días en casa.
A: Me parece justo. Si quieres, firmo contigo una carta; aunque a mí me venga bien volver, no me parece bien que lo impongan sin preguntar.
B: Te lo agradezco. Y, por cierto, ¿te enteraste de que Marcos se va de la empresa?
A: ¿Marcos? No tenía ni idea.` },
    options: [{ id: 'A', text: 'Andrés' }, { id: 'B', text: 'Valeria' }, { id: 'C', text: 'Ninguno de los dos' }],
    items: [
      { q: 'Tiene problemas para concentrarse cuando trabaja en casa.', answer: 'A' },
      { q: 'El teletrabajo le permitía conciliar mejor con su familia.', answer: 'B' },
      { q: 'Ya trabaja en un espacio de coworking.', answer: 'C' },
      { q: 'Quiere hablar con el departamento de personal.', answer: 'B' },
      { q: 'Critica la forma en que se ha tomado la decisión.', answer: 'A' },
      { q: 'Ha decidido dejar la empresa.', answer: 'C' },
    ],
  },
  {
    id: 't3', title: 'Tarea 3', type: 'mc',
    instructions: 'Va a escuchar una entrevista radiofónica a una bióloga marina. La escuchará dos veces. Seleccione la respuesta correcta (13–18).',
    audio: { speakers: { A: ['es-ES', 0], B: ['es-CL', 1] }, script:
`A: Hoy está con nosotros Isabel Fuentes, bióloga marina chilena que lleva veinte años estudiando los bosques de algas del Pacífico. Isabel, ¿qué son exactamente estos bosques?
B: Son grandes extensiones de algas gigantes, que pueden medir más de treinta metros. Funcionan como un bosque terrestre: dan refugio y alimento a cientos de especies, desde pequeños crustáceos hasta lobos marinos.
A: ¿Y por qué están en peligro?
B: Por varias razones. La principal es el aumento de la temperatura del mar, que debilita las algas. Pero también la recolección excesiva: en algunas zonas se arrancan para la industria cosmética sin ningún control.
A: Usted ha impulsado un proyecto con pescadores artesanales. ¿En qué consiste?
B: Al principio los pescadores desconfiaban de nosotros, pensaban que veníamos a prohibirles trabajar. Hoy son ellos los que vigilan las zonas protegidas y replantan algas. Han entendido que si desaparece el bosque, desaparecen también los peces de los que viven.
A: ¿Hay motivos para el optimismo?
B: Moderados. Donde se ha protegido el bosque, se ha recuperado en menos de cinco años, que es muy poco tiempo en biología. Pero si no frenamos el calentamiento del océano, todos estos esfuerzos locales no van a ser suficientes.` },
    items: [
      { q: 'Según Isabel Fuentes, los bosques de algas…', options: ['solo sirven de alimento a los lobos marinos.', 'cumplen una función parecida a la de los bosques terrestres.', 'crecen únicamente en aguas cálidas.'], answer: 1 },
      { q: 'La principal amenaza para estos bosques es…', options: ['el calentamiento del agua.', 'la pesca artesanal.', 'la contaminación por plásticos.'], answer: 0 },
      { q: 'La industria cosmética…', options: ['financia la protección de las algas.', 'ha dejado de usar algas.', 'contribuye a la sobreexplotación.'], answer: 2 },
      { q: 'Al principio, los pescadores…', options: ['apoyaron el proyecto con entusiasmo.', 'temían perder su trabajo.', 'no conocían la existencia de las algas.'], answer: 1 },
      { q: 'Actualmente, los pescadores…', options: ['participan activamente en la conservación.', 'tienen prohibido pescar en la zona.', 'trabajan para la industria cosmética.'], answer: 0 },
      { q: 'La bióloga se muestra…', options: ['totalmente pesimista.', 'convencida de que el problema está resuelto.', 'optimista, pero con reservas.'], answer: 2 },
    ],
  },
  {
    id: 't4', title: 'Tarea 4', type: 'match',
    instructions: 'Va a escuchar a seis personas que hablan sobre su relación con la tecnología. Escuchará a cada persona dos veces. Relacione a cada persona (19–24) con el enunciado correspondiente (A–J). Hay cuatro enunciados que no debe seleccionar.',
    options: [
      { id: 'A', text: 'Ha decidido limitar el tiempo que pasa conectado.' },
      { id: 'B', text: 'Considera que la tecnología le ha abierto oportunidades profesionales.' },
      { id: 'C', text: 'Se arrepiente de haber publicado algo en internet.' },
      { id: 'D', text: 'Ha aprendido a usar la tecnología gracias a un familiar.' },
      { id: 'E', text: 'Desconfía de cómo se usan sus datos personales.' },
      { id: 'F', text: 'Echa de menos la época anterior a los teléfonos inteligentes.' },
      { id: 'G', text: 'Trabaja desarrollando aplicaciones.' },
      { id: 'H', text: 'No tiene teléfono móvil.' },
      { id: 'I', text: 'Usa la tecnología para mantener el contacto con personas lejanas.' },
      { id: 'J', text: 'Cree que los videojuegos son educativos.' },
    ],
    items: [
      { q: 'Persona 1', answer: 'A', audio: { speakers: one('es-ES'), script: 'A: Me di cuenta de que miraba el móvil más de cien veces al día. Así que ahora lo apago a las nueve de la noche y los domingos ni lo toco. Duermo muchísimo mejor.' } },
      { q: 'Persona 2', answer: 'B', audio: { speakers: one('es-MX', 1), script: 'A: Soy ilustradora y vivo en un pueblo pequeño. Sin internet, nunca habría conseguido clientes en Estados Unidos y en Europa. Las redes me han dado una carrera.' } },
      { q: 'Persona 3', answer: 'E', audio: { speakers: one('es-AR', 1), script: 'A: Cada vez que acepto las condiciones de una aplicación me pregunto qué harán con mi información: dónde vivo, qué compro, con quién hablo... No me fío nada, la verdad.' } },
      { q: 'Persona 4', answer: 'D', audio: { speakers: one('es-CO'), script: 'A: Yo tengo ochenta años y hasta hace poco no sabía ni mandar un correo. Mi nieta tuvo mucha paciencia conmigo y ahora hago hasta videollamadas.' } },
      { q: 'Persona 5', answer: 'C', audio: { speakers: one('es-CL'), script: 'A: Cuando tenía diecinueve años subí unas fotos de una fiesta que no debería haber subido. Años después, en una entrevista de trabajo, me preguntaron por ellas. Fue muy incómodo.' } },
      { q: 'Persona 6', answer: 'I', audio: { speakers: one('es-PE', 1), script: 'A: Mis dos hijos viven fuera, uno en Madrid y otra en Toronto. Gracias a las videollamadas desayunamos juntos todos los domingos, aunque sea a través de una pantalla.' } },
    ],
  },
  {
    id: 't5', title: 'Tarea 5', type: 'mc',
    instructions: 'Va a escuchar parte de una conferencia sobre el sueño. La escuchará dos veces. Seleccione la respuesta correcta (25–30).',
    audio: { speakers: one('es-MX'), script:
`A: Buenas tardes. Durante mucho tiempo se pensó que dormir era simplemente un estado de inactividad, una pausa en la que el cerebro se apagaba. Hoy sabemos que es todo lo contrario: mientras dormimos, el cerebro trabaja intensamente.
Una de sus tareas principales es consolidar la memoria. Lo que aprendemos durante el día se reorganiza por la noche, de modo que los recuerdos importantes se refuerzan y los irrelevantes se eliminan. Por eso, estudiar toda la noche antes de un examen es, paradójicamente, una de las peores estrategias posibles.
Otra función que se ha descubierto recientemente es la limpieza. Durante el sueño profundo, el cerebro elimina sustancias de desecho que se acumulan durante la vigilia. Algunos investigadores relacionan la falta crónica de sueño con un mayor riesgo de enfermedades neurodegenerativas, aunque todavía faltan estudios concluyentes.
Ahora bien, ¿cuánto debemos dormir? La recomendación general para adultos es de siete a nueve horas, pero importa tanto la cantidad como la regularidad. Acostarse y levantarse a la misma hora, incluso los fines de semana, ayuda a que el reloj biológico funcione correctamente.
Por último, un consejo práctico: la luz de las pantallas por la noche retrasa la producción de melatonina, la hormona que nos ayuda a dormir. No se trata de prohibir el teléfono, sino de dejarlo al menos una hora antes de acostarse.` },
    items: [
      { q: 'Según el conferenciante, antes se creía que durante el sueño…', options: ['el cerebro no hacía nada.', 'se consolidaba la memoria.', 'se producían más hormonas.'], answer: 0 },
      { q: 'Estudiar toda la noche antes de un examen…', options: ['es eficaz si se hace a menudo.', 'impide que se consolide lo aprendido.', 'mejora la memoria a corto plazo.'], answer: 1 },
      { q: 'Durante el sueño profundo, el cerebro…', options: ['elimina residuos.', 'crea recuerdos nuevos.', 'deja de consumir energía.'], answer: 0 },
      { q: 'La relación entre falta de sueño y enfermedades neurodegenerativas…', options: ['está totalmente demostrada.', 'se ha descartado.', 'todavía no está confirmada.'], answer: 2 },
      { q: 'Además de dormir suficientes horas, es importante…', options: ['dormir la siesta.', 'tener horarios regulares.', 'dormir más los fines de semana.'], answer: 1 },
      { q: 'En cuanto a las pantallas, el conferenciante recomienda…', options: ['no usarlas en el dormitorio.', 'dejar de usarlas un rato antes de dormir.', 'reducir su brillo durante el día.'], answer: 1 },
    ],
  },
];
