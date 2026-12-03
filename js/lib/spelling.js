// Spelling names and email addresses aloud with the Spanish alphabet.

import { stripAccents, CORRECT, ALMOST, WRONG } from './answer-check.js';
import { FIRST, LAST } from './listening.js';

// [letter, name used when spelling aloud, other accepted names]
export const ALPHABET = [
  ['a', 'a', []],
  ['b', 'be larga', ['be', 'be grande', 'be alta']],
  ['c', 'ce', []],
  ['d', 'de', []],
  ['e', 'e', []],
  ['f', 'efe', []],
  ['g', 'ge', []],
  ['h', 'hache', []],
  ['i', 'i latina', ['i']],
  ['j', 'jota', []],
  ['k', 'ka', []],
  ['l', 'ele', []],
  ['m', 'eme', []],
  ['n', 'ene', []],
  ['ñ', 'eñe', []],
  ['o', 'o', []],
  ['p', 'pe', []],
  ['q', 'cu', []],
  ['r', 'erre', ['ere']],
  ['s', 'ese', []],
  ['t', 'te', []],
  ['u', 'u', []],
  ['v', 've corta', ['ve', 've chica', 've pequeña', 'uve', 've baja']],
  ['w', 'doble ve', ['doble u', 'doble uve', 'uve doble']],
  ['x', 'equis', []],
  ['y', 'i griega', ['ye']],
  ['z', 'zeta', ['zeda']],
];

export const SYMBOLS = [
  ['@', 'arroba', []],
  ['.', 'punto', []],
  ['_', 'guion bajo', ['guion abajo', 'underscore']],
  ['-', 'guion', ['guion medio', 'raya']],
];

const DIGITS = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
export const DOMAINS = ['gmail.com', 'hotmail.com', 'yahoo.com', 'outlook.com', 'icloud.com'];
const DOMAIN_WORDS = new Set(['gmail', 'hotmail', 'yahoo', 'outlook', 'icloud', 'live', 'com', 'net', 'org', 'mx', 'es', 'co', 'edu']);

const ACUTE = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' };

// Accent-insensitive key that still keeps ñ apart from n
function key(s) {
  return stripAccents(String(s).toLowerCase().replace(/ñ/g, '\u0001')).replace(/\u0001/g, 'ñ');
}

// phrase (token sequence) -> action
const TABLE = new Map();
for (const [ch, name, alts] of [...ALPHABET, ...SYMBOLS]) for (const n of [name, ...alts]) TABLE.set(key(n), { ch });
DIGITS.forEach((w, d) => TABLE.set(w, { ch: String(d) }));
TABLE.set('espacio', { ch: ' ' });
for (const k of ['con acento', 'con tilde', 'acentuada', 'acentuado', 'con acento agudo']) TABLE.set(k, { mod: 'acute' });
for (const k of ['con dieresis', 'con crema']) TABLE.set(k, { mod: 'diaeresis' });
TABLE.set('mayuscula', { mod: 'upper' });
for (const k of ['minuscula', 'y', 'todo junto', 'todo en minusculas', 'sin espacios', 'seguido de', 'luego']) TABLE.set(k, { skip: true });
const MAX_LEN = Math.max(...[...TABLE.keys()].map(k => k.split(' ').length));

const nameOf = ch => {
  const lower = ch.toLowerCase();
  const sym = [...ALPHABET, ...SYMBOLS].find(([c]) => c === lower);
  if (sym) return sym[1];
  if (/\d/.test(ch)) return DIGITS[+ch];
  if (ch === ' ') return 'espacio';
  if (ch === 'ü' || ch === 'Ü') return 'u con diéresis';
  const base = stripAccents(lower);
  if (ACUTE[base] === lower) return `${nameOf(base)} con acento`;
  return ch;
};

/** "Núñez" -> "ene, u con acento, eñe, e, zeta" */
export function spellOut(text) {
  return [...String(text)].map(nameOf).join(', ');
}

/** Email as an agent reads it: the user part letter by letter, common domains as words. */
export function spellEmail(email) {
  const [local, domain] = email.toLowerCase().split('@');
  const parts = domain.split('.');
  const host = DOMAIN_WORDS.has(parts[0]) ? parts[0] : spellOut(parts[0]);
  return `${spellOut(local)}, arroba, ${host}${parts.slice(1).map(p => ` punto ${DOMAIN_WORDS.has(p) ? p : spellOut(p)}`).join('')}`;
}

/** Parse spelled-out text back into characters. Returns { text, unknown: string[] } */
export function parseSpelling(input) {
  const tokens = key(input).replace(/[,;:()"'“”.\-/]/g, ' ').split(/\s+/).filter(Boolean);
  let out = '';
  const unknown = [];
  for (let i = 0; i < tokens.length;) {
    let hit = null, len = 0;
    for (let n = Math.min(MAX_LEN, tokens.length - i); n > 0 && !hit; n--) {
      const a = TABLE.get(tokens.slice(i, i + n).join(' '));
      if (a) { hit = a; len = n; }
    }
    if (!hit) {
      const t = tokens[i];
      if (/^\d+$/.test(t) || DOMAIN_WORDS.has(t)) out += t;
      else unknown.push(t);
      i++;
      continue;
    }
    i += len;
    if (hit.ch) {
      out += hit.ch;
      // "be de burro": skip "de <word>" when the word starts with the same letter
      const w = tokens[i + 1];
      if (/^[a-zñ]$/.test(hit.ch) && tokens[i] === 'de' && w && w.length >= 3 && !TABLE.has(w) && w[0] === hit.ch) i += 2;
    } else if (hit.mod && out) {
      const last = out.slice(-1);
      let rep = last;
      if (hit.mod === 'acute') rep = ACUTE[last] || last;
      if (hit.mod === 'diaeresis') rep = last === 'u' ? 'ü' : last;
      if (hit.mod === 'upper') rep = last.toUpperCase();
      out = out.slice(0, -1) + rep;
    }
  }
  return { text: out, unknown };
}

/** Compare a result with the target: exact (case-insensitive) / accents only / wrong */
export function compareSpelled(got, target) {
  const g = String(got).trim().toLowerCase(), t = String(target).trim().toLowerCase();
  if (!g) return WRONG;
  if (g === t) return CORRECT;
  return stripAccents(g) === stripAccents(t) ? ALMOST : WRONG; // like the rest of the site: ñ→n counts as an accent slip
}

// ---- Items ------------------------------------------------------------------

const pick = (arr, rand) => arr[Math.floor(rand() * arr.length)];
const plain = s => stripAccents(s.toLowerCase().split(' ')[0]).replace(/ñ/g, 'n');

export function makeSpellItem(kind, rand = Math.random) {
  if (kind === 'name') {
    const name = pick(rand() < 0.6 ? LAST : FIRST.filter(f => !f.includes(' ')), rand);
    return { kind, target: name, spoken: spellOut(name) };
  }
  const f = plain(pick(FIRST, rand)), l = plain(pick(LAST, rand));
  const nn = String(10 + Math.floor(rand() * 89));
  const local = pick([`${f}.${l}`, `${f}_${l}`, `${f[0]}${l}`, `${f}${l}${nn}`, `${l}.${f}${nn}`, `${f}-${l}`], rand);
  const email = `${local}@${pick(DOMAINS, rand)}`;
  return { kind, target: email, spoken: spellEmail(email) };
}
