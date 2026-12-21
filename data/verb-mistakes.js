// Common learner mistakes, by verb: [what learners say ✗, the correct Spanish ✓, why].
// Shown on the Top 50 verbs tab, in the conjugation tables and on the verb's search page.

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
  querer: [
    ['Quiero que vienes.', 'Quiero que vengas.', 'When you want someone else to do something, querer que takes the subjunctive.'],
    ['Quiero mi madre.', 'Quiero a mi madre.', 'Querer a + person = to love someone. Without a, quiero means I want: quiero un café.'],
  ],
  llegar: [
    ['Llegué en casa a las diez.', 'Llegué a casa a las diez.', 'You arrive "to" a place in Spanish: llegar a casa, llegar a Madrid, llegar al aeropuerto.'],
    ['Llegé tarde.', 'Llegué tarde.', 'Before e, the g becomes gu to keep the hard g sound: llegué, llegue, lleguemos.'],
  ],
  pasar: [
    ['Pasé un buen tiempo.', 'Lo pasé bien.', '"To have a good time" is pasarlo bien: lo pasamos muy bien. Pasar un buen tiempo is a word-for-word translation from English.'],
    ['¿Qué está pasando contigo?', '¿Qué te pasa?', 'To ask what is wrong with someone, use pasar with an indirect object pronoun: ¿qué te pasa?, ¿qué le pasa?'],
  ],
  poner: [
    ['Poní el libro en la mesa.', 'Puse el libro en la mesa.', 'Poner has an irregular preterite: puse, pusiste, puso, pusimos, pusisteis, pusieron.'],
    ['He ponido la mesa.', 'He puesto la mesa.', 'The past participle of poner is puesto, not ponido. The same goes for its family: supuesto, propuesto, compuesto.'],
  ],
  parecer: [
    ['Yo parezco que es verdad.', 'Me parece que es verdad.', 'For an opinion, parecer works like gustar: me parece, te parece, nos parece.'],
    ['Parece a su padre.', 'Se parece a su padre.', 'To look like someone is parecerse a, with the reflexive pronoun: me parezco a mi madre.'],
  ],
  quedar: [
    ['Quedé en casa todo el día.', 'Me quedé en casa todo el día.', 'To stay somewhere is quedarse, with the pronoun. Quedar on its own means to meet up or to be left.'],
    ['Encontramos a las seis.', 'Quedamos a las seis.', 'To arrange to meet up is quedar: ¿quedamos mañana? Encontrar means to find.'],
  ],
  creer: [
    ['No creo que es verdad.', 'No creo que sea verdad.', 'Creo que takes the indicative, but no creo que takes the subjunctive.'],
    ['Nadie me creió.', 'Nadie me creyó.', 'Between two vowels, the i of the ending becomes y: creyó, creyeron, creyendo. Leer does the same: leyó.'],
  ],
  hablar: [
    ['Hablo el español.', 'Hablo español.', 'After hablar, languages usually take no article: hablo inglés, hablamos francés.'],
    ['Hablé a mi jefe ayer.', 'Hablé con mi jefe ayer.', 'You talk with someone in Spanish: hablar con. Hablar de = to talk about.'],
  ],
  seguir: [
    ['Siguo estudiando.', 'Sigo estudiando.', 'Before o and a, the gu of seguir becomes g: sigo, siga, sigamos.'],
    ['Sigo a estudiar.', 'Sigo estudiando.', 'To keep doing something is seguir + gerund (-ando / -iendo), not seguir a + infinitive.'],
  ],
  encontrar: [
    ['Encontro mis llaves.', 'Encuentro mis llaves.', 'The o becomes ue when it is stressed: encuentro, encuentras, encuentra, encuentran (but encontramos).'],
    ['Me encontré mis llaves.', 'Encontré mis llaves.', 'To find something is encontrar, with no pronoun. Encontrarse con alguien means to run into someone.'],
  ],
  llamar: [
    ['Yo llamo Ana.', 'Me llamo Ana.', 'To give your name, use llamarse with the pronoun: me llamo Ana is literally "I call myself Ana". Yo llamo means I call.'],
    ['Llamé mi madre.', 'Llamé a mi madre.', 'When the person you call is the object, add the personal a: llamar a alguien.'],
  ],
  venir: [
    ['Vení a la fiesta ayer.', 'Vine a la fiesta ayer.', 'Venir has an irregular preterite: vine, viniste, vino, vinimos, vinisteis, vinieron.'],
    ['¡Ya vengo! (when leaving to go to someone)', '¡Ya voy!', 'Venir is movement towards where the speaker is. When you go to the other person, use ir: ¡ya voy!'],
  ],
  volver: [
    ['He volvido a casa.', 'He vuelto a casa.', 'The past participle of volver is vuelto. So are devuelto and envuelto.'],
    ['Volví el libro a la biblioteca.', 'Devolví el libro a la biblioteca.', 'To give or bring something back is devolver. Volver means to come or go back yourself.'],
  ],
  tomar: [
    ['Tomé el examen ayer.', 'Hice el examen ayer.', 'Taking an exam as a student is hacer un examen. In Latin America, tomar un examen means giving one, as a teacher.'],
    ['Tomé un buen tiempo en la fiesta.', 'Lo pasé bien en la fiesta.', 'To have a good time is pasarlo bien. Tomar is for taking things, transport and food or drink.'],
  ],
  vivir: [
    ['Vivo a Madrid.', 'Vivo en Madrid.', 'You live "in" a place: vivir en.'],
    ['Viví aquí desde 2020.', 'Vivo aquí desde 2020.', 'For something that started in the past and is still true, Spanish uses the present with desde: vivo aquí desde 2020.'],
  ],
  sentir: [
    ['Siento cansado.', 'Me siento cansado.', 'To feel + adjective is sentirse, with the pronoun: me siento bien. Sentir + noun has no pronoun: siento frío.'],
    ['Lo sento.', 'Lo siento.', 'The e becomes ie when it is stressed: siento, sientes, siente, sienten.'],
  ],
  tratar: [
    ['Traté a llamarte.', 'Traté de llamarte.', 'To try to do something is tratar de + infinitive.'],
    ['El libro trata sobre de amor.', 'El libro trata de amor.', 'What a book or film is about uses tratar de (or trata sobre), with one preposition.'],
  ],
  mirar: [
    ['Miré a la televisión.', 'Miré la televisión.', 'The personal a is only for people: miro a mi hermano, but miro la tele.'],
    ['Miro bien hoy.', 'Hoy estoy guapo. / Hoy tengo buena cara.', 'English "to look good" is not mirar. Mirar is to look at. Use estar or tener buena cara instead.'],
  ],
  contar: [
    ['Conto hasta diez.', 'Cuento hasta diez.', 'The o becomes ue when it is stressed: cuento, cuentas, cuenta, cuentan (but contamos).'],
    ['Cuento en ti.', 'Cuento contigo.', 'To count on someone is contar con: cuento contigo, puedes contar conmigo.'],
  ],
  empezar: [
    ['Empecé estudiar español.', 'Empecé a estudiar español.', 'To start doing something is empezar a + infinitive.'],
    ['Empezé ayer.', 'Empecé ayer.', 'Before e, the z becomes c: empecé, empiece. The same with comenzar: comencé.'],
  ],
  entrar: [
    ['Entré la casa.', 'Entré en la casa.', 'Entrar needs a preposition before the place: entrar en (Spain) or entrar a (Latin America).'],
    ['Entra la llave en la puerta.', 'Mete la llave en la puerta.', 'Entrar means to go in yourself. To put something inside, use meter.'],
  ],
  trabajar: [
    ['Trabajo como un profesor.', 'Trabajo de profesor.', 'To work as something is trabajar de (or como) + job, with no un/una.'],
    ['Mi teléfono no trabaja.', 'Mi teléfono no funciona.', 'Machines "work" with funcionar. Trabajar is for people doing a job.'],
  ],
  escribir: [
    ['He escribido una carta.', 'He escrito una carta.', 'The past participle of escribir is escrito. So are describir (descrito) and inscribir (inscrito).'],
    ['Escribo mi amigo.', 'Le escribo a mi amigo.', 'You write "to" someone: escribir a alguien, usually with le / les as well.'],
  ],
  perder: [
    ['Perdo siempre.', 'Pierdo siempre.', 'The e becomes ie when it is stressed: pierdo, pierdes, pierde, pierden (but perdemos).'],
    ['Perdí en el centro.', 'Me perdí en el centro.', 'To get lost is perderse, with the pronoun. Perder on its own needs an object: perdí las llaves.'],
  ],
  producir: [
    ['El accidente produció daños.', 'El accidente produjo daños.', 'Every -ducir verb has a j in the preterite: produje, produjo, produjeron (not produjieron).'],
    ['Yo produco vino.', 'Yo produzco vino.', 'The yo form adds a z: produzco, conduzco, traduzco. The present subjunctive keeps it: produzca.'],
  ],
  entender: [
    ['No entendo.', 'No entiendo.', 'The e becomes ie when it is stressed: entiendo, entiendes, entiende, entienden.'],
    ['Entiendo a la pregunta.', 'Entiendo la pregunta.', 'The personal a is only for people: entiendo a mi profesor, but entiendo la pregunta.'],
  ],
  recibir: [
    ['Recibí una llamada a mi madre.', 'Recibí una llamada de mi madre.', 'Who something comes from takes de: recibí un mensaje de Ana.'],
    ['Recibo mucho dinero de ganar.', 'Gano mucho dinero.', 'To earn money is ganar, not recibir. Recibir is for things given or sent to you.'],
  ],
  recordar: [
    ['Recordo tu cara.', 'Recuerdo tu cara.', 'The o becomes ue when it is stressed: recuerdo, recuerdas, recuerda, recuerdan (but recordamos).'],
    ['Me recuerdo de ti.', 'Te recuerdo. / Me acuerdo de ti.', 'Recordar takes a direct object, with no de. Acordarse de means the same: me acuerdo de ti.'],
  ],
  terminar: [
    ['Terminé comer.', 'Terminé de comer.', 'To finish doing something is terminar de + infinitive.'],
    ['Terminé con el libro.', 'Terminé el libro.', 'Terminar takes a direct object: terminé el libro. Terminar con alguien means to break up with someone.'],
  ],
  permitir: [
    ['Me permiten a salir.', 'Me permiten salir.', 'Permitir is followed directly by the infinitive, with no a.'],
    ['No permite que yo salgo.', 'No permite que yo salga.', 'Permitir que takes the subjunctive.'],
  ],
};
