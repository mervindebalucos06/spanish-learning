import { group, test, eq, ok } from './harness.js';
import { buildSummary, hasProgress } from '../js/lib/summary.js';
import { recordCardReview, recordVerb, recordEvent } from '../js/lib/stats.js';
import { save, load, snapshot, replaceAll, onChange, clearAll } from '../js/lib/storage.js';
import { CORRECT, ALMOST, WRONG } from '../js/lib/answer-check.js';

group('summary', () => {
  test('empty data gives zeros and no dates', () => {
    const s = buildSummary({}, '2026-12-04');
    eq([s.streak, s.reviews, s.cards, s.lastActive, s.cardAccuracy, s.verbAccuracy, s.lastMock], [0, 0, 0, null, null, null, null]);
  });

  test('counts streak, reviews, accuracy and the last mock', () => {
    const a = {};
    recordCardReview(a, '2026-12-03', CORRECT);
    recordCardReview(a, '2026-12-04', WRONG);
    recordVerb(a, '2026-12-04', 'present', CORRECT);
    recordVerb(a, '2026-12-04', 'present', ALMOST);
    recordVerb(a, '2026-12-04', 'preterite', WRONG);
    recordVerb(a, '2026-12-04', 'preterite', WRONG);
    const data = {
      activity: a,
      cards: [{ box: 1 }, { box: 4 }, { box: 5 }],
      settings: { deleLevel: 'B1' },
      dele: { attempts: [{}, {}] },
      'dele-mocks': [{ date: '2026-12-01', level: 'B1', total: 64.5, pass: true, groups: [] }],
    };
    const s = buildSummary(data, '2026-12-04');
    eq(s.streak, 2);
    eq(s.lastActive, '2026-12-04');
    eq(s.reviews, 2);
    eq(s.cardAccuracy, 50);
    eq([s.cards, s.mastered], [3, 2]);
    eq([s.verbAnswers, s.verbAccuracy], [4, 50]);
    eq([s.deleLevel, s.deleAttempts], ['B1', 2]);
    eq(s.lastMock, { date: '2026-12-01', level: 'B1', total: 64.5, pass: true });
  });

  test('hasProgress ignores settings and an untouched deck', () => {
    ok(!hasProgress({ settings: { theme: 'dark' }, cards: [{ box: 1 }] }));
    const a = {};
    recordEvent(a, '2026-12-04', 'quizzes');
    ok(hasProgress({ activity: a }));
    ok(hasProgress({ dele: { attempts: [{}] } }));
  });
});

group('storage sync hooks', () => {
  test('save notifies listeners; replaceAll does not', () => {
    clearAll();
    let n = 0;
    const off = onChange(() => n++);
    save('x', 1);
    eq(n, 1);
    replaceAll({ y: 2 });
    eq(n, 1);
    off();
    save('z', 3);
    eq(n, 1);
  });

  test('replaceAll swaps the whole data set', () => {
    clearAll();
    save('a', 1);
    replaceAll({ b: [2], c: { d: 3 } });
    eq(load('a', null), null);
    eq(snapshot(), { b: [2], c: { d: 3 } });
    clearAll();
    eq(snapshot(), {});
  });

  test('replaceAll leaves other keys (like the sign-in session) alone', () => {
    localStorage.setItem('hablemos-sync:owner', 'u1');
    replaceAll({});
    eq(localStorage.getItem('hablemos-sync:owner'), 'u1');
    localStorage.removeItem('hablemos-sync:owner');
  });
});
