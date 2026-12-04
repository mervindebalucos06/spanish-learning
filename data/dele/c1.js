// DELE C1 practice content. Original texts written for this site in the DELE C1 task formats
// (model in use since 2024: tests 3 and 4 integrate listening/reading with writing/speaking).
// mc items: answer = index of the correct option. match items: answer = option id.
// "Hueco N" items fill the gap [N] in the task's text.

const READING_USE = [
  {
    id: 't1', title: 'Tarea 1', type: 'mc',
    instructions: 'Lea el texto y conteste a las preguntas (1–6). Seleccione la respuesta correcta (a, b o c).',
    texts: [{ title: 'Bases del programa de residencias artísticas «Territorio Creativo»', body:
`El Ayuntamiento de Villalba convoca cuatro residencias artísticas de tres meses de duración, dirigidas a creadores de cualquier nacionalidad mayores de edad que desarrollen proyectos vinculados con el entorno rural de la comarca. Las disciplinas admitidas son las artes visuales, la literatura, la música y las artes escénicas.

Cada persona seleccionada dispondrá de alojamiento gratuito en una vivienda municipal rehabilitada, así como de un espacio de trabajo compartido. Asimismo, percibirá una dotación económica de 1.800 euros brutos, que se abonará en dos plazos: el 40 % al inicio de la estancia y el resto una vez presentada la memoria final. Los gastos de desplazamiento correrán a cargo del residente, salvo en el caso de quienes acrediten unos ingresos anuales inferiores a 12.000 euros, que podrán solicitar una ayuda adicional.

Durante la residencia, los creadores se comprometen a impartir al menos un taller abierto a los vecinos y a participar en la jornada de puertas abiertas que se celebrará al final del periodo. La organización no exigirá la cesión de los derechos de las obras producidas, si bien se reserva la posibilidad de exhibirlas durante el año siguiente, siempre mencionando su autoría.

Las solicitudes deberán presentarse exclusivamente a través de la sede electrónica antes del 15 de marzo, acompañadas de un dosier con trabajos anteriores y una propuesta que no exceda las cinco páginas. No se tendrán en cuenta las propuestas que no se ajusten a esta extensión. Un jurado compuesto por tres profesionales independientes y un representante municipal valorará la calidad artística, la viabilidad del proyecto y su relación con el territorio.` }],
    items: [
      { q: 'Según las bases, pueden presentarse a la convocatoria…', options: ['solo artistas residentes en la comarca.', 'creadores adultos de cualquier país.', 'artistas que ya hayan trabajado en zonas rurales.'], answer: 1 },
      { q: 'La dotación económica se pagará…', options: ['íntegramente al comienzo de la residencia.', 'en su mayor parte tras entregar un informe final.', 'en tres plazos mensuales.'], answer: 1 },
      { q: 'Respecto a los gastos de viaje, las bases establecen que…', options: ['los cubre siempre el ayuntamiento.', 'algunos residentes podrán recibir una ayuda.', 'se descontarán de la dotación económica.'], answer: 1 },
      { q: 'Los residentes están obligados a…', options: ['organizar actividades con la población local.', 'exponer su obra durante un año.', 'vivir con otros artistas.'], answer: 0 },
      { q: 'En cuanto a las obras realizadas durante la residencia,…', options: ['pasan a ser propiedad del ayuntamiento.', 'el ayuntamiento podrá mostrarlas temporalmente.', 'no podrán exhibirse sin pagar a los autores.'], answer: 1 },
      { q: 'Una propuesta será rechazada automáticamente si…', options: ['se presenta en papel.', 'supera la extensión permitida.', 'no incluye un presupuesto.'], answer: 1 },
    ],
  },
  {
    id: 't2', title: 'Tarea 2', type: 'match',
    instructions: 'Lea el texto, del que se han extraído seis fragmentos. Elija para cada hueco (7–12) el fragmento correcto (A–H). Hay dos fragmentos que no debe elegir.',
    texts: [{ title: 'El elogio del aburrimiento', body:
`Durante siglos, el aburrimiento ha tenido mala fama. Los moralistas lo asociaban con la pereza y los médicos del siglo XIX llegaron a considerarlo una enfermedad de las clases acomodadas. [7] Bastan unos segundos de espera en una parada de autobús para que la mano busque el teléfono móvil.

Sin embargo, cada vez más investigadores sostienen que esa huida constante tiene un coste. [8] En uno de los experimentos más citados, un grupo de voluntarios que había pasado quince minutos copiando números de una guía telefónica obtuvo mejores resultados en una prueba de creatividad que otro grupo que no había realizado la tarea.

La explicación, según los psicólogos, reside en lo que ocurre en el cerebro cuando no tiene estímulos externos. [9] Es en ese estado cuando se establecen conexiones inesperadas entre ideas que en apariencia no guardan relación.

No todos los expertos, sin embargo, comparten este entusiasmo. [10] Recuerdan, además, que el aburrimiento crónico se ha relacionado con la ansiedad, la depresión y conductas de riesgo, especialmente entre adolescentes.

Quizá la clave esté en distinguir entre dos tipos de aburrimiento. [11] El segundo, en cambio, es el que aparece cuando sentimos que nuestra vida carece de sentido, y ese no conviene idealizarlo.

En cualquier caso, la propuesta de los defensores del aburrimiento no es renunciar a la tecnología, sino recuperar pequeños espacios vacíos en la rutina. [12] Puede que de ese vacío, tan incómodo al principio, surja la idea que llevábamos semanas buscando.` }],
    options: [
      { id: 'A', text: 'Hoy, en cambio, parece que hayamos declarado la guerra a cualquier momento de inactividad.' },
      { id: 'B', text: 'Lejos de apagarse, la mente se pone a divagar, repasa recuerdos e imagina escenarios futuros.' },
      { id: 'C', text: 'Advierten de que los estudios disponibles son pocos, con muestras reducidas y resultados difíciles de reproducir.' },
      { id: 'D', text: 'Según varios estudios, aburrirse de vez en cuando favorece la imaginación y la capacidad de resolver problemas.' },
      { id: 'E', text: 'El primero es pasajero y situacional, y puede servir de impulso para buscar algo nuevo que hacer.' },
      { id: 'F', text: 'Caminar sin auriculares, esperar sin mirar la pantalla o mirar por la ventana del tren son buenos ejemplos.' },
      { id: 'G', text: 'Por eso, muchas escuelas han prohibido los teléfonos móviles en el recreo.' },
      { id: 'H', text: 'Los participantes que más se aburrieron fueron también los que abandonaron antes la prueba.' },
    ],
    items: [
      { q: 'Hueco 7', answer: 'A' },
      { q: 'Hueco 8', answer: 'D' },
      { q: 'Hueco 9', answer: 'B' },
      { q: 'Hueco 10', answer: 'C' },
      { q: 'Hueco 11', answer: 'E' },
      { q: 'Hueco 12', answer: 'F' },
    ],
  },
  {
    id: 't3', title: 'Tarea 3', type: 'mc',
    instructions: 'Lea el texto y conteste a las preguntas (13–18). Seleccione la respuesta correcta (a, b o c).',
    texts: [{ title: 'Traducir lo intraducible', body:
`Cuando le preguntan por la palabra más difícil que ha tenido que traducir, Elena Robles no menciona ningún término técnico ni ningún juego de palabras rebuscado. Habla de «sobremesa». «En inglés no existe nada parecido», explica. «Puedes escribir "conversación después de comer", pero pierdes todo lo que implica: que nadie tiene prisa, que la comida es solo una excusa, que esas horas son quizá lo más importante del día».

Robles lleva veinticinco años traduciendo novela latinoamericana al inglés y ha desarrollado lo que ella misma denomina una «ética de la pérdida». Parte de una premisa incómoda para los lectores: toda traducción es, inevitablemente, una versión empobrecida del original en algunos aspectos y enriquecida en otros. «El error es creer que el traductor es invisible. Cada decisión que tomo deja huella, y lo honesto es asumirlo».

Esa honestidad no la lleva, sin embargo, a llenar sus traducciones de notas a pie de página, un recurso que considera casi siempre una derrota. «Si el lector tiene que interrumpir la lectura para consultar una nota, la novela deja de funcionar como novela. Prefiero que el contexto vaya aclarando el sentido, aunque eso me obligue a reescribir una frase diez veces».

Lo que sí defiende es conservar ciertas palabras en español cuando su presencia aporta algo. No se trata de exotismo, insiste, sino de respetar la textura del original. «Si un personaje dice "mija", traducirlo por "honey" lo convierte en otra persona. Prefiero dejarlo y que el lector anglófono se acostumbre, igual que se ha acostumbrado a "tapas" o a "fiesta"».

En los últimos años, la irrupción de la traducción automática ha cambiado las condiciones de su oficio. Muchas editoriales ofrecen ahora encargos de «posedición», en los que el traductor corrige un texto generado por una máquina, a cambio de tarifas considerablemente más bajas. Robles no rechaza la tecnología, que usa para consultar terminología, pero se niega a aceptar esos encargos en literatura. «La máquina te da una frase correcta y te roba la pregunta que importa: ¿cómo lo diría este autor si escribiera en mi lengua?».` }],
    items: [
      { q: 'Según Elena Robles, la palabra «sobremesa» es difícil de traducir porque…', options: ['tiene varios significados en español.', 'expresa una costumbre con un valor cultural propio.', 'se usa poco en la literatura actual.'], answer: 1 },
      { q: 'La «ética de la pérdida» de Robles consiste en…', options: ['aceptar que el traductor influye en el texto.', 'intentar que la traducción sea idéntica al original.', 'traducir solo obras que conoce bien.'], answer: 0 },
      { q: 'Sobre las notas a pie de página, Robles opina que…', options: ['son imprescindibles en la literatura latinoamericana.', 'deben usarse solo para las palabras en español.', 'suelen perjudicar la experiencia de lectura.'], answer: 2 },
      { q: 'Robles mantiene algunas palabras en español para…', options: ['dar un toque exótico a la novela.', 'preservar la identidad de los personajes.', 'facilitar el trabajo de las editoriales.'], answer: 1 },
      { q: 'La «posedición» consiste en…', options: ['revisar un texto traducido por una máquina.', 'traducir de nuevo obras ya traducidas.', 'corregir las pruebas de imprenta de un libro.'], answer: 0 },
      { q: 'Con respecto a la traducción automática, Robles…', options: ['la rechaza en todas sus formas.', 'la utiliza para algunas consultas.', 'cree que mejorará la literatura traducida.'], answer: 1 },
    ],
  },
  {
    id: 't4', title: 'Tarea 4', type: 'match',
    instructions: 'Lea las opiniones de cuatro personas sobre el teletrabajo (A–D) y relacione los enunciados (19–26) con la persona correspondiente.',
    texts: [
      { id: 'A', title: 'A. Ignacio, programador', body: 'Llevo cuatro años trabajando desde casa y no volvería a la oficina ni por un aumento de sueldo. Recuperé las dos horas diarias que perdía en el tráfico y ahora las dedico a correr y a cocinar. Eso sí, al principio me costó poner límites: contestaba correos a las once de la noche. Tuve que imponerme un horario estricto y apagar el portátil a las seis.' },
      { id: 'B', title: 'B. Carolina, directora de recursos humanos', body: 'Desde mi puesto veo las dos caras. La productividad no ha bajado, al contrario, pero hemos detectado que los empleados más jóvenes aprenden mucho más despacio. El conocimiento que se transmite escuchando una llamada del compañero de al lado no se recoge en ningún manual. Por eso hemos implantado un modelo híbrido, con tres días presenciales para los recién llegados.' },
      { id: 'C', title: 'C. Marta, diseñadora y madre de dos hijos', body: 'Me venden el teletrabajo como una conquista, pero en mi caso ha supuesto trabajar con interrupciones constantes. Mi empresa da por hecho que, como estoy en casa, puedo atender a mis hijos y a los clientes a la vez. Echo de menos la oficina, no tanto por el trabajo como por las conversaciones con los compañeros, que eran mi única vida social entre semana.' },
      { id: 'D', title: 'D. Ramón, alcalde de un pueblo de 600 habitantes', body: 'Para nosotros el teletrabajo ha sido una bendición. En tres años se han instalado aquí once familias que trabajan para empresas de Madrid o de Barcelona, y gracias a ellas hemos podido mantener abierta la escuela. El reto ahora es que se integren de verdad: algunos viven aquí, pero no participan en nada.' },
    ],
    options: [{ id: 'A', text: 'Ignacio' }, { id: 'B', text: 'Carolina' }, { id: 'C', text: 'Marta' }, { id: 'D', text: 'Ramón' }],
    items: [
      { q: '¿Quién señala que algunas personas no se implican en la vida de la comunidad?', answer: 'D' },
      { q: '¿Quién tuvo que aprender a desconectar del trabajo?', answer: 'A' },
      { q: '¿Quién cree que el teletrabajo dificulta la formación de los nuevos empleados?', answer: 'B' },
      { q: '¿Quién se queja de que no se respeta su tiempo de trabajo?', answer: 'C' },
      { q: '¿Quién destaca el ahorro de tiempo en desplazamientos?', answer: 'A' },
      { q: '¿Quién valora el efecto del teletrabajo en los servicios públicos?', answer: 'D' },
      { q: '¿Quién echa de menos el contacto social con sus colegas?', answer: 'C' },
      { q: '¿Quién ha participado en el diseño de un sistema mixto?', answer: 'B' },
    ],
  },
  {
    id: 't5', title: 'Tarea 5', type: 'mc',
    instructions: 'Lea el texto y elija la opción correcta para cada hueco (27–40).',
    texts: [{ title: 'Las ciudades esponja', body:
`Las inundaciones urbanas son cada vez más frecuentes, y no solo [27] al aumento de las lluvias torrenciales. Buena parte del problema reside en el propio diseño de las ciudades: el asfalto y el hormigón impiden que el agua se filtre en el suelo, [28] que acabe colapsando las alcantarillas en cuestión de minutos.

Frente a este modelo, el arquitecto chino Kongjian Yu [29] el concepto de «ciudad esponja», una ciudad capaz de absorber, almacenar y reutilizar el agua de lluvia. La idea, [30] sencilla, exige transformar profundamente el espacio urbano: sustituir pavimentos impermeables por materiales porosos, crear parques que [31] inundarse sin peligro y recuperar los ríos que en su día se enterraron bajo las avenidas.

Varias ciudades europeas ya han [32] en marcha proyectos de este tipo. Copenhague, por ejemplo, decidió replantear su urbanismo [33] de una tormenta que en 2011 causó daños millonarios. [34] entonces, la ciudad ha construido plazas que, en caso de lluvia intensa, se convierten en estanques temporales.

Los defensores de este enfoque subrayan que sus beneficios van más [35] de la prevención de inundaciones. Las zonas verdes reducen la temperatura en verano, mejoran la calidad del aire y ofrecen espacios de encuentro a los vecinos. [36] embargo, los críticos advierten de que las obras son costosas y de que sus efectos solo se notan a largo plazo, algo que no siempre resulta atractivo para los gobiernos, más pendientes de las próximas elecciones.

[37] como sea, los expertos coinciden en que no basta con [38] infraestructuras. Hace falta también que los ciudadanos entiendan que el agua de lluvia no es un residuo del que haya que deshacerse cuanto antes, [39] un recurso. Solo así, concluyen, dejaremos de ver cada tormenta como una amenaza y empezaremos a verla como lo que es: una oportunidad [40] desaprovechar.` }],
    items: [
      { q: 'Hueco 27', options: ['debido', 'por culpa', 'gracias'], answer: 0 },
      { q: 'Hueco 28', options: ['lo cual', 'de modo', 'así'], answer: 1 },
      { q: 'Hueco 29', options: ['acuñaba', 'acuñó', 'haya acuñado'], answer: 1 },
      { q: 'Hueco 30', options: ['por', 'aunque', 'en apariencia'], answer: 2 },
      { q: 'Hueco 31', options: ['pueden', 'puedan', 'podrán'], answer: 1 },
      { q: 'Hueco 32', options: ['llevado', 'echado', 'puesto'], answer: 2 },
      { q: 'Hueco 33', options: ['a raíz', 'a causa', 'en vista'], answer: 0 },
      { q: 'Hueco 34', options: ['Hasta', 'Desde', 'A partir'], answer: 1 },
      { q: 'Hueco 35', options: ['lejos', 'fuera', 'allá'], answer: 2 },
      { q: 'Hueco 36', options: ['No', 'Sin', 'Con'], answer: 1 },
      { q: 'Hueco 37', options: ['Así', 'Fuera', 'Sea'], answer: 2 },
      { q: 'Hueco 38', options: ['construyendo', 'construir', 'que se construyan'], answer: 1 },
      { q: 'Hueco 39', options: ['pero', 'sino', 'sino que'], answer: 1 },
      { q: 'Hueco 40', options: ['que no conviene', 'para no', 'sin'], answer: 0 },
    ],
  },
];

