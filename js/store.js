// App-level data access: cards, settings and the activity log.

import { load, save } from './lib/storage.js';
import { createCard } from './lib/leitner.js';
import { today } from './lib/dates.js';
import { normalizeProgress } from './lib/course.js';
import { recordResult } from './lib/mistakes.js';
import { addSeconds } from './lib/input.js';
import { recordCardReview, recordVerb, recordEvent, recordRoleplay, recordListen, recordSpell, recordSpeak } from './lib/stats.js';
import { STARTER_DECK } from '../data/starter-deck.js';
import { CALLCENTER_DECK } from '../data/callcenter-deck.js';

// ---- Settings --------------------------------------------------------------

const DEFAULT_SETTINGS = {
  theme: 'auto',      // auto | light | dark
  newPerDay: 20,      // new flashcards introduced per day
  fcMode: 'flip',     // flip | type
  fcDir: 'es-en',     // es-en | en-es | mixed
  vbTenses: ['present', 'preterite'],
  vbSet: 'all',       // all | regular | stem | irregular
  vbVosotros: true,
  vbLength: 20,
  ccRate: 'normal',   // call-center audio speed: normal | slow
  fcDeck: 'all',      // flashcard deck filter: all | general | callcenter
  deleLevel: 'A2',    // DELE target level
  voiceURI: '',       // chosen Spanish voice ('' = automatic, Latin American first)
  inputGoal: 15,      // daily minutes of Spanish read, heard or watched (Stories, Reading, Videos)
  storyRate: 'normal', // story audio speed: slow | normal
};

export function getSettings() {
  return { ...DEFAULT_SETTINGS, ...load('settings', {}) };
}

export function updateSettings(patch) {
  const s = { ...getSettings(), ...patch };
  save('settings', s);
  return s;
}

// ---- Cards -----------------------------------------------------------------

export function starterCards(date = today()) {
  return STARTER_DECK.map(([es, en, example, tag], i) =>
    createCard({ es, en, example, tag }, date, 's' + (i + 1)));
}

export function callCenterCards(date = today()) {
  return CALLCENTER_DECK.map(([es, en, example, tag], i) =>
    createCard({ es, en, example, tag, deck: 'callcenter' }, date, 'cc' + (i + 1)));
}

export function getCards() {
  if (!load('seeded', false)) {
    save('cards', starterCards());
    save('seeded', true);
  }
  let cards = load('cards', []);
  let changed = false;
  // Cards from before decks existed belong to the general deck
  if (cards.some(c => !c.deck)) {
    cards = cards.map(c => (c.deck ? c : { ...c, deck: 'general' }));
    changed = true;
  }
  // The call-center deck is added once, for new and existing users alike
  if (!load('seededCC', false)) {
    const have = new Set(cards.map(c => c.es.toLowerCase()));
    cards = [...cards, ...callCenterCards().filter(c => !have.has(c.es.toLowerCase()))];
    save('seededCC', true);
    changed = true;
  }
  if (changed) save('cards', cards);
  return cards;
}

export function saveCards(cards) {
  save('cards', cards);
}

export function upsertCard(card) {
  const cards = getCards();
  const i = cards.findIndex(c => c.id === card.id);
  if (i >= 0) cards[i] = card; else cards.push(card);
  saveCards(cards);
  return cards;
}

export function deleteCard(id) {
  const cards = getCards().filter(c => c.id !== id);
  saveCards(cards);
  return cards;
}

// Adds cards whose Spanish isn't already in the deck. Returns how many were added.
export function addCardsIfMissing(list) {
  const cards = getCards();
  const have = new Set(cards.map(c => c.es.toLowerCase()));
  let added = 0;
  for (const item of list) {
    if (have.has(item.es.toLowerCase())) continue;
    cards.push(createCard(item, today()));
    have.add(item.es.toLowerCase());
    added++;
  }
  saveCards(cards);
  return added;
}

// ---- Activity --------------------------------------------------------------

export function getActivity() {
  return load('activity', {});
}

function updateActivity(fn) {
  const a = getActivity();
  fn(a, today());
  save('activity', a);
}

export const logCard = (result, isNew, deck = 'general') => updateActivity((a, d) => recordCardReview(a, d, result, isNew, deck));
export const logVerb = (tense, result) => updateActivity((a, d) => recordVerb(a, d, tense, result));
export const logEvent = kind => updateActivity((a, d) => recordEvent(a, d, kind));
export const logRoleplay = () => updateActivity((a, d) => recordRoleplay(a, d));
export const logListen = (category, result) => updateActivity((a, d) => recordListen(a, d, category, result));
export const logSpell = result => updateActivity((a, d) => recordSpell(a, d, result));
export const logSpeak = score => updateActivity((a, d) => recordSpeak(a, d, score));

export function newCardsSeenToday() {
  return getActivity()[today()]?.newCards || 0;
}

// New cards introduced today per deck. Days logged before decks existed count as general.
export function newCardsByDeck() {
  const d = getActivity()[today()];
  if (!d) return {};
  return d.newByDeck || { general: d.newCards || 0 };
}

// ---- DELE scores --------------------------------------------------------------
// One list of attempts: { date, level, test, mode: 'practice'|'mock', task?, score, max }
// score/max are in the test's points (e.g. 18.5 / 25); for a single task they are items right / items.

const DELE_MAX_ATTEMPTS = 500;

export function getDeleAttempts() {
  return load('dele', { attempts: [] }).attempts;
}

export function addDeleAttempt(a) {
  const attempts = [...getDeleAttempts(), { date: today(), ...a }].slice(-DELE_MAX_ATTEMPTS);
  save('dele', { attempts });
  updateActivity((act, d) => recordEvent(act, d, 'dele'));
  return attempts;
}

export function getDeleMocks() {
  return load('dele-mocks', []);
}

export function addDeleMock(m) {
  const list = [...getDeleMocks(), { date: today(), ...m }];
  save('dele-mocks', list);
  updateActivity((act, d) => recordEvent(act, d, 'dele'));
  return list;
}

// ---- Generic per-feature records (quiz best scores, readings done) ---------

export function getRecord(name) {
  return load('rec:' + name, {});
}

export function setRecord(name, value) {
  save('rec:' + name, value);
}

// ---- Course progress (see js/lib/course.js for the shape) ----------------------

export function getCourse() {
  return normalizeProgress(load('course', null));
}

export function saveCourse(progress) {
  save('course', progress);
  return progress;
}

// ---- My mistakes (see js/lib/mistakes.js) ----------------------------------------

export function getMistakes() {
  return load('mistakes', []);
}

// Records answers, each [entry, right]: a wrong one is added to the list, a right one counts towards removing it.
export function logResults(results) {
  const before = getMistakes();
  const after = results.reduce((list, [entry, right]) => recordResult(list, entry, right, today()), before);
  if (after !== before) save('mistakes', after);
  return after;
}

export function removeMistake(key) {
  save('mistakes', getMistakes().filter(m => m.key !== key));
}

export function clearMistakes() {
  save('mistakes', []);
}

// ---- Input time (see js/lib/input.js) ---------------------------------------------

export function getInput() {
  return load('input', {});
}

export function logInput(kind, seconds) {
  const before = getInput();
  const after = addSeconds(before, today(), kind, seconds);
  if (after !== before) save('input', after);
  return after;
}
