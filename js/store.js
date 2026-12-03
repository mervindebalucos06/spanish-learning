// App-level data access: cards, settings and the activity log.

import { load, save } from './lib/storage.js';
import { createCard } from './lib/leitner.js';
import { today } from './lib/dates.js';
import { recordCardReview, recordVerb, recordEvent, recordRoleplay, recordListen, recordSpell, recordSpeak } from './lib/stats.js';
import { STARTER_DECK } from '../data/starter-deck.js';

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

export function getCards() {
  if (!load('seeded', false)) {
    save('cards', starterCards());
    save('seeded', true);
  }
  return load('cards', []);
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

export const logCard = (result, isNew) => updateActivity((a, d) => recordCardReview(a, d, result, isNew));
export const logVerb = (tense, result) => updateActivity((a, d) => recordVerb(a, d, tense, result));
export const logEvent = kind => updateActivity((a, d) => recordEvent(a, d, kind));
export const logRoleplay = () => updateActivity((a, d) => recordRoleplay(a, d));
export const logListen = (category, result) => updateActivity((a, d) => recordListen(a, d, category, result));
export const logSpell = result => updateActivity((a, d) => recordSpell(a, d, result));
export const logSpeak = score => updateActivity((a, d) => recordSpeak(a, d, score));

export function newCardsSeenToday() {
  return getActivity()[today()]?.newCards || 0;
}

// ---- Generic per-feature records (quiz best scores, readings done) ---------

export function getRecord(name) {
  return load('rec:' + name, {});
}

export function setRecord(name, value) {
  save('rec:' + name, value);
}
