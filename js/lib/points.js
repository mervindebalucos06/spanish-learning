// Weekly points for the leaderboard (#/leaderboard). No network or browser here.
// Weeks start on Monday (local time). Points come from what is already saved on the device:
//   1 per minute of Spanish read, heard or watched (input time)
//   1 per flashcard review and per verb drill answer
//   10 per course lesson; 3 per quiz, reading, story or DELE practice
//   2 per daily challenge question answered right
import { addDays, parseKey } from './dates.js';

export const MAX_WEEK_POINTS = 5000; // the server refuses more (supabase/leaderboard.sql)

export function weekStart(date) {
  const dow = (parseKey(date).getDay() + 6) % 7; // Monday = 0
  return addDays(date, -dow);
}

export const weekDays = start => Array.from({ length: 7 }, (_, i) => addDays(start, i));

export function dayPoints(day = {}, inputDay = {}, challenge = []) {
  const verbs = Object.values(day.verbs || {}).reduce((t, v) => t + (v.c || 0) + (v.a || 0) + (v.w || 0), 0);
  const inputMin = Math.floor(((inputDay.read || 0) + (inputDay.listen || 0) + (inputDay.watch || 0)) / 60);
  return inputMin + (day.reviews || 0) + verbs + 10 * (day.lessons || 0)
    + 3 * ((day.quizzes || 0) + (day.readings || 0) + (day.stories || 0) + (day.dele || 0))
    + 2 * (challenge || []).filter(Boolean).length;
}

export function weekPoints({ activity = {}, input = {}, challenge = {} }, start) {
  const total = weekDays(start).reduce((t, d) => t + dayPoints(activity[d], input[d], challenge[d]), 0);
  return Math.min(MAX_WEEK_POINTS, total);
}

// A display name for the board: letters, digits, spaces and a little punctuation, 1–30 characters.
export function cleanName(s) {
  return String(s || '').replace(/[^\p{L}\p{N} ._'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 30);
}
