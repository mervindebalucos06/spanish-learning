// DELE scoring rules. Structure and pass marks come from data/dele-config.js.

import { DELE_CONFIG, DELE_LEVELS } from '../../data/dele-config.js';

const round2 = n => Math.round(n * 100) / 100;

export function levelConfig(level) {
  return DELE_CONFIG[level] || null;
}

export function testConfig(level, testId) {
  return levelConfig(level)?.tests.find(t => t.id === testId) || null;
}

/** Auto-scored test: correct answers scaled to the test's points. */
export function scaleScore(correct, total, points) {
  if (!total) return 0;
  return round2((Math.max(0, Math.min(correct, total)) / total) * points);
}

/**
 * Self-assessment rubric: bands is an array of 0..maxBand ratings (one per criterion, per task).
 * Converted to the test's points.
 */
export function rubricToPoints(bands, points, maxBand = 3) {
  if (!bands.length) return 0;
  const sum = bands.reduce((a, b) => a + Math.max(0, Math.min(maxBand, Number(b) || 0)), 0);
  return round2((sum / (bands.length * maxBand)) * points);
}

/**
 * Exam result from points per test: { testId: points }.
 * Missing tests count as 0. Returns { total, max, groups: [{id, name, score, max, min, pass}], pass }.
 */
export function examResult(level, scores) {
  const cfg = levelConfig(level);
  const groups = cfg.groups.map(g => {
    const score = round2(g.tests.reduce((s, id) => s + (Number(scores[id]) || 0), 0));
    return { id: g.id, name: g.name, tests: g.tests, score, max: g.max, min: g.min, pass: score >= g.min };
  });
  const total = round2(groups.reduce((s, g) => s + g.score, 0));
  const max = round2(cfg.groups.reduce((s, g) => s + g.max, 0));
  return { total, max, groups, pass: groups.every(g => g.pass) };
}

export function totalMinutes(level) {
  return levelConfig(level).tests.reduce((s, t) => s + t.minutes + (t.prep || 0), 0);
}

// ---- Placement ----------------------------------------------------------------

export const PLACEMENT_PASS = 0.6; // share of a level's questions needed to count it as reached

/**
 * answers: [{ level, correct: bool }]. The estimate is the highest level reached
 * with every level below it also reached.
 * Returns { level (or null), byLevel: { A1: {c, n}, ... }, near (next level partly reached) }
 */
export function placementResult(answers) {
  const byLevel = {};
  for (const a of answers) {
    const s = (byLevel[a.level] ||= { c: 0, n: 0 });
    s.n++;
    if (a.correct) s.c++;
  }
  let level = null;
  for (const l of DELE_LEVELS) {
    const s = byLevel[l];
    if (!s) continue;
    if (s.c / s.n >= PLACEMENT_PASS) level = l;
    else break;
  }
  const nextIdx = level ? DELE_LEVELS.indexOf(level) + 1 : 0;
  const next = DELE_LEVELS[nextIdx];
  const ns = next && byLevel[next];
  const near = ns && ns.c / ns.n >= 0.4 ? next : null;
  return { level, byLevel, near };
}
