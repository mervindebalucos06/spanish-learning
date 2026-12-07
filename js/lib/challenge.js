// Daily challenge (#/challenge): 5 questions a day, the same for everyone on the same date,
// built from the Word of the Day list and the verb engine. No network or browser here.
//
// Question: { kind, prompt, sub, options: [string x4], answer: index, es: string (to read aloud) }
// Results record ('challenge'): { 'YYYY-MM-DD': [true, false, ...] }

import { WORDS } from '../../data/word-of-day.js';
import { VERBS, conjugate, PERSONS } from './conjugate.js';
import { addDays, daysBetween } from './dates.js';

export const LAUNCH = '2026-12-07';   // challenge #1
export const LENGTH = 5;

export const challengeNumber = date => daysBetween(LAUNCH, date) + 1;

// Small seeded random number generator (mulberry32), seeded from the date.
export function seeded(text) {
  let a = 0;
  for (const ch of String(text)) a = (Math.imul(a ^ ch.charCodeAt(0), 2654435761) + 0x9e3779b9) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (list, rand) => list[Math.floor(rand() * list.length)];

function shuffled(list, rand) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Four options: the answer and three different wrong ones, in a random order.
function options(answer, wrongPool, rand) {
  const wrong = shuffled([...new Set(wrongPool)].filter(w => w && w !== answer), rand).slice(0, 3);
  const opts = shuffled([answer, ...wrong], rand);
  return { options: opts, answer: opts.indexOf(answer) };
}

const short = en => String(en).split(/[;(]/)[0].trim();

function meaningQ(word, rand) {
  return {
    kind: 'meaning', prompt: `What does “${word.es}” mean?`, sub: word.level, es: word.es,
    ...options(short(word.en), WORDS.filter(w => w !== word).map(w => short(w.en)), rand),
  };
}

function sayItQ(word, rand) {
  const others = WORDS.filter(w => w !== word);
  const samePos = others.filter(w => w.pos === word.pos);   // wrong answers of the same kind, if there are enough
  return {
    kind: 'say', prompt: `How do you say “${short(word.en)}” in Spanish?`, sub: word.level, es: word.es,
    ...options(word.es, (samePos.length >= 3 ? samePos : others).map(w => w.es), rand),
  };
}

const VERB_TENSES = [['present', 'present'], ['preterite', 'past (preterite)']];

function verbQ(verb, [tense, label], rand) {
  const forms = conjugate(verb, tense);
  const person = pick([0, 1, 2, 3, 5], rand);   // no vosotros
  const other = VERB_TENSES.find(t => t[0] !== tense)[0];
  const wrong = [...forms.filter((_, i) => i !== person), ...conjugate(verb, other)];
  return {
    kind: 'verb', prompt: `${PERSONS[person].split(' / ')[0]} ___ (${verb.inf}, ${label})`, sub: `${verb.inf}: ${verb.en}`,
    es: forms[person], ...options(forms[person], wrong, rand),
  };
}

export function buildChallenge(date) {
  const rand = seeded('hablalia:' + date);
  const words = shuffled(WORDS, rand);
  const verbs = shuffled(VERBS, rand);
  return [
    meaningQ(words[0], rand),
    verbQ(verbs[0], VERB_TENSES[0], rand),
    sayItQ(words[1], rand),
    verbQ(verbs[1], VERB_TENSES[1], rand),
    meaningQ(words[2], rand),
  ];
}

// Days in a row with the challenge done. Today still counts as "alive" if yesterday was done.
export function challengeStreak(record, today) {
  let day = record[today] ? today : addDays(today, -1);
  let n = 0;
  while (record[day]) { n++; day = addDays(day, -1); }
  return n;
}

export function shareText(date, results, streak, url) {
  const right = results.filter(Boolean).length;
  return [
    `Hablalia #${challengeNumber(date)} 🇪🇸 ${right}/${results.length}`,
    results.map(r => (r ? '🟩' : '🟥')).join(''),
    streak > 1 ? `🔥 ${streak} days in a row` : null,
    url,
  ].filter(Boolean).join('\n');
}
