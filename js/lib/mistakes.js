// "My mistakes": questions answered wrong anywhere on the site, kept for review.
// Every mistake is stored as a course-style question (choice, gap, order or match, see js/lib/course.js),
// so the review page can show and grade them all the same way.
// Entry: { key, item, from, href, added, misses, streak }. Getting one right MASTER times in a row removes it.

import { TENSES, PERSONS } from './conjugate.js';

export const MASTER = 2;
export const MAX_MISTAKES = 300;

// A short, stable id for a question, so the same question is never listed twice.
export function hashKey(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

// One result for one question. Wrong adds it (or counts another miss); right moves it towards mastered.
export function recordResult(list, { key, item, from, href }, right, date) {
  const i = list.findIndex(m => m.key === key);
  if (right) {
    if (i < 0) return list;
    const m = { ...list[i], streak: list[i].streak + 1 };
    return m.streak >= MASTER ? list.filter((_, j) => j !== i) : list.map((x, j) => (j === i ? m : x));
  }
  if (i >= 0) return list.map((x, j) => (j === i ? { ...x, misses: x.misses + 1, streak: 0, last: date } : x));
  return [...list, { key, item, from, href, added: date, last: date, misses: 1, streak: 0 }].slice(-MAX_MISTAKES);
}

// The ones to practise first: most missed, then the oldest.
export function pickForReview(list, n = 10) {
  return [...list].sort((a, b) => b.misses - a.misses || (a.last < b.last ? -1 : a.last > b.last ? 1 : 0)).slice(0, n);
}

// ---- Turning each kind of question into a course-style question ----

export const fromCourse = (item, from, href) => ({ key: 'c' + hashKey(JSON.stringify(item)), item, from, href });

export function fromVerb({ inf, tense, person, answer }) {
  const t = TENSES.find(x => x.id === tense);
  return {
    key: `v:${inf}:${tense}:${person}`,
    item: { type: 'gap', q: `${PERSONS[person]} ___ (${inf} · ${t ? t.name.toLowerCase() : tense})`, answer: String(answer).split('/').map(s => s.trim()) },
    from: 'Verb drills', href: '#/verbs',
  };
}

// A dictionary quiz question (js/features/dictionary.js), stored like a theme quiz question.
export function fromDictionary(q) {
  const base = { from: 'Dictionary quiz', href: '#/dictionary' };
  if (q.kind === 'choice') return { ...base, key: `d:es:${q.prompt}`, item: { type: 'choice', q: q.prompt, options: q.options, answer: q.options.indexOf(q.answer) } };
  return { ...base, key: `d:en:${q.prompt}`, item: { type: 'gap', en: q.prompt, answer: q.answer } };
}

export function fromTheme(theme, q) {
  const base = { from: `${theme.name} quiz`, href: `#/vocab/${theme.id}` };
  if (q.kind === 'choice') {
    return { ...base, key: `t:${theme.id}:es:${q.prompt}`, item: { type: 'choice', q: q.prompt, options: q.options, answer: q.options.indexOf(q.answer) } };
  }
  return { ...base, key: `t:${theme.id}:en:${q.prompt}`, item: { type: 'gap', en: q.prompt, answer: q.answer } };
}
