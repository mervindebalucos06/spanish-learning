// Curriculum logic: progress, unlocking, test building and grading. No DOM, no storage:
// every function takes the curriculum index (content/curriculum.json) and/or a progress object.
//
// progress = {
//   lessons: { [lessonId]: { best, date } },   best = best lesson-quiz score out of 5
//   reviews: { [unitId]:   { best, date } },   best = best unit-review percentage
//   tests:   { [level]:    { best, date } },   best = best level-test percentage
//   unlocked: ['A1', ...]
// }

import { checkAnswer, normalize, CORRECT, ALMOST, WRONG } from './answer-check.js';

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const QUIZ_LENGTH = 5;
export const LESSON_PASS = 3;        // lesson quiz: 3 of 5
export const TEST_PASS = 70;         // unit review and level test: 70%
export const REVIEW_LENGTH = 10;
export const LEVEL_TEST_LENGTH = 20;
export const TEST_TYPES = ['choice', 'gap', 'order'];

export function emptyProgress() {
  return { lessons: {}, reviews: {}, tests: {}, unlocked: ['A1'] };
}

export function normalizeProgress(p) {
  const e = emptyProgress();
  if (!p || typeof p !== 'object') return e;
  const unlocked = Array.isArray(p.unlocked) ? LEVELS.filter(l => l === 'A1' || p.unlocked.includes(l)) : e.unlocked;
  return { lessons: { ...p.lessons }, reviews: { ...p.reviews }, tests: { ...p.tests }, unlocked };
}

const better = (old, score, date) => (old && old.best >= score ? old : { best: score, date });

export const lessonDone = (p, id) => (p.lessons[id]?.best ?? 0) >= LESSON_PASS;
export const reviewPassed = (p, unitId) => (p.reviews[unitId]?.best ?? 0) >= TEST_PASS;
export const testPassed = (p, level) => (p.tests[level]?.best ?? 0) >= TEST_PASS;
export const isUnlocked = (p, level) => p.unlocked.includes(level);
export const nextLevel = level => LEVELS[LEVELS.indexOf(level) + 1] || null;

export function recordLesson(p, id, score, date) {
  return { ...p, lessons: { ...p.lessons, [id]: better(p.lessons[id], score, date) } };
}

export function recordReview(p, unitId, pct, date) {
  return { ...p, reviews: { ...p.reviews, [unitId]: better(p.reviews[unitId], pct, date) } };
}

// Passing a level test unlocks the next level.
export function recordLevelTest(p, level, pct, date) {
  let out = { ...p, tests: { ...p.tests, [level]: better(p.tests[level], pct, date) } };
  if (pct >= TEST_PASS && nextLevel(level)) out = unlockUpTo(out, nextLevel(level));
  return out;
}

// Unlocks `level` and every level below it (used by the placement test).
export function unlockUpTo(p, level) {
  const i = LEVELS.indexOf(level);
  if (i < 0) return p;
  return { ...p, unlocked: LEVELS.filter((l, k) => k <= i || p.unlocked.includes(l)) };
}

export const highestUnlocked = p => [...LEVELS].reverse().find(l => p.unlocked.includes(l)) || 'A1';

// ---- Curriculum index ---------------------------------------------------------

export const levelOf = (cur, id) => cur.levels.find(l => l.id === id) || null;

// Every lesson with its level and unit: [{ level, unit, unitIndex, lesson, lessonIndex }]
export function allLessons(cur) {
  return cur.levels.flatMap(level => level.units.flatMap((unit, unitIndex) =>
    unit.lessons.map((lesson, lessonIndex) => ({ level, unit, unitIndex, lesson, lessonIndex }))));
}

export function findLesson(cur, lessonId) {
  return allLessons(cur).find(x => x.lesson.id === lessonId) || null;
}

export function findUnit(cur, unitId) {
  for (const level of cur.levels) {
    const unitIndex = level.units.findIndex(u => u.id === unitId);
    if (unitIndex >= 0) return { level, unit: level.units[unitIndex], unitIndex };
  }
  return null;
}

// Which lessons have content: every unit of a 'full' level, and the units marked "ready"
// in a 'partial' level (a level being written unit by unit). 'outline' levels have none yet.
export const unitReady = (level, unit) => level.status === 'full' || (level.status === 'partial' && !!unit?.ready);
export const readyLessons = cur => allLessons(cur).filter(x => unitReady(x.level, x.unit));

export const contentPath = lessonId => `${lessonId.slice(0, 2)}/${lessonId}.json`;

