// Pure functions over the activity log:
// { "YYYY-MM-DD": { reviews, newCards, cards:{c,a,w}, verbs:{tense:{c,a,w}}, quizzes, readings } }

import { addDays } from './dates.js';

const KEY = { correct: 'c', almost: 'a', wrong: 'w' };

export function emptyDay() {
  return { reviews: 0, newCards: 0, cards: { c: 0, a: 0, w: 0 }, verbs: {}, quizzes: 0, readings: 0 };
}

function day(activity, date) {
  if (!activity[date]) activity[date] = emptyDay();
  return activity[date];
}

export function recordCardReview(activity, date, result, isNew = false) {
  const d = day(activity, date);
  d.reviews++;
  if (isNew) d.newCards++;
  d.cards[KEY[result]]++;
  return activity;
}

export function recordVerb(activity, date, tense, result) {
  const d = day(activity, date);
  if (!d.verbs[tense]) d.verbs[tense] = { c: 0, a: 0, w: 0 };
  d.verbs[tense][KEY[result]]++;
  return activity;
}

export function recordEvent(activity, date, kind) {
  const d = day(activity, date);
  d[kind] = (d[kind] || 0) + 1;
  return activity;
}

export function isActiveDay(d) {
  if (!d) return false;
  if (d.reviews > 0 || d.quizzes > 0 || d.readings > 0) return true;
  return Object.values(d.verbs || {}).some(t => t.c + t.a + t.w > 0);
}

// Current streak counts back from today; if today has no activity yet the
// streak is still alive as long as yesterday had some.
export function computeStreak(activity, today) {
  let start = isActiveDay(activity[today]) ? today : addDays(today, -1);
  let current = 0;
  while (isActiveDay(activity[start])) {
    current++;
    start = addDays(start, -1);
  }

  const active = Object.keys(activity).filter(k => isActiveDay(activity[k])).sort();
  let best = 0, run = 0, prev = null;
  for (const k of active) {
    run = prev && addDays(prev, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return { current, best: Math.max(best, current) };
}

export function reviewsSeries(activity, today, n = 14) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    out.push({ date, reviews: activity[date]?.reviews || 0 });
  }
  return out;
}

function withPct(t) {
  const total = t.c + t.a + t.w;
  return { ...t, total, pct: total ? Math.round(((t.c + t.a) / total) * 100) : null };
}

export function tenseAccuracy(activity) {
  const sums = {};
  for (const d of Object.values(activity)) {
    for (const [tense, t] of Object.entries(d.verbs || {})) {
      const s = (sums[tense] ||= { c: 0, a: 0, w: 0 });
      s.c += t.c; s.a += t.a; s.w += t.w;
    }
  }
  return Object.fromEntries(Object.entries(sums).map(([k, v]) => [k, withPct(v)]));
}

export function cardAccuracy(activity) {
  const s = { c: 0, a: 0, w: 0 };
  for (const d of Object.values(activity)) {
    s.c += d.cards?.c || 0; s.a += d.cards?.a || 0; s.w += d.cards?.w || 0;
  }
  return withPct(s);
}