const ES = (n = 0) => ['es-ES', n];
const MX = (n = 0) => ['es-MX', n];
const AR = (n = 0) => ['es-AR', n];
const CO = (n = 0) => ['es-CO', n];
const CL = (n = 0) => ['es-CL', n];

const LISTENING_USE = [
  {
    id: 't1', title: 'Tarea 1', type: 'mc',
    instructions: 'Va a escuchar parte de una conferencia sobre la memoria. La escuchará dos veces. Seleccione la respuesta correcta (1–6).',
    audio: { speakers: { A: ES(0) }, script:
`A: Buenas tardes. Hoy quiero desmontar una idea muy extendida: la de que la memoria funciona como una cámara que graba los hechos tal y como ocurrieron. Nada más lejos de la realidad. Cada vez que recordamos algo, el cerebro no reproduce una grabación, sino que reconstruye el recuerdo a partir de fragmentos, y en ese proceso puede modificarlo. Los neurocientíficos hablan de «reconsolidación»: al evocar un recuerdo, este se vuelve inestable durante unas horas y, al guardarse de nuevo, puede incorporar información nueva. Esto explica algo que todos hemos vivido: dos hermanos recuerdan la misma fiesta de cumpleaños de forma completamente distinta, y ambos están convencidos de tener razón. Las consecuencias van mucho más allá de las discusiones familiares. En los tribunales, durante décadas, el testimonio de un testigo presencial se consideró una de las pruebas más sólidas. Hoy sabemos que la forma de hacer las preguntas puede alterar lo que el testigo cree haber visto. En un experimento clásico, se mostró a los participantes un accidente de tráfico; a quienes se preguntó a qué velocidad iban los coches cuando «se estrellaron», calcularon una velocidad mayor que a quienes se preguntó por el momento en que «se tocaron». Y una semana después, muchos de los primeros recordaban cristales rotos que nunca existieron. Ahora bien, no deberíamos concluir que la memoria es un sistema defectuoso. Su función no es archivar el pasado con exactitud, sino ayudarnos a anticipar el futuro. Una memoria flexible nos permite combinar experiencias y adaptarnos a situaciones nuevas. Su supuesta fragilidad es, en realidad, el precio de esa flexibilidad.` },
    items: [
      { q: 'Según la conferenciante, la memoria…', options: ['guarda los hechos tal como sucedieron.', 'reconstruye los recuerdos cada vez que los usamos.', 'solo funciona bien con recuerdos recientes.'], answer: 1 },
      { q: 'La «reconsolidación» es el proceso por el cual un recuerdo…', options: ['puede cambiar al volver a guardarse.', 'se borra con el paso de los años.', 'se fija para siempre en el cerebro.'], answer: 0 },
      { q: 'El ejemplo de los dos hermanos sirve para ilustrar que…', options: ['los niños recuerdan peor que los adultos.', 'las fiestas familiares generan conflictos.', 'dos personas pueden recordar un mismo hecho de forma distinta.'], answer: 2 },
      { q: 'Sobre los testigos presenciales, la conferenciante afirma que…', options: ['nunca deberían declarar en un juicio.', 'su memoria puede verse influida por las preguntas.', 'recuerdan mejor los accidentes que otros hechos.'], answer: 1 },
      { q: 'En el experimento, algunos participantes recordaron…', options: ['detalles que no habían ocurrido.', 'la velocidad exacta de los coches.', 'el accidente con menos gravedad.'], answer: 0 },
      { q: 'La conclusión de la conferenciante es que la memoria…', options: ['es un sistema poco fiable que debemos entrenar.', 'debería estudiarse más en los tribunales.', 'es imperfecta porque está hecha para adaptarse.'], answer: 2 },
    ],
  },
  {
    id: 't2', title: 'Tarea 2', type: 'mc',
    instructions: 'Va a escuchar una conversación entre dos socios de una pequeña empresa de muebles. La escuchará dos veces. Seleccione la respuesta correcta (7–12).',
    audio: { speakers: { A: AR(0), B: MX(1) }, script:
`A: Bueno, Rodrigo, ya viste los números del trimestre. Las ventas por internet crecieron un treinta por ciento, pero la tienda física sigue perdiendo plata.
B: Lo vi, sí. Y no me sorprende. La gente entra, mira, toca los muebles y después los compra en la web porque el envío es gratis.
A: Exacto. Por eso yo creo que llegó el momento de cerrar el local y concentrarnos en la tienda online.
B: Mira, Lucía, entiendo tu razonamiento, pero no estoy de acuerdo. Para mucha gente, la tienda es justamente lo que le da confianza para comprar por internet. Si la cerramos, igual las ventas online también bajan.
A: Puede ser, pero el alquiler nos está comiendo el margen. El dueño ya nos avisó de que en enero lo sube otra vez.
B: ¿Y si buscamos un local más chico, en una zona más barata? No hace falta tener todo el catálogo expuesto. Con un espacio pequeño, tipo exposición, sería suficiente.
A: Hmm… Un showroom. No lo había pensado así. Pero habría que mudarse, hacer obras…
B: Sí, es un esfuerzo. Pero podríamos aprovechar para organizar talleres de restauración los sábados. A la gente le encanta y nos da visibilidad.
A: Eso me gusta. Hagamos una cosa: pidamos presupuestos de dos o tres locales y lo decidimos con números en la mano.
B: Trato hecho. Yo me encargo de hablar con la inmobiliaria esta semana.` },
    items: [
      { q: 'Según los datos del trimestre,…', options: ['las ventas en la tienda física han aumentado.', 'las ventas por internet han crecido.', 'la empresa ha tenido pérdidas en general.'], answer: 1 },
      { q: 'Rodrigo explica que muchos clientes…', options: ['prefieren comprar en la tienda física.', 'ven los muebles en la tienda y luego los compran en línea.', 'se quejan de los gastos de envío.'], answer: 1 },
      { q: 'Lucía propone…', options: ['cerrar la tienda física.', 'subir los precios.', 'cambiar de proveedor.'], answer: 0 },
      { q: 'Rodrigo teme que, sin la tienda,…', options: ['los empleados pierdan su trabajo.', 'bajen también las ventas por internet.', 'la competencia ocupe su lugar.'], answer: 1 },
      { q: 'Como alternativa, Rodrigo sugiere…', options: ['negociar el alquiler con el dueño.', 'trasladarse a un espacio más pequeño.', 'compartir el local con otra empresa.'], answer: 1 },
      { q: 'Al final de la conversación, los socios deciden…', options: ['cerrar la tienda en enero.', 'organizar talleres de inmediato.', 'comparar el coste de varios locales.'], answer: 2 },
    ],
  },
  {
    id: 't3', title: 'Tarea 3', type: 'mc',
    instructions: 'Va a escuchar una entrevista con una ingeniera agrónoma. La escuchará dos veces. Seleccione la respuesta correcta (13–18).',
    audio: { speakers: { A: CO(0), B: CL(1) }, script:
`A: Hoy nos acompaña Valentina Soto, ingeniera agrónoma, que lleva diez años trabajando con pequeños productores de café. Valentina, ¿cómo ha afectado el cambio climático a los cafetales?
B: De forma muy directa. El café es una planta exigente: necesita temperaturas estables. Con el calentamiento, las zonas óptimas de cultivo están subiendo por las montañas, y muchos productores de altitudes bajas ven cómo sus cosechas se reducen año tras año.
A: ¿Y la solución pasa por subir más arriba?
B: Esa es la respuesta fácil, pero tiene un problema: subir significa talar bosques que hoy protegen el agua de toda la región. Nosotros trabajamos en otra dirección: adaptar las fincas donde están.
A: ¿Cómo se hace eso?
B: Lo más eficaz, y también lo más antiguo, es la sombra. Durante décadas se promovió el café a pleno sol porque produce más a corto plazo. Hoy estamos volviendo a plantar árboles entre los cafetos: bajan la temperatura del suelo, conservan la humedad y, además, el productor puede vender la fruta o la madera.
A: ¿Los productores aceptan fácilmente ese cambio?
B: Al principio, no. Los primeros años la producción baja un poco y eso, para una familia que vive al día, es un riesgo enorme. Por eso insistimos en que haya ayudas durante la transición. Sin ellas, pedirles que se adapten es pedirles que asuman solos un problema que no causaron.
A: Para terminar, ¿qué puede hacer el consumidor?
B: Pagar un precio justo. Parece una consigna, pero es literal: un café que se vende por debajo de su coste de producción no deja margen para invertir en adaptación.` },
    items: [
      { q: 'Según Valentina, el cambio climático hace que…', options: ['el café se cultive a mayor altitud.', 'aumenten las cosechas en zonas bajas.', 'el café necesite menos agua.'], answer: 0 },
      { q: 'Valentina no recomienda subir los cultivos porque…', options: ['la tierra de montaña es poco fértil.', 'supondría destruir bosques importantes.', 'el transporte sería más caro.'], answer: 1 },
      { q: 'El método que propone Valentina consiste en…', options: ['plantar árboles entre las plantas de café.', 'cultivar variedades resistentes al sol.', 'regar los cultivos con más frecuencia.'], answer: 0 },
      { q: 'El café a pleno sol se promovió porque…', options: ['protege mejor el suelo.', 'da más producción inicialmente.', 'necesita menos mano de obra.'], answer: 1 },
      { q: 'Según Valentina, los productores dudan al principio porque…', options: ['no confían en los técnicos.', 'la producción disminuye durante un tiempo.', 'los árboles necesitan muchos cuidados.'], answer: 1 },
      { q: 'Valentina pide a los consumidores que…', options: ['beban café de comercio local.', 'consuman menos café.', 'paguen precios que cubran los costes.'], answer: 2 },
    ],
  },
  {
    id: 't4', title: 'Tarea 4', type: 'mc',
    instructions: 'Va a escuchar doce fragmentos breves de conversaciones y anuncios. Escuchará cada uno dos veces. Seleccione la respuesta correcta (19–30).',
    items: [
      { q: '¿Qué quiere decir la mujer?', options: ['Que el informe está terminado.', 'Que todavía falta trabajo.', 'Que no va a hacer el informe.'], answer: 1,
        audio: { speakers: { A: ES(1), B: ES(0) }, script: 'A: ¿Qué tal va el informe? ¿Lo tenemos para mañana?\nB: Bueno… digamos que lo tengo encarrilado, pero todavía me queda la parte de los gráficos.' } },
      { q: 'El hombre…', options: ['acepta la propuesta con entusiasmo.', 'rechaza la propuesta.', 'acepta, aunque con reservas.'], answer: 2,
        audio: { speakers: { A: MX(0), B: MX(1) }, script: 'A: ¿Te parece bien que presentemos el proyecto el lunes?\nB: Si no queda más remedio… Aunque yo habría preferido tener una semana más.' } },
      { q: '¿Qué ha pasado con el vuelo?', options: ['Se ha cancelado.', 'Saldrá más tarde.', 'Ha cambiado de puerta.'], answer: 1,
        audio: { speakers: { A: ES(0) }, script: 'A: Se informa a los pasajeros del vuelo con destino a Lima de que, por razones operativas, su salida se retrasa aproximadamente noventa minutos.' } },
      { q: 'Según la mujer, su hermano…', options: ['se arrepiente de su decisión.', 'nunca cambia de opinión.', 'tomó la decisión sin pensarlo.'], answer: 0,
        audio: { speakers: { A: AR(0), B: AR(1) }, script: 'A: ¿Y tu hermano, al final, dejó el trabajo?\nB: Sí, y ahora se tira de los pelos. Dice que si pudiera volver atrás, no lo dejaría ni loco.' } },
      { q: '¿Qué opina el hombre de la película?', options: ['Le pareció excelente.', 'Le decepcionó.', 'No la ha visto.'], answer: 1,
        audio: { speakers: { A: CO(0), B: CO(1) }, script: 'A: ¿Qué tal la película? Todo el mundo habla maravillas.\nB: Pues mira, iba con las expectativas por las nubes y salí bastante desinflado.' } },
      { q: 'En el museo, los visitantes…', options: ['pueden hacer fotos sin flash.', 'no pueden hacer fotos.', 'deben dejar las mochilas en la entrada.'], answer: 0,
        audio: { speakers: { A: CL(0) }, script: 'A: Estimados visitantes, les recordamos que está permitido fotografiar las obras, siempre que no utilicen flash ni trípode.' } },
      { q: 'La mujer llama para…', options: ['reclamar una factura.', 'cambiar una cita.', 'pedir información.'], answer: 1,
        audio: { speakers: { A: MX(0), B: MX(1) }, script: 'A: Clínica Dental Sonrisa, buenos días.\nB: Hola, tenía hora con la doctora Ruiz el jueves a las cinco, pero me ha surgido un imprevisto. ¿Habría algún hueco el viernes?' } },
      { q: '¿Qué le recomienda el hombre a su amiga?', options: ['Que acepte el trabajo.', 'Que lo piense con calma.', 'Que pida más dinero.'], answer: 1,
        audio: { speakers: { A: ES(0), B: ES(1) }, script: 'A: Me han ofrecido el puesto en Valencia, pero me tienen que contestar mañana.\nB: Yo no me precipitaría. Consúltalo con la almohada y mañana decides.' } },
      { q: 'El hombre dice que el restaurante…', options: ['es caro pero merece la pena.', 'es barato y la comida es buena.', 'ha bajado de calidad.'], answer: 2,
        audio: { speakers: { A: AR(1), B: AR(0) }, script: 'A: ¿Vamos al restaurante de la esquina?\nB: Antes era una maravilla, pero desde que cambió de dueño no es ni la sombra de lo que era.' } },
      { q: 'Según el anuncio, la oferta…', options: ['dura todo el mes.', 'termina hoy.', 'empieza mañana.'], answer: 1,
        audio: { speakers: { A: CO(1) }, script: 'A: ¡Últimas horas! Solo hasta la medianoche de hoy, todos los colchones con un cuarenta por ciento de descuento.' } },
      { q: '¿Qué le pasa a la mujer?', options: ['Está muy cansada.', 'Está muy ocupada.', 'Está enfadada.'], answer: 1,
        audio: { speakers: { A: CL(1), B: CL(0) }, script: 'A: ¿Te vienes a tomar algo esta tarde?\nB: Imposible, estoy hasta arriba: tengo tres entregas esta semana y no doy abasto.' } },
      { q: 'El profesor quiere que los alumnos…', options: ['entreguen el trabajo antes.', 'citen sus fuentes.', 'trabajen en grupo.'], answer: 1,
        audio: { speakers: { A: ES(1) }, script: 'A: Recuerden que cualquier dato o idea que no sea suya debe ir acompañado de la referencia correspondiente. Los trabajos sin bibliografía no se evaluarán.' } },
    ],
  },
];

