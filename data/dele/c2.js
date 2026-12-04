// DELE C2 practice content. Original texts written for this site in the DELE C2 task formats:
// test 1 combines use of language, reading and listening; tests 2 and 3 integrate skills.
// mc items: answer = index of the correct option. match items: answer = option id.

const ES = (n = 0) => ['es-ES', n];
const MX = (n = 0) => ['es-MX', n];
const AR = (n = 0) => ['es-AR', n];
const CO = (n = 0) => ['es-CO', n];
const CL = (n = 0) => ['es-CL', n];
const PE = (n = 0) => ['es-PE', n];

const USE_READING_LISTENING = [
  {
    id: 't1', title: 'Tarea 1', type: 'mc',
    instructions: 'Lea el texto y elija la opción correcta para cada hueco (1–6).',
    texts: [{ title: 'La tiranía de la productividad', body:
`Pocas palabras han colonizado nuestro vocabulario con tanta [1] como «productividad». Lo que en su origen era un término propio de la economía industrial se ha infiltrado en los ámbitos más íntimos: hablamos de un fin de semana «productivo», de «optimizar» el sueño y hasta de «rentabilizar» las vacaciones. No es de extrañar, por tanto, que el descanso haya acabado por [2] como una pérdida de tiempo que conviene minimizar.

Los filósofos que han estudiado este fenómeno coinciden en que el problema no reside tanto en el trabajo como en la lógica que lo envuelve. [3] la jornada laboral se haya reducido en muchos países, la sensación de no llegar a todo es más intensa que nunca, porque la exigencia ya no procede de un jefe, sino de nosotros mismos. Nos hemos convertido, [4] la célebre expresión de Byung-Chul Han, en explotadores de nosotros mismos.

Frente a ello, algunos reivindican el derecho a la ociosidad, entendida no como pereza, sino como la capacidad de dedicar tiempo a actividades que no persiguen ningún fin [5]. Pasear sin rumbo, conversar sin objetivo o contemplar un paisaje serían, en este sentido, pequeños actos de resistencia. Habrá quien los tache de ingenuos; [6], quizá en esos gestos se juegue algo más importante de lo que parece.` }],
    items: [
      { q: 'Hueco 1', options: ['soltura', 'voracidad', 'parsimonia'], answer: 1 },
      { q: 'Hueco 2', options: ['percibirse', 'percibiéndose', 'que se perciba'], answer: 0 },
      { q: 'Hueco 3', options: ['Si bien', 'Aun cuando', 'Puesto que'], answer: 1 },
      { q: 'Hueco 4', options: ['a tenor de', 'según', 'a expensas de'], answer: 1 },
      { q: 'Hueco 5', options: ['ulterior', 'posterior', 'último'], answer: 0 },
      { q: 'Hueco 6', options: ['con todo', 'por lo tanto', 'de hecho'], answer: 0 },
    ],
  },
  {
    id: 't2', title: 'Tarea 2', type: 'match',
    instructions: 'Lea el texto, del que se han extraído seis fragmentos. Elija para cada hueco (7–12) el fragmento correcto (A–H). Hay dos fragmentos que no debe elegir.',
    texts: [{ title: 'El español de las dos orillas', body:
`Durante buena parte del siglo XX, las academias de la lengua concibieron su labor como la de un guardián que debía preservar el español de las influencias que amenazaban su pureza. [7] Las variedades americanas, que reúnen a nueve de cada diez hispanohablantes, aparecían en los diccionarios como desviaciones pintorescas de una norma que se fijaba, sobre todo, en Madrid.

Ese modelo empezó a resquebrajarse a finales del siglo pasado. [8] Desde entonces, las obras académicas se elaboran de manera conjunta y reconocen que no existe un único español correcto, sino una pluralidad de normas cultas igualmente legítimas.

El cambio no ha sido solo simbólico. [9] Así, una construcción como «le dije a ellos» o el uso del pretérito perfecto simple donde un peninsular emplearía el compuesto ya no se presentan como errores, sino como rasgos propios de determinadas zonas.

Con todo, persisten tensiones. [10] Los doblajes de películas, por ejemplo, siguen produciéndose en dos versiones, una para España y otra para América, como si el público de una orilla no pudiera comprender el de la otra.

Paradójicamente, internet ha hecho más por la unidad del idioma que cualquier política lingüística. [11] Un adolescente de Sevilla sabe hoy qué significa «chévere» o «al toque» sin haber cruzado nunca el Atlántico.

Quizá la lección de estas décadas sea que la unidad del español no depende de que todos hablemos igual. [12]` }],
    options: [
      { id: 'A', text: 'Esa actitud implicaba, casi siempre, tomar el uso peninsular como modelo y relegar a un segundo plano lo que se hablaba al otro lado del océano.' },
      { id: 'B', text: 'Fue entonces cuando la Real Academia Española y las academias americanas adoptaron una política lingüística panhispánica.' },
      { id: 'C', text: 'Las nuevas gramáticas describen fenómenos que antes se censuraban y precisan en qué países o registros resultan habituales.' },
      { id: 'D', text: 'Muchos hablantes siguen considerando que su propia variedad es la más clara o la más neutra, y la industria cultural no siempre ayuda a desmontar esos prejuicios.' },
      { id: 'E', text: 'La exposición diaria a creadores de contenido de todo el ámbito hispánico ha familiarizado a millones de jóvenes con léxicos ajenos.' },
      { id: 'F', text: 'Depende, más bien, de que sigamos entendiéndonos, y para eso la diversidad no es un obstáculo, sino una riqueza compartida.' },
      { id: 'G', text: 'Los lingüistas calculan que el número de hablantes nativos se duplicará antes de que acabe el siglo.' },
      { id: 'H', text: 'En la mayoría de los países americanos, el voseo ha desaparecido por completo de la lengua escrita.' },
    ],
    items: [
      { q: 'Hueco 7', answer: 'A' },
      { q: 'Hueco 8', answer: 'B' },
      { q: 'Hueco 9', answer: 'C' },
      { q: 'Hueco 10', answer: 'D' },
      { q: 'Hueco 11', answer: 'E' },
      { q: 'Hueco 12', answer: 'F' },
    ],
  },
  {
    id: 't3', title: 'Tarea 3', type: 'match',
    instructions: 'Lea cuatro reseñas de una misma novela (A–D) y relacione los enunciados (13–20) con la reseña correspondiente.',
    texts: [
      { id: 'A', title: 'A', body: 'La autora vuelve a demostrar su dominio del ritmo: cada capítulo termina en el momento justo, y el lector avanza sin darse cuenta de que lleva tres horas leyendo. Sin embargo, esa habilidad para enganchar acaba jugando en su contra, porque la trama se precipita en las últimas páginas y deja cabos sueltos que un lector exigente no perdonará.' },
      { id: 'B', title: 'B', body: 'Más que una novela, «La casa de los relojes» es un ensayo disfrazado de ficción sobre la memoria familiar. Los personajes funcionan como portavoces de ideas antes que como seres de carne y hueso, y algunos diálogos suenan a conferencia. Quien busque emoción, que mire en otra parte; quien quiera pensar, encontrará aquí material abundante.' },
      { id: 'C', title: 'C', body: 'Lo mejor del libro es su lenguaje: una prosa precisa, sin una palabra de más, que consigue que lo cotidiano resulte extraño. La autora rehúye los grandes acontecimientos y se detiene en gestos mínimos, lo que exige paciencia. Es una novela que gana con la relectura, y no me extrañaría que dentro de unos años se considere su obra mayor.' },
      { id: 'D', title: 'D', body: 'He de confesar que abandoné el libro en la página cuarenta y lo retomé meses después, por obligación profesional. Me alegro de haberlo hecho: superado un arranque innecesariamente lento, la historia de las tres hermanas adquiere una hondura conmovedora. Lástima que la edición, plagada de erratas, no esté a la altura del texto.' },
    ],
    options: [{ id: 'A', text: 'Reseña A' }, { id: 'B', text: 'Reseña B' }, { id: 'C', text: 'Reseña C' }, { id: 'D', text: 'Reseña D' }],
    items: [
      { q: '¿Qué reseña critica la calidad material del libro?', answer: 'D' },
      { q: '¿Qué reseña considera que los personajes son poco creíbles?', answer: 'B' },
      { q: '¿Qué reseña elogia el estilo de la autora por encima de la trama?', answer: 'C' },
      { q: '¿Qué reseña reprocha un final apresurado?', answer: 'A' },
      { q: '¿Qué reseñista cambió de opinión sobre el libro?', answer: 'D' },
      { q: '¿Qué reseña destaca la capacidad del libro para mantener la atención?', answer: 'A' },
      { q: '¿Qué reseña predice el reconocimiento futuro de la obra?', answer: 'C' },
      { q: '¿Qué reseña afirma que el libro interesa más por sus ideas que por su historia?', answer: 'B' },
    ],
  },
  {
    id: 't4', title: 'Tarea 4', type: 'mc',
    instructions: 'Va a escuchar un fragmento de una conferencia sobre la confianza en la ciencia. La escuchará dos veces. Seleccione la respuesta correcta (21–26).',
    audio: { speakers: { A: AR(0) }, script:
`A: Se suele decir que vivimos una crisis de confianza en la ciencia, y las encuestas parecen confirmarlo. Pero conviene matizar ese diagnóstico. Cuando se pregunta a la gente si confía en los científicos en general, la respuesta sigue siendo mayoritariamente positiva; la desconfianza aparece cuando la ciencia toca asuntos que tienen implicaciones políticas o morales, como el clima, las vacunas o la alimentación. Es decir, no desconfiamos del método, sino de las consecuencias que se derivan de él para nuestra forma de vivir. A esto se suma un malentendido sobre cómo funciona la ciencia. Durante la pandemia, muchos ciudadanos vieron cómo las recomendaciones cambiaban de una semana a otra y lo interpretaron como improvisación o como prueba de que los expertos no sabían lo que decían. En realidad, revisar una conclusión ante datos nuevos no es un fallo del sistema: es exactamente el sistema. El problema es que los científicos, y sobre todo las instituciones, comunicaron certezas donde solo había hipótesis provisionales, y cuando esas hipótesis cambiaron, pagaron el precio en credibilidad. ¿Qué podemos aprender de ello? Primero, que es preferible decir «no lo sabemos todavía» que fingir una seguridad que no se tiene. Segundo, que la divulgación no debería limitarse a transmitir resultados, sino explicar el proceso: cómo se llega a una conclusión, qué grado de incertidumbre tiene, qué podría hacerla cambiar. Y tercero, que la confianza no se exige: se construye, con transparencia y, a veces, admitiendo errores.` },
    items: [
      { q: 'Según el conferenciante, las encuestas muestran que…', options: ['la mayoría desconfía de los científicos.', 'la desconfianza depende del tema tratado.', 'la confianza en la ciencia nunca fue alta.'], answer: 1 },
      { q: 'La desconfianza se produce, sobre todo, cuando la ciencia…', options: ['afecta a cuestiones éticas o políticas.', 'utiliza un lenguaje demasiado técnico.', 'recibe financiación privada.'], answer: 0 },
      { q: 'Durante la pandemia, muchos ciudadanos interpretaron los cambios de recomendaciones como…', options: ['una prueba de rigor científico.', 'una señal de falta de conocimiento.', 'una estrategia política deliberada.'], answer: 1 },
      { q: 'Para el conferenciante, corregir una conclusión con nuevos datos…', options: ['debería evitarse para no generar confusión.', 'es algo excepcional en la ciencia.', 'forma parte del funcionamiento normal de la ciencia.'], answer: 2 },
      { q: 'El error de las instituciones fue…', options: ['presentar como seguro lo que era provisional.', 'tardar demasiado en publicar los datos.', 'no consultar a suficientes expertos.'], answer: 0 },
      { q: 'Según el conferenciante, la divulgación científica debería…', options: ['centrarse en los resultados más fiables.', 'explicar cómo se obtienen las conclusiones.', 'evitar hablar de incertidumbre.'], answer: 1 },
    ],
  },
  {
    id: 't5', title: 'Tarea 5', type: 'mc',
    instructions: 'Va a escuchar una conversación entre dos editores sobre la publicación de un libro. La escuchará dos veces. Seleccione la respuesta correcta (27–32).',
    audio: { speakers: { A: ES(1), B: MX(0) }, script:
`A: Bueno, Mariana, ¿has terminado el manuscrito de Olmedo?
B: Anoche. Y te seré sincera: me ha dejado un sabor agridulce. Hay pasajes extraordinarios, pero le sobran por lo menos cien páginas.
A: Ya me lo temía. El problema es que Olmedo no es precisamente de los que aceptan que le toquen una coma.
B: Lo sé, pero tampoco podemos publicar un ladrillo de seiscientas páginas de un autor que vendió tres mil ejemplares con su último libro. Las librerías ni lo van a poner en la mesa de novedades.
A: Visto así… Aunque, ojo, este libro tiene algo que los anteriores no tenían. La parte del exilio de la abuela es de lo mejor que he leído este año.
B: En eso estamos de acuerdo. Precisamente por eso creo que hay que recortar lo demás: esa parte queda sepultada entre digresiones que no aportan nada.
A: ¿Y cómo se lo planteamos sin que se ofenda y se vaya con otra editorial?
B: Yo no le hablaría de recortes. Le propondría trabajar juntos en una «segunda versión», y le haría ver que el editor de su primera novela, la que funcionó, también le pidió cambios.
A: Buena jugada. Recordarle su éxito en vez de su fracaso.
B: Exacto. Y si se niega en redondo, al menos habremos intentado salvar el libro. Pero sinceramente, no lo publicaría tal como está.
A: Me parece razonable. ¿Le escribes tú o lo llamo yo?
B: Mejor llámalo tú, que te tiene más confianza. Yo preparo las notas para la reunión.` },
    items: [
      { q: 'La opinión de Mariana sobre el manuscrito es que…', options: ['es excelente y no necesita cambios.', 'tiene calidad, pero es demasiado largo.', 'no merece ser publicado.'], answer: 1 },
      { q: 'Sobre el autor, el editor comenta que…', options: ['suele aceptar las sugerencias.', 'se resiste a que modifiquen sus textos.', 'quiere cambiar de editorial.'], answer: 1 },
      { q: 'Mariana menciona las ventas del libro anterior para…', options: ['justificar la necesidad de un libro más corto.', 'proponer una gran campaña publicitaria.', 'demostrar que el autor es muy conocido.'], answer: 0 },
      { q: 'Ambos editores coinciden en que…', options: ['el libro debería dividirse en dos.', 'una parte del libro es especialmente buena.', 'las digresiones enriquecen la novela.'], answer: 1 },
      { q: 'Para convencer al autor, Mariana propone…', options: ['ofrecerle un adelanto económico mayor.', 'mencionarle su primera experiencia editorial exitosa.', 'publicar las páginas eliminadas aparte.'], answer: 1 },
      { q: 'Al final, deciden que…', options: ['el editor llamará al autor.', 'Mariana escribirá al autor.', 'publicarán el libro tal como está.'], answer: 0 },
    ],
  },
  {
    id: 't6', title: 'Tarea 6', type: 'mc',
    instructions: 'Va a escuchar ocho fragmentos breves. Escuchará cada uno dos veces. Seleccione la interpretación correcta (33–40).',
    items: [
      { q: 'El hombre da a entender que…', options: ['el proyecto avanza según lo previsto.', 'el proyecto tiene problemas serios.', 'el proyecto ya ha terminado.'], answer: 1,
        audio: { speakers: { A: ES(0), B: ES(1) }, script: 'A: ¿Cómo va lo de la reforma del edificio?\nB: Digamos que, de momento, más que avanzar, vamos apagando fuegos.' } },
      { q: 'La mujer opina que la propuesta…', options: ['es poco realista.', 'es brillante.', 'llega tarde.'], answer: 0,
        audio: { speakers: { A: AR(1), B: AR(0) }, script: 'A: ¿Qué te pareció la idea del director de duplicar las ventas en un año?\nB: Muy linda en el papel. Ahora, del dicho al hecho hay un largo trecho.' } },
      { q: '¿Qué quiere decir el hombre?', options: ['Que no tiene tiempo para el asunto.', 'Que el asunto no le importa nada.', 'Que no tiene información sobre el asunto.'], answer: 2,
        audio: { speakers: { A: CO(0), B: CO(1) }, script: 'A: ¿Sabes por qué despidieron al gerente?\nB: Ni idea, de eso no me he enterado; estoy completamente en la luna.' } },
      { q: 'La mujer está…', options: ['resignada.', 'indignada.', 'aliviada.'], answer: 1,
        audio: { speakers: { A: MX(1), B: MX(0) }, script: 'A: Te volvieron a cobrar la comisión, ¿verdad?\nB: ¡Por tercera vez! Esto ya pasa de castaño oscuro. Mañana mismo cancelo la cuenta.' } },
      { q: 'El hombre sugiere que su compañero…', options: ['habla demasiado.', 'exagera el problema.', 'debería pedir ayuda.'], answer: 1,
        audio: { speakers: { A: CL(0), B: CL(1) }, script: 'A: Si no entregamos esto hoy, la empresa se hunde.\nB: Tampoco hay que sacar las cosas de quicio. Si lo mandamos mañana a primera hora, no pasa nada.' } },
      { q: 'Según la mujer, la exposición…', options: ['no tiene nada nuevo.', 'es demasiado larga.', 'es difícil de entender.'], answer: 0,
        audio: { speakers: { A: ES(1), B: ES(0) }, script: 'A: ¿Merece la pena la exposición del museo?\nB: Pse… Es más de lo mismo: los mismos cuadros de siempre con otro título.' } },
      { q: 'El hombre…', options: ['acepta la invitación.', 'rechaza la invitación con cortesía.', 'propone otra fecha.'], answer: 1,
        audio: { speakers: { A: PE(0), B: PE(1) }, script: 'A: ¿Te animas a venir a la cena del sábado?\nB: Te lo agradezco muchísimo, de verdad, pero ese fin de semana lo tengo comprometido.' } },
      { q: 'La mujer da a entender que el nuevo jefe…', options: ['es muy exigente.', 'aún no ha demostrado nada.', 'es muy popular.'], answer: 1,
        audio: { speakers: { A: AR(0), B: AR(1) }, script: 'A: ¿Y qué tal el nuevo jefe?\nB: Mucho discurso, mucha presentación… pero hasta ahora, puro humo.' } },
    ],
  },
];

