import { group, test, eq, ok } from './harness.js';
import { checkAnswer, alternatives, stripAccents, CORRECT, ALMOST, WRONG } from '../js/lib/answer-check.js';
import { addDays, daysBetween, dateKey } from '../js/lib/dates.js';
import { createCard, reviewCard, buildSession, boxCounts, isDue, INTERVALS } from '../js/lib/leitner.js';
import { recordCardReview, recordVerb, recordEvent, computeStreak, reviewsSeries, tenseAccuracy, cardAccuracy } from '../js/lib/stats.js';
import { STARTER_DECK } from '../data/starter-deck.js';
import * as store from '../js/store.js';
import { clearAll, exportAll, importAll } from '../js/lib/storage.js';

group('answer-check', () => {
  test('exact match is correct', () => eq(checkAnswer('habló', 'habló').result, CORRECT));
  test('case, spaces and punctuation ignored', () => eq(checkAnswer('  ¿Qué  PENA? ', '¡qué pena!').result, CORRECT));
  test('missing accent is almost', () => eq(checkAnswer('hablo', 'habló').result, ALMOST));
  test('ñ typed as n is almost', () => eq(checkAnswer('ano', 'año').result, ALMOST));
  test('ü typed as u is almost', () => eq(checkAnswer('verguenza', 'vergüenza').result, ALMOST));
  test('extra wrong accent is almost', () => eq(checkAnswer('hábló', 'habló').result, ALMOST));
  test('wrong word is wrong', () => eq(checkAnswer('comí', 'habló').result, WRONG));
  test('empty is wrong', () => eq(checkAnswer('   ', 'sí').result, WRONG));
  test('almost reports the accented form', () => eq(checkAnswer('tambien', 'también').matched, 'también'));
  test('comma alternatives accepted', () => {
    eq(checkAnswer('to achieve', 'to get, to achieve').result, CORRECT);
    eq(checkAnswer('to get', 'to get, to achieve').result, CORRECT);
  });
  test('parenthetical optional', () => {
    eq(alternatives('to miss (someone)'), ['to miss', 'to miss someone']);
    eq(checkAnswer('to miss someone', 'to miss (someone)').result, CORRECT);
  });
  test('english articles / "to" optional with lang=en', () => {
    eq(checkAnswer('realize', 'to realize', { lang: 'en' }).result, CORRECT);
    eq(checkAnswer('realize', 'to realize').result, WRONG);
  });
  test('spanish article optional with lang=es', () => {
    eq(checkAnswer('ruido', 'el ruido', { lang: 'es' }).result, CORRECT);
    eq(checkAnswer('exito', 'el éxito', { lang: 'es' }).result, ALMOST);
  });
  test('apostrophes ignored', () => eq(checkAnswer('i dont mind', "I don't mind, it's all the same to me").result, CORRECT));
  test('array of expected answers', () => eq(checkAnswer('fuiste', ['fuiste', 'fuisteis']).result, CORRECT));
  test('stripAccents', () => eq(stripAccents('ÁÉÍÓÚ ñ ü'), 'AEIOU n u'));
});

group('dates', () => {
  test('addDays across month/year', () => {
    eq(addDays('2026-12-31', 1), '2027-01-01');
    eq(addDays('2026-03-01', -1), '2026-02-28');
  });
  test('daysBetween across DST change', () => eq(daysBetween('2026-03-25', '2026-04-05'), 11));
  test('dateKey uses local date', () => eq(dateKey(new Date(2026, 0, 5, 23, 59)), '2026-01-05'));
});

group('leitner', () => {
  const T = '2026-12-03';
  const base = () => createCard({ es: ' casa ', en: 'house', tag: 'Noun' }, T, 'x');

  test('new card starts in box 1, due today, trimmed', () => {
    const c = base();
    eq([c.box, c.due, c.es, c.tag], [1, T, 'casa', 'noun']);
  });
  test('correct moves up and schedules by interval', () => {
    let c = base();
    for (let box = 2; box <= 5; box++) {
      c = reviewCard(c, true, T);
      eq(c.box, box);
      eq(c.due, addDays(T, INTERVALS[box - 1]));
    }
  });
  test('box 5 is the ceiling', () => {
    let c = { ...base(), box: 5 };
    c = reviewCard(c, true, T);
    eq([c.box, c.due], [5, addDays(T, 16)]);
  });
  test('wrong sends back to box 1, due tomorrow', () => {
    const c = reviewCard({ ...base(), box: 4 }, false, T);
    eq([c.box, c.due, c.reviews, c.correct], [1, addDays(T, 1), 1, 0]);
  });
  test('isDue', () => {
    ok(isDue({ due: T }, T));
    ok(isDue({ due: '2026-11-30' }, T));
    ok(!isDue({ due: '2026-12-04' }, T));
  });
  test('session: learning cards first (lowest box), new cards limited', () => {
    const cards = [
      { id: 'n1', box: 1, due: T, reviews: 0 },
      { id: 'n2', box: 1, due: T, reviews: 0 },
      { id: 'n3', box: 1, due: T, reviews: 0 },
      { id: 'b3', box: 3, due: T, reviews: 4 },
      { id: 'b1', box: 1, due: '2026-12-01', reviews: 2 },
      { id: 'future', box: 2, due: '2026-12-09', reviews: 1 },
    ];
    eq(buildSession(cards, T, { newLimit: 2 }).map(c => c.id), ['b1', 'b3', 'n1', 'n2']);
    eq(buildSession(cards, T, { newLimit: 2, newSeenToday: 1 }).map(c => c.id), ['b1', 'b3', 'n1']);
    eq(buildSession(cards, T, { newLimit: 2, newSeenToday: 5 }).map(c => c.id), ['b1', 'b3']);
  });
  test('boxCounts', () => eq(boxCounts([{ box: 1 }, { box: 1 }, { box: 5 }]), [2, 0, 0, 0, 1]));
});

