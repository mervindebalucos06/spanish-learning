// Translation practice (Translate → Practice): sentences from the course lessons, English → Spanish
// or Spanish → English, chosen from what the learner has finished or from one level.
// No DOM or storage here: everything takes the sentence list and the course progress.
//
// sentence = { es, en, lesson }   (from data/course-sentences.js)

import { normalize, stripAccents } from './answer-check.js';
import { lessonDone, isUnlocked, LEVELS } from './course.js';

export const SET_SIZE = 10;
export const CLOSE_AT = 0.75;     // word overlap that counts as "close"
export const DISTRACTORS = 3;     // extra tiles in tile mode

export const EXACT = 'correct';   // same words (punctuation, case and articles aside)
export const ACCENTS = 'almost';  // same once accents are ignored
export const CLOSE = 'close';     // most words right: shown with the model answer to compare
export const WRONG = 'wrong';

export const toSentences = rows => rows.map(([es, en, lesson]) => ({ es, en, lesson }));
export const levelOfLesson = id => String(id).slice(0, 2).toUpperCase();

// The levels that have sentences, in course order.
export const sentenceLevels = list => LEVELS.filter(l => list.some(s => levelOfLesson(s.lesson) === l));

// Sentences for a scope: 'learned' (finished lessons) or a level id ('A1', 'B2'…).
export function sentencesFor(list, progress, scope) {
  if (scope === 'learned') return list.filter(s => lessonDone(progress, s.lesson));
  return list.filter(s => levelOfLesson(s.lesson) === scope);
}

// The scope to start with: finished lessons if there are enough, else the learner's current level.
export function defaultScope(list, progress) {
  if (sentencesFor(list, progress, 'learned').length >= SET_SIZE) return 'learned';
  return currentLevel(list, progress);
}

// Highest unlocked level that has sentences (A1 for a new learner).
export function currentLevel(list, progress) {
  const levels = sentenceLevels(list).filter(l => isUnlocked(progress, l));
  return levels.at(-1) || 'A1';
}

function shuffled(arr, rand) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// A set of n sentences, spread over as many lessons as possible, avoiding ones in `skip`
// (es strings seen recently) while there are enough others.
export function pickSet(pool, n = SET_SIZE, { skip = [], rand = Math.random } = {}) {
  const avoid = new Set(skip);
  const fresh = pool.filter(s => !avoid.has(s.es));
  const source = fresh.length >= n ? fresh : pool;
  const byLesson = new Map();
  for (const s of shuffled(source, rand)) byLesson.set(s.lesson, [...(byLesson.get(s.lesson) || []), s]);
  const lists = shuffled([...byLesson.values()], rand);
  const out = [];
  for (let round = 0; out.length < n && lists.some(l => l.length > round); round++) {
    for (const l of lists) {
      if (out.length >= n) break;
      if (l[round]) out.push(l[round]);
    }
  }
  return out;
}

// ---- Checking ------------------------------------------------------------------------

