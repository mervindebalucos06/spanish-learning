// Input time: minutes of Spanish read, listened to and watched, per day.
// log = { 'YYYY-MM-DD': { read: seconds, listen: seconds, watch: seconds } }
import { addDays } from './dates.js';

export const KINDS = [['read', 'Reading', '📖'], ['listen', 'Listening', '🎧'], ['watch', 'Watching', '▶']];
export const GOALS = [5, 10, 15, 20, 30, 45, 60];
export const DEFAULT_GOAL = 15;
const DAY_CAP = 8 * 3600; // a day can't count more than 8 hours
// Hour milestones on the way to understanding Spanish well.
export const MILESTONES = [1, 5, 10, 25, 50, 100, 150, 250, 400, 600, 1000];

export function addSeconds(log, date, kind, seconds) {
  const s = Math.round(seconds);
  if (!(s > 0) || !KINDS.some(k => k[0] === kind)) return log;
  const day = { read: 0, listen: 0, watch: 0, ...(log[date] || {}) };
  const room = Math.max(0, DAY_CAP - (day.read + day.listen + day.watch));
  day[kind] += Math.min(s, room);
  return { ...log, [date]: day };
}

export const daySeconds = d => (d ? (d.read || 0) + (d.listen || 0) + (d.watch || 0) : 0);
export const dayMinutes = (log, date) => Math.floor(daySeconds(log[date]) / 60);
export const totalSeconds = log => Object.values(log).reduce((t, d) => t + daySeconds(d), 0);

export function totalsByKind(log) {
  const t = { read: 0, listen: 0, watch: 0 };
  for (const d of Object.values(log)) for (const k in t) t[k] += d[k] || 0;
  return t;
}

const metGoal = (log, date, goal) => dayMinutes(log, date) >= goal;

// Days in a row reaching the goal. Today still counts as "alive" if yesterday met it.
export function goalStreak(log, today, goal) {
  let day = metGoal(log, today, goal) ? today : addDays(today, -1);
  let current = 0;
  while (metGoal(log, day, goal)) { current++; day = addDays(day, -1); }
  const met = Object.keys(log).filter(k => metGoal(log, k, goal)).sort();
  let best = 0, run = 0, prev = null;
  for (const k of met) {
    run = prev && addDays(prev, 1) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = k;
  }
  return { current, best: Math.max(best, current) };
}

// The milestone you're working towards and how far along you are (0–100).
export function milestone(seconds) {
  const hours = seconds / 3600;
  const next = MILESTONES.find(m => m > hours) ?? null;
  const prev = [...MILESTONES].reverse().find(m => m <= hours) ?? 0;
  const pct = next ? Math.floor(((hours - prev) / (next - prev)) * 100) : 100;
  return { hours, prev, next, pct };
}

// Minutes per day for the last n days, oldest first.
export function series(log, today, n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(today, i - n + 1);
    return { date, minutes: dayMinutes(log, date) };
  });
}

export function fmtHours(seconds) {
  const m = Math.floor(seconds / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${h} h ${m % 60} min` : `${h} h`;
}
