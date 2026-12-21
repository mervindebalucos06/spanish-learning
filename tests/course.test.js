import { group, test, eq, ok } from './harness.js';
import * as C from '../js/lib/course.js';
import { loadCurriculum, loadContent } from '../js/lib/content.js';
import { TENSES } from '../js/lib/conjugate.js';
import { normalize } from '../js/lib/answer-check.js';
import { tenseLocks } from '../js/features/verbs.js';

const words = t => (t.match(/[\p{L}]+/gu) || []).length;
const textOf = t => (t.lines ? t.lines.map(l => l.es).join(' ') : [].concat(t.body).join(' '));
const TEXT_WORDS = { A1: [35, 130], A2: [70, 200], B1: [110, 280], B2: [140, 330], C1: [170, 380], C2: [200, 420] };

// Shape and answer checks for one gradeable question. Returns a list of problems.
function itemProblems(q) {
  const out = [];
  if (q.type === 'choice') {
    if (!q.q) out.push('choice without q');
    if (!Array.isArray(q.options) || q.options.length < 2) out.push('choice needs 2+ options');
    else if (new Set(q.options).size !== q.options.length) out.push('duplicate options');
    if (!Number.isInteger(q.answer) || !q.options?.[q.answer]) out.push('answer index out of range');
  } else if (q.type === 'gap') {
    if ((q.q || '').split('___').length !== 2) out.push('gap needs exactly one ___');
    if (!C.gapAnswers(q).every(a => typeof a === 'string' && a.trim() && !/[,;/]/.test(a))) out.push('gap answers must be non-empty, without , ; /');
    else if (C.grade(q, C.gapAnswers(q)[0]) !== C.CORRECT) out.push('gap answer does not grade as correct');
  } else if (q.type === 'order') {
    const tiles = C.orderTiles(q);
    if (tiles.length < 3) out.push('order needs 3+ words');
    if (C.grade(q, tiles) !== C.CORRECT) out.push(`order tiles do not rebuild "${q.answer}"`);
    for (const a of q.alt || []) if (normalize(a).split(' ').sort().join(' ') !== normalize(q.answer).split(' ').sort().join(' ')) out.push(`alt "${a}" uses different words`);
  } else if (q.type === 'match') {
    if (!Array.isArray(q.pairs) || q.pairs.length < 3) out.push('match needs 3+ pairs');
    else {
      if (new Set(q.pairs.map(p => p[1])).size !== q.pairs.length) out.push('match right-hand items must be unique');
      if (C.grade(q, q.pairs.map(p => p[1])) !== C.CORRECT) out.push('match does not grade');
    }
  } else out.push(`unknown type ${q.type}`);
  return out;
}

group('course: curriculum index', () => {
  test('6 levels, 10 units each, 3 lessons per unit, well-formed ids', async () => {
    const cur = await loadCurriculum();
    eq(cur.levels.map(l => l.id), C.LEVELS);
    const ids = new Set();
    for (const level of cur.levels) {
      eq(level.units.length, 10, `${level.id} units`);
      ok(level.name && level.summary && level.grammar, `${level.id} needs name, summary and grammar`);
      level.units.forEach((u, i) => {
        eq(u.id, `${level.id.toLowerCase()}-u${String(i + 1).padStart(2, '0')}`, 'unit id');
        eq(u.lessons.length, 3, `${u.id} lessons`);
        u.lessons.forEach((l, k) => {
          eq(l.id, `${u.id}-l${k + 1}`, 'lesson id');
          ok(l.title && l.en, `${l.id} needs a title and English topic`);
          ok(!ids.has(l.id), `duplicate ${l.id}`);
          ids.add(l.id);
        });
      });
    }
    eq(ids.size, 180);
  });

  test('A1 to C1 are written; C2 is being written unit by unit', async () => {
    const cur = await loadCurriculum();
    eq(cur.levels.map(l => l.status), ['full', 'full', 'full', 'full', 'full', 'partial']);
    const c2 = C.levelOf(cur, 'C2');
    ok(c2.units[0].ready, 'C2 unit 1 is ready');
    ok(!C.canTakeLevelTest(cur, { ...C.emptyProgress(), reviews: Object.fromEntries(c2.units.map(u => [u.id, { best: 100 }])) }, 'C2'), 'no C2 level test until the level is full');
    const c1 = C.levelOf(cur, 'C1');
    ok(C.canTakeLevelTest(cur, { ...C.emptyProgress(), reviews: Object.fromEntries(c1.units.map(u => [u.id, { best: 100 }])) }, 'C1'), 'C1 level test opens once every review is passed');
    eq(C.unitReady(c1, c1.units[9]), true);
  });

  test('a partial level (written unit by unit) opens only its ready units', () => {
    const level = { id: 'X', status: 'partial', units: [{ id: 'x-u01', ready: true }, { id: 'x-u02' }] };
    eq(C.unitReady(level, level.units[0]), true);
    eq(C.unitReady(level, level.units[1]), false);
  });

  test('tense unlocks point at real lessons and real tenses', async () => {
    const cur = await loadCurriculum();
    for (const [tense, lessonId] of Object.entries(cur.tenses)) {
      ok(TENSES.some(t => t.id === tense), `unknown tense ${tense}`);
      ok(C.findLesson(cur, lessonId), `missing lesson ${lessonId}`);
    }
  });
});

