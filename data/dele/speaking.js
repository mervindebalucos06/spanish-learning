// DELE speaking practice for A2, B1 and B2. Original prompts in the DELE task formats.
// Task: { id, title, prep (minutes, 0 = none), speak (minutes), prompt, points: [guide],
//   scene? (the photo, described in English so the Spanish words are yours to find),
//   examiner? (questions the examiner asks, read aloud), voice? (examiner accent), tips: [useful phrases] }

export const SPEAKING = {
  A2: [
    {
      id: 't1', title: 'Tarea 1 · Monólogo', prep: 6, speak: 3,
      prompt: 'Hable durante 2 o 3 minutos sobre su tiempo libre.',
      points: ['qué hace normalmente en su tiempo libre;', 'con quién y dónde;', 'qué hacía en su tiempo libre cuando era niño o niña;', 'qué actividad le gustaría probar y por qué.'],
      tips: ['En mi tiempo libre me gusta…', 'Normalmente… / A veces… / Casi nunca…', 'Cuando era pequeño/a, jugaba / iba…', 'Me gustaría aprender a… porque…'],
    },
    {
      id: 't2', title: 'Tarea 2 · Describir una foto', prep: 6, speak: 3,
      prompt: 'Describa la fotografía durante 2 o 3 minutos.',
      scene: 'A busy outdoor market on a sunny morning. In the front, an older woman in a red apron sells fruit (oranges, bananas, strawberries) from a wooden stall. A young man with a backpack is paying her with coins. Behind them, a family with two small children is looking at flowers. In the background there is a church tower and some people drinking coffee at a café terrace.',
      points: ['quiénes son las personas y cómo son;', 'dónde están y qué hay;', 'qué están haciendo;', 'qué cree que va a pasar después.'],
      tips: ['En la foto hay / se ve…', 'En primer plano… / Al fondo…', 'A la izquierda / a la derecha…', 'Parece que… / Creo que…', 'Está pagando / está mirando…'],
    },
    {
      id: 't3', title: 'Tarea 3 · Conversación sobre la foto', prep: 0, speak: 3,
      prompt: 'El examinador le hace preguntas relacionadas con la foto de la tarea 2. Responda con frases completas.',
      voice: 'es-MX',
      examiner: ['¿A usted le gusta ir a los mercados? ¿Por qué?', '¿Dónde compra normalmente la comida?', '¿Qué fruta le gusta más?', '¿Hay un mercado cerca de su casa? ¿Cómo es?', '¿Qué compró la última vez que fue de compras?'],
      points: ['responda a cada pregunta con dos o tres frases;', 'dé ejemplos de su experiencia.'],
      tips: ['Sí, me encanta porque… / No mucho, prefiero…', 'Normalmente compro en…', 'La última vez compré…'],
    },
    {
      id: 't4', title: 'Tarea 4 · Diálogo en una situación', prep: 0, speak: 3,
      prompt: 'Usted está en una tienda de ropa. Quiere cambiar unos pantalones que compró ayer porque son pequeños. El examinador es el dependiente.',
      voice: 'es-MX',
      examiner: ['Buenos días, ¿en qué le puedo ayudar?', '¿Tiene el ticket de compra?', '¿Qué talla necesita?', 'Lo siento, de ese color no nos queda. ¿Le gustan en azul o en negro?', 'Muy bien. ¿Quiere algo más?'],
      points: ['salude y explique el problema;', 'diga qué talla necesita;', 'elija otro color;', 'despídase.'],
      tips: ['Quería cambiar estos pantalones.', 'Me quedan pequeños.', 'Necesito una talla más grande / la talla…', '¿Me los puedo probar?', 'Me llevo los negros.'],
    },
  ],
  B1: [
    {
      id: 't1', title: 'Tarea 1 · Presentación de un tema', prep: 8, speak: 3,
      prompt: 'Hable durante 2 o 3 minutos sobre este tema: «Un lugar especial para mí».',
      points: ['qué lugar es y dónde está;', 'cuándo lo conoció y con quién;', 'qué recuerdos tiene de ese lugar;', 'por qué es especial para usted;', 'si recomendaría visitarlo y por qué.'],
      tips: ['Quería hablar de… / El lugar que he elegido es…', 'Lo conocí cuando…', 'Recuerdo que… / Lo que más me gustaba era…', 'Para mí es especial porque…', 'Se lo recomendaría a… siempre que…'],
    },
    {
      id: 't2', title: 'Tarea 2 · Conversación sobre el tema', prep: 0, speak: 4,
      prompt: 'El examinador le hace preguntas sobre su presentación de la tarea 1.',
      voice: 'es-ES',
      examiner: ['¿Con qué frecuencia vuelve a ese lugar?', '¿Ha cambiado mucho desde la primera vez que lo visitó?', '¿Qué tipo de lugares prefiere para las vacaciones: la playa, la montaña o la ciudad?', '¿Cree que el turismo puede estropear los lugares especiales? ¿Por qué?', 'Si pudiera vivir en cualquier lugar del mundo, ¿dónde viviría?'],
      points: ['responda con detalle;', 'dé su opinión y justifíquela;', 'use ejemplos.'],
      tips: ['Intento volver siempre que puedo.', 'Ha cambiado bastante: antes…, ahora…', 'Depende de… / Prefiero… aunque…', 'Por un lado…; por otro…', 'Si pudiera, viviría en… porque…'],
    },
    {
      id: 't3', title: 'Tarea 3 · Describir una situación', prep: 7, speak: 3,
      prompt: 'Describa la fotografía e imagine la situación durante 2 o 3 minutos. Después, el examinador le hará algunas preguntas.',
      scene: 'A small office meeting room. Four colleagues sit around a table with laptops and coffee cups. A young woman stands next to a whiteboard full of drawings and arrows, pointing at it and smiling. One man looks tired and is checking his phone; an older woman is taking notes; another man is laughing. Through the window you can see that it is raining.',
      voice: 'es-ES',
      examiner: ['¿Le gustan las reuniones de trabajo o de clase? ¿Por qué?', '¿Ha tenido que hacer alguna presentación en público? ¿Cómo fue?'],
      points: ['quiénes son y qué relación tienen;', 'dónde están y qué están haciendo;', 'qué ha pasado antes y qué va a pasar después;', 'cómo se sienten.'],
      tips: ['Me imagino que son compañeros de trabajo…', 'Parece que están preparando…', 'Seguramente / Puede que…', 'Se nota que está cansado / contenta…', 'Después de la reunión, supongo que…'],
    },
    {
      id: 't4', title: 'Tarea 4 · Situación simulada', prep: 0, speak: 3,
      prompt: 'Usted ha alquilado un piso para las vacaciones y, al llegar, la calefacción no funciona y falta ropa de cama. Llame al propietario. El examinador hace el papel del propietario.',
      voice: 'es-ES',
      examiner: ['¿Diga? Sí, soy el propietario. ¿Qué tal el piso?', 'Vaya, lo siento mucho. ¿Ha probado a encender el botón rojo que hay junto a la caldera?', 'Pues no puedo ir hasta mañana por la tarde. ¿Le parece bien?', 'Entiendo. ¿Qué propone usted?', 'De acuerdo. Y sobre la ropa de cama, ¿cuántas personas son?'],
      points: ['explique los problemas;', 'exprese su malestar con cortesía;', 'proponga una solución;', 'llegue a un acuerdo.'],
      tips: ['Le llamo porque hemos tenido un problema con…', 'Me temo que la calefacción no funciona.', 'Lo hemos intentado, pero…', 'Comprenda que hace mucho frío…', '¿Sería posible que…? / Le propongo que…'],
    },
  ],
  B2: [
    {
      id: 't1', title: 'Tarea 1 · Valorar propuestas', prep: 10, speak: 6,
      prompt: 'En su ciudad se discute cómo reducir el uso del coche. Lea estas propuestas, hable sobre sus ventajas e inconvenientes durante 3 o 4 minutos y después converse con el examinador.',
      points: [
        'Propuesta 1: hacer gratuito el transporte público.',
        'Propuesta 2: cobrar un peaje por entrar en coche al centro.',
        'Propuesta 3: crear una red de carriles bici protegidos.',
        'Propuesta 4: subvencionar el teletrabajo dos días por semana.',
        'Propuesta 5: limitar el aparcamiento en la calle a los residentes.',
      ],
      voice: 'es-AR',
      examiner: ['¿Cuál de las propuestas le parece más eficaz? ¿Por qué?', '¿Y cuál le parece menos realista?', '¿Cómo se mueve usted normalmente por su ciudad?', '¿Cree que los ciudadanos aceptarían pagar un peaje?'],
      tips: ['A mi juicio, la propuesta más eficaz sería…', 'Tiene la ventaja de que…; sin embargo…', 'No estoy del todo de acuerdo con… porque…', 'Siempre y cuando… / A no ser que…', 'Lo ideal sería combinar…'],
    },
    {
      id: 't2', title: 'Tarea 2 · Describir una situación', prep: 10, speak: 5,
      prompt: 'Imagine la situación de la fotografía y hable durante 2 o 3 minutos. Después, converse con el examinador sobre el tema.',
      scene: 'An airport departure hall late at night. The board behind shows many flights in red: "CANCELLED". A woman in a business suit is arguing with an airline employee at the counter, holding her phone up. A young couple sits on the floor surrounded by suitcases, sharing a sandwich. An older man is sleeping on a row of chairs, using his jacket as a pillow. A child is pressing her face against the big window, looking at the planes.',
      voice: 'es-AR',
      examiner: ['¿Le ha pasado algo parecido alguna vez? ¿Qué hizo?', '¿Cómo reacciona usted cuando un plan se cancela en el último momento?', '¿Cree que las compañías aéreas tratan bien a sus clientes?'],
      points: ['quiénes son las personas y qué relación tienen;', 'qué ha ocurrido y por qué;', 'cómo se sienten y qué piensan;', 'cómo cree que va a terminar la situación.'],
      tips: ['Por lo que se ve, han cancelado…', 'Debe de estar muy enfadada porque…', 'Me imagino que la pareja habrá…', 'Lo más probable es que…', 'A mí me pasó algo parecido cuando…'],
    },
    {
      id: 't3', title: 'Tarea 3 · Comentar datos de una encuesta', prep: 0, speak: 4,
      prompt: 'Lea los resultados de esta encuesta: «¿Qué es lo más importante a la hora de elegir un trabajo?». Comente con el examinador los datos, compárelos con su opinión y su experiencia.',
      points: ['El sueldo: 38 %', 'El buen ambiente con los compañeros: 24 %', 'El horario flexible: 18 %', 'La posibilidad de ascender: 12 %', 'Que la empresa sea responsable con el medio ambiente: 8 %'],
      voice: 'es-AR',
      examiner: ['¿Qué dato le ha llamado más la atención?', '¿Coincide con sus preferencias?', '¿Cree que los resultados serían iguales en su país?', '¿Piensa que estas prioridades cambian con la edad?'],
      tips: ['Lo que más me ha llamado la atención es que…', 'Me sorprende que solo un… % …', 'En mi caso, yo pondría en primer lugar…', 'Me imagino que en mi país…', 'Es lógico que los jóvenes valoren más…'],
    },
  ],
};
