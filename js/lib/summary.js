// A compact summary of one learner's saved data, uploaded next to it so the
// admin page can list everyone without downloading every full history.

import { computeStreak, isActiveDay, cardAccuracy, tenseAccuracy, ccSummary } from './stats.js';

const pct = (right, total) => (total ? Math.round((right / total) * 100) : null);

export function buildSummary(data, today) {
  const activity = data.activity || {};
  const cards = Array.isArray(data.cards) ? data.cards : [];
  const streak = computeStreak(activity, today);
  const activeDays = Object.keys(activity).filter(k => isActiveDay(activity[k])).sort();

  const sum = field => Object.values(activity).reduce((s, d) => s + (d[field] || 0), 0);

  const verbs = Object.values(tenseAccuracy(activity)).reduce(
    (s, t) => ({ right: s.right + t.c + t.a, total: s.total + t.total }), { right: 0, total: 0 });

  const ccs = ccSummary(activity);
  const listen = Object.values(ccs.listen).reduce(
    (s, t) => ({ right: s.right + t.c + t.a, total: s.total + t.total }), { right: 0, total: 0 });
  const cc = {
    roleplays: ccs.roleplay,
    listeningAccuracy: pct(listen.right, listen.total),
    spellingAccuracy: ccs.spell.pct,
    speakingAverage: ccs.speak.avg,
  };
  const mocks = Array.isArray(data['dele-mocks']) ? data['dele-mocks'] : [];
  const lastMock = mocks.at(-1);
  const attempts = data.dele?.attempts || [];

  return {
    streak: streak.current,
    bestStreak: streak.best,
    lastActive: activeDays.at(-1) || null,
    activeDays: activeDays.length,
    reviews: sum('reviews'),
    cardAccuracy: cardAccuracy(activity).pct,
    cards: cards.length,
    mastered: cards.filter(c => c.box >= 4).length,
    verbAnswers: verbs.total,
    verbAccuracy: pct(verbs.right, verbs.total),
    quizzes: sum('quizzes'),
    readings: sum('readings'),
    calls: cc,
    deleLevel: data.settings?.deleLevel || null,
    deleAttempts: attempts.length,
    lastMock: lastMock ? { date: lastMock.date, level: lastMock.level, total: lastMock.total, pass: lastMock.pass } : null,
  };
}

// Does this saved data contain any real practice (not just settings or the starter deck)?
export function hasProgress(data) {
  const activity = data.activity || {};
  return Object.values(activity).some(isActiveDay) || (data.dele?.attempts || []).length > 0;
}
