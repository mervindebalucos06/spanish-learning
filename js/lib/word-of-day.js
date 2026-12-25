// Word of the Day: picks one entry of data/word-of-day.js per calendar day and
// works out the extra verb forms (gerund, commands) that the conjugation engine doesn't give.

import { WORDS } from '../../data/word-of-day.js';
import { conjugate, getVerb, participle } from './conjugate.js';
import { addDays, daysBetween, today } from './dates.js';

export { WORDS };

// Day 0 of the rotation. Every learner sees the same word on the same date.
export const EPOCH = '2026-01-01';

export function indexForDate(key, n = WORDS.length) {
  return ((daysBetween(EPOCH, key) % n) + n) % n;
}

export function wordForDate(key = today()) {
  return WORDS[indexForDate(key)];
}

// The verb entry in data/verbs.js for a word of the day, or null for other words.
export function verbOf(word) {
  return word.pos === 'verb' ? getVerb(word.es) || null : null;
}

const GERUND = { ir: 'yendo', poder: 'pudiendo', decir: 'diciendo', venir: 'viniendo', 'freír': 'friendo' };

// Gerund (-ando / -iendo). -ir stem changers weaken e > i and o > u (sintiendo, durmiendo);
// a stem ending in a vowel takes -yendo (leyendo, oyendo, construyendo) but not after gu/qu (siguiendo).
export function gerund(verb) {
  if (GERUND[verb.inf]) return GERUND[verb.inf];
  const plain = verb.inf.normalize('NFD').replace(/[̀-ͯ]/g, '');
  const type = plain.slice(-2);
  let stem = plain.slice(0, -2);
  if (type === 'ar') return stem + 'ando';
  if (type === 'ir' && verb.change) {
    const from = verb.change[0];
    const to = { e: 'i', o: 'u' }[from];
    const i = stem.lastIndexOf(from);
    if (to && i >= 0) stem = stem.slice(0, i) + to + stem.slice(i + 1);
  }
  if (/[aeo]$/.test(stem) || (/u$/.test(stem) && !/[gq]u$/.test(stem))) return stem + 'yendo';
  return stem + 'iendo';
}

// Irregular affirmative tú commands.
const TU = { decir: 'di', hacer: 'haz', ir: 've', poner: 'pon', salir: 'sal', ser: 'sé', tener: 'ten', venir: 'ven' };

// Commands for tú, usted, nosotros, vosotros, ustedes: { person, yes, no }.
// Affirmative usted/nosotros/ustedes and every negative use the present subjunctive.
export function imperative(verb) {
  const subj = conjugate(verb, 'subjunctive');
  const pres = conjugate(verb, 'present');
  return [
    { person: 'tú', yes: TU[verb.inf] || pres[2], no: 'no ' + subj[1] },
    { person: 'usted', yes: subj[2], no: 'no ' + subj[2] },
    { person: 'nosotros', yes: verb.inf === 'ir' ? 'vamos' : subj[3], no: 'no ' + subj[3] },
    { person: 'vosotros', yes: verb.inf.slice(0, -1) + 'd', no: 'no ' + subj[4] },
    { person: 'ustedes', yes: subj[5], no: 'no ' + subj[5] },
  ];
}

// Everything the page shows about a verb besides the tense tables.
export function verbForms(verb) {
  return { gerund: gerund(verb), participle: participle(verb), imperative: imperative(verb) };
}

// The last `n` days' words, newest first: [{ date, word }].
export function recentWords(key = today(), n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(key, -i);
    return { date, word: wordForDate(date) };
  });
}

const POS = {
  verb: 'verb', noun: 'noun', adjective: 'adjective', adverb: 'adverb',
  expression: 'expression', conjunction: 'connector', interjection: 'interjection',
};
export const posLabel = word => POS[word.pos] || word.pos;
