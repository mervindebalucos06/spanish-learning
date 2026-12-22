// Offline Spanish ↔ English dictionary built from the site's own content:
// course lessons, vocabulary themes, the flashcard decks, reading glossaries,
// call-center terms and every form of the drill verbs. No network needed.

import { COURSE_VOCAB } from '../../data/course-vocab.js';
import { THEMES } from '../../data/themes.js';
import { STARTER_DECK } from '../../data/starter-deck.js';
import { CALLCENTER_DECK } from '../../data/callcenter-deck.js';
import { ALL_PHRASES } from '../../data/callcenter-phrases.js';
import { READINGS } from '../../data/readings.js';
import { COMMON } from '../../data/common-words.js';
import { VERBS, TENSES, PERSONS, conjugate, participle } from './conjugate.js';

const PER_RESULT = 6;

// Lowercase, drop punctuation (¿ ¡ ! ? . , etc.) and extra spaces.
export function norm(s) {
  return String(s ?? '').normalize('NFC').toLowerCase()
    .replace(/[¿¡!?.,;:"«»“”()[\]…]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}
export const deaccent = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
const ARTICLE = /^(el|la|los|las|un|una|unos|unas|lo) /;
const stripArticle = s => s.replace(ARTICLE, '');
const PRONOUN = /^(yo|tú|tu|él|el|ella|usted|nosotros|nosotras|vosotros|vosotras|ellos|ellas|ustedes) /;
const CLITIC = /^(me|te|se|nos|os) /;

// English side: "to take off (a plane)" -> "take off"
function enKeys(en) {
  return String(en).split(/[,;/]/)
    .map(p => norm(p.replace(/\([^)]*\)/g, ' ')))
    .map(p => p.replace(/^(to|the|a|an) /, ''))
    .filter(p => p && p.length <= 40);
}

// Lower number = shown first.
const RANK = { course: 0, theme: 1, deck: 2, verb: 2, calls: 3, phrase: 4, reading: 5, common: 6 };

let INDEX = null;

function add(map, key, entry) {
  if (!key) return;
  const list = map.get(key);
  if (!list) map.set(key, [entry]);
  else if (!list.some(e => e.es === entry.es && e.en === entry.en)) list.push(entry);
}

function entry(es, en, kind, src, href, level = '', ex = '') {
  return { es: String(es).trim(), en: String(en).trim(), kind, src, href, level, ex };
}

export function buildIndex() {
  const es = new Map();
  const en = new Map();
  const forms = new Map();
  const all = [];

  const put = (e, { english = true } = {}) => {
    all.push(e);
    for (const alt of e.es.split(/ \/ /)) {
      const k = norm(alt);
      add(es, k, e);
      add(es, stripArticle(k), e);
    }
    if (english) for (const k of enKeys(e.en)) add(en, k, e);
  };

  for (const [w, m, id] of COURSE_VOCAB) {
    const level = id.slice(0, 2).toUpperCase();
    put(entry(w, m, 'course', `Course ${level} · ${id.slice(3).toUpperCase().replace('-', ' ')}`, `#/course/${id.slice(0, 2)}/${id}`, level));
  }
  for (const t of THEMES) for (const [w, m, ex] of t.words) put(entry(w, m, 'theme', `Theme: ${t.name}`, `#/vocab/${t.id}`, t.level, ex || ''));
  for (const [w, m] of STARTER_DECK) put(entry(w, m, 'deck', 'General flashcards', '#/flashcards'));
  for (const [w, m] of CALLCENTER_DECK) put(entry(w, m, 'calls', 'Call center', '#/calls'));
  for (const p of ALL_PHRASES) put(entry(p.es, p.en, 'phrase', 'Call center phrases', '#/calls'), { english: true });
  for (const r of READINGS) {
    for (const [w, m] of Object.entries(r.glossary || {})) put(entry(w, m, 'reading', `Reading: ${r.title}`, `#/reading/${r.id}`), { english: false });
  }
  for (const [w, m] of Object.entries(COMMON)) put(entry(w, m, 'common', 'Common words', '#/reading'), { english: false });

  for (const v of VERBS) {
    const href = `#/verbs/table/${encodeURIComponent(v.inf)}`;
    put(entry(v.inf, v.en, 'verb', 'Verb tables', href));
    const addForm = (form, info) => {
      const k = norm(form);
      const list = forms.get(k) || [];
      if (!list.some(f => f.inf === v.inf && f.tense === info.tense && f.person === info.person)) list.push({ inf: v.inf, en: v.en, href, ...info });
      forms.set(k, list);
    };
    for (const t of TENSES) {
      conjugate(v, t.id).forEach((f, i) => addForm(f, { tense: t.name, person: PERSONS[i] }));
    }
    addForm(participle(v), { tense: 'Past participle', person: '' });
  }

  INDEX = { es, en, forms, all, size: all.length };
  return INDEX;
}

const index = () => INDEX || buildIndex();

// Every entry, in the order the sources were read (used by the Dictionary page).
export const allEntries = () => index().all;
// Conjugated forms matching a Spanish word: [{ inf, en, tense, person, href }].
export const formsOf = text => index().forms.get(norm(text)) || [];

const rank = list => [...list].sort((a, b) => RANK[a.kind] - RANK[b.kind] || a.es.length - b.es.length);

// Spanish keys to try for one query, most exact first.
function esCandidates(q) {
  const out = [q, stripArticle(q)];
  const noPron = q.replace(PRONOUN, '');
  out.push(noPron, noPron.replace(CLITIC, ''));
  return [...new Set(out.filter(Boolean))];
}

function lookupEs(q) {
  const { es, forms } = index();
  let entries = [];
  let verbForms = [];
  for (const k of esCandidates(q)) {
    if (!entries.length && es.has(k)) entries = es.get(k);
    if (!verbForms.length && forms.has(k)) verbForms = forms.get(k);
  }
  let accentHint = false;
  if (!entries.length && !verbForms.length) {
    // Typed without accents ("cancion", "esta"): compare without them.
    const want = new Set(esCandidates(q).map(deaccent));
    for (const [k, list] of es) if (want.has(deaccent(k))) entries = entries.concat(list);
    for (const [k, list] of forms) if (want.has(deaccent(k))) verbForms = verbForms.concat(list);
    accentHint = entries.length > 0 || verbForms.length > 0;
  }
  return { entries: rank(entries).slice(0, PER_RESULT), forms: verbForms.slice(0, PER_RESULT), accentHint };
}

function lookupEn(q) {
  const { en } = index();
  const k = q.replace(/^(to|the|a|an) /, '');
  let entries = en.get(k) || [];
  if (!entries.length && k.endsWith('s')) entries = en.get(k.slice(0, -1)) || []; // tickets -> ticket
  if (!entries.length && k.endsWith('es')) entries = en.get(k.slice(0, -2)) || [];
  return { entries: rank(entries).slice(0, PER_RESULT), forms: [], accentHint: false };
}

const EN_STOP = new Set(['the', 'a', 'an', 'to', 'of', 'and', 'is', 'are', 'i', 'you', 'it', 'in', 'on', 'at', 'for', 'my', 'your', 'be', 'do']);
const found = r => r.entries.length > 0 || r.forms.length > 0;

/**
 * Looks up a word, phrase or short sentence. `from` is 'es' or 'en'.
 * Returns { whole, words }: `whole` is the match for the full text; when there
 * is none and the text has several words, `words` has a match for each word.
 */
export function lookup(text, from = 'es') {
  const q = norm(text);
  if (!q) return { query: '', whole: null, words: [] };
  const one = from === 'es' ? lookupEs : lookupEn;
  const whole = one(q);
  let words = [];
  const tokens = q.split(' ');
  if (!found(whole) && tokens.length > 1) {
    const seen = new Set();
    words = tokens
      .filter(t => !(from === 'en' && EN_STOP.has(t)) && !seen.has(t) && seen.add(t))
      .slice(0, 30)
      .map(word => ({ word, ...one(word) }));
  }
  return { query: q, whole: found(whole) ? whole : null, words };
}
