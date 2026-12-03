// Compares a typed answer with the expected one.
//   correct – exact match (ignoring case, spacing, punctuation, ¿¡)
//   almost  – matches only once accents/tildes/diaereses are removed
//   wrong   – anything else

export const CORRECT = 'correct';
export const ALMOST = 'almost';
export const WRONG = 'wrong';

const ARTICLES = {
  es: /^(el|la|los|las|un|una|unos|unas)\s+/,
  en: /^(the|a|an|to)\s+/,
};

export function stripAccents(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
}

export function normalize(s, lang) {
  let t = String(s ?? '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[¿¡?!.,;:"“”«»()…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (lang && ARTICLES[lang]) t = t.replace(ARTICLES[lang], '');
  return t;
}

// "to leave (a place), to go out" -> ["to leave", "to leave a place", "to go out"]
export function alternatives(expected) {
  const list = Array.isArray(expected) ? expected : [expected];
  const out = [];
  for (const e of list) {
    for (const part of String(e).split(/[;,/]/)) {
      const p = part.trim();
      if (!p) continue;
      out.push(p.replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim());
      if (p.includes('(')) out.push(p.replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim());
    }
  }
  return out.filter(Boolean);
}

/**
 * @param {string} input   what the learner typed
 * @param {string|string[]} expected  accepted answer(s); commas/semicolons/slashes separate alternatives
 * @param {{lang?: 'es'|'en'}} [opts]  lang enables ignoring a leading article
 * @returns {{result: string, answer: string, matched?: string}}
 */
export function checkAnswer(input, expected, opts = {}) {
  const answer = Array.isArray(expected) ? expected.join(' / ') : String(expected);
  const given = normalize(input, opts.lang);
  if (!given) return { result: WRONG, answer };

  const alts = alternatives(expected);
  for (const alt of alts) {
    if (normalize(alt, opts.lang) === given) return { result: CORRECT, answer, matched: alt };
  }
  const bare = stripAccents(given);
  for (const alt of alts) {
    if (stripAccents(normalize(alt, opts.lang)) === bare) return { result: ALMOST, answer, matched: alt };
  }
  return { result: WRONG, answer };
}
