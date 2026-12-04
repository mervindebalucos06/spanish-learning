// Graded reading passages for A1 and for B2 to C2 (A2 to B1 are in readings.js).
// Same format: `glossary` covers every word not in data/common-words.js (enforced by tests).

const PASSAGES = [
  {
    id: 'mi-familia',
    title: 'Mi familia',
    level: 'A1',
    text: `Hola, me llamo Diego. Tengo veinte años y soy de Bogotá. Vivo con mis padres y mi hermana Ana.

Mi padre es profesor y mi madre es médica. Ana tiene quince años y estudia en el colegio. Tenemos un perro: se llama Toby y es muy grande.

Los domingos comemos juntos en casa de mis abuelos. Me gusta mucho mi familia.`,
    questions: [
      { q: '¿De dónde es Diego?', options: ['De Madrid', 'De Bogotá', 'De Lima', 'De México'], answer: 1 },
      { q: '¿Qué es la madre de Diego?', options: ['Profesora', 'Estudiante', 'Médica', 'Camarera'], answer: 2 },
      { q: '¿Cómo es el perro?', options: ['Pequeño', 'Muy grande', 'Viejo', 'Blanco'], answer: 1 },
      { q: '¿Dónde comen los domingos?', options: ['En un restaurante', 'En el colegio', 'En su casa', 'En casa de los abuelos'], answer: 3 },
    ],
  },
  {
    id: 'en-la-cafeteria',
    title: 'En la cafetería',
    level: 'A1',
    text: `Son las nueve de la mañana. Marta está en una cafetería cerca de su trabajo. Pide un café con leche y un pan con tomate.

La cafetería es pequeña y tiene seis mesas. El camarero se llama Luis y es muy simpático. Marta lee el periódico y mira su teléfono.

A las nueve y media, Marta paga tres euros y va a la oficina.`,
    questions: [
      { q: '¿Dónde está la cafetería?', options: ['Cerca de su casa', 'Cerca de su trabajo', 'En la universidad', 'En el centro'], answer: 1 },
      { q: '¿Qué toma Marta?', options: ['Un té', 'Un jugo de naranja', 'Un café con leche', 'Agua'], answer: 2 },
      { q: '¿Cuántas mesas tiene la cafetería?', options: ['Tres', 'Seis', 'Nueve', 'Diez'], answer: 1 },
      { q: '¿Cuánto paga Marta?', options: ['Tres euros', 'Seis euros', 'Nueve euros', 'Diez euros'], answer: 0 },
    ],
  },
  {
    id: 'huertos-urbanos',
    title: 'El auge de los huertos urbanos',
    level: 'B2',
    text: `En los últimos años, solares abandonados, azoteas y hasta patios de colegio se han transformado en huertos donde los vecinos cultivan tomates, lechugas y hierbas aromáticas. Aunque podría parecer una moda pasajera, los expertos aseguran que este fenómeno responde a necesidades profundas de la vida urbana.

Por un lado, los huertos ofrecen un contacto con la naturaleza que escasea en las ciudades. Quienes participan en ellos afirman que trabajar la tierra les ayuda a desconectar del estrés y a recuperar el ritmo de las estaciones. Por otro lado, cumplen una función social: personas que llevaban años viviendo en el mismo barrio sin saludarse se conocen mientras riegan las plantas o intercambian semillas.

No obstante, no todo son ventajas. En algunas ciudades, los huertos ocupan terrenos que el ayuntamiento prefiere reservar para construir viviendas, lo que ha provocado conflictos. Además, sus críticos señalan que su producción es simbólica y que difícilmente contribuirá a alimentar a la población. Sus defensores replican que su verdadero valor no se mide en kilos, sino en comunidad.`,
    questions: [
      { q: 'Según el texto, los huertos urbanos…', options: ['son una moda sin importancia.', 'responden a necesidades reales de la vida en la ciudad.', 'solo existen en los colegios.', 'producen alimentos para toda la ciudad.'], answer: 1 },
      { q: 'Los participantes dicen que trabajar en el huerto…', options: ['les cansa demasiado.', 'les ayuda a reducir el estrés.', 'les permite ganar dinero.', 'les obliga a cambiar de barrio.'], answer: 1 },
      { q: '¿Qué función social cumplen los huertos?', options: ['Dan trabajo a los desempleados.', 'Enseñan a cocinar a los jóvenes.', 'Ayudan a que los vecinos se conozcan.', 'Organizan fiestas en el barrio.'], answer: 2 },
      { q: '¿Qué critican algunas personas?', options: ['Que producen pocos alimentos.', 'Que son muy caros.', 'Que contaminan el suelo.', 'Que solo participan jóvenes.'], answer: 0 },
    ],
  },
  {
    id: 'nomadas-digitales',
    title: 'Oficina con vistas al mar',
    level: 'B2',
    text: `Se les llama «nómadas digitales»: profesionales que, gracias a internet, trabajan para empresas de cualquier parte del mundo mientras viven temporadas en lugares cálidos y baratos. Ciudades como Medellín, Lisboa o Ciudad de México se han convertido en sus destinos favoritos, y algunos países han creado incluso visados especiales para atraerlos.

Para muchos de ellos, este estilo de vida supone una libertad que nunca habrían imaginado. Pueden aprender idiomas, conocer otras culturas y, al mismo tiempo, mantener un sueldo que en su país de origen apenas les permitiría pagar el alquiler.

Sin embargo, su llegada masiva no siempre es bien recibida. En los barrios donde se concentran, los precios de los pisos y de los restaurantes han subido tanto que algunos vecinos de toda la vida han tenido que mudarse. «No tenemos nada en contra de ellos», explica una vecina de Medellín, «pero sería justo que contribuyeran más a la ciudad que los acoge».`,
    questions: [
      { q: '¿Qué caracteriza a los nómadas digitales?', options: ['Trabajan en el turismo.', 'Trabajan a distancia mientras viajan.', 'Viven siempre en el mismo país.', 'Trabajan para empresas locales.'], answer: 1 },
      { q: 'Algunos países han creado visados especiales para…', options: ['limitar su llegada.', 'atraer a estos profesionales.', 'cobrarles más impuestos.', 'que aprendan el idioma.'], answer: 1 },
      { q: 'Según el texto, muchos nómadas digitales…', options: ['ganan menos que en su país.', 'no hablan con los vecinos.', 'tienen sueldos que rinden más en esos países.', 'prefieren lugares fríos.'], answer: 2 },
      { q: '¿Qué problema mencionan los vecinos?', options: ['El ruido por la noche.', 'La subida de los precios.', 'La falta de restaurantes.', 'El exceso de tráfico.'], answer: 1 },
    ],
  },
  {
    id: 'paradoja-eleccion',
    title: 'La paradoja de la elección',
    level: 'C1',
    text: `Cualquiera que haya pasado veinte minutos ante el lineal de yogures de un supermercado sabe que elegir puede ser agotador. Durante décadas, la teoría económica dio por sentado que cuantas más opciones tuviera el consumidor, mejor: más posibilidades de encontrar exactamente lo que desea. Sin embargo, una serie de experimentos psicológicos puso en entredicho esa premisa.

En el más conocido, se instaló en un supermercado un puesto de degustación de mermeladas. Cuando se ofrecían veinticuatro variedades, el puesto atraía a más curiosos, pero solo un pequeño porcentaje acababa comprando; cuando se ofrecían seis, la proporción de compradores se multiplicaba. El exceso de alternativas, concluyeron los investigadores, no solo dificulta la decisión, sino que aumenta la probabilidad de no tomarla.

Además, quienes eligen entre muchas opciones tienden a sentirse menos satisfechos con su elección, porque no dejan de preguntarse si alguna de las descartadas habría sido mejor. Conviene matizar, no obstante, que estudios posteriores no siempre han reproducido estos resultados, lo que sugiere que el efecto depende en gran medida del contexto y de la experiencia previa de quien elige.`,
    questions: [
      { q: 'Tradicionalmente, la teoría económica sostenía que…', options: ['los consumidores eligen mal.', 'más opciones benefician al consumidor.', 'los supermercados ofrecen demasiados productos.', 'elegir es una actividad agotadora.'], answer: 1 },
      { q: 'En el experimento de las mermeladas, con veinticuatro variedades…', options: ['se vendió más.', 'se acercó menos gente.', 'compró una proporción menor de personas.', 'todos los visitantes compraron.'], answer: 2 },
      { q: 'Según el texto, elegir entre muchas opciones puede provocar…', options: ['más satisfacción.', 'dudas sobre la decisión tomada.', 'decisiones más rápidas.', 'un mayor gasto.'], answer: 1 },
      { q: '¿Qué matiz introduce el último párrafo?', options: ['Que el efecto no se da en todas las situaciones.', 'Que el experimento fue un fraude.', 'Que los consumidores prefieren menos opciones.', 'Que el contexto no influye.'], answer: 0 },
    ],
  },
  {
    id: 'lenguas-peligro',
    title: 'Cuando muere una lengua',
    level: 'C1',
    text: `De las aproximadamente siete mil lenguas que se hablan en el mundo, cerca de la mitad podría desaparecer antes de que acabe el siglo. Muchas de ellas cuentan con apenas unos cientos de hablantes, en su mayoría ancianos, cuyos nietos ya se expresan en la lengua dominante del país.

Los lingüistas insisten en que la pérdida va mucho más allá de un repertorio de palabras. Cada idioma encierra una manera singular de organizar la experiencia: hay lenguas que no distinguen entre azul y verde, otras que obligan a indicar si uno ha presenciado lo que cuenta o lo sabe de oídas, y otras que nombran con precisión plantas medicinales que la ciencia occidental aún no ha catalogado.

Las causas de esta extinción rara vez son lingüísticas. Las familias abandonan su lengua cuando la asocian con la pobreza o con la discriminación, y cuando perciben que hablar el idioma mayoritario es la única vía para que sus hijos prosperen. Por eso, los proyectos de revitalización más exitosos no se limitan a grabar a los últimos hablantes: procuran devolver prestigio a la lengua, llevándola a la escuela, a la radio y, cada vez más, a las redes sociales.`,
    questions: [
      { q: 'Según el texto, muchas lenguas en peligro…', options: ['tienen hablantes sobre todo jóvenes.', 'son habladas principalmente por personas mayores.', 'se enseñan en todas las escuelas.', 'no tienen palabras propias.'], answer: 1 },
      { q: 'El segundo párrafo destaca que cada lengua…', options: ['refleja una forma propia de entender el mundo.', 'tiene los mismos colores.', 'es difícil de aprender.', 'procede del latín.'], answer: 0 },
      { q: '¿Por qué abandonan las familias su lengua?', options: ['Porque es difícil de escribir.', 'Porque la consideran un obstáculo para progresar.', 'Porque los gobiernos la prohíben.', 'Porque no tiene gramática.'], answer: 1 },
      { q: 'Los proyectos de revitalización con más éxito…', options: ['solo graban a los ancianos.', 'traducen libros extranjeros.', 'intentan que la lengua recupere prestigio social.', 'eliminan la lengua mayoritaria.'], answer: 2 },
    ],
  },
  {
    id: 'elogio-lentitud',
    title: 'Elogio de la lentitud',
    level: 'C2',
    text: `Hubo un tiempo en que la prisa era un síntoma de mala educación. Comer de pie, contestar sin pensar o despachar una carta en dos líneas delataba a quien no sabía estar en el mundo. Hoy, en cambio, la celeridad se ha erigido en virtud cardinal: admiramos a quien responde al instante, desconfiamos de quien se toma su tiempo y hemos convertido la expresión «no tengo tiempo» en una suerte de credencial social.

Sería ingenuo, con todo, idealizar una época en la que la lentitud era sobre todo un privilegio de quienes no necesitaban trabajar. El elogio de la calma corre siempre el riesgo de convertirse en el capricho de unos pocos que pueden permitírselo. Lo que está en juego no es tanto la velocidad como la capacidad de decidir a qué ritmo vivimos.

Porque ciertas cosas solo se revelan a quien se detiene: el matiz de una conversación, la segunda lectura de un poema, la evolución de un paisaje a lo largo de una tarde. No se trata de renunciar a la eficacia, sino de recordar que no todo lo valioso es urgente, y que, a menudo, lo urgente nos impide ver lo valioso.`,
    questions: [
      { q: 'Según el autor, en el pasado la prisa se consideraba…', options: ['una virtud.', 'una falta de educación.', 'un privilegio.', 'una necesidad.'], answer: 1 },
      { q: '¿Qué critica el autor de la sociedad actual?', options: ['Que valore en exceso la rapidez.', 'Que trabaje demasiado poco.', 'Que lea demasiados poemas.', 'Que desprecie la tecnología.'], answer: 0 },
      { q: 'El segundo párrafo advierte de que la lentitud…', options: ['es accesible para todos.', 'siempre ha sido un derecho.', 'puede ser un lujo de unos pocos.', 'es incompatible con la eficacia.'], answer: 2 },
      { q: '¿Cuál es la idea central del texto?', options: ['Hay que abandonar la eficacia.', 'Lo urgente y lo valioso no siempre coinciden.', 'Antes se vivía mejor.', 'La velocidad es el mayor problema actual.'], answer: 1 },
    ],
  },
  {
    id: 'la-nostalgia',
    title: 'La invención de la nostalgia',
    level: 'C2',
    text: `El término «nostalgia» no surgió de la pluma de un poeta, sino de la de un estudiante de medicina. En 1688, el suizo Johannes Hofer acuñó la palabra para describir una dolencia que padecían los soldados destinados lejos de su tierra: abatimiento, insomnio, falta de apetito y, en los casos más graves, un deseo de regresar tan acuciante que podía resultar fatal. Durante más de un siglo, los médicos la trataron como una enfermedad, y hubo ejércitos que llegaron a prohibir ciertas canciones populares por temor a que la desencadenaran.

Con el tiempo, la nostalgia dejó de diagnosticarse y pasó a idealizarse. Ya no se añoraba un lugar, sino una época, y a menudo una época que el nostálgico ni siquiera había conocido. De ahí que algunos pensadores la hayan considerado una forma de autoengaño: recordamos el pasado no como fue, sino como nos conviene.

La psicología contemporánea, sin embargo, ha rehabilitado en parte este sentimiento. Diversos estudios sugieren que evocar con añoranza momentos compartidos refuerza el sentido de identidad y la sensación de que la propia vida tiene continuidad. Lejos de anclarnos en el pasado, la nostalgia bien entendida nos ayudaría a afrontar el porvenir.`,
    questions: [
      { q: '¿Quién inventó la palabra «nostalgia»?', options: ['Un poeta suizo.', 'Un estudiante de medicina.', 'Un soldado.', 'Un psicólogo contemporáneo.'], answer: 1 },
      { q: 'Algunos ejércitos prohibieron ciertas canciones porque…', options: ['eran demasiado tristes.', 'podían provocar nostalgia en los soldados.', 'criticaban al gobierno.', 'eran extranjeras.'], answer: 1 },
      { q: 'Con el tiempo, la nostalgia pasó a referirse sobre todo a…', options: ['un lugar concreto.', 'una enfermedad grave.', 'una época idealizada.', 'una canción popular.'], answer: 2 },
      { q: 'Según la psicología actual, la nostalgia…', options: ['impide pensar en el futuro.', 'es siempre un autoengaño.', 'debe tratarse como una enfermedad.', 'puede reforzar la identidad personal.'], answer: 3 },
    ],
  },
];