group('course: lesson content', () => {
  test('every written lesson file is complete and its answers check out', async () => {
    const cur = await loadCurriculum();
    const problems = [];
    for (const { level, lesson: meta } of C.readyLessons(cur)) {
      let L;
      try { L = await loadContent(C.contentPath(meta.id)); } catch (e) { problems.push(`${meta.id}: file missing (${e.message})`); continue; }
      const p = m => problems.push(`${meta.id}: ${m}`);
      if (L.id !== meta.id) p(`id is ${L.id}`);
      if (L.title !== meta.title) p(`title "${L.title}" differs from curriculum.json "${meta.title}"`);
      if (!Array.isArray(L.goals) || L.goals.length < 2 || L.goals.length > 4 || !L.goals.every(g => /^I can /.test(g))) p('2–4 goals starting "I can "');
      if (!Array.isArray(L.vocab) || L.vocab.length < 8 || L.vocab.length > 12) p(`8–12 vocab items (has ${L.vocab?.length})`);
      for (const v of L.vocab || []) {
        if (!v.es || !v.en || !v.ex) p(`vocab "${v.es}" needs es, en and ex`);
        if (/[,;/]/.test(v.es)) p(`vocab "${v.es}" must not contain , ; or / (typed flashcard answers)`);
      }
      if (new Set((L.vocab || []).map(v => v.es.toLowerCase())).size !== L.vocab?.length) p('duplicate vocab');
      const g = L.grammar || {};
      if (!g.title || !g.explanation || !(g.examples?.length >= 3)) p('grammar needs title, explanation and 3+ examples');
      for (const e of g.examples || []) if (!e.es || !e.en) p('grammar example needs es and en');
      if (g.table && !(g.table.rows?.length && g.table.rows.every(r => !g.table.head || r.length === g.table.head.length))) p('grammar table rows must match the header');
      const t = L.text || {};
      if (!t.title || !(t.lines || t.body) || !t.en) p('text needs title, lines or body, and en');
      if (t.lines && !t.lines.every(l => l.who && l.es)) p('dialogue lines need who and es');
      const n = words(textOf(t));
      const [lo, hi] = TEXT_WORDS[level.id];
      if (n < lo || n > hi) p(`text has ${n} words (want ${lo}–${hi})`);
      const types = new Set((L.exercises || []).map(x => x.type));
      for (const ty of ['choice', 'gap', 'match', 'order']) if (!types.has(ty)) p(`exercises need a ${ty}`);
      if (!(L.exercises?.length >= 5)) p('at least 5 exercises');
      (L.exercises || []).forEach((x, i) => itemProblems(x).forEach(m => p(`exercise ${i + 1}: ${m}`)));
      if (L.quiz?.length !== C.QUIZ_LENGTH) p(`quiz needs ${C.QUIZ_LENGTH} questions`);
      (L.quiz || []).forEach((x, i) => {
        if (!C.TEST_TYPES.includes(x.type)) p(`quiz ${i + 1}: type ${x.type} not allowed`);
        itemProblems(x).forEach(m => p(`quiz ${i + 1}: ${m}`));
      });
      const k = L.task || {};
      if (!['speaking', 'writing'].includes(k.kind) || !k.prompt || !(k.checklist?.length >= 2)) p('task needs kind, prompt and 2+ checklist items');
    }
    ok(problems.length === 0, '\n      ' + problems.join('\n      '));
  });
});

