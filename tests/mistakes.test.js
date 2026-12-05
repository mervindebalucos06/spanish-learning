import { group, test, eq, ok } from './harness.js';
import * as C from '../js/lib/course.js';
import { MASTER, MAX_MISTAKES, recordResult, pickForReview, fromCourse, fromVerb, fromTheme } from '../js/lib/mistakes.js';
import { conjugate, getVerb } from '../js/lib/conjugate.js';
import { THEMES } from '../data/themes.js';
import { makeQuiz } from '../js/lib/quiz.js';

const gap = { type: 'gap', q: 'Yo ___ de Perú.', answer: 'soy' };
const D = '2026-12-06';

group('my mistakes', () => {
  test('a wrong answer is added once, and counts its misses', () => {
    const e = fromCourse(gap, 'Lesson', '#/course/a1');
    let list = recordResult([], e, false, D);
    eq(list.length, 1);
    list = recordResult(list, e, false, D);
    eq(list.length, 1, 'no duplicates');
    eq(list[0].misses, 2);
    eq(fromCourse({ ...gap }, 'Other', '').key, e.key, 'the same question has the same key wherever it was asked');
  });

  test('right answers in a row remove it; a wrong one starts again', () => {
    const e = fromCourse(gap, 'Lesson', '');
    let list = recordResult([], e, false, D);
    list = recordResult(list, e, true, D);
    eq(list[0].streak, 1);
    list = recordResult(list, e, false, D);
    eq(list[0].streak, 0, 'reset after a miss');
    for (let i = 0; i < MASTER; i++) list = recordResult(list, e, true, D);
    eq(list.length, 0, `removed after ${MASTER} right`);
  });

  test('right answers to questions not on the list change nothing', () => {
    const list = [];
    eq(recordResult(list, fromCourse(gap, 'x', ''), true, D), list);
  });

  test('the list is capped and the most missed come first', () => {
    let list = [];
    for (let i = 0; i <= MAX_MISTAKES; i++) list = recordResult(list, fromCourse({ ...gap, answer: 'a' + i }, 'x', ''), false, D);
    eq(list.length, MAX_MISTAKES);
    const hard = list[5];
    list = recordResult(list, hard, false, D);
    eq(pickForReview(list, 3)[0].key, hard.key);
  });

  test('verb drill mistakes become fill-in questions that grade like the drill', () => {
    const answer = conjugate(getVerb('tener'), 'preterite')[0];
    const e = fromVerb({ inf: 'tener', tense: 'preterite', person: 0, answer });
    eq(e.item.type, 'gap');
    eq(e.item.q.split('___').length, 2);
    eq(C.grade(e.item, answer), C.CORRECT);
    eq(C.grade(e.item, 'tengo'), C.WRONG);
  });

  test('theme quiz mistakes become choice and fill-in questions with the right answer', () => {
    const theme = THEMES[0];
    for (const q of makeQuiz(theme.words)) {
      const e = fromTheme(theme, q);
      ok(e.key && e.href === `#/vocab/${theme.id}`);
      const right = q.kind === 'choice' ? q.options.indexOf(q.answer) : q.answer;
      eq(C.grade(e.item, right), C.CORRECT, `${q.prompt}`);
    }
  });
});
