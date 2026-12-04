// Rule-based conjugation for eleven tenses (six simple, the imperfect subjunctive and four compound), driven by the verb data in data/verbs.js.
// Regular forms come from endings; irregular verbs supply stem overrides or full tables.

import { VERBS } from '../../data/verbs.js';

export const TENSES = [
  { id: 'present', name: 'Present', es: 'Presente' },
  { id: 'preterite', name: 'Preterite', es: 'Pretérito indefinido' },
  { id: 'imperfect', name: 'Imperfect', es: 'Pretérito imperfecto' },
  { id: 'future', name: 'Future', es: 'Futuro simple' },
  { id: 'conditional', name: 'Conditional', es: 'Condicional' },
  { id: 'subjunctive', name: 'Present subjunctive', es: 'Presente de subjuntivo' },
  { id: 'perfect', name: 'Present perfect', es: 'Pretérito perfecto', level: 'B1' },
  { id: 'pluperfect', name: 'Pluperfect', es: 'Pretérito pluscuamperfecto', level: 'B1' },
  { id: 'imperfectSubjunctive', name: 'Imperfect subjunctive', es: 'Pretérito imperfecto de subjuntivo', level: 'B2' },
  { id: 'futurePerfect', name: 'Future perfect', es: 'Futuro compuesto', level: 'B2' },
  { id: 'conditionalPerfect', name: 'Conditional perfect', es: 'Condicional compuesto', level: 'C1' },
];

// Forms of haber for the compound tenses: auxiliary + past participle.
const AUX = {
  perfect: ['he', 'has', 'ha', 'hemos', 'habéis', 'han'],
  pluperfect: ['había', 'habías', 'había', 'habíamos', 'habíais', 'habían'],
  futurePerfect: ['habré', 'habrás', 'habrá', 'habremos', 'habréis', 'habrán'],
  conditionalPerfect: ['habría', 'habrías', 'habría', 'habríamos', 'habríais', 'habrían'],
};

// Past participle: irregular ones are given as `part`; -er/-ir stems ending in a vowel take an accent (leído, oído, traído).
export function participle(verb) {
  if (verb.part) return verb.part;
  const stem = verb.inf.slice(0, -2);
  if (verbType(verb.inf) === 'ar') return stem + 'ado';
  return stem + (/[aeo]$/.test(stem) ? 'ído' : 'ido');
}

const ACCENT = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };

export const PERSONS = ['yo', 'tú', 'él / ella / usted', 'nosotros', 'vosotros', 'ellos / ellas / ustedes'];

const ENDINGS = {
  present: {
    ar: ['o', 'as', 'a', 'amos', 'áis', 'an'],
    er: ['o', 'es', 'e', 'emos', 'éis', 'en'],
    ir: ['o', 'es', 'e', 'imos', 'ís', 'en'],
  },
  preterite: {
    ar: ['é', 'aste', 'ó', 'amos', 'asteis', 'aron'],
    er: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
    ir: ['í', 'iste', 'ió', 'imos', 'isteis', 'ieron'],
  },
  imperfect: {
    ar: ['aba', 'abas', 'aba', 'ábamos', 'abais', 'aban'],
    er: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
    ir: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  },
  future: ['é', 'ás', 'á', 'emos', 'éis', 'án'],
  conditional: ['ía', 'ías', 'ía', 'íamos', 'íais', 'ían'],
  subjunctive: {
    ar: ['e', 'es', 'e', 'emos', 'éis', 'en'],
    er: ['a', 'as', 'a', 'amos', 'áis', 'an'],
    ir: ['a', 'as', 'a', 'amos', 'áis', 'an'],
  },
  strongPreterite: ['e', 'iste', 'o', 'imos', 'isteis', 'ieron'],
};

// Persons whose stem is stressed in the present ("boot" verbs): yo, tú, él, ellos.
const BOOT = new Set([0, 1, 2, 5]);

function verbType(inf) {
  return inf.normalize('NFD').replace(/[̀-ͯ]/g, '').slice(-2); // oír -> ir
}

