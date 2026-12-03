// Scoring for the role-play simulator. Scores are 0–2 for accuracy and politeness.

import { stripAccents } from './answer-check.js';
import { analyzePoliteness } from './politeness.js';

const norm = s => stripAccents(String(s).toLowerCase()).replace(/\s+/g, ' ');

/**
 * Score a typed agent reply against a turn's key ideas and register.
 * Rule-based: checks that each required idea appears and flags tú forms.
 */
export function scoreTyped(turn, text) {
  const t = norm(text);
  const missing = turn.keys.filter(k => !k.any.some(frag => t.includes(norm(frag)))).map(k => k.label);
  const hit = turn.keys.length - missing.length;
  const words = (t.match(/[a-zñ]+/g) || []).length;
  let acc = hit === turn.keys.length ? 2 : hit >= turn.keys.length / 2 ? 1 : 0;
  if (words < 3) acc = Math.min(acc, 1); // a bare keyword isn't a reply

  const p = analyzePoliteness(text);
  const pol = p.level === 'informal' ? 0 : p.level === 'formal' ? 2 : 1;
  return { acc, pol, missing, informal: p.informal, polite: p.polite };
}

export function nextTurnId(turn, option) {
  return option?.next || turn.next;
}

export function summarize(results) {
  const n = results.length || 1;
  const acc = Math.round((results.reduce((s, r) => s + r.acc, 0) / (2 * n)) * 100);
  const pol = Math.round((results.reduce((s, r) => s + r.pol, 0) / (2 * n)) * 100);
  return { acc, pol, overall: Math.round((acc + pol) / 2) };
}

export const ACC_LABEL = ['Off track', 'Partly there', 'Handles the request'];
export const POL_LABEL = ['Informal or rude', 'Could be warmer', 'Formal and polite'];