group('course: progress and unlocking', () => {
  const D = '2026-12-05';
  test('new learners start with A1 unlocked', () => eq(C.emptyProgress().unlocked, ['A1']));
  test('normalizeProgress keeps A1 and drops unknown levels', () =>
    eq(C.normalizeProgress({ unlocked: ['B1', 'X9'] }).unlocked, ['A1', 'B1']));
  test('lesson quiz: best score kept, 3/5 completes', () => {
    let p = C.recordLesson(C.emptyProgress(), 'a1-u01-l1', 2, D);
    ok(!C.lessonDone(p, 'a1-u01-l1'));
    p = C.recordLesson(p, 'a1-u01-l1', 4, D);
    p = C.recordLesson(p, 'a1-u01-l1', 1, D);
    eq(p.lessons['a1-u01-l1'].best, 4);
    ok(C.lessonDone(p, 'a1-u01-l1'));
  });
  test('passing a level test unlocks the next level; failing does not', () => {
    let p = C.recordLevelTest(C.emptyProgress(), 'A1', 65, D);
    eq(p.unlocked, ['A1']);
    p = C.recordLevelTest(p, 'A1', 70, D);
    eq(p.unlocked, ['A1', 'A2']);
    eq(C.recordLevelTest(C.unlockUpTo(p, 'C2'), 'C2', 100, D).unlocked.length, 6);
  });
  test('placement unlocks every level up to the result', () => {
    eq(C.unlockUpTo(C.emptyProgress(), 'B2').unlocked, ['A1', 'A2', 'B1', 'B2']);
    eq(C.highestUnlocked(C.unlockUpTo(C.emptyProgress(), 'B2')), 'B2');
  });
  test('level test opens only when every unit review is passed', async () => {
    const cur = await loadCurriculum();
    let p = C.emptyProgress();
    cur.levels[0].units.slice(0, 9).forEach(u => { p = C.recordReview(p, u.id, 80, D); });
    ok(!C.canTakeLevelTest(cur, p, 'A1'));
    p = C.recordReview(p, 'a1-u10', 69, D);
    ok(!C.canTakeLevelTest(cur, p, 'A1'));
    p = C.recordReview(p, 'a1-u10', 70, D);
    ok(C.canTakeLevelTest(cur, p, 'A1'));
    ok(!C.canTakeLevelTest(cur, C.unlockUpTo(p, 'C2'), 'C2'), 'levels still being written have no test');
  });
  test('next lesson skips finished lessons and locked or unwritten levels', async () => {
    const cur = await loadCurriculum();
    let p = C.emptyProgress();
    eq(C.nextLesson(cur, p).lesson.id, 'a1-u01-l1');
    p = C.recordLesson(p, 'a1-u01-l1', 5, D);
    eq(C.nextLesson(cur, p).lesson.id, 'a1-u01-l2');
    for (const x of C.allLessons(cur).filter(x => x.level.id === 'A1')) p = C.recordLesson(p, x.lesson.id, 3, D);
    eq(C.nextLesson(cur, p), null, 'A2 still locked');
    eq(C.nextLesson(cur, C.unlockUpTo(p, 'C2')).lesson.id, 'a2-u01-l1');
    eq(C.levelStats(cur, p, 'A1').done, 30);
    eq(C.averageScore(p), 61); // (5 + 29 × 3) / 30 lessons / 5
  });
  test('tenses unlock with their lesson or a higher level', async () => {
    const cur = await loadCurriculum();
    let p = C.emptyProgress();
    eq(C.tenseStatus(cur, p, 'present').unlocked, true);
    eq(C.tenseStatus(cur, p, 'preterite'), { unlocked: false, where: 'A2 · Unit 4' });
    p = C.recordLesson(p, 'a2-u04-l1', 3, D);
    eq(C.tenseStatus(cur, p, 'preterite').unlocked, true);
    eq(C.tenseStatus(cur, p, 'imperfect').unlocked, false);
    eq(C.tenseStatus(cur, C.unlockUpTo(C.emptyProgress(), 'B1'), 'imperfect').unlocked, true);
    eq(C.tenseStatus(cur, C.unlockUpTo(C.emptyProgress(), 'B1'), 'future').unlocked, false);
  });
  test('verb drill: practised tenses and "unlock all" stay open', async () => {
    const cur = await loadCurriculum();
    const p = C.emptyProgress();
    const locks = tenseLocks(cur, p, { preterite: { pct: 80 } }, false);
    eq([locks.present.locked, locks.preterite.locked, locks.imperfect.locked], [false, false, true]);
    ok(Object.values(tenseLocks(cur, p, {}, true)).every(l => !l.locked));
    ok(Object.values(tenseLocks(null, p, {}, false)).every(l => !l.locked), 'no curriculum: nothing locked');
  });
});

