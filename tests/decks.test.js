import { group, test, eq, ok } from './harness.js';
import { createCard, reviewCard, buildDeckSession, deckOf } from '../js/lib/leitner.js';
import { recordCardReview } from '../js/lib/stats.js';
import { CALLCENTER_DECK } from '../data/callcenter-deck.js';
import { STARTER_DECK } from '../data/starter-deck.js';
import { analyzePoliteness } from '../js/lib/politeness.js';
import * as store from '../js/store.js';
import { clearAll, save, load } from '../js/lib/storage.js';
import { today } from '../js/lib/dates.js';

group('decks', () => {
  test('call-center deck: about 60 unique, complete cards', () => {
    ok(CALLCENTER_DECK.length >= 55 && CALLCENTER_DECK.length <= 70, `size ${CALLCENTER_DECK.length}`);
    eq(new Set(CALLCENTER_DECK.map(c => c[0].toLowerCase())).size, CALLCENTER_DECK.length, 'duplicates');
    for (const [es, en, ex, tag] of CALLCENTER_DECK) ok(es && en && ex && tag, es);
  });
  test('no overlap with the starter deck', () => {
    const starter = new Set(STARTER_DECK.map(c => c[0].toLowerCase()));
    eq(CALLCENTER_DECK.filter(c => starter.has(c[0].toLowerCase())).map(c => c[0]), []);
  });
  test('call-center examples use usted, never tú', () => {
    for (const [es, , ex] of CALLCENTER_DECK) eq([es, analyzePoliteness(ex).informal], [es, []]);
  });
  test('new install: both decks seeded', () => {
    clearAll();
    const cards = store.getCards();
    const cc = cards.filter(c => c.deck === 'callcenter');
    ok(cc.length >= 55, `cc ${cc.length}`);
    ok(cards.every(c => c.deck), 'every card has a deck');
    eq(store.getCards().length, cards.length, 'stable on reload');
  });
  test('existing user: old cards migrate to general, call-center deck added once', () => {
    clearAll();
    const old = createCard({ es: 'el ruido', en: 'noise' }, '2026-01-01', 'old1');
    delete old.deck;
    const dup = createCard({ es: 'la factura', en: 'the bill' }, '2026-01-01', 'old2');
    delete dup.deck;
    save('cards', [old, dup]);
    save('seeded', true);
    const cards = store.getCards();
    eq(cards.find(c => c.id === 'old1').deck, 'general');
    eq(cards.filter(c => c.es === 'la factura').length, 1, 'no duplicate of a card the user already has');
    eq(cards.length, 2 + CALLCENTER_DECK.length - 1);
    store.deleteCard('cc1');
    eq(store.getCards().some(c => c.id === 'cc1'), false, 'deleted call-center card is not re-seeded');
    eq(load('cards', []).every(c => c.deck), true, 'migration saved');
  });
  test('deckOf defaults to general', () => eq(deckOf({}), 'general'));
});

group('per-deck sessions', () => {
  const d = '2026-12-04';
  const g = Array.from({ length: 5 }, (_, i) => createCard({ es: `g${i}`, en: 'x' }, d, `g${i}`));
  const c = Array.from({ length: 5 }, (_, i) => createCard({ es: `c${i}`, en: 'x', deck: 'callcenter' }, d, `c${i}`));
  const learned = reviewCard(createCard({ es: 'l', en: 'x', deck: 'callcenter' }, '2026-12-01', 'l'), true, '2026-12-01'); // box 2, due 12-03
  const cards = [...g, ...c, learned];

  test('all decks: new limit applies per deck, reviews first', () => {
    const s = buildDeckSession(cards, d, { deck: 'all', newLimit: 3 });
    eq(s.map(x => x.id), ['l', 'g0', 'g1', 'g2', 'c0', 'c1', 'c2']);
  });
  test('new cards seen today count per deck', () => {
    const s = buildDeckSession(cards, d, { deck: 'all', newLimit: 3, newSeen: { general: 3, callcenter: 1 } });
    eq(s.map(x => x.id), ['l', 'c0', 'c1']);
  });
  test('one deck only', () => {
    eq(buildDeckSession(cards, d, { deck: 'general', newLimit: 2 }).map(x => x.id), ['g0', 'g1']);
    eq(buildDeckSession(cards, d, { deck: 'callcenter', newLimit: 0 }).map(x => x.id), ['l']);
  });
  test('activity records new cards per deck', () => {
    const a = {};
    recordCardReview(a, d, 'correct', true, 'callcenter');
    recordCardReview(a, d, 'wrong', true, 'general');
    recordCardReview(a, d, 'correct', false, 'general');
    eq([a[d].newCards, a[d].newByDeck], [2, { callcenter: 1, general: 1 }]);
  });
  test('newCardsByDeck: old days count as general', () => {
    clearAll();
    save('activity', { [today()]: { reviews: 4, newCards: 4, cards: { c: 4, a: 0, w: 0 }, verbs: {}, quizzes: 0, readings: 0 } });
    eq(store.newCardsByDeck(), { general: 4 });
    store.logCard('correct', true, 'callcenter');
    eq(store.newCardsByDeck(), { callcenter: 1 });
  });
});