const INTEGRATED_WRITING = [
  {
    id: 't1', title: 'Tarea 1', minutes: 50, minWords: 220, maxWords: 250,
    audioLabel: 'Play the lecture',
    prompt: 'Usted colabora con una revista de divulgación y le han pedido un artículo sobre los efectos de la luz artificial nocturna. Escuche la conferencia (dos veces) y tome notas. Después, escriba el artículo. En él debe:',
    points: ['presentar el problema de la contaminación lumínica;', 'explicar sus efectos en la salud y en la naturaleza, según la conferencia;', 'mencionar las soluciones propuestas;', 'dar su opinión sobre lo que deberían hacer las ciudades.'],
    audio: { speakers: { A: ES(0) }, script:
`A: Hace apenas un siglo, cualquier persona podía ver la Vía Láctea desde su casa. Hoy, más de un tercio de la humanidad no la ha visto nunca. La causa es la contaminación lumínica: el exceso de luz artificial que se proyecta hacia el cielo. Y no es solo un problema estético. Nuestro organismo regula el sueño gracias a la melatonina, una hormona que se produce en la oscuridad. La luz nocturna, sobre todo la luz blanca y azulada de los LED, reduce su producción, y diversos estudios la relacionan con el insomnio y con trastornos metabólicos. Los efectos sobre la fauna son aún más evidentes: las tortugas recién nacidas confunden las luces de la costa con el reflejo de la luna en el mar y se alejan del agua; millones de aves migratorias se desorientan y chocan contra edificios iluminados; y muchos insectos polinizadores mueren atraídos por las farolas. La buena noticia es que se trata de una contaminación fácil de revertir: basta con apagar la luz. Las soluciones son conocidas: farolas que iluminen solo hacia abajo, luz de tonos cálidos, sensores de presencia y horarios de apagado en monumentos y escaparates. Algunas ciudades que han aplicado estas medidas han reducido su consumo eléctrico hasta un cuarenta por ciento sin que aumente la inseguridad.` },
    model: 'Recuperar la noche\n\nHace un siglo, la Vía Láctea formaba parte del paisaje cotidiano. Hoy, más de un tercio de la población mundial no la ha visto jamás. El responsable es la contaminación lumínica, es decir, el exceso de luz artificial que se dispersa hacia el cielo, un problema mucho más serio de lo que parece.\n\nEn primer lugar, afecta a nuestra salud. La oscuridad permite que el cuerpo produzca melatonina, la hormona que regula el sueño, y la luz nocturna, especialmente la blanca de los LED, reduce su producción. Según los expertos, esto se relaciona con el insomnio y con algunos trastornos metabólicos.\n\nEn segundo lugar, las consecuencias para la naturaleza son dramáticas: las crías de tortuga se desorientan y se alejan del mar, numerosas aves migratorias chocan contra edificios iluminados y muchos insectos polinizadores mueren alrededor de las farolas.\n\nAfortunadamente, esta contaminación es fácil de corregir. Basta con instalar farolas que iluminen solo hacia el suelo, usar luces cálidas, colocar sensores de presencia y apagar monumentos y escaparates a partir de cierta hora. Las ciudades que lo han hecho han ahorrado hasta un cuarenta por ciento de electricidad sin perder seguridad.\n\nEn mi opinión, los ayuntamientos no tienen excusa: estas medidas protegen la salud y el medio ambiente y, además, ahorran dinero público. Deberían incluirlas en todas las obras de alumbrado y explicar a los ciudadanos que una noche más oscura no es una noche más peligrosa, sino una noche más sana.',
  },
  {
    id: 't2', title: 'Tarea 2', minutes: 30, minWords: 180, maxWords: 220,
    prompt: 'Elija solo una de las dos opciones.',
    options: [
      {
        id: 'A', title: 'Opción 1: carta al director',
        prompt: 'Su ciudad quiere prohibir los patinetes eléctricos de alquiler en el centro. Escriba una carta al director de un periódico local en la que:',
        points: ['presente la medida;', 'exponga su postura con argumentos;', 'tenga en cuenta las opiniones contrarias;', 'proponga alguna alternativa.'],
        model: 'Señor director:\n\nEl ayuntamiento acaba de anunciar que prohibirá los patinetes eléctricos de alquiler en el centro a partir del próximo verano. Como vecina del casco antiguo, quisiera expresar mi desacuerdo con una decisión que considero precipitada.\n\nNo niego que existan problemas. Todos hemos visto patinetes abandonados en mitad de la acera y conductores que circulan a toda velocidad entre los peatones. Entiendo, por tanto, a quienes reclaman medidas firmes.\n\nSin embargo, la prohibición castiga a todos por el mal comportamiento de unos pocos. Para muchos jóvenes y trabajadores, el patinete es una alternativa barata y limpia al coche, sobre todo en barrios mal comunicados por el transporte público. Eliminarlo sin ofrecer otra opción supondrá, con toda probabilidad, más tráfico y más contaminación.\n\nEn lugar de prohibir, el ayuntamiento debería regular: crear zonas de aparcamiento obligatorias, limitar la velocidad en las calles peatonales y multar a las empresas cuyos vehículos ocupen las aceras. Otras ciudades lo han hecho con buenos resultados y sin necesidad de recurrir a prohibiciones.\n\nConfío en que nuestros representantes reconsideren su decisión y escuchen a todas las partes.\n\nAtentamente,\nInés Calvo',
      },
      {
        id: 'B', title: 'Opción 2: informe',
        prompt: 'Usted trabaja en el departamento de personas de una empresa. La dirección le pide un informe sobre la posibilidad de implantar la semana laboral de cuatro días. En él debe:',
        points: ['explicar el objetivo del informe;', 'presentar ventajas e inconvenientes;', 'valorar si es aplicable en su empresa;', 'hacer una recomendación final.'],
        model: 'Informe: viabilidad de la semana laboral de cuatro días\n\nEl objetivo de este informe es analizar si nuestra empresa podría adoptar una jornada de cuatro días sin reducción salarial, tal como han propuesto varios equipos.\n\nEntre las ventajas, destacan la mejora del bienestar de la plantilla y la reducción del absentismo. Las experiencias piloto realizadas en otros países indican, además, que la productividad se mantiene o incluso aumenta, porque se eliminan reuniones innecesarias y se trabaja con mayor concentración. Asimismo, sería un argumento muy atractivo para atraer talento.\n\nNo obstante, también existen inconvenientes. El departamento de atención al cliente debe estar disponible cinco días a la semana, por lo que necesitaría turnos rotativos. Por otra parte, algunos empleados podrían sentir más presión al tener que hacer el mismo trabajo en menos tiempo.\n\nEn nuestro caso, la medida parece aplicable en los departamentos de diseño, administración y desarrollo, mientras que en atención al cliente requeriría una organización más compleja.\n\nPor todo ello, recomiendo realizar una prueba piloto de seis meses en dos departamentos, con indicadores claros de productividad y satisfacción, antes de tomar una decisión definitiva.',
      },
    ],
  },
];