group('stats', () => {
  const T = '2026-12-03';
  test('streak counts consecutive days ending today', () => {
    const a = {};
    for (const d of ['2026-11-28', '2026-12-01', '2026-12-02', '2026-12-03']) recordCardReview(a, d, 'correct');
    eq(computeStreak(a, T), { current: 3, best: 3 });
  });
  test('streak survives if only yesterday is active', () => {
    const a = {};
    recordVerb(a, '2026-12-02', 'present', 'wrong');
    recordEvent(a, '2026-12-01', 'quizzes');
    eq(computeStreak(a, T).current, 2);
  });
  test('streak breaks after a missed day; best remembered', () => {
    const a = {};
    for (const d of ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-12-01']) recordEvent(a, d, 'readings');
    eq(computeStreak(a, T), { current: 0, best: 4 });
  });
  test('empty day records do not count', () => {
    eq(computeStreak({ [T]: { reviews: 0, verbs: {}, quizzes: 0, readings: 0 } }, T).current, 0);
  });
  test('reviewsSeries fills gaps with zeros', () => {
    const a = {};
    recordCardReview(a, T, 'correct', true);
    recordCardReview(a, T, 'wrong');
    recordCardReview(a, '2026-12-01', 'almost');
    eq(reviewsSeries(a, T, 3), [
      { date: '2026-12-01', reviews: 1 }, { date: '2026-12-02', reviews: 0 }, { date: T, reviews: 2 }]);
    eq(a[T].newCards, 1);
  });
  test('tense and card accuracy (almost counts as right)', () => {
    const a = {};
    recordVerb(a, '2026-12-01', 'preterite', 'correct');
    recordVerb(a, T, 'preterite', 'almost');
    recordVerb(a, T, 'preterite', 'wrong');
    recordVerb(a, T, 'preterite', 'wrong');
    eq(tenseAccuracy(a).preterite, { c: 1, a: 1, w: 2, total: 4, pct: 50 });
    eq(cardAccuracy(a).pct, null);
  });
});

group('starter deck', () => {
  test('has about 100 cards', () => ok(STARTER_DECK.length >= 95 && STARTER_DECK.length <= 110, `got ${STARTER_DECK.length}`));
  test('every entry is complete', () => {
    for (const row of STARTER_DECK) {
      ok(row.length === 4 && row.every(f => typeof f === 'string' && f.trim()), `bad row: ${JSON.stringify(row)}`);
    }
  });
  test('no duplicate Spanish entries', () => {
    const seen = new Set();
    for (const [es] of STARTER_DECK) {
      ok(!seen.has(es.toLowerCase()), `duplicate: ${es}`);
      seen.add(es.toLowerCase());
    }
  });
  test('each answer accepts itself when typed without accents (almost or correct)', () => {
    for (const [es] of STARTER_DECK) {
      ok(checkAnswer(stripAccents(es), es, { lang: 'es' }).result !== WRONG, es);
    }
  });
});

group('store (localStorage)', () => {
  test('seeds the starter deck once', () => {
    clearAll();
    const general = () => store.getCards().filter(c => c.deck === 'general');
    const cards = general();
    eq(cards.length, STARTER_DECK.length);
    store.deleteCard(cards[0].id);
    eq(general().length, STARTER_DECK.length - 1, 'deleted card must not be re-seeded');
  });
  test('add, edit, delete a card', () => {
    clearAll();
    const n = store.getCards().length;
    const c = createCard({ es: 'el pañuelo', en: 'scarf', example: '', tag: 'ropa' }, '2026-12-03', 'mine');
    store.upsertCard(c);
    eq(store.getCards().length, n + 1);
    store.upsertCard({ ...c, en: 'handkerchief, scarf' });
    eq(store.getCards().find(x => x.id === 'mine').en, 'handkerchief, scarf');
    store.deleteCard('mine');
    eq(store.getCards().length, n);
  });
  test('addCardsIfMissing skips existing words', () => {
    clearAll();
    eq(store.addCardsIfMissing([{ es: 'el ruido', en: 'noise' }, { es: 'la maleta', en: 'suitcase' }]), 1);
  });
  test('settings merge with defaults', () => {
    clearAll();
    eq(store.getSettings().newPerDay, 20);
    store.updateSettings({ newPerDay: 5 });
    eq([store.getSettings().newPerDay, store.getSettings().fcMode], [5, 'flip']);
  });
  test('activity logging and newCardsSeenToday', () => {
    clearAll();
    store.logCard('correct', true);
    store.logCard('wrong', false);
    eq(store.newCardsSeenToday(), 1);
  });
  test('export / import roundtrip', () => {
    clearAll();
    const n = store.getCards().length;
    store.updateSettings({ theme: 'dark' });
    const backup = exportAll();
    clearAll();
    eq(store.getSettings().theme, 'auto');
    importAll(backup);
    eq(store.getSettings().theme, 'dark');
    eq(store.getCards().length, n);
  });
  test('import rejects foreign JSON', () => {
    let threw = false;
    try { importAll('{"foo":1}'); } catch { threw = true; }
    ok(threw);
  });
});
