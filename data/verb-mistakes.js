// Common learner mistakes, by verb: [what learners say ✗, the correct Spanish ✓, why].
// Shown on the Top 10 verbs tab, in the conjugation tables and on the verb's search page.

export const VERB_MISTAKES = {
  ser: [
    ['Soy un profesor.', 'Soy profesor.', 'Jobs, nationality and religion after ser take no un/una. Add un/una only with a description: soy un profesor muy exigente.'],
    ['La fiesta está en mi casa.', 'La fiesta es en mi casa.', 'Events "take place", so where and when an event happens uses ser, even though the location of things uses estar.'],
  ],
  estar: [
    ['Soy cansado.', 'Estoy cansado.', 'How someone feels or is right now uses estar: estoy cansado, estoy enfermo, estoy contento.'],
    ['Soy aburrido. (I\'m bored)', 'Estoy aburrido.', 'Some adjectives change meaning: ser aburrido = to be boring, estar aburrido = to be bored. The same with listo: ser listo = clever, estar listo = ready.'],
    ['Madrid es en España.', 'Madrid está en España.', 'Where a place or thing is uses estar.'],
  ],
  haber: [
    ['Habían muchas personas.', 'Había muchas personas.', 'When haber means "there is / there are", it stays singular in every tense: había, hubo, habrá, haya.'],
    ['Hay los libros en la mesa.', 'Los libros están en la mesa.', 'Hay introduces new, unspecific things (hay un libro, hay libros). For specific things with el, la, los or las, use estar.'],
    ['He lo visto.', 'Lo he visto.', 'Nothing goes between haber and the participle: object pronouns come before he, has, ha.'],
  ],
  tener: [
    ['Soy 25 años.', 'Tengo 25 años.', 'Age uses tener: you "have" years.'],
    ['Estoy hambre.', 'Tengo hambre.', 'Hunger, thirst, heat, cold, fear and sleepiness use tener + noun: tengo sed, tengo frío, tengo miedo, tengo sueño.'],
    ['Tengo de trabajar.', 'Tengo que trabajar.', '"To have to" is tener que + infinitive.'],
  ],
  hacer: [
    ['Es frío hoy.', 'Hace frío hoy.', 'Weather uses hacer: hace calor, hace sol, hace viento, hace buen tiempo.'],
    ['Llegué dos años hace.', 'Llegué hace dos años.', '"Ago" is hace + the time, and hace comes first: hace dos años = two years ago.'],
    ['Hice una decisión.', 'Tomé una decisión.', 'In Spanish you "take" a decision: tomar una decisión.'],
  ],
  poder: [
    ['Puedo a ir.', 'Puedo ir.', 'Poder is followed directly by the infinitive, with no a or de.'],
    ['Yo podo.', 'Yo puedo.', 'Poder changes o → ue in the present (puedo, puedes, puede, pueden) but not in podemos and podéis.'],
    ['No pudí venir.', 'No pude venir.', 'The preterite of poder is irregular and has no written accents: pude, pudiste, pudo.'],
  ],
  decir: [
    ['Dije a él la verdad.', 'Le dije la verdad.', 'The person you tell is usually a pronoun before the verb: le dije (I told him / her), les dije (I told them).'],
    ['Dijieron que sí.', 'Dijeron que sí.', 'After the j of the preterite, the ellos form ends in -eron: dijeron, trajeron, condujeron.'],
    ['Me dijo de venir.', 'Me dijo que viniera.', 'Telling someone to do something is decir que + subjunctive.'],
  ],
  ir: [
    ['Voy estudiar.', 'Voy a estudiar.', 'Plans use ir a + infinitive: the a is needed.'],
    ['Voy en casa.', 'Voy a casa.', 'Going somewhere uses a: voy a casa, voy al cine (a + el = al).'],
    ['Fui en pie.', 'Fui a pie.', 'On foot is a pie; vehicles take en: en coche, en tren, en avión.'],
  ],
  ver: [
    ['Vi a la película.', 'Vi la película.', 'The personal a is only for people and pets: vi a María, but vi la película.'],
    ['Ví a Juan.', 'Vi a Juan.', 'Vi and vio have no written accent: they are one syllable.'],
  ],
  dar: [
    ['Dí un paseo.', 'Di un paseo.', 'Di and dio have no written accent (one syllable). Only the subjunctive dé does, to tell it apart from de.'],
    ['Doy a mi madre un regalo.', 'Le doy un regalo a mi madre.', 'Spanish usually repeats the person with le or les, even when you name them: le doy un regalo a mi madre.'],
  ],
  saber: [
    ['Conozco nadar.', 'Sé nadar.', 'Saber is for facts and for knowing how to do something: sé nadar, sé dónde vive. Conocer is for people and places.'],
  ],
  conocer: [
    ['Sé a María.', 'Conozco a María.', 'Knowing people, places and things you have experienced uses conocer: conozco a María, conozco Madrid.'],
  ],
  pedir: [
    ['Pregunté un café.', 'Pedí un café.', 'Pedir is to ask for something (or to order); preguntar is to ask a question.'],
  ],
  preguntar: [
    ['Le pedí dónde vivía.', 'Le pregunté dónde vivía.', 'Preguntar is to ask a question; pedir is to ask for something.'],
  ],
  traer: [
    ['¿Puedes llevar pan cuando vengas?', '¿Puedes traer pan cuando vengas?', 'Traer is to bring here, towards the speaker; llevar is to take there, away from the speaker.'],
  ],
  llevar: [
    ['Te traigo a la estación.', 'Te llevo a la estación.', 'Llevar is to take someone or something somewhere else; traer is to bring it here.'],
  ],
  tocar: [
    ['Juego la guitarra.', 'Toco la guitarra.', 'Musical instruments use tocar. Jugar is for games and sports.'],
  ],
  jugar: [
    ['Jugo al fútbol.', 'Juego al fútbol.', 'Jugar changes u → ue in the present: juego, juegas, juega, jugamos. Sports usually take a + el = al.'],
  ],
  devolver: [
    ['Tengo que volver el libro.', 'Tengo que devolver el libro.', 'Volver is to come back; devolver is to give something back.'],
  ],
  salir: [
    ['Salí la oficina a las cinco.', 'Salí de la oficina a las cinco.', 'Salir needs de before the place you leave.'],
  ],
  dejar: [
    ['Dejé de casa a las ocho.', 'Salí de casa a las ocho.', 'Dejar is to leave something or someone behind (dejé las llaves en casa). For leaving a place, use salir de.'],
  ],
  deber: [
    ['Debo de estudiar más.', 'Debo estudiar más.', 'Deber + infinitive means must. Deber de + infinitive is a guess: debe de ser tarde = it must be late.'],
  ],
  pensar: [
    ['Pienso de ti.', 'Pienso en ti.', 'Thinking about something or someone is pensar en. Pensar de asks for an opinion: ¿qué piensas de la película?'],
  ],
  esperar: [
    ['Espero por el autobús.', 'Espero el autobús.', 'Esperar already means "to wait for": no por.'],
  ],
  buscar: [
    ['Busco por mis llaves.', 'Busco mis llaves.', 'Buscar already means "to look for": no por.'],
  ],
  escuchar: [
    ['Escucho a la música.', 'Escucho música.', 'The personal a is only for people: escucho a mi profesor, but escucho música.'],
  ],
};