const INTEGRATED_SPEAKING = [
  {
    id: 't1', title: 'Tarea 1 · Presentación de un texto', prep: 20, speak: 5,
    prompt: 'Lea el texto. Después, presente al examinador las ideas principales durante 3 o 5 minutos, sin leerlo. Puede tomar notas.',
    texts: [{ title: '¿Deberían ser gratis los museos?', body:
`Cada vez más museos públicos se plantean eliminar el precio de la entrada. Sus defensores argumentan que el arte y el patrimonio pertenecen a todos los ciudadanos, que ya los financian con sus impuestos, y que la entrada gratuita atrae a personas que nunca pagarían por visitar un museo: jóvenes, familias con pocos recursos o vecinos que podrían entrar diez minutos a ver un solo cuadro.

Los datos parecen darles la razón en parte. En el Reino Unido, donde los grandes museos nacionales son gratuitos desde 2001, el número de visitas aumentó de forma notable. Sin embargo, diversos estudios señalan que el perfil del visitante apenas cambió: siguen acudiendo, sobre todo, personas con estudios superiores, que ahora simplemente van más a menudo.

Los críticos sostienen que la gratuidad priva a los museos de ingresos necesarios para conservar sus colecciones y organizar exposiciones, y que la verdadera barrera no es el precio, sino la sensación de que el museo «no es para mí». Por eso proponen invertir en programas educativos, horarios ampliados y actividades en los barrios, en lugar de renunciar a la taquilla.` }],
    points: ['presente el tema y las posturas del texto;', 'explique los argumentos a favor y en contra;', 'mencione los datos que aporta el texto;', 'no hace falta dar su opinión todavía.'],
    tips: ['El texto plantea el debate sobre…', 'Por un lado, los defensores sostienen que…', 'Por otro, los críticos advierten de que…', 'Según los datos del Reino Unido,…', 'En resumen, la cuestión de fondo es…'],
  },
  {
    id: 't2', title: 'Tarea 2 · Conversación sobre el texto', prep: 0, speak: 5,
    prompt: 'El examinador le hace preguntas sobre el tema del texto. Dé su opinión y justifíquela.',
    voice: 'es-ES',
    examiner: ['¿Usted cree que los museos deberían ser gratuitos? ¿Por qué?', '¿Qué hace que alguien sienta que un museo «no es para él»?', '¿Con qué frecuencia visita museos? ¿Qué le atrae o le aleja de ellos?', '¿Qué otras instituciones culturales deberían ser gratuitas, en su opinión?', '¿Cómo cree que la tecnología está cambiando la forma de visitar museos?'],
    points: ['argumente su postura con ejemplos;', 'matice y reaccione a lo que dice el examinador.'],
    tips: ['A mi modo de ver…', 'Entiendo el argumento, pero…', 'Habría que distinguir entre…', 'Por poner un ejemplo,…', 'No me cabe duda de que…'],
  },
  {
    id: 't3', title: 'Tarea 3 · Negociación', prep: 0, speak: 4,
    prompt: 'Usted y el examinador forman parte de la comisión de cultura de su barrio y disponen de 10.000 euros. Deben ponerse de acuerdo en cómo gastarlos. Opciones: un festival de música en la plaza, talleres de arte para jóvenes, una biblioteca de semillas y huertos, o la restauración de un mural histórico.',
    voice: 'es-ES',
    examiner: ['Yo creo que el festival es lo que más gente atrae. ¿Usted qué opina?', 'Ya, pero los talleres solo benefician a unos pocos, ¿no?', '¿Y si repartimos el dinero entre dos opciones?', 'De acuerdo. ¿Cuál sería entonces la segunda opción?', 'Muy bien. ¿Cómo lo daríamos a conocer a los vecinos?'],
    points: ['defienda una opción;', 'responda a las objeciones;', 'llegue a un acuerdo.'],
    tips: ['Yo me inclinaría por…', 'Tiene razón en que…, pero…', '¿Qué le parece si…?', 'Podríamos llegar a un término medio:…', 'Entonces quedamos en que…'],
  },
];

export const SETS = [{
  id: 'c1-1',
  title: 'Modelo 1',
  tests: {
    'reading-use': READING_USE,
    'listening-use': LISTENING_USE,
    'integrated-writing': INTEGRATED_WRITING,
    'integrated-speaking': INTEGRATED_SPEAKING,
  },
}];
