// The 10 most used Spanish verbs, in order of frequency, for the "Top 10 verbs" tab.
// Each example: [tense id, Spanish sentence, English translation, the verb form used].
// The form must be one of the verb's forms in that tense (a test checks it against the engine).

export const TOP_VERBS = [
  {
    inf: 'ser',
    note: 'Use ser for what someone or something is: identity, origin, job, character, time and dates.',
    examples: [
      ['present', 'Mi hermana es médica.', 'My sister is a doctor.', 'es'],
      ['preterite', 'La fiesta fue increíble.', 'The party was amazing.', 'fue'],
      ['imperfect', 'Cuando era niño, vivía en Lima.', 'When I was a child, I lived in Lima.', 'era'],
      ['future', 'Mañana será un día largo.', 'Tomorrow will be a long day.', 'será'],
      ['perfect', 'Siempre has sido muy amable conmigo.', 'You have always been very kind to me.', 'has sido'],
      ['subjunctive', 'Espero que seas muy feliz.', 'I hope you are very happy.', 'seas'],
    ],
  },
  {
    inf: 'haber',
    note: 'Haber builds the perfect tenses: he comido = I have eaten. On its own, hay means "there is / there are"; in other tenses use the él form: había, hubo, habrá.',
    examples: [
      ['present', 'Hemos terminado el proyecto.', 'We have finished the project.', 'hemos'],
      ['preterite', 'Hubo un accidente en la autopista.', 'There was an accident on the motorway.', 'hubo'],
      ['imperfect', 'Había mucha gente en la plaza.', 'There were a lot of people in the square.', 'había'],
      ['future', 'Mañana habrá una reunión a las diez.', 'Tomorrow there will be a meeting at ten.', 'habrá'],
      ['conditional', 'Yo no habría dicho eso.', 'I wouldn\'t have said that.', 'habría'],
      ['subjunctive', 'No creo que haya problemas.', 'I don\'t think there will be any problems.', 'haya'],
    ],
  },
  {
    inf: 'estar',
    note: 'Use estar for where something is and how someone or something is right now. It also forms the progressive: estoy comiendo = I am eating.',
    examples: [
      ['present', '¿Dónde está la estación?', 'Where is the station?', 'está'],
      ['preterite', 'Estuvimos en Madrid dos semanas.', 'We were in Madrid for two weeks.', 'estuvimos'],
      ['imperfect', 'Estaba muy cansada después del viaje.', 'She was very tired after the trip.', 'estaba'],
      ['future', 'Estaré en casa a las ocho.', 'I will be home at eight.', 'estaré'],
      ['perfect', '¿Has estado alguna vez en Perú?', 'Have you ever been to Peru?', 'has estado'],
      ['subjunctive', 'Ojalá estén bien.', 'I hope they are okay.', 'estén'],
    ],
  },
  {
    inf: 'tener',
    note: 'Tener means to have. It is also used for age (tengo veinte años), feelings like hunger (tengo hambre) and obligation: tener que + infinitive = to have to.',
    examples: [
      ['present', 'Tengo dos hermanos y una hermana.', 'I have two brothers and a sister.', 'tengo'],
      ['preterite', 'Tuvimos que esperar una hora.', 'We had to wait an hour.', 'tuvimos'],
      ['imperfect', 'De pequeño tenía un perro.', 'When I was little, I had a dog.', 'tenía'],
      ['future', '¿Tendrás tiempo mañana?', 'Will you have time tomorrow?', 'tendrás'],
      ['conditional', 'Con más dinero, tendríamos una casa más grande.', 'With more money, we would have a bigger house.', 'tendríamos'],
      ['subjunctive', 'Es importante que tengas paciencia.', 'It is important that you are patient.', 'tengas'],
    ],
  },
  {
    inf: 'hacer',
    note: 'Hacer means to do or to make. It also talks about the weather (hace frío = it is cold) and time ago (hace dos años = two years ago).',
    examples: [
      ['present', 'Hoy hace mucho calor.', 'It is very hot today.', 'hace'],
      ['preterite', '¿Qué hiciste el fin de semana?', 'What did you do at the weekend?', 'hiciste'],
      ['imperfect', 'Mi abuela hacía pan todos los domingos.', 'My grandmother used to make bread every Sunday.', 'hacía'],
      ['future', 'Haré los deberes después de cenar.', 'I will do my homework after dinner.', 'haré'],
      ['perfect', 'Ya hemos hecho las maletas.', 'We have already packed our bags.', 'hemos hecho'],
      ['subjunctive', 'Quiero que hagas la cama.', 'I want you to make the bed.', 'hagas'],
    ],
  },
  {
    inf: 'poder',
    note: 'Poder is followed by an infinitive: puedo ir = I can go. ¿Puedes…? and ¿Podría…? are the everyday ways to ask someone to do something.',
    examples: [
      ['present', '¿Puedes ayudarme, por favor?', 'Can you help me, please?', 'puedes'],
      ['preterite', 'No pude dormir anoche.', 'I couldn\'t sleep last night.', 'pude'],
      ['imperfect', 'Desde mi ventana se podía ver el mar.', 'From my window you could see the sea.', 'podía'],
      ['future', 'Mañana podremos salir temprano.', 'Tomorrow we will be able to leave early.', 'podremos'],
      ['conditional', '¿Podría traerme la cuenta?', 'Could you bring me the bill?', 'podría'],
      ['subjunctive', 'Te lo explico para que puedas entenderlo.', 'I\'m explaining it so that you can understand it.', 'puedas'],
    ],
  },
  {
    inf: 'decir',
    note: 'Decir often goes with a pronoun for the person told: me dijo = he or she told me. Decir que + subjunctive means to tell someone to do something.',
    examples: [
      ['present', 'Mi madre siempre dice la verdad.', 'My mother always tells the truth.', 'dice'],
      ['preterite', 'Me dijo que llegaría tarde.', 'He told me he would be late.', 'dijo'],
      ['imperfect', 'Mi abuelo decía que el tiempo es oro.', 'My grandfather used to say that time is money.', 'decía'],
      ['future', 'Te diré la respuesta mañana.', 'I will tell you the answer tomorrow.', 'diré'],
      ['perfect', '¿Qué has dicho?', 'What have you said?', 'has dicho'],
      ['subjunctive', 'No hace falta que digas nada.', 'You don\'t need to say anything.', 'digas'],
    ],
  },
  {
    inf: 'ir',
    note: 'Ir a + infinitive talks about plans: voy a estudiar = I am going to study. Its preterite is the same as ser\'s: fui = I went or I was.',
    examples: [
      ['present', 'Vamos al cine esta noche.', 'We are going to the cinema tonight.', 'vamos'],
      ['preterite', 'El verano pasado fui a Barcelona.', 'Last summer I went to Barcelona.', 'fui'],
      ['imperfect', 'Iba al colegio en autobús.', 'I used to go to school by bus.', 'iba'],
      ['future', '¿Irás a la boda de Ana?', 'Will you go to Ana\'s wedding?', 'irás'],
      ['perfect', 'Los niños ya han ido a la cama.', 'The children have already gone to bed.', 'han ido'],
      ['subjunctive', 'Es mejor que vayas en taxi.', 'It is better if you go by taxi.', 'vayas'],
    ],
  },
  {
    inf: 'ver',
    note: 'Ver means to see and to watch: ver la tele = to watch TV. Nos vemos = see you.',
    examples: [
      ['present', 'Desde aquí veo la montaña.', 'From here I can see the mountain.', 'veo'],
      ['preterite', 'Anoche vimos una película de terror.', 'Last night we watched a horror film.', 'vimos'],
      ['imperfect', 'Veíamos dibujos animados todas las mañanas.', 'We used to watch cartoons every morning.', 'veíamos'],
      ['future', 'Ya verás qué bonito es.', 'You will see how beautiful it is.', 'verás'],
      ['perfect', 'Nunca he visto la nieve.', 'I have never seen snow.', 'he visto'],
      ['conditional', 'Sin gafas no vería nada.', 'Without glasses I wouldn\'t see anything.', 'vería'],
    ],
  },
  {
    inf: 'dar',
    note: 'Dar means to give, and it appears in many expressions: dar un paseo (to go for a walk), dar las gracias (to say thank you), me da igual (I don\'t mind).',
    examples: [
      ['present', 'Te doy mi número de teléfono.', 'I\'ll give you my phone number.', 'doy'],
      ['preterite', 'Mis padres me dieron un regalo.', 'My parents gave me a present.', 'dieron'],
      ['imperfect', 'El profesor nos daba muchos deberes.', 'The teacher used to give us a lot of homework.', 'daba'],
      ['future', 'Mañana daremos un paseo por el parque.', 'Tomorrow we will go for a walk in the park.', 'daremos'],
      ['perfect', '¿Le has dado las gracias?', 'Have you thanked him?', 'has dado'],
      ['subjunctive', 'Espero que me den el trabajo.', 'I hope they give me the job.', 'den'],
    ],
  },
];
