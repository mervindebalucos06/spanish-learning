// Leitner spaced repetition: 5 boxes. Correct -> up one box, wrong -> box 1.
// The next review is scheduled INTERVALS[box-1] days later.

import { addDays } from './dates.js';

export const INTERVALS = [1, 2, 4, 8, 16];
export const MAX_BOX = INTERVALS.length;

export function newId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

export const DECKS = ['general', 'callcenter', 'course'];

export function createCard({ es, en, example = '', exampleEn = '', tag = '', deck = 'general' }, today, id = newId()) {
  return {
    id,
    deck: DECKS.includes(deck) ? deck : 'general',
    es: es.trim(),
    en: en.trim(),
    example: example.trim(),
    exampleEn: exampleEn.trim(),
    tag: tag.trim().toLowerCase(),
    box: 1,
    due: today,
    reviews: 0,
    correct: 0,
    lastReviewed: null,
    created: today,
  };
}

export function reviewCard(card, correct, today) {
  const box = correct ? Math.min(card.box + 1, MAX_BOX) : 1;
  return {
    ...card,
    box,
    due: addDays(today, INTERVALS[box - 1]),
    reviews: card.reviews + 1,
    correct: card.correct + (correct ? 1 : 0),
    lastReviewed: today,
  };
}

export function isDue(card, today) {
  return card.due <= today;
}

export function isNew(card) {
  return card.reviews === 0;
}

// Due cards already in rotation come first (lowest box first), then up to
// `newLimit - newSeenToday` never-seen cards so a big deck isn't overwhelming.
export function buildSession(cards, today, { newLimit = 20, newSeenToday = 0 } = {}) {
  const due = cards.filter(c => isDue(c, today));
  const learning = due
    .filter(c => !isNew(c))
    .sort((a, b) => a.box - b.box || a.due.localeCompare(b.due));
  const fresh = due.filter(isNew).slice(0, Math.max(0, newLimit - newSeenToday));
  return [...learning, ...fresh];
}

export const deckOf = card => card.deck || 'general';

// Like buildSession, for one deck or all of them; the daily new-card limit applies per deck.
// newSeen: { general: n, callcenter: n } new cards already introduced today.
export function buildDeckSession(cards, today, { deck = 'all', newLimit = 20, newSeen = {} } = {}) {
  const decks = deck === 'all' ? DECKS : [deck];
  const due = cards.filter(c => decks.includes(deckOf(c)) && isDue(c, today));
  const learning = due
    .filter(c => !isNew(c))
    .sort((a, b) => a.box - b.box || a.due.localeCompare(b.due));
  const fresh = decks.flatMap(d =>
    due.filter(c => isNew(c) && deckOf(c) === d).slice(0, Math.max(0, newLimit - (newSeen[d] || 0))));
  return [...learning, ...fresh];
}

export function boxCounts(cards) {
  const counts = Array(MAX_BOX).fill(0);
  for (const c of cards) counts[c.box - 1]++;
  return counts;
}

export function nextDueDate(cards) {
  let min = null;
  for (const c of cards) if (!min || c.due < min) min = c.due;
  return min;
}