group('course: tests and grading', () => {
  const q = (type, extra) => ({ type, ...extra });
  test('choice, gap (accents optional), order and match grading', () => {
    eq(C.grade(q('choice', { options: ['a', 'b'], answer: 1 }), 1), C.CORRECT);
    eq(C.grade(q('choice', { options: ['a', 'b'], answer: 1 }), 0), C.WRONG);
    eq(C.grade(q('gap', { answer: 'está' }), 'esta'), C.ALMOST);
    eq(C.grade(q('gap', { answer: ['es', 'está'] }), 'ES'), C.CORRECT);
    eq(C.grade(q('order', { answer: 'Me llamo Ana.' }), ['me', 'llamo', 'Ana']), C.CORRECT);
    eq(C.grade(q('order', { answer: 'Me llamo Ana.', alt: ['Ana me llamo'] }), ['Ana', 'me', 'llamo']), C.CORRECT);
    eq(C.grade(q('order', { answer: 'Me llamo Ana.' }), ['llamo', 'me', 'Ana']), C.WRONG);
    eq(C.grade(q('match', { pairs: [['a', '1'], ['b', '2']] }), ['1', '2']), C.CORRECT);
    eq(C.grade(q('match', { pairs: [['a', '1'], ['b', '2']] }), ['2', '1']), C.WRONG);
  });
  test('order tiles drop punctuation and lower-case the first word', () => {
    eq(C.orderTiles({ answer: '¿Dónde está el baño?' }), ['dónde', 'está', 'el', 'baño']);
    eq(C.orderTiles({ answer: 'Ana es de Lima.', keepCase: true }), ['Ana', 'es', 'de', 'Lima']);
  });
  test('score counts accent slips as right', () =>
    eq(C.score([C.CORRECT, C.ALMOST, C.WRONG, C.WRONG]), { right: 2, total: 4, pct: 50 }));
  test('buildTest spreads questions across lessons and skips matching', () => {
    const mk = (tag, n) => ({ quiz: Array.from({ length: n }, (_, i) => ({ type: 'gap', q: `${tag}${i} ___`, answer: 'x' })), exercises: [{ type: 'match', pairs: [] }] });
    const t = C.buildTest([mk('a', 5), mk('b', 5), mk('c', 5)], 9, () => 0.3);
    eq(t.length, 9);
    eq(['a', 'b', 'c'].map(x => t.filter(i => i.q.startsWith(x)).length), [3, 3, 3]);
    ok(t.every(i => i.type !== 'match'));
    eq(C.buildTest([mk('a', 2)], 10).length, 2, 'never more than the pool');
  });
});
