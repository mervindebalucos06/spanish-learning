// Speaking practice: compare what the recognizer heard with the target phrase, word by word.

import { stripAccents } from './answer-check.js';
import { digitsInTextToWords } from './spanish-numbers.js';

export const PASS = 85;

/** Lowercase, accent-free words; digits spelled out so "4" matches "cuatro". */
export function words(text) {
  return stripAccents(digitsInTextToWords(String(text)).toLowerCase())
    .replace(/[^a-zñ\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

// Display tokens of the target, each tagged with the comparable words it contains
function displayTokens(text) {
  return String(text).split(/\s+/).filter(Boolean).map(t => ({ text: t, keys: words(t) }));
}

/**
 * Compare target and heard text.
 * Returns { score 0–100, tokens: [{text, ok}], missed: [display words] }
 */
export function compareSpeech(target, heard) {
  const tokens = displayTokens(target);
  const flat = tokens.flatMap((t, ti) => t.keys.map(k => ({ k, ti })));
  const a = flat.map(x => x.k);
  const b = words(heard);

  // LCS table
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const hit = new Array(a.length).fill(false);
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) { hit[i] = true; i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }

  const matched = hit.filter(Boolean).length;
  // Extra words said beyond the target lower the score a little, so rambling can't hide gaps
  const extra = Math.max(0, b.length - a.length);
  const score = a.length ? Math.max(0, Math.round((100 * (matched - extra * 0.5)) / a.length)) : 0;

  const out = tokens.map((t, ti) => {
    const idx = flat.map((x, n) => (x.ti === ti ? n : -1)).filter(n => n >= 0);
    return { text: t.text, ok: idx.length === 0 || idx.every(n => hit[n]) };
  });
  return { score, tokens: out, missed: out.filter(t => !t.ok).map(t => t.text) };
}

/** Best result across several recognizer alternatives. */
export function bestOf(target, transcripts) {
  let best = null;
  for (const t of transcripts) {
    const r = { ...compareSpeech(target, t), heard: t };
    if (!best || r.score > best.score) best = r;
  }
  return best;
}