export function levelStats(cur, p, levelId) {
  const level = levelOf(cur, levelId);
  const lessons = level.units.flatMap(u => u.lessons);
  const scores = lessons.map(l => p.lessons[l.id]?.best).filter(s => s != null);
  return {
    total: lessons.length,
    done: lessons.filter(l => lessonDone(p, l.id)).length,
    avg: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length / QUIZ_LENGTH) * 100) : null,
    reviewsPassed: level.units.filter(u => reviewPassed(p, u.id)).length,
    units: level.units.length,
  };
}

// The level test opens once every unit review of the level is passed.
export function canTakeLevelTest(cur, p, levelId) {
  const level = levelOf(cur, levelId);
  return level.status === 'full' && level.units.every(u => reviewPassed(p, u.id));
}

// First unfinished lesson with content in an unlocked level, in course order.
export function nextLesson(cur, p) {
  return readyLessons(cur).find(x => isUnlocked(p, x.level.id) && !lessonDone(p, x.lesson.id)) || null;
}

// Average lesson-quiz score across every lesson taken, as a percentage.
export function averageScore(p) {
  const s = Object.values(p.lessons).map(x => x.best);
  return s.length ? Math.round((s.reduce((a, b) => a + b, 0) / s.length / QUIZ_LENGTH) * 100) : null;
}

// ---- Tense unlocking for the verb drills ------------------------------------------

// { unlocked, where } for a tense. Tenses the curriculum doesn't list (the present) are always open.
// A tense opens when the lesson that teaches it is done, or when a higher level is unlocked.
export function tenseStatus(cur, p, tenseId) {
  const lessonId = cur.tenses?.[tenseId];
  if (!lessonId) return { unlocked: true, where: null };
  const found = findLesson(cur, lessonId);
  if (!found) return { unlocked: true, where: null };
  const where = `${found.level.id} · Unit ${found.unitIndex + 1}`;
  const higher = LEVELS.slice(LEVELS.indexOf(found.level.id) + 1).some(l => isUnlocked(p, l));
  return { unlocked: lessonDone(p, lessonId) || higher, where };
}

// ---- Tests --------------------------------------------------------------------------

function shuffled(arr, rand) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Draws `n` gradeable questions from the lessons' quizzes and exercises, spread evenly across lessons.
export function buildTest(lessons, n, rand = Math.random) {
  const pools = lessons.map(l => shuffled([...(l.quiz || []), ...(l.exercises || [])].filter(q => TEST_TYPES.includes(q.type)), rand));
  const picked = [];
  for (let round = 0; picked.length < n && pools.some(p => p.length > round); round++) {
    for (const pool of shuffled(pools, rand)) {
      if (picked.length >= n) break;
      if (pool[round]) picked.push(pool[round]);
    }
  }
  return shuffled(picked, rand);
}

// Tiles for a sentence-ordering exercise: punctuation removed, first word lower-cased unless keepCase.
export function orderTiles(item) {
  const words = item.answer.replace(/[¿?¡!.,;:]/g, '').split(/\s+/).filter(Boolean);
  if (!item.keepCase && words.length) words[0] = words[0].charAt(0).toLowerCase() + words[0].slice(1);
  return words;
}

export const gapAnswers = item => (Array.isArray(item.answer) ? item.answer : [item.answer]);

// Grades one response. Returns CORRECT, ALMOST (accent slip in a typed answer) or WRONG.
export function grade(item, response) {
  switch (item.type) {
    case 'choice':
      return response === item.answer ? CORRECT : WRONG;
    case 'gap':
      return checkAnswer(String(response ?? ''), gapAnswers(item), { lang: 'es' }).result;
    case 'order': {
      const given = normalize((response || []).join(' '));
      return [item.answer, ...(item.alt || [])].some(a => normalize(a) === given) ? CORRECT : WRONG;
    }
    case 'match': {
      const r = response || [];
      return item.pairs.every(([, right], i) => r[i] === right) ? CORRECT : WRONG;
    }
    default:
      return WRONG;
  }
}

// The answer to show after a wrong response.
export function answerText(item) {
  switch (item.type) {
    case 'choice': return item.options[item.answer];
    case 'gap': return gapAnswers(item)[0];
    case 'order': return item.answer;
    case 'match': return item.pairs.map(([a, b]) => `${a} → ${b}`).join(' · ');
    default: return '';
  }
}

// Accent slips count as right, as elsewhere on the site.
export const countsAsRight = result => result === CORRECT || result === ALMOST;

export function score(results) {
  const right = results.filter(countsAsRight).length;
  return { right, total: results.length, pct: results.length ? Math.round((right / results.length) * 100) : 0 };
}

export { CORRECT, ALMOST, WRONG };