// Translations for every word not in data/common-words.js, per passage.
const GLOSSARY = {
  'mi-familia': {
    hola: 'hello', llamo: '(me llamo) my name is (llamarse)', diego: 'Diego (name)', tengo: 'I have (tener); (tengo… años) I am… years old',
    veinte: 'twenty', años: 'years', soy: 'I am (ser)', bogotá: 'Bogotá (capital of Colombia)', vivo: 'I live (vivir)',
    padres: 'parents', hermana: 'sister', ana: 'Ana (name)', padre: 'father', profesor: 'teacher', madre: 'mother',
    médica: 'doctor (woman)', tiene: 'has (tener); (tiene… años) is… years old', quince: 'fifteen', estudia: 'studies (estudiar)',
    colegio: 'school', tenemos: 'we have (tener)', perro: 'dog', toby: 'Toby (dog\'s name)', grande: 'big',
    domingos: 'Sundays', comemos: 'we eat, we have lunch (comer)', juntos: 'together', abuelos: 'grandparents',
    gusta: '(me gusta) I like (gustar)', familia: 'family',
  },
  'en-la-cafeteria': {
    son: 'it is (ser, for the time: son las nueve)', nueve: 'nine', marta: 'Marta (name)', cafetería: 'café, coffee shop',
    cerca: '(cerca de) near', pide: 'orders, asks for (pedir)', café: 'coffee', leche: 'milk', pan: 'bread', tomate: 'tomato',
    pequeña: 'small', tiene: 'has (tener)', seis: 'six', mesas: 'tables', camarero: 'waiter', luis: 'Luis (name)',
    simpático: 'friendly, nice', lee: 'reads (leer)', periódico: 'newspaper', mira: 'looks at (mirar)', teléfono: 'phone',
    media: '(y media) half past', paga: 'pays (pagar)', tres: 'three', euros: 'euros', va: 'goes (ir)', oficina: 'office',
  },
  'huertos-urbanos': {
    últimos: 'last, latest', años: 'years', solares: 'empty plots of land', abandonados: 'abandoned', azoteas: 'flat roofs, rooftops',
    hasta: 'even; until', patios: 'courtyards, playgrounds', colegio: 'school', han: 'have (haber, auxiliary)', transformado: 'transformed',
    huertos: 'vegetable gardens', donde: 'where', vecinos: 'neighbours, residents', cultivan: 'they grow (cultivar)', tomates: 'tomatoes',
    lechugas: 'lettuces', hierbas: 'herbs', aromáticas: 'aromatic', podría: 'it could (poder – conditional)', parecer: 'to seem',
    moda: 'fashion, trend', pasajera: 'passing, temporary', expertos: 'experts', aseguran: 'they assure, they claim (asegurar)',
    este: 'this', fenómeno: 'phenomenon', responde: 'responds (responder); (responde a) meets', necesidades: 'needs',
    profundas: 'deep', vida: 'life', urbana: 'urban', lado: '(por un lado / por otro lado) on the one hand / on the other hand',
    ofrecen: 'they offer (ofrecer)', contacto: 'contact', naturaleza: 'nature', escasea: 'is scarce (escasear)', ciudades: 'cities',
    quienes: 'those who', participan: 'they take part (participar)', ellos: 'them', afirman: 'they state (afirmar)',
    trabajar: 'to work', tierra: 'soil, land', les: '(to) them', ayuda: 'helps (ayudar)', desconectar: 'to switch off, to unwind',
    estrés: 'stress', recuperar: 'to recover, to get back', ritmo: 'rhythm', estaciones: 'seasons', otro: 'other',
    cumplen: 'they fulfil (cumplir)', función: 'function', social: 'social', personas: 'people', llevaban: '(llevaban años viviendo) had been living for years (llevar)',
    viviendo: 'living (vivir)', mismo: 'same', barrio: 'neighbourhood', saludarse: 'to greet each other',
    conocen: '(se conocen) get to know each other (conocer)', mientras: 'while', riegan: 'they water (regar)', plantas: 'plants',
    intercambian: 'they exchange (intercambiar)', semillas: 'seeds', obstante: '(no obstante) nevertheless', son: 'are (ser)',
    ventajas: 'advantages', algunas: 'some', ocupan: 'they occupy (ocupar)', terrenos: 'plots of land', ayuntamiento: 'city council',
    prefiere: 'prefers (preferir)', reservar: 'to keep, to set aside', construir: 'to build', viviendas: 'homes, housing',
    provocado: 'caused (provocar)', conflictos: 'conflicts', críticos: 'critics', señalan: 'they point out (señalar)',
    producción: 'production, output', simbólica: 'symbolic', difícilmente: 'hardly, with difficulty', contribuirá: 'will contribute (contribuir)',
    alimentar: 'to feed', población: 'population', defensores: 'supporters', replican: 'they reply (replicar)', verdadero: 'true, real',
    valor: 'value', mide: 'is measured (medirse)', kilos: 'kilos', sino: 'but rather', comunidad: 'community',
  },
  'nomadas-digitales': {
    les: '(se les llama) they are called', nómadas: 'nomads', digitales: 'digital', profesionales: 'professionals', gracias: '(gracias a) thanks to',
    internet: 'the internet', trabajan: 'they work (trabajar)', empresas: 'companies', cualquier: 'any', parte: 'part, place',
    mundo: 'world', mientras: 'while', viven: 'they live (vivir)', temporadas: 'periods, seasons', lugares: 'places', cálidos: 'warm',
    baratos: 'cheap', ciudades: 'cities', medellín: 'Medellín (city in Colombia)', lisboa: 'Lisbon', ciudad: 'city',
    méxico: '(Ciudad de México) Mexico City', han: 'have (haber, auxiliary)', convertido: '(se han convertido en) have become',
    destinos: 'destinations', favoritos: 'favourite', países: 'countries', creado: 'created (crear)', incluso: 'even',
    visados: 'visas', especiales: 'special', atraerlos: 'to attract them', ellos: 'them', este: 'this', estilo: 'style',
    vida: 'life', supone: 'means, involves (suponer)', libertad: 'freedom', nunca: 'never', habrían: 'would have (haber – conditional)',
    imaginado: 'imagined', pueden: 'they can (poder)', aprender: 'to learn', idiomas: 'languages', conocer: 'to get to know',
    otras: 'other', culturas: 'cultures', mismo: '(al mismo tiempo) at the same time', mantener: 'to keep', sueldo: 'salary',
    país: 'country', origen: 'origin', apenas: 'barely', permitiría: 'would allow (permitir)', pagar: 'to pay', alquiler: 'rent',
    llegada: 'arrival', masiva: 'mass, large-scale', recibida: 'received, welcomed', barrios: 'neighbourhoods', donde: 'where',
    concentran: '(se concentran) gather, are concentrated', precios: 'prices', pisos: 'flats, apartments', restaurantes: 'restaurants',
    subido: 'gone up (subir)', tanto: 'so much', vecinos: 'neighbours, residents', toda: '(de toda la vida) long-standing, lifelong',
    tenido: '(han tenido que) have had to (tener)', mudarse: 'to move house', tenemos: 'we have (tener)', nada: 'nothing',
    contra: 'against', explica: 'explains (explicar)', vecina: 'neighbour, resident (woman)', sería: 'it would be (ser)',
    justo: 'fair', contribuyeran: 'they contributed (contribuir – subjunctive)', acoge: 'welcomes, takes in (acoger)',
  },
  'paradoja-eleccion': {
    cualquiera: 'anyone', haya: 'has (haber – subjunctive)', pasado: 'spent (pasar)', veinte: 'twenty', minutos: 'minutes',
    ante: 'in front of', lineal: 'shelf, aisle (in a shop)', yogures: 'yogurts', supermercado: 'supermarket', sabe: 'knows (saber)',
    elegir: 'to choose', puede: 'can (poder)', ser: 'to be', agotador: 'exhausting', décadas: 'decades', teoría: 'theory',
    económica: 'economic', dio: '(dio por sentado) took for granted (dar)', sentado: '(dar por sentado) to take for granted',
    cuantas: '(cuantas más…, mejor) the more…, the better', opciones: 'options', tuviera: 'had (tener – subjunctive)',
    consumidor: 'consumer', posibilidades: 'chances, possibilities', encontrar: 'to find', exactamente: 'exactly', desea: 'wants (desear)',
    serie: 'series', experimentos: 'experiments', psicológicos: 'psychological', puso: '(puso en entredicho) called into question (poner)',
    entredicho: '(poner en entredicho) to call into question', esa: 'that', premisa: 'premise', conocido: 'well-known',
    instaló: 'was set up (instalarse)', puesto: 'stall, stand', degustación: 'tasting', mermeladas: 'jams', ofrecían: 'were offered (ofrecerse)',
    veinticuatro: 'twenty-four', variedades: 'varieties', atraía: 'attracted (atraer)', curiosos: 'curious people, onlookers',
    solo: 'only', porcentaje: 'percentage', acababa: 'ended up (acabar)', comprando: 'buying (comprar)', seis: 'six',
    proporción: 'proportion', compradores: 'buyers', multiplicaba: 'multiplied (multiplicarse)', exceso: 'excess',
    alternativas: 'alternatives', concluyeron: 'concluded (concluir)', investigadores: 'researchers', dificulta: 'makes difficult (dificultar)',
    decisión: 'decision', sino: '(no solo… sino que) not only… but also', aumenta: 'increases (aumentar)', probabilidad: 'probability, likelihood',
    tomarla: 'to make it (tomar una decisión)', quienes: 'those who', eligen: 'they choose (elegir)', entre: 'between, among',
    muchas: 'many', tienden: 'they tend (tender)', sentirse: 'to feel', menos: 'less', satisfechos: 'satisfied', elección: 'choice',
    dejan: '(no dejan de) they keep on (dejar)', preguntarse: 'to wonder', si: 'whether, if', alguna: 'any, some',
    descartadas: 'rejected, discarded (ones)', habría: 'would have (haber – conditional)', sido: 'been (ser)', conviene: 'it is advisable (convenir)',
    matizar: 'to qualify, to add nuance', obstante: '(no obstante) however', estudios: 'studies', posteriores: 'later',
    han: 'have (haber, auxiliary)', reproducido: 'reproduced, replicated', estos: 'these', resultados: 'results',
    sugiere: 'suggests (sugerir)', efecto: 'effect', depende: 'depends (depender)', gran: 'great, large', medida: '(en gran medida) to a large extent',
    contexto: 'context', experiencia: 'experience', previa: 'previous', quien: 'whoever, the person who', elige: 'chooses (elegir)',
  },
  'lenguas-peligro': {
    aproximadamente: 'approximately', siete: 'seven', mil: 'thousand', lenguas: 'languages', mundo: 'world', cerca: '(cerca de) nearly',
    mitad: 'half', podría: 'could (poder – conditional)', desaparecer: 'to disappear', acabe: 'ends (acabar – subjunctive)', siglo: 'century',
    muchas: 'many', ellas: 'them', cuentan: '(cuentan con) have (contar); tell', apenas: 'barely, only', cientos: 'hundreds',
    hablantes: 'speakers', mayoría: 'majority', ancianos: 'elderly people', cuyos: 'whose', nietos: 'grandchildren',
    expresan: '(se expresan) express themselves (expresar)', lengua: 'language', dominante: 'dominant', país: 'country',
    lingüistas: 'linguists', insisten: 'they insist (insistir)', pérdida: 'loss', va: '(va más allá de) goes beyond (ir)',
    allá: '(más allá de) beyond', repertorio: 'repertoire, set', palabras: 'words', idioma: 'language', encierra: 'contains, holds (encerrar)',
    manera: 'way', singular: 'unique, singular', organizar: 'to organize', experiencia: 'experience', distinguen: 'they distinguish (distinguir)',
    entre: 'between', azul: 'blue', verde: 'green', otras: 'others', obligan: 'they oblige, they force (obligar)', indicar: 'to indicate',
    si: 'whether', uno: 'one, a person', presenciado: 'witnessed (presenciar)', cuenta: 'tells (contar)', sabe: 'knows (saber)',
    oídas: '(de oídas) by hearsay', nombran: 'they name (nombrar)', precisión: 'precision', plantas: 'plants', medicinales: 'medicinal',
    ciencia: 'science', occidental: 'Western', aún: 'still, yet', catalogado: 'catalogued', causas: 'causes', esta: 'this',
    extinción: 'extinction', rara: '(rara vez) rarely', vez: '(rara vez) rarely', son: 'are (ser)', lingüísticas: 'linguistic',
    familias: 'families', abandonan: 'they abandon (abandonar)', asocian: 'they associate (asociar)', pobreza: 'poverty',
    discriminación: 'discrimination', perciben: 'they perceive (percibir)', hablar: 'to speak', mayoritario: 'majority (adj.)',
    única: 'only', vía: 'way, route', hijos: 'children', prosperen: 'they prosper (prosperar – subjunctive)', eso: '(por eso) that is why',
    proyectos: 'projects', revitalización: 'revitalization', exitosos: 'successful', limitan: '(se limitan a) limit themselves to (limitar)',
    grabar: 'to record', últimos: 'last', procuran: 'they try (procurar)', devolver: 'to give back', prestigio: 'prestige',
    llevándola: 'taking it (llevar)', escuela: 'school', radio: 'radio', redes: '(redes sociales) social media', sociales: 'social',
  },
  'elogio-lentitud': {
    hubo: 'there was (haber)', prisa: 'hurry, haste', síntoma: 'symptom, sign', mala: 'bad', educación: 'manners; education',
    comer: 'to eat', pie: '(de pie) standing', contestar: 'to answer', pensar: 'to think', despachar: 'to dispatch, to deal with quickly',
    carta: 'letter', líneas: 'lines', delataba: 'gave away, betrayed (delatar)', quien: 'someone who, whoever', sabía: 'knew (saber)',
    estar: '(saber estar) to know how to behave', mundo: 'world', cambio: '(en cambio) on the other hand', celeridad: 'swiftness, speed',
    erigido: '(se ha erigido en) has set itself up as (erigir)', virtud: 'virtue', cardinal: 'cardinal, chief', admiramos: 'we admire (admirar)',
    responde: 'responds (responder)', instante: 'instant', desconfiamos: 'we distrust (desconfiar)', toma: '(se toma su tiempo) takes their time (tomar)',
    hemos: 'we have (haber, auxiliary)', convertido: 'turned into (convertir)', expresión: 'expression', tengo: 'I have (tener)',
    suerte: '(una suerte de) a kind of', credencial: 'credential', social: 'social', sería: 'it would be (ser)', ingenuo: 'naive',
    idealizar: 'to idealize', época: 'era, period', lentitud: 'slowness', privilegio: 'privilege', quienes: 'those who',
    necesitaban: 'needed (necesitar)', trabajar: 'to work', elogio: 'praise', calma: 'calm', corre: '(corre el riesgo) runs the risk (correr)',
    riesgo: 'risk', convertirse: 'to become', capricho: 'whim, indulgence', pocos: 'few', pueden: 'they can (poder)',
    permitírselo: 'to afford it', juego: '(estar en juego) to be at stake', tanto: '(no tanto… como) not so much… as',
    velocidad: 'speed', capacidad: 'ability, capacity', decidir: 'to decide', ritmo: 'pace, rhythm', vivimos: 'we live (vivir)',
    ciertas: 'certain', cosas: 'things', solo: 'only', revelan: '(se revelan) reveal themselves (revelar)', detiene: '(se detiene) stops (detener)',
    matiz: 'nuance', conversación: 'conversation', segunda: 'second', lectura: 'reading', poema: 'poem', evolución: 'evolution, change',
    paisaje: 'landscape', largo: '(a lo largo de) throughout', tarde: 'afternoon, evening', trata: '(no se trata de) it is not about (tratar)',
    renunciar: 'to give up', eficacia: 'efficiency, effectiveness', sino: 'but rather', recordar: 'to remember', valioso: 'valuable',
    urgente: 'urgent', menudo: '(a menudo) often', nos: 'us', impide: 'prevents (impedir)', ver: 'to see',
  },
  'la-nostalgia': {
    término: 'term', nostalgia: 'nostalgia; homesickness', surgió: 'arose, came from (surgir)', pluma: 'pen', poeta: 'poet',
    sino: 'but rather', estudiante: 'student', medicina: 'medicine', suizo: 'Swiss', johannes: 'Johannes (name)', hofer: 'Hofer (surname)',
    acuñó: 'coined (acuñar)', palabra: 'word', describir: 'to describe', dolencia: 'ailment', padecían: 'suffered from (padecer)',
    soldados: 'soldiers', destinados: 'posted, stationed', lejos: 'far', tierra: 'homeland, land', abatimiento: 'dejection, low spirits',
    insomnio: 'insomnia', falta: 'lack', apetito: 'appetite', casos: 'cases', graves: 'serious', deseo: 'desire', regresar: 'to return',
    tan: 'so', acuciante: 'pressing, urgent', podía: 'could (poder)', resultar: 'to turn out, to prove', fatal: 'fatal', siglo: 'century',
    médicos: 'doctors', trataron: 'treated (tratar)', enfermedad: 'illness, disease', hubo: 'there were (haber)', ejércitos: 'armies',
    llegaron: '(llegaron a) went as far as (llegar)', prohibir: 'to ban', ciertas: 'certain', canciones: 'songs', populares: 'popular, folk',
    temor: 'fear', desencadenaran: 'they might trigger (desencadenar – subjunctive)', dejó: '(dejó de) stopped (dejar)',
    diagnosticarse: 'being diagnosed', pasó: '(pasó a) came to, went on to (pasar)', idealizarse: 'being idealized',
    añoraba: 'was longed for (añorar)', lugar: 'place', época: 'era, period', menudo: '(a menudo) often', nostálgico: 'nostalgic person',
    ni: '(ni siquiera) not even', siquiera: '(ni siquiera) not even', había: 'had (haber, auxiliary)', conocido: 'known (conocer)',
    pensadores: 'thinkers', hayan: 'have (haber – subjunctive)', considerado: 'considered', forma: 'form', autoengaño: 'self-deception',
    recordamos: 'we remember (recordar)', pasado: 'past', nos: 'us; (nos conviene) suits us', conviene: 'suits (convenir)',
    psicología: 'psychology', contemporánea: 'contemporary', rehabilitado: 'rehabilitated, restored the reputation of',
    parte: '(en parte) partly', este: 'this', sentimiento: 'feeling', diversos: 'various', estudios: 'studies', sugieren: 'suggest (sugerir)',
    evocar: 'to evoke, to recall', añoranza: 'longing, yearning', momentos: 'moments', compartidos: 'shared', refuerza: 'strengthens (reforzar)',
    sentido: 'sense', identidad: 'identity', sensación: 'feeling, sense', propia: 'own', vida: 'life', tiene: 'has (tener)',
    continuidad: 'continuity', anclarnos: 'anchoring us', entendida: 'understood (entender)', ayudaría: 'would help (ayudar)',
    afrontar: 'to face', porvenir: 'future',
  },
};

export const MORE_READINGS = PASSAGES.map(r => ({ ...r, glossary: GLOSSARY[r.id] }));