// Change the last occurrence of the vowel. `weak` gives the -ir verbs' e->i / o->u
// change used in the preterite (3rd person) and the subjunctive (nosotros, vosotros).
function changeStem(stem, change, weak = false) {
  const [from, to] = change.split('>');
  const target = weak ? ({ e: 'i', o: 'u' }[from] ?? to) : to;
  const i = stem.lastIndexOf(from);
  return i < 0 ? stem : stem.slice(0, i) + target + stem.slice(i + from.length);
}

// -car/-gar/-zar keep their sound before "e": busc-é -> busqué, lleg-é -> llegué, empez-é -> empecé.
function spellBeforeE(stem) {
  if (stem.endsWith('c')) return stem.slice(0, -1) + 'qu';
  if (stem.endsWith('g')) return stem.slice(0, -1) + 'gu';
  if (stem.endsWith('z')) return stem.slice(0, -1) + 'c';
  return stem;
}

export function conjugate(verb, tense) {
  if (verb.full?.[tense]) return [...verb.full[tense]];

  const type = verbType(verb.inf);
  const stem = verb.inf.slice(0, -2);
  const { change } = verb;

  if (AUX[tense]) return AUX[tense].map(a => `${a} ${participle(verb)}`);
  if (tense === 'imperfectSubjunctive') {
    // From the ellos preterite: hablaron -> habla-ra; nosotros stresses the vowel before -ramos.
    const base = conjugate(verb, 'preterite')[5].replace(/ron$/, '');
    const stressed = base.slice(0, -1) + (ACCENT[base.at(-1)] ?? base.at(-1));
    return ['ra', 'ras', 'ra', 'ramos', 'rais', 'ran'].map((e, i) => (i === 3 ? stressed : base) + e);
  }

  switch (tense) {
    case 'present': {
      const forms = ENDINGS.present[type].map((e, i) =>
        (change && BOOT.has(i) ? changeStem(stem, change) : stem) + e);
      if (verb.yo) forms[0] = verb.yo;
      return forms;
    }
    case 'preterite': {
      if (verb.pret) {
        return ENDINGS.strongPreterite.map((e, i) =>
          verb.pret + (i === 5 && verb.pret.endsWith('j') ? 'eron' : e));
      }
      return ENDINGS.preterite[type].map((e, i) => {
        let s = stem;
        if (type === 'ar' && i === 0) s = spellBeforeE(s);
        if (type === 'ir' && change && (i === 2 || i === 5)) s = changeStem(s, change, true);
        return s + e;
      });
    }
    case 'imperfect':
      return ENDINGS.imperfect[type].map(e => stem + e);
    case 'future':
      return ENDINGS.future.map(e => (verb.fut || verb.inf) + e);
    case 'conditional':
      return ENDINGS.conditional.map(e => (verb.fut || verb.inf) + e);
    case 'subjunctive': {
      // Irregular "yo" (tengo, conozco, hago...) gives the stem for every person.
      if (verb.yo) {
        const s = verb.yo.replace(/o$/, '');
        return ENDINGS.subjunctive[type].map(e => s + e);
      }
      return ENDINGS.subjunctive[type].map((e, i) => {
        let s = stem;
        if (change) {
          if (BOOT.has(i)) s = changeStem(s, change);
          else if (type === 'ir') s = changeStem(s, change, true);
        }
        if (type === 'ar') s = spellBeforeE(s);
        return s + e;
      });
    }
    default:
      throw new Error('Unknown tense: ' + tense);
  }
}

export function getVerb(inf) {
  return VERBS.find(v => v.inf === inf);
}

export { VERBS };

// Learners may type the subject pronoun too ("yo hablo"): strip it before checking.
const PRONOUNS = /^(yo|tu|tú|el|él|ella|usted|ud|nosotros|nosotras|vosotros|vosotras|ellos|ellas|ustedes|uds)\s+/i;
export function stripPronoun(input) {
  return String(input).trim().replace(PRONOUNS, '');
}