const CONTRACTIONS = [
  [/\bwon't\b/g, 'will not'], [/\bcan't\b/g, 'cannot'], [/\bshan't\b/g, 'shall not'],
  [/n't\b/g, ' not'], [/'re\b/g, ' are'], [/'m\b/g, ' am'], [/'ll\b/g, ' will'],
  [/'ve\b/g, ' have'], [/'d\b/g, ' would'], [/\b(it|he|she|that|what|there|here|who|where|how)'s\b/g, '$1 is'],
  [/\bcan not\b/g, 'cannot'],
];

// English is compared with contractions spelled out, so "I'm" and "I am" match.
function expandEnglish(s) {
  let t = String(s).toLowerCase().replace(/[’‘]/g, "'");
  for (const [re, to] of CONTRACTIONS) t = t.replace(re, to);
  return t;
}

const clean = (s, lang) => normalize(lang === 'en' ? expandEnglish(s) : s).replace(/-/g, ' ').replace(/\s+/g, ' ').trim();
export const words = (s, lang) => clean(s, lang).split(' ').filter(Boolean);

// The accepted versions of a model answer: notes in brackets are dropped, and "he / she"
// becomes one version with each word.
export function variants(text) {
  const base = String(text).replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
  const out = [base];
  const m = base.match(/(\S+)\s*\/\s*(\S+)/);
  if (m) {
    out.length = 0;
    out.push(base.replace(m[0], m[1]), base.replace(m[0], m[2]));
  }
  return out;
}

// Longest common subsequence of two word lists, as [i, j] index pairs.
function lcs(a, b) {
  const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    }
  }
  const pairs = [];
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) { pairs.push([i, j]); i++; j++; }
    else if (t[i + 1][j] >= t[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

// How much of the answer matches the model: matched words over the longer of the two (0–1).
export function overlap(given, model) {
  if (!given.length || !model.length) return 0;
  return lcs(given, model).length / Math.max(given.length, model.length);
}

/**
 * Checks a typed translation against the model answer.
 * @param {string} input
 * @param {string} model  the model translation (may hold "(notes)" and "he / she")
 * @param {'es'|'en'} lang  the language of the answer
 * @returns {{ result, score, model: string, missing: boolean[] }}
 *   missing marks, for each word of the closest model version, whether the answer lacked it.
 */
export function checkTranslation(input, model, lang) {
  const given = words(input, lang);
  let best = null;
  for (const v of variants(model)) {
    const target = words(v, lang);
    const exact = given.join(' ') === target.join(' ');
    const bareGiven = given.map(stripAccents), bareTarget = target.map(stripAccents);
    const accents = !exact && bareGiven.join(' ') === bareTarget.join(' ');
    const score = exact || accents ? 1 : overlap(bareGiven, bareTarget);
    const result = exact ? EXACT : accents ? ACCENTS : given.length && score >= CLOSE_AT ? CLOSE : WRONG;
    const rank = [EXACT, ACCENTS, CLOSE, WRONG].indexOf(result);
    if (!best || rank < best.rank || (rank === best.rank && score > best.score)) {
      const hit = new Set(lcs(bareGiven, bareTarget).map(([, j]) => j));
      best = { result, score, rank, model: v, missing: target.map((_, j) => !hit.has(j)) };
    }
  }
  delete best.rank;
  return best;
}

export const isRight = result => result === EXACT || result === ACCENTS;

// ---- Word tiles ------------------------------------------------------------------------

const EDGE = /^[¿?¡!.,;:"“”«»]+|[¿?¡!.,;:"“”«»]+$/g;

// The words of the model answer as tiles, with punctuation removed and the first word lower-cased
// (unless it's "I" or a name-like word that stays capitalised mid-sentence).
export function tilesFor(model) {
  const ws = variants(model)[0].split(/\s+/).map(w => w.replace(EDGE, '')).filter(Boolean);
  if (ws.length && ws[0] !== 'I' && !/^I'/.test(ws[0]) && ws[0].slice(1) === ws[0].slice(1).toLowerCase()) {
    ws[0] = ws[0].charAt(0).toLowerCase() + ws[0].slice(1);
  }
  return ws;
}

// Tiles for one sentence: its own words plus a few distractors from other sentences of the set.
export function tileSet(model, others, lang, rand = Math.random) {
  const own = tilesFor(model);
  const have = new Set(own.map(w => clean(w, lang)));
  const extra = [];
  for (const o of shuffled(others, rand)) {
    for (const w of shuffled(tilesFor(o), rand)) {
      const k = clean(w, lang);
      if (k && !have.has(k) && w.length > 2) { have.add(k); extra.push(w); break; }
    }
    if (extra.length >= DISTRACTORS) break;
  }
  return shuffled([...own, ...extra], rand);
}

// Tiles are checked like typed answers, but only an exact (or accent) match counts.
export function checkTiles(picked, model, lang) {
  const r = checkTranslation(picked.join(' '), model, lang);
  return r.result === CLOSE ? { ...r, result: WRONG } : r;
}
