// Verb list for the conjugation engine (js/lib/conjugate.js).
//
// Fields:
//   inf      infinitive
//   en       English meaning
//   group    'regular' | 'stem' (stem-changing / spelling-change) | 'irregular'
//   change   stem change in the present: 'e>ie' | 'o>ue' | 'e>i' | 'u>ue'
//   yo       irregular present "yo" form (also gives the present subjunctive stem)
//   pret     strong preterite stem (endings -e -iste -o -imos -isteis -ieron)
//   fut      irregular future / conditional stem
//   full     complete 6-form tables that override everything else

export const VERBS = [
  // ---- Regular -----------------------------------------------------------
  { inf: 'hablar', en: 'to speak', group: 'regular' },
  { inf: 'trabajar', en: 'to work', group: 'regular' },
  { inf: 'estudiar', en: 'to study', group: 'regular' },
  { inf: 'viajar', en: 'to travel', group: 'regular' },
  { inf: 'llamar', en: 'to call', group: 'regular' },
  { inf: 'comer', en: 'to eat', group: 'regular' },
  { inf: 'beber', en: 'to drink', group: 'regular' },
  { inf: 'aprender', en: 'to learn', group: 'regular' },
  { inf: 'vender', en: 'to sell', group: 'regular' },
  { inf: 'vivir', en: 'to live', group: 'regular' },
  { inf: 'escribir', en: 'to write', group: 'regular' },
  { inf: 'decidir', en: 'to decide', group: 'regular' },
  { inf: 'compartir', en: 'to share', group: 'regular' },

  // ---- Stem-changing & spelling-change ------------------------------------
  { inf: 'buscar', en: 'to look for', group: 'stem' },
  { inf: 'llegar', en: 'to arrive', group: 'stem' },
  { inf: 'pagar', en: 'to pay', group: 'stem' },
  { inf: 'pensar', en: 'to think', group: 'stem', change: 'e>ie' },
  { inf: 'cerrar', en: 'to close', group: 'stem', change: 'e>ie' },
  { inf: 'empezar', en: 'to start, to begin', group: 'stem', change: 'e>ie' },
  { inf: 'entender', en: 'to understand', group: 'stem', change: 'e>ie' },
  { inf: 'preferir', en: 'to prefer', group: 'stem', change: 'e>ie' },
  { inf: 'sentir', en: 'to feel', group: 'stem', change: 'e>ie' },
  { inf: 'encontrar', en: 'to find', group: 'stem', change: 'o>ue' },
  { inf: 'recordar', en: 'to remember', group: 'stem', change: 'o>ue' },
  { inf: 'volver', en: 'to return, to come back', group: 'stem', change: 'o>ue' },
  { inf: 'dormir', en: 'to sleep', group: 'stem', change: 'o>ue' },
  { inf: 'jugar', en: 'to play', group: 'stem', change: 'u>ue' },
  { inf: 'pedir', en: 'to ask for, to order', group: 'stem', change: 'e>i' },
  { inf: 'repetir', en: 'to repeat', group: 'stem', change: 'e>i' },
  { inf: 'elegir', en: 'to choose', group: 'stem', change: 'e>i', yo: 'elijo' },
  { inf: 'conocer', en: 'to know (people, places)', group: 'stem', yo: 'conozco' },

  // ---- Irregular ---------------------------------------------------------
  {
    inf: 'ser', en: 'to be (essential)', group: 'irregular',
    full: {
      present: ['soy', 'eres', 'es', 'somos', 'sois', 'son'],
      preterite: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
      imperfect: ['era', 'eras', 'era', 'éramos', 'erais', 'eran'],
      subjunctive: ['sea', 'seas', 'sea', 'seamos', 'seáis', 'sean'],
    },
  },
  {
    inf: 'estar', en: 'to be (state, location)', group: 'irregular', pret: 'estuv',
    full: {
      present: ['estoy', 'estás', 'está', 'estamos', 'estáis', 'están'],
      subjunctive: ['esté', 'estés', 'esté', 'estemos', 'estéis', 'estén'],
    },
  },
  {
    inf: 'ir', en: 'to go', group: 'irregular',
    full: {
      present: ['voy', 'vas', 'va', 'vamos', 'vais', 'van'],
      preterite: ['fui', 'fuiste', 'fue', 'fuimos', 'fuisteis', 'fueron'],
      imperfect: ['iba', 'ibas', 'iba', 'íbamos', 'ibais', 'iban'],
      subjunctive: ['vaya', 'vayas', 'vaya', 'vayamos', 'vayáis', 'vayan'],
    },
  },
  { inf: 'tener', en: 'to have', group: 'irregular', change: 'e>ie', yo: 'tengo', pret: 'tuv', fut: 'tendr' },
  {
    inf: 'hacer', en: 'to do, to make', group: 'irregular', yo: 'hago', fut: 'har',
    full: { preterite: ['hice', 'hiciste', 'hizo', 'hicimos', 'hicisteis', 'hicieron'] },
  },
  { inf: 'poder', en: 'to be able to, can', group: 'irregular', change: 'o>ue', pret: 'pud', fut: 'podr' },
  { inf: 'decir', en: 'to say, to tell', group: 'irregular', change: 'e>i', yo: 'digo', pret: 'dij', fut: 'dir' },
  { inf: 'venir', en: 'to come', group: 'irregular', change: 'e>ie', yo: 'vengo', pret: 'vin', fut: 'vendr' },
  { inf: 'poner', en: 'to put', group: 'irregular', yo: 'pongo', pret: 'pus', fut: 'pondr' },
  { inf: 'salir', en: 'to go out, to leave', group: 'irregular', yo: 'salgo', fut: 'saldr' },
  { inf: 'querer', en: 'to want, to love', group: 'irregular', change: 'e>ie', pret: 'quis', fut: 'querr' },
  {
    inf: 'saber', en: 'to know (facts)', group: 'irregular', yo: 'sé', pret: 'sup', fut: 'sabr',
    full: { subjunctive: ['sepa', 'sepas', 'sepa', 'sepamos', 'sepáis', 'sepan'] },
  },
  {
    inf: 'dar', en: 'to give', group: 'irregular',
    full: {
      present: ['doy', 'das', 'da', 'damos', 'dais', 'dan'],
      preterite: ['di', 'diste', 'dio', 'dimos', 'disteis', 'dieron'],
      subjunctive: ['dé', 'des', 'dé', 'demos', 'deis', 'den'],
    },
  },
  {
    inf: 'ver', en: 'to see', group: 'irregular', yo: 'veo',
    full: {
      present: ['veo', 'ves', 've', 'vemos', 'veis', 'ven'],
      preterite: ['vi', 'viste', 'vio', 'vimos', 'visteis', 'vieron'],
      imperfect: ['veía', 'veías', 'veía', 'veíamos', 'veíais', 'veían'],
    },
  },
  {
    inf: 'haber', en: 'to have (auxiliary), there is', group: 'irregular', pret: 'hub', fut: 'habr',
    full: {
      present: ['he', 'has', 'ha', 'hemos', 'habéis', 'han'],
      subjunctive: ['haya', 'hayas', 'haya', 'hayamos', 'hayáis', 'hayan'],
    },
  },
  { inf: 'traer', en: 'to bring', group: 'irregular', yo: 'traigo', pret: 'traj' },
  { inf: 'conducir', en: 'to drive', group: 'irregular', yo: 'conduzco', pret: 'conduj' },
  {
    inf: 'oír', en: 'to hear', group: 'irregular', yo: 'oigo', fut: 'oir',
    full: {
      present: ['oigo', 'oyes', 'oye', 'oímos', 'oís', 'oyen'],
      preterite: ['oí', 'oíste', 'oyó', 'oímos', 'oísteis', 'oyeron'],
    },
  },
  {
    inf: 'leer', en: 'to read', group: 'irregular',
    full: { preterite: ['leí', 'leíste', 'leyó', 'leímos', 'leísteis', 'leyeron'] },
  },
];
