// Dictation: compare what the learner typed with the sentence they heard, word by word.
// Words are matched in order ignoring accents (longest common subsequence); a matched word with
// different accents counts as an accent slip. Case and punctuation never matter.
// No DOM here.

import { stripAccents } from './answer-check.js';

export const OK = 'ok', ACCENT = 'accent', MISS = 'miss';

// One comparable word per whitespace token: lowercase, punctuation removed, accents kept.
const key = t => t.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]/gu, '');

/**
 * compareDictation('¿Dónde está la estación?', 'donde esta la estacion')
 * → { score 0–100, result 'correct' | 'almost' | 'wrong', tokens: [{ text, status }], extra: [words typed that are not in the sentence] }
 */
export function compareDictation(target, typed) {
  const tokens = String(target).split(/\s+/).filter(Boolean).map(text => ({ text, k: key(text) }));
  const words = tokens.filter(t => t.k);
  const given = String(typed).split(/\s+/).map(key).filter(Boolean);
  const a = words.map(t => stripAccents(t.k)), b = given.map(stripAccents);

  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  }
  const match = new Map(); // index in words → index in given
  const used = new Set();
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) { match.set(i, j); used.add(j); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }

  let ok = 0, accent = 0, w = 0;
  const out = tokens.map(t => {
    if (!t.k) return { text: t.text, status: OK }; // a lone dash or symbol
    const j = match.get(w++);
    if (j === undefined) return { text: t.text, status: MISS };
    if (given[j] === t.k) { ok++; return { text: t.text, status: OK }; }
    accent++;
    return { text: t.text, status: ACCENT };
  });
  const extra = given.filter((_, j) => !used.has(j));
  const n = words.length || 1;
  const score = Math.max(0, Math.min(100, Math.round((100 * (ok + accent * 0.5 - extra.length * 0.5)) / n)));
  const allHeard = ok + accent === words.length && !extra.length;
  const result = allHeard ? (accent ? 'almost' : 'correct') : 'wrong';
  return { score, result, tokens: out, extra };
}
