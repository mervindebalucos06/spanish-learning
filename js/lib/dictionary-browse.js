// The Dictionary page's word list: every Spanish word the site teaches, one entry per
// word (its meanings, level, where it is taught), in Spanish alphabetical order.
// Built from the same sources as the offline dictionary (./dictionary.js). No network.

import { allEntries, formsOf, norm, deaccent } from './dictionary.js';
import { COURSE_SENTENCES } from '../../data/course-sentences.js';
import { getVerb, TENSES, PERSONS, conjugate, participle } from './conjugate.js';

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const ALPHABET = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

const ARTICLE = /^(el|la|los|las|un|una|unos|unas|lo) /;
const MAX_WORDS = 4; // longer items are phrases or sentences, not dictionary words
const RANK = { course: 0, theme: 1, verb: 2, deck: 2, calls: 3, phrase: 4, reading: 5, common: 6 };
const MAX_MEANINGS = 5;
const MAX_SOURCES = 8;
// Basic words first when matches tie; words with no level last.
const levelRank = w => (w.level ? LEVELS.indexOf(w.level) : LEVELS.length);
const collator = new Intl.Collator('es', { sensitivity: 'base' });

/** The word's key (used in links): lowercase, no punctuation, no article. "La sequía" → "sequía". */
export const keyOf = es => norm(String(es).split(' / ')[0]).replace(ARTICLE, '');

/** The A–Z letter a key is listed under (Ñ has its own; accents are ignored). */
export function letterOf(key) {
  const c = String(key).charAt(0);
  if (c === 'ñ') return 'Ñ';
  const L = deaccent(c).toUpperCase();
  return ALPHABET.includes(L) ? L : '#';
}

const enParts = en => String(en).split(/[,;/]/)
  .map(p => deaccent(norm(p.replace(/\([^)]*\)/g, ' '))).replace(/^(to|the|a|an) /, ''))
  .filter(Boolean);

let WORDS = null;
let BY_KEY = null;

/** All dictionary words, sorted A–Z. Each: { key, es, meanings, level, letter, verb, sources, examples }. */
export function headwords() {
  if (WORDS) return WORDS;
  const map = new Map();
  for (const e of allEntries()) {
    if (e.kind === 'phrase') continue;
    const key = keyOf(e.es);
    if (!key || key.split(' ').length > MAX_WORDS || /\d/.test(key)) continue;
    const rank = RANK[e.kind] ?? 9;
    let w = map.get(key);
    if (!w) {
      w = { key, es: e.es, rank, meanings: [], level: '', verb: false, sources: [], examples: [] };
      map.set(key, w);
    }
    if (rank < w.rank) { w.rank = rank; w.es = e.es; } // show the form the lessons use
    if (!w.meanings.some(m => norm(m.en) === norm(e.en))) w.meanings.push({ en: e.en, rank });
    if (e.level && (!w.level || LEVELS.indexOf(e.level) < LEVELS.indexOf(w.level))) w.level = e.level;
    if (e.kind === 'verb') w.verb = true;
    if (e.ex && !w.examples.includes(e.ex)) w.examples.push(e.ex);
    if (!w.sources.some(s => s.href === e.href)) w.sources.push({ src: e.src, href: e.href, rank });
  }
  WORDS = [...map.values()].map(w => {
    const meanings = w.meanings.sort((a, b) => a.rank - b.rank).slice(0, MAX_MEANINGS).map(m => m.en);
    return {
      key: w.key,
      es: w.es,
      meanings,
      level: w.level,
      letter: letterOf(w.key),
      verb: w.verb,
      sources: w.sources.sort((a, b) => a.rank - b.rank).slice(0, MAX_SOURCES).map(({ src, href }) => ({ src, href })),
      examples: w.examples.slice(0, 3),
      plain: deaccent(w.key),
      en: new Set(meanings.flatMap(enParts)),
      enText: ' ' + meanings.map(m => deaccent(norm(m))).join(' ') + ' ',
    };
  }).sort((a, b) => collator.compare(a.key, b.key) || (a.key < b.key ? -1 : 1));
  BY_KEY = new Map(WORDS.map(w => [w.key, w]));
  return WORDS;
}