const INTEGRATED_WRITING = [
  {
    id: 't1', title: 'Tarea 1', minutes: 60, minWords: 400, maxWords: 450,
    audioLabel: 'Play the radio report',
    prompt: 'Una revista de pensamiento le ha pedido un artículo sobre el uso de la inteligencia artificial en la educación. Lea el texto y escuche el reportaje radiofónico (dos veces). Después, escriba el artículo seleccionando la información relevante de ambas fuentes. En él debe:',
    points: ['presentar el debate;', 'exponer los argumentos de ambas fuentes, sin copiarlos;', 'contrastar las distintas posturas;', 'aportar su propia valoración razonada.'],
    texts: [{ title: 'Texto: «El profesor que nunca se cansa»', body:
`Los defensores de la inteligencia artificial en las aulas sostienen que, por primera vez, es posible ofrecer a cada estudiante una atención personalizada. Un asistente virtual puede detectar en qué punto exacto falla un alumno al resolver una ecuación, proponerle ejercicios adaptados y repetir la explicación tantas veces como haga falta, sin perder la paciencia. Para los estudiantes que no pueden pagar clases particulares, esto supondría una democratización del apoyo escolar.

Además, liberaría a los docentes de tareas repetitivas, como corregir ejercicios mecánicos, para que puedan dedicarse a lo que ninguna máquina hace bien: motivar, orientar y acompañar.` }],
    audio: { speakers: { A: ES(0), B: CO(1) }, script:
`A: En el instituto Miguel Hernández llevan un año usando asistentes de inteligencia artificial en las clases de matemáticas. Hablamos con su directora.
B: Los resultados son desiguales. Los alumnos que ya tenían buenos hábitos de estudio han mejorado mucho, porque usan la herramienta para practicar. Pero los que tenían dificultades la usan, sobre todo, para obtener la respuesta sin esforzarse. En otras palabras, la tecnología ha ampliado la distancia entre unos y otros.
A: ¿Y los profesores?
B: Les ha ahorrado tiempo en corrección, eso es cierto. Pero han tenido que dedicar muchas horas a rediseñar las tareas, porque cualquier ejercicio que se pueda resolver con una pregunta al asistente ya no sirve para evaluar. Hemos vuelto a los exámenes orales y al trabajo en clase. Lo más importante que hemos aprendido es que la herramienta no educa por sí sola: depende completamente de cómo se integre en el aula.` },
    model: 'La inteligencia artificial en el aula: ¿aliada o atajo?\n\nPocas innovaciones han despertado tantas expectativas en el mundo educativo como la inteligencia artificial. Sus defensores la presentan como la solución a un problema histórico, la imposibilidad de atender a cada estudiante según su ritmo, mientras que quienes ya la han llevado a las aulas ofrecen un balance bastante más matizado.\n\nEl argumento a favor es poderoso. Un asistente virtual es capaz de identificar el error concreto de un alumno, proponerle ejercicios adecuados a su nivel y explicarle un concepto una y otra vez sin mostrar cansancio. Para las familias que no pueden permitirse clases particulares, esta ayuda supondría una auténtica democratización del refuerzo escolar. Por otra parte, al encargarse de tareas mecánicas como la corrección de ejercicios, la máquina permitiría a los profesores concentrarse en aquello que les es propio: motivar y acompañar.\n\nSin embargo, la experiencia de un instituto que lleva un año utilizando estas herramientas obliga a moderar el entusiasmo. Según su directora, los resultados han sido desiguales: los estudiantes con buenos hábitos han aprovechado el asistente para practicar y han mejorado notablemente, mientras que los que tenían más dificultades lo han empleado como un atajo para obtener respuestas sin esfuerzo. La consecuencia es paradójica: una tecnología que prometía reducir las desigualdades ha terminado ampliándolas. Además, el ahorro de tiempo en la corrección se ha visto compensado por la necesidad de rediseñar la evaluación, que ha vuelto a apoyarse en exámenes orales y en el trabajo en clase.\n\nAmbas fuentes coinciden, no obstante, en un punto esencial: el papel del docente sigue siendo insustituible. Lo que las separa es la confianza en que la herramienta funcione por sí misma. El texto parece dar por supuesto que una atención personalizada se traduce automáticamente en aprendizaje; la experiencia del instituto demuestra que, sin una guía, el alumno tiende a buscar el camino más corto.\n\nA mi juicio, el debate no debería plantearse en términos de aceptar o rechazar la inteligencia artificial, que ya forma parte de la vida de los estudiantes, sino de decidir cómo integrarla. Ello exige formar al profesorado, diseñar tareas en las que el proceso importe tanto como el resultado y, sobre todo, enseñar a los alumnos a usar estas herramientas como un apoyo para pensar y no como un sustituto del pensamiento. Solo entonces la promesa de un profesor que nunca se cansa podrá beneficiar a quienes más lo necesitan.',
  },
  {
    id: 't2', title: 'Tarea 2', minutes: 45, minWords: 150, maxWords: 180,
    prompt: 'Usted trabaja en el ayuntamiento. Lea la nota interna que ha recibido y redacte el aviso que se publicará en la web municipal para informar a los vecinos. Debe adaptar el registro y la información a los destinatarios.',
    texts: [{ title: 'Nota interna', body:
`De: Servicio de Obras
Para: Comunicación

Del 3 al 28 de abril se acometerá la sustitución de la red de saneamiento en la calle Mayor (tramo entre la plaza de España y la avenida del Río). Corte total al tráfico rodado en ese tramo. Acceso peatonal garantizado mediante pasarelas. Carga y descarga: de 7:00 a 9:00, por la calle Huertas. Líneas 2 y 5 de autobús desviadas por la avenida del Río (paradas provisionales señalizadas). Posibles cortes puntuales de agua, que se avisarán con 24 h de antelación mediante carteles en los portales. Consultas: Oficina de Atención Ciudadana, 010.` }],
    points: ['explicar en qué consisten las obras y cuándo serán;', 'informar de cómo afectan al tráfico, a los peatones y al transporte;', 'avisar de los posibles cortes de agua;', 'indicar dónde se puede pedir información.'],
    model: 'Obras en la calle Mayor del 3 al 28 de abril\n\nEl Ayuntamiento informa a los vecinos de que, entre el 3 y el 28 de abril, se renovará la red de alcantarillado de la calle Mayor, en el tramo comprendido entre la plaza de España y la avenida del Río.\n\nDurante esas semanas, el tramo permanecerá cerrado a los vehículos. Los peatones podrán seguir circulando con total seguridad gracias a las pasarelas instaladas, y los comercios podrán recibir mercancías de 7:00 a 9:00 a través de la calle Huertas.\n\nLas líneas 2 y 5 de autobús circularán por la avenida del Río, donde encontrará paradas provisionales debidamente señalizadas.\n\nEs posible que sea necesario cortar el suministro de agua en algún momento. En ese caso, se avisará con un día de antelación mediante carteles en los portales.\n\nPara cualquier duda, puede llamar a la Oficina de Atención Ciudadana en el 010. Agradecemos de antemano su paciencia y comprensión.',
  },
  {
    id: 't3', title: 'Tarea 3', minutes: 45, minWords: 220, maxWords: 250,
    prompt: 'Elija solo una de las dos opciones.',
    options: [
      {
        id: 'A', title: 'Opción 1: artículo de opinión',
        prompt: 'Escriba un artículo de opinión para un periódico digital con el título «¿Tiene sentido seguir aprendiendo idiomas en la era de la traducción automática?». En él debe:',
        points: ['plantear la cuestión;', 'presentar argumentos a favor y en contra;', 'ilustrarlos con ejemplos;', 'defender una conclusión personal.'],
        model: '¿Tiene sentido seguir aprendiendo idiomas en la era de la traducción automática?\n\nBasta con apuntar el móvil a un menú en japonés para leerlo en español al instante. Ante semejante prodigio, es lógico que muchos se pregunten si merece la pena dedicar años a estudiar una lengua extranjera.\n\nLos argumentos en contra son difíciles de rebatir en lo práctico. Para pedir un café, reservar un hotel o entender un correo profesional, la traducción automática es ya más que suficiente, y lo será cada vez más. Invertir cientos de horas en una lengua para esas tareas parece, en términos de eficiencia, un despilfarro.\n\nSin embargo, reducir un idioma a un instrumento para intercambiar información es no entender qué es una lengua. Quien aprende portugués no solo adquiere palabras, sino una manera distinta de bromear, de discutir o de expresar la nostalgia. Ninguna aplicación nos hará reír con el chiste de un amigo brasileño ni nos permitirá ganarnos la confianza de un cliente que aprecia el esfuerzo de que le hablemos en su lengua.\n\nPor otra parte, aprender un idioma transforma a quien lo aprende: ejercita la memoria, obliga a ponerse en el lugar del otro y relativiza nuestras propias certezas.\n\nPor todo ello, creo que la traducción automática no hará innecesario aprender idiomas; simplemente nos liberará de estudiarlos por obligación y nos permitirá hacerlo por lo que siempre fueron: una forma de acercarnos a los demás.',
      },
      {
        id: 'B', title: 'Opción 2: carta formal',
        prompt: 'Usted ha asistido a un congreso profesional que le ha decepcionado por su organización. Escriba una carta a la entidad organizadora en la que:',
        points: ['se presente y explique el motivo de la carta;', 'detalle los problemas con argumentos;', 'reconozca los aspectos positivos;', 'formule propuestas para futuras ediciones.'],
        model: 'Estimados miembros del comité organizador:\n\nMe dirijo a ustedes en calidad de asistente al V Congreso de Traducción Especializada, celebrado en Salamanca los días 14 y 15 de octubre, con el propósito de trasladarles algunas observaciones que, confío, contribuyan a mejorar futuras ediciones.\n\nLamento decir que la organización no estuvo a la altura del prestigio del encuentro. En primer lugar, el programa sufrió cambios constantes que no se comunicaron con antelación, de modo que en varias ocasiones me presenté en una sala donde la ponencia anunciada ya no tendría lugar. En segundo lugar, el aforo de los talleres prácticos resultó claramente insuficiente: muchos asistentes que habíamos abonado la inscripción completa no pudimos acceder a ninguno. Por último, la ausencia de conexión a internet dificultó seguir las presentaciones que remitían a recursos en línea.\n\nQuisiera, no obstante, destacar la calidad de las ponencias y la amabilidad del personal voluntario, que hizo lo posible por paliar estas deficiencias. Asimismo, la mesa redonda sobre traducción jurídica fue, sin duda, uno de los momentos más enriquecedores de las dos jornadas.\n\nDe cara a próximas ediciones, me permito sugerir que se publique un programa definitivo con una semana de antelación, que la inscripción a los talleres se gestione previamente en línea y que se garantice una conexión estable en todas las salas.\n\nAgradeciéndoles de antemano su atención, les saluda atentamente,\n\nCristina Lozano',
      },
    ],
  },
];

