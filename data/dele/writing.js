// DELE writing practice for A2, B1 and B2. Original prompts and sample answers.
// Task: { id, title, minutes, minWords, maxWords, prompt, points: [...], model, audio?, options? }
// A task with options lets the candidate choose one; each option has its own prompt, points and model.

export const WRITING = {
  A2: [
    {
      id: 't1', title: 'Tarea 1', minutes: 20, minWords: 60, maxWords: 70,
      prompt: 'Ha recibido este correo de su amiga Paula:\n\n«¡Hola! El sábado 14 es mi cumpleaños y voy a hacer una fiesta en mi casa a las ocho. ¿Puedes venir? Si quieres, puedes traer a alguien. ¡Ah! Y si puedes, trae algo de comer o de beber. Un beso, Paula».\n\nEscriba un correo a Paula para responderle. En él debe:',
      points: ['saludar y darle las gracias por la invitación;', 'decir si va a ir o no y por qué;', 'decir si va a ir con alguien;', 'decir qué va a llevar;', 'despedirse.'],
      model: '¡Hola, Paula!\n\nMuchas gracias por la invitación. Claro que voy a ir a tu fiesta, ¡me encantan los cumpleaños! Ese día trabajo hasta las siete, así que llego un poco tarde, sobre las ocho y media. Voy a ir con mi hermano Luis, que tiene muchas ganas de conocerte. Yo llevo una tarta de chocolate y él, unas bebidas.\n\n¡Nos vemos el sábado!\nUn abrazo,\nMarta',
    },
    {
      id: 't2', title: 'Tarea 2', minutes: 25, minWords: 70, maxWords: 80,
      prompt: 'Elija solo una de las dos opciones.',
      options: [
        {
          id: 'A', title: 'Opción 1: un viaje',
          prompt: 'Escriba un texto para un blog de viajes sobre un viaje que hizo. Hable de:',
          points: ['adónde fue, cuándo y con quién;', 'qué hizo allí;', 'qué fue lo que más le gustó;', 'si le gustaría volver y por qué.'],
          model: 'El verano pasado fui a Oaxaca con dos amigas de la universidad. Estuvimos allí una semana. Visitamos el centro histórico, comimos mole en el mercado y un día fuimos a Hierve el Agua, unas cascadas de piedra preciosas. Lo que más me gustó fue la comida: probé platos muy diferentes y todos estaban riquísimos. Me gustaría volver en noviembre, porque dicen que la fiesta del Día de Muertos es increíble.',
        },
        {
          id: 'B', title: 'Opción 2: su barrio',
          prompt: 'Escriba un texto para la revista de su escuela de idiomas sobre el barrio donde vive. Hable de:',
          points: ['dónde está y cómo es;', 'qué tiendas o servicios tiene;', 'qué es lo que más le gusta y lo que menos;', 'qué hace normalmente en su barrio.'],
          model: 'Vivo en un barrio tranquilo, cerca del centro de la ciudad. Es un barrio antiguo, con calles pequeñas y muchos árboles. Tiene un mercado, dos supermercados, una farmacia y una biblioteca. Lo que más me gusta es el parque, porque es muy grande y bonito. Lo que menos me gusta es que hay pocos autobuses por la noche. Normalmente, los domingos corro en el parque y después tomo un café con mis vecinos.',
        },
      ],
    },
  ],
  B1: [
    {
      id: 't1', title: 'Tarea 1', minutes: 25, minWords: 100, maxWords: 120,
      prompt: 'Usted compró hace dos semanas una cafetera en una tienda en línea y ha tenido problemas con ella. Escriba un correo electrónico al servicio de atención al cliente. En él debe:',
      points: ['presentarse y explicar qué compró y cuándo;', 'describir el problema;', 'explicar qué ha hecho para intentar solucionarlo;', 'decir qué solución quiere;', 'despedirse.'],
      model: 'Estimados señores:\n\nMe llamo Daniel Ortega y el pasado 3 de marzo compré en su tienda en línea una cafetera eléctrica, modelo Aroma 500 (pedido n.º 45821).\n\nDesde el primer día la cafetera pierde agua por la parte de abajo, y ayer dejó de calentar. He leído con atención el manual y he seguido todos los pasos para limpiarla, pero el problema continúa. También intenté llamar por teléfono a su servicio técnico, pero nadie contestó.\n\nComo el aparato todavía está en garantía, me gustaría que me enviaran una cafetera nueva o, si no es posible, que me devolvieran el dinero.\n\nQuedo a la espera de su respuesta.\n\nAtentamente,\nDaniel Ortega',
    },
    {
      id: 't2', title: 'Tarea 2', minutes: 35, minWords: 130, maxWords: 150,
      prompt: 'Elija solo una de las dos opciones.',
      options: [
        {
          id: 'A', title: 'Opción 1: una persona importante',
          prompt: 'Escriba un texto para un concurso de la revista «Gente» sobre una persona que ha sido importante en su vida. Hable de:',
          points: ['quién es y cómo la conoció;', 'cómo es esa persona;', 'alguna experiencia que vivieron juntos;', 'por qué ha sido importante para usted;', 'cómo es su relación actualmente.'],
          model: 'La persona más importante de mi vida, aparte de mi familia, ha sido mi profesor de música del instituto, don Ernesto. Lo conocí cuando tenía catorce años y yo era un chico muy tímido.\n\nDon Ernesto era un hombre alto, serio a primera vista, pero muy divertido y paciente. Un día me oyó tocar la guitarra en el patio y me propuso tocar en el concierto de fin de curso. Yo tenía muchísimo miedo, pero él me ayudó a ensayar todas las tardes durante un mes. El día del concierto todo salió bien y, por primera vez, me sentí orgulloso de mí mismo.\n\nGracias a él descubrí que podía superar mi timidez y hoy soy profesor de música. Todavía nos escribimos de vez en cuando y, cuando vuelvo a mi pueblo, siempre tomamos un café juntos.',
        },
        {
          id: 'B', title: 'Opción 2: un artículo de opinión',
          prompt: 'Su ayuntamiento quiere cerrar el centro de la ciudad a los coches. Escriba un artículo de opinión para el periódico local. En él debe:',
          points: ['explicar brevemente la propuesta;', 'dar su opinión;', 'presentar ventajas e inconvenientes;', 'proponer alguna alternativa o mejora;', 'terminar con una conclusión.'],
          model: 'El ayuntamiento ha propuesto cerrar el centro histórico al tráfico a partir del próximo año. En mi opinión, es una buena idea, aunque hay que hacerlo con cuidado.\n\nPor un lado, las ventajas son claras: habrá menos contaminación y menos ruido, y las calles serán más seguras para peatones y ciclistas. Además, muchas ciudades europeas lo han hecho y el comercio no ha empeorado; al contrario, la gente pasea más y compra más.\n\nPor otro lado, algunas personas, como los mayores o quienes viven en el centro, pueden tener problemas para moverse. También preocupa a los pequeños comercios recibir mercancías.\n\nPor eso, propongo mejorar el transporte público, crear aparcamientos a la entrada del centro y permitir el acceso a vecinos y repartidores en horarios concretos.\n\nEn conclusión, cerrar el centro puede mejorar nuestra calidad de vida si se escucha a todos.',
        },
      ],
    },
  ],
  B2: [
    {
      id: 't1', title: 'Tarea 1', minutes: 40, minWords: 150, maxWords: 180,
      prompt: 'Usted ha participado en un curso de fotografía organizado por el centro cultural de su barrio y no ha quedado satisfecho. Escuche el mensaje que la coordinadora del curso dejó en el contestador antes de que empezara el curso. Después, escriba una carta de reclamación al centro cultural. En ella debe:',
      points: ['presentarse y explicar por qué escribe;', 'comparar lo que se anunciaba con lo que ocurrió realmente;', 'explicar cómo le ha afectado;', 'exigir una compensación concreta;', 'despedirse de manera formal.'],
      audio: { speakers: { A: ['es-ES', 0] }, script: 'A: Hola, buenas tardes. Le llamo del centro cultural Las Delicias para confirmarle su plaza en el curso de fotografía. Le recuerdo que empezamos el lunes 6 a las siete de la tarde. Serán diez sesiones de dos horas, con un máximo de doce alumnos. Las clases las dará Lucía Marín, fotógrafa profesional, y el curso incluye dos salidas a fotografiar por la ciudad y el uso de las cámaras del centro. El precio, como sabe, es de ciento veinte euros. ¡Nos vemos el lunes!' },
      model: 'Estimados señores:\n\nMe dirijo a ustedes para expresar mi descontento con el curso de fotografía que se ha celebrado en su centro entre los meses de marzo y mayo, en el que estaba inscrito.\n\nSegún el mensaje que recibí de la coordinadora, el curso iba a constar de diez sesiones de dos horas, con un máximo de doce alumnos, e incluía dos salidas por la ciudad y el uso de cámaras del centro. Sin embargo, la realidad ha sido muy distinta: éramos más de veinte personas, dos sesiones se cancelaron sin previo aviso y solo hicimos una salida. Además, la profesora anunciada fue sustituida desde la tercera clase por un ayudante sin experiencia, y las cámaras no funcionaban.\n\nComo consecuencia, apenas he podido practicar y he aprendido mucho menos de lo esperado, a pesar de haber pagado ciento veinte euros.\n\nPor todo ello, les solicito la devolución de al menos la mitad del importe o, en su defecto, una plaza gratuita en la próxima edición.\n\nEn espera de su respuesta, les saluda atentamente,\nJulián Herrera',
    },
    {
      id: 't2', title: 'Tarea 2', minutes: 40, minWords: 150, maxWords: 180,
      prompt: 'Elija solo una de las dos opciones.',
      options: [
        {
          id: 'A', title: 'Opción 1: comentar unos datos',
          prompt: 'Una revista sobre hábitos de vida le pide un artículo a partir de esta encuesta sobre cómo se informan los jóvenes de 18 a 30 años: redes sociales, 54 %; páginas web de periódicos, 21 %; televisión, 15 %; radio, 6 %; prensa en papel, 4 %. En el artículo debe:',
          points: ['comentar los datos más destacados;', 'compararlos con su experiencia o la de su país;', 'explicar las posibles causas;', 'valorar las consecuencias de este fenómeno;', 'terminar con una conclusión o propuesta.'],
          model: 'La encuesta revela un dato que no sorprende, pero sí preocupa: más de la mitad de los jóvenes se informa principalmente a través de las redes sociales, mientras que solo un 4 % lee la prensa en papel. Las páginas web de los periódicos, con un 21 %, quedan muy por detrás.\n\nEn mi entorno ocurre exactamente lo mismo. Mis amigos y yo nos enteramos de casi todo por vídeos cortos o publicaciones que comparten otros usuarios, y rara vez entramos en la página de un medio.\n\nLas causas parecen claras: la inmediatez, la gratuidad y la comodidad de tener toda la información en el móvil. Sin embargo, las consecuencias pueden ser graves. En las redes, los algoritmos nos muestran lo que confirma nuestras opiniones, y las noticias falsas se difunden con enorme rapidez.\n\nEn conclusión, no se trata de abandonar las redes, sino de aprender a contrastar la información. Por eso creo que los institutos deberían enseñar a distinguir fuentes fiables.',
        },
        {
          id: 'B', title: 'Opción 2: una reseña',
          prompt: 'Escriba una reseña para un blog cultural sobre una película, serie o libro que le haya impresionado. En ella debe:',
          points: ['presentar la obra (título, autor o director, género);', 'resumir brevemente el argumento;', 'destacar lo que más le ha gustado;', 'mencionar algún aspecto negativo;', 'recomendarla o no, y a quién.'],
          model: 'Hace unas semanas vi «Relatos salvajes», una película argentina dirigida por Damián Szifron que combina el humor negro con el drama. Está formada por seis historias independientes cuyos protagonistas, personas corrientes, pierden el control ante una situación injusta o absurda.\n\nLo que más me impresionó fue la manera en que la película convierte situaciones cotidianas, como una discusión en la carretera o una multa de tráfico, en auténticas pesadillas. Los actores están magníficos y el guion consigue que el espectador se ría y, al mismo tiempo, se sienta incómodo. Además, la música acompaña perfectamente la tensión de cada relato.\n\nComo aspecto negativo, algunas historias me parecieron más flojas que otras, y ciertas escenas son bastante violentas, lo que puede molestar a algunos espectadores.\n\nAun así, la recomiendo sin dudarlo a quienes busquen un cine diferente, que haga reflexionar sobre la frustración y la violencia que todos llevamos dentro. Eso sí, no es una película para ver con niños.',
        },
      ],
    },
  ],
};