/** One word by its key (or by any spelling of it: "La Sequía", "sequia"). */
export function wordByKey(text) {
  headwords();
  const k = keyOf(text);
  if (BY_KEY.has(k)) return BY_KEY.get(k);
  const plain = deaccent(k);
  return WORDS.find(w => w.plain === plain) || null;
}

/** Words filtered by letter and/or level. */
export function browse({ letter = '', level = '' } = {}) {
  return headwords().filter(w => (!letter || w.letter === letter) && (!level || w.level === level));
}

/**
 * Search in Spanish or English at once. Accents and articles don't matter.
 * Best matches first: the exact word, an exact English meaning, words starting with
 * the text, then words or meanings containing it.
 */
export function search(text, { level = '', limit = 60 } = {}) {
  const q = deaccent(norm(text)).replace(ARTICLE, '').replace(/^to /, '');
  if (!q) return [];
  const long = q.length >= 3;
  const scored = [];
  for (const w of headwords()) {
    if (level && w.level !== level) continue;
    let s = -1;
    if (w.plain === q) s = 0;
    else if (w.en.has(q)) s = 1;
    else if (w.plain.startsWith(q)) s = 2;
    else if (long && w.enText.includes(' ' + q + ' ')) s = 3;
    else if (long && w.plain.includes(q)) s = 4;
    else if (long && w.enText.includes(' ' + q)) s = 5;
    if (s >= 0) scored.push([s, w]);
  }
  return scored
    .sort((a, b) => a[0] - b[0] || levelRank(a[1]) - levelRank(b[1]) || a[1].key.length - b[1].key.length || collator.compare(a[1].key, b[1].key))
    .slice(0, limit).map(x => x[1]);
}

/** Verbs that a conjugated form belongs to: "tengo" → [{ inf: 'tener', tense: 'Present', person: 'yo', … }]. */
export function verbFormsOf(text) {
  const seen = new Set();
  return formsOf(text).filter(f => !seen.has(f.inf + f.tense) && seen.add(f.inf + f.tense));
}

/** Present-tense forms of a verb, with the person: [['yo', 'tengo'], …]; [] if it isn't a drill verb. */
export function presentOf(key) {
  const v = getVerb(key);
  return v ? conjugate(v, 'present').map((f, i) => [PERSONS[i], f]) : [];
}

let SENTENCES = null;
const sentences = () => (SENTENCES ??= COURSE_SENTENCES.map(([es, en, id]) => ({ es, en, id, n: ' ' + norm(es) + ' ' })));

/** Sentences from the course lessons that use the word (any conjugation, for verbs). */
export function examplesFor(word, limit = 6) {
  const forms = new Set([word.key]);
  if (!word.key.includes(' ')) { forms.add(word.key + 's'); forms.add(word.key + 'es'); }
  const v = word.verb && getVerb(word.key);
  if (v) {
    for (const t of TENSES) for (const f of conjugate(v, t.id)) forms.add(norm(f));
    forms.add(norm(participle(v)));
  }
  const pads = [...forms].filter(Boolean).map(f => ' ' + f + ' ');
  const out = [];
  for (const s of sentences()) {
    if (pads.some(p => s.n.includes(p))) out.push({ es: s.es, en: s.en, href: `#/course/${s.id.slice(0, 2)}/${s.id}` });
    if (out.length >= limit) break;
  }
  return out;
}

// ---- My words: which dictionary words are already in the learner's flashcards ----

/** The keys of the learner's flashcards, to compare with dictionary words ("La casa" → "casa"). */
export const savedSet = cards => new Set((cards || []).map(c => keyOf(c.es)));
export const isSaved = (word, saved) => saved.has(word.key);

/** Keeps all words, only saved ones ('saved') or only the ones not saved yet ('new'). */
export function filterSaved(list, saved, mode = 'all') {
  if (mode === 'saved') return list.filter(w => isSaved(w, saved));
  if (mode === 'new') return list.filter(w => !isSaved(w, saved));
  return list;
}

/** Words as [es, en] pairs for the quiz (two meanings at most, so the questions stay short). */
export const quizPairs = list => list.map(w => [w.es, w.meanings.slice(0, 2).join(', ')]);
export const QUIZ_MIN = 4; // fewer words can't make a multiple-choice question