const INTEGRATED_SPEAKING = [
  {
    id: 't1', title: 'Tarea 1 · Exposición a partir de varios textos', prep: 30, speak: 6,
    prompt: 'Lea los textos y prepare una exposición de 4 a 6 minutos sobre el tema «El turismo masivo en las ciudades». Debe presentar las distintas posturas y sintetizar la información, sin leer los textos.',
    texts: [
      { title: 'Texto 1: Una vecina del centro histórico', body: 'En mi edificio quedan dos familias. El resto son pisos turísticos. Los alquileres se han triplicado, la panadería de toda la vida es ahora una tienda de recuerdos y por la noche no se puede dormir por el ruido de las maletas. No estoy en contra de los turistas, pero el barrio ha dejado de ser un lugar donde vivir para convertirse en un decorado.' },
      { title: 'Texto 2: Un representante del sector hotelero', body: 'El turismo genera más del diez por ciento del empleo de la ciudad y financia, a través de impuestos, buena parte de los servicios públicos. Demonizarlo es injusto. El problema no es el número de visitantes, sino la falta de planificación: hay que repartirlos mejor por los barrios y a lo largo del año, y regular las viviendas turísticas ilegales.' },
      { title: 'Texto 3: Un informe de la universidad', body: 'Las ciudades que han limitado las licencias de pisos turísticos han frenado la subida de los alquileres, pero no la han revertido. Las tasas turísticas resultan eficaces cuando su recaudación se destina de manera visible a los barrios afectados. Las medidas aisladas, sin participación vecinal, suelen generar rechazo por parte de todos los sectores.' },
    ],
    points: ['presente el tema;', 'exponga las posturas de los tres textos;', 'relacione y contraste la información;', 'termine con una síntesis.'],
    tips: ['El tema que voy a tratar es…', 'Mientras que la vecina denuncia…, el sector hotelero subraya…', 'El informe aporta datos que matizan…', 'Todo ello pone de manifiesto que…', 'En síntesis,…'],
  },
  {
    id: 't2', title: 'Tarea 2 · Conversación', prep: 0, speak: 6,
    prompt: 'El examinador le hace preguntas sobre su exposición. Defienda su postura con argumentos y matices.',
    voice: 'es-ES',
    examiner: ['¿Cuál de las posturas le parece más convincente y por qué?', '¿Cree que las tasas turísticas son justas para los visitantes?', '¿Cómo se vive el turismo en su ciudad o en su país?', 'Si fuera alcalde de una ciudad saturada, ¿qué medida tomaría primero?', '¿Hasta qué punto es responsable el propio turista?'],
    points: ['argumente con precisión;', 'matice sus opiniones;', 'reaccione a las objeciones.'],
    tips: ['Me parece más convincente…, en la medida en que…', 'No es tanto… como…', 'Habría que matizar que…', 'Si yo estuviera en su lugar,…', 'No se trata de culpar a…, sino de…'],
  },
  {
    id: 't3', title: 'Tarea 3 · Debate', prep: 0, speak: 5,
    prompt: 'El examinador defiende la siguiente postura: «Las ciudades deberían limitar el número de turistas que pueden entrar cada día». Debata con él, refute sus argumentos y defienda su opinión.',
    voice: 'es-ES',
    examiner: ['Venecia ya cobra una entrada en temporada alta. Es la única forma de proteger la ciudad, ¿no le parece?', 'Pero si no se limita, los vecinos acabarán marchándose todos.', 'Usted habla de repartir a los turistas, pero nadie quiere ir a los barrios sin monumentos.', 'Entonces, ¿qué propone exactamente?', 'Bueno, quizá podamos estar de acuerdo en algo. ¿En qué?'],
    points: ['exprese acuerdo o desacuerdo con argumentos;', 'rebata con cortesía;', 'busque puntos en común.'],
    tips: ['Comprendo su postura, pero no la comparto porque…', 'Eso es cierto solo en parte:…', 'Me temo que esa medida podría tener el efecto contrario…', 'Lo que yo planteo es…', 'En lo que sí coincidimos es en que…'],
  },
];

export const SETS = [{
  id: 'c2-1',
  title: 'Modelo 1',
  tests: {
    'use-reading-listening': USE_READING_LISTENING,
    'integrated-writing': INTEGRATED_WRITING,
    'integrated-speaking': INTEGRATED_SPEAKING,
  },
}];
