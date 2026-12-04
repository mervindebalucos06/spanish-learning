import { group, test, eq, ok } from './harness.js';
import { THEMES, LEVELS } from '../data/themes.js';
import { makeQuiz, shortGloss } from '../js/lib/quiz.js';
import { checkAnswer, stripAccents, WRONG } from '../js/lib/answer-check.js';

group('themes data', () => {
  test('original five themes are kept', () => { for (const id of ['travel', 'work', 'food', 'emotions', 'routine']) ok(THEMES.some(t => t.id === id), id); });
  test('unique theme ids', () => eq(new Set(THEMES.map(t => t.id)).size, THEMES.length));
  test('every level from A1 to C2 has at least two themes, easiest first', () => {
    for (const l of LEVELS) ok(THEMES.filter(t => t.level === l).length >= 2, l);
    eq(THEMES.every((t, i) => i === 0 || LEVELS.indexOf(THEMES[i - 1].level) <= LEVELS.indexOf(t.level)), true);
  });
  test('each theme has 15+ complete, unique words', () => {
    for (const t of THEMES) {
      ok(t.words.length >= 15, `${t.id}: ${t.words.length}`);
      ok(t.words.every(w => w.length === 3 && w.every(f => f.trim())), `${t.id} incomplete entry`);
      eq(new Set(t.words.map(w => w[0])).size, t.words.length, `${t.id} duplicates`);
    }
  });
  test('short glosses are unique within a theme (unambiguous options)', () => {
    for (const t of THEMES) eq(new Set(t.words.map(w => shortGloss(w[1]))).size, t.words.length, t.id);
  });
  test('every Spanish word is accepted when typed without accents', () => {
    for (const t of THEMES) for (const [es] of t.words) ok(checkAnswer(stripAccents(es), es, { lang: 'es' }).result !== WRONG, es);
  });
});

group('quiz', () => {
  const words = THEMES.find(t => t.id === 'travel').words;
  test('10 questions, half choice half typed, no repeated word', () => {
    const q = makeQuiz(words);
    eq(q.length, 10);
    eq(q.filter(x => x.kind === 'choice').length, 5);
    const spanish = q.map(x => (x.kind === 'choice' ? x.prompt : x.answer));
    eq(new Set(spanish).size, 10);
  });
  test('choice questions have 4 distinct options including the answer', () => {
    for (let n = 0; n < 50; n++) {
      for (const x of makeQuiz(words).filter(x => x.kind === 'choice')) {
        eq(x.options.length, 4);
        eq(new Set(x.options).size, 4);
        ok(x.options.includes(x.answer));
      }
    }
  });
  test('shortGloss keeps first two meanings', () => eq(shortGloss('to fire, to dismiss, to say goodbye to'), 'to fire, to dismiss'));
  test('short word lists shrink the quiz', () => eq(makeQuiz(words.slice(0, 4)).length, 4));
});
