import { group, test, eq, ok } from './harness.js';
import { DELE_CONFIG, DELE_LEVELS } from '../data/dele-config.js';
import { PLACEMENT } from '../data/dele-placement.js';
import { scaleScore, rubricToPoints, examResult, totalMinutes, placementResult } from '../js/lib/dele.js';

group('DELE config', () => {
  test('six levels', () => eq(Object.keys(DELE_CONFIG), DELE_LEVELS));
  for (const l of DELE_LEVELS) {
    test(`${l}: tests and groups are consistent`, () => {
      const c = DELE_CONFIG[l];
      ok(c.name && c.description, 'name/description');
      const ids = c.tests.map(t => t.id);
      eq(new Set(ids).size, ids.length, 'unique test ids');
      for (const t of c.tests) ok(t.name && t.es && t.minutes > 0 && t.tasks > 0 && t.points > 0, `${l}/${t.id} fields`);
      // every test belongs to exactly one group, and each group's max equals its tests' points
      const grouped = c.groups.flatMap(g => g.tests);
      eq(grouped.slice().sort(), ids.slice().sort(), 'each test in one group');
      for (const g of c.groups) {
        const pts = g.tests.reduce((s, id) => s + c.tests.find(t => t.id === id).points, 0);
        eq([g.id, Math.round(pts * 100) / 100], [g.id, g.max]);
        ok(g.min > 0 && g.min < g.max, 'min below max');
      }
      eq(Math.round(c.groups.reduce((s, g) => s + g.max, 0)), 100, 'out of 100');
    });
  }
  test('A1–B2: reading+writing / listening+speaking, 30 of 50', () => {
    for (const l of ['A1', 'A2', 'B1', 'B2']) {
      eq(DELE_CONFIG[l].groups.map(g => [g.tests, g.max, g.min]), [[['reading', 'writing'], 50, 30], [['listening', 'speaking'], 50, 30]]);
    }
  });
  test('C1 integrated skills grouping', () => eq(DELE_CONFIG.C1.groups.map(g => g.tests),
    [['reading-use', 'integrated-writing'], ['listening-use', 'integrated-speaking']]));
  test('C2: three groups, 20 minimum each', () => eq(DELE_CONFIG.C2.groups.map(g => g.min), [20, 20, 20]));
  test('total time includes preparation', () => eq(totalMinutes('B1'), 70 + 40 + 60 + 15 + 15));
});

group('DELE scoring', () => {
  test('scale auto-scored tests', () => {
    eq(scaleScore(30, 30, 25), 25);
    eq(scaleScore(18, 30, 25), 15);
    eq(scaleScore(20, 36, 25), 13.89);
    eq(scaleScore(5, 0, 25), 0);
  });
  test('rubric bands to points', () => {
    eq(rubricToPoints([3, 3, 3, 3], 25), 25);
    eq(rubricToPoints([2, 2, 1, 1], 25), 12.5);
    eq(rubricToPoints([0, 9], 25), 12.5, 'clamped');
  });
  test('pass needs every group', () => {
    const r = examResult('B1', { reading: 20, writing: 15, listening: 10, speaking: 19 });
    eq([r.total, r.groups.map(g => [g.score, g.pass]), r.pass], [64, [[35, true], [29, false]], false]);
    eq(examResult('B1', { reading: 15, writing: 15, listening: 15, speaking: 15 }).pass, true);
    eq(examResult('B2', {}).total, 0);
  });
  test('C2 scoring', () => {
    const r = examResult('C2', { 'use-reading-listening': 25, 'integrated-writing': 19.9, 'integrated-speaking': 30 });
    eq([r.max, r.pass, r.groups.map(g => g.pass)], [100, false, [true, false, true]]);
  });
});

group('DELE placement', () => {
  test('5 questions per level, A1–C1, 3 distinct options', () => {
    const per = {};
    for (const q of PLACEMENT) { per[q.level] = (per[q.level] || 0) + 1; eq(new Set(q.options).size, 3, q.q); }
    eq(per, { A1: 5, A2: 5, B1: 5, B2: 5, C1: 5 });
  });
  const ans = pattern => Object.entries(pattern).flatMap(([level, c]) =>
    Array.from({ length: 5 }, (_, i) => ({ level, correct: i < c })));
  test('highest consecutive level reached', () => {
    eq(placementResult(ans({ A1: 5, A2: 4, B1: 3, B2: 1, C1: 0 })).level, 'B1');
    eq(placementResult(ans({ A1: 5, A2: 2, B1: 5, B2: 5, C1: 5 })).level, 'A1', 'gaps stop the climb');
    eq(placementResult(ans({ A1: 2, A2: 0, B1: 0, B2: 0, C1: 0 })).level, null);
    eq(placementResult(ans({ A1: 5, A2: 5, B1: 5, B2: 5, C1: 5 })).level, 'C1');
  });
  test('near: next level partly reached', () => {
    eq(placementResult(ans({ A1: 5, A2: 5, B1: 2, B2: 0, C1: 0 })).near, 'B1');
    eq(placementResult(ans({ A1: 5, A2: 5, B1: 1, B2: 0, C1: 0 })).near, null);
  });
});
