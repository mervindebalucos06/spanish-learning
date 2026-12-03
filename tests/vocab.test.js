import { group, test, eq, ok } from './harness.js';
import { THEMES } from '../data/themes.js';
import { makeQuiz, shortGloss } from '../js/lib/quiz.js';
import { checkAnswer, stripAccents, WRONG } from '../js/lib/answer-check.js';

group('themes data', () => {
  test('five required themes', () => eq(THEMES.map(t => t.id), ['travel', 'work', 'food', 'emotions', 'routine']));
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
  const words = THEMES[0].words;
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
