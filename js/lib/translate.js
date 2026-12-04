// Translation through MyMemory (https://mymemory.translated.net), a free public service.
// No key is needed. Anonymous use allows about 5,000 characters a day per visitor,
// and at most 500 bytes per request, so longer text is sent in pieces.

export const ENDPOINT = 'https://api.mymemory.translated.net/get';
export const MAX_CHARS = 1500;   // longest text the page accepts
export const CHUNK_BYTES = 480;  // under the service's 500-byte limit per request
export const CARD_MAX = 80;      // longest text that can be saved as a flashcard

export class TranslateError extends Error {
  constructor(kind, message) {
    super(message);
    this.kind = kind; // 'empty' | 'too-long' | 'limit' | 'network' | 'service'
  }
}

const bytes = s => new TextEncoder().encode(s).length;

// Splits text into pieces of at most `max` bytes, breaking at line ends, then
// sentence ends, then spaces, so each piece translates on its own.
export function splitText(text, max = CHUNK_BYTES) {
  const out = [];
  const push = piece => {
    if (!piece.trim()) return;
    if (bytes(piece) <= max) { out.push(piece); return; }
    const sentences = piece.match(/[^.!?…]+[.!?…]+["'»”)]*\s*|[^.!?…]+$/g) || [piece];
    if (sentences.length > 1) { pack(sentences); return; }
    pack(piece.split(/(?<=\s)/)); // words, keeping the spaces
  };
  const pack = parts => {
    let cur = '';
    for (const p of parts) {
      if (bytes(p) > max) { // a single word longer than the limit: cut it
        if (cur) { out.push(cur); cur = ''; }
        let rest = p;
        while (bytes(rest) > max) {
          let n = max;
          while (bytes(rest.slice(0, n)) > max) n--;
          out.push(rest.slice(0, n));
          rest = rest.slice(n);
        }
        cur = rest;
      } else if (bytes(cur + p) > max) {
        if (cur.trim()) push(cur);
        cur = p;
      } else cur += p;
    }
    if (cur.trim()) push(cur);
  };
  for (const line of text.split('\n')) {
    if (line.trim()) push(line);
  }
  return out.map(s => s.trim()).filter(Boolean);
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

// The service sometimes returns HTML entities (&#39; &quot;). Text is shown with
// text nodes, so decode them to plain characters.
export function decodeEntities(s) {
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === '#') {
      const code = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

// Reads one MyMemory response. Returns the translated text or throws a TranslateError.
export function parseResponse(json) {
  const status = Number(json?.responseStatus);
  const text = json?.responseData?.translatedText;
  const details = String(json?.responseDetails || text || '');
  if (status === 429 || (status !== 200 && /USED ALL AVAILABLE FREE TRANSLATIONS|LIMIT/i.test(details))) {
    throw new TranslateError('limit', 'The free translation limit for today has been reached. Try again tomorrow.');
  }
  if (status !== 200 || typeof text !== 'string' || !text.trim()) {
    throw new TranslateError('service', 'The translation service could not translate this right now. Please try again.');
  }
  if (/^MYMEMORY WARNING/i.test(text)) {
    throw new TranslateError('limit', 'The free translation limit for today has been reached. Try again tomorrow.');
  }
  return decodeEntities(text).trim();
}

export function buildUrl(q, from, to) {
  const params = new URLSearchParams({ q, langpair: `${from}|${to}` });
  return `${ENDPOINT}?${params}`;
}

/**
 * Translates `text` from one language to the other ('es' or 'en').
 * `fetchImpl` can be replaced in tests.
 */
export async function translate(text, from, to, { fetchImpl = globalThis.fetch, signal } = {}) {
  const clean = String(text || '').trim();
  if (!clean) throw new TranslateError('empty', 'Type something to translate.');
  if (clean.length > MAX_CHARS) throw new TranslateError('too-long', `Please keep it under ${MAX_CHARS} characters.`);
  const lines = clean.split('\n');
  const result = [];
  for (const line of lines) {
    if (!line.trim()) { result.push(''); continue; }
    const pieces = [];
    for (const chunk of splitText(line)) {
      let res;
      try {
        res = await fetchImpl(buildUrl(chunk, from, to), { signal });
      } catch (e) {
        if (e?.name === 'AbortError') throw e;
        throw new TranslateError('network', 'Could not reach the translation service. Check your internet connection.');
      }
      if (res.status === 429) throw new TranslateError('limit', 'The free translation limit for today has been reached. Try again tomorrow.');
      let json;
      try { json = await res.json(); } catch {
        throw new TranslateError('service', 'The translation service could not translate this right now. Please try again.');
      }
      pieces.push(parseResponse(json));
    }
    result.push(pieces.join(' '));
  }
  return result.join('\n');
}

// Short text can go into the flashcards; the Spanish side is whichever side is Spanish.
export function cardFrom(source, translation, from) {
  const a = String(source || '').trim();
  const b = String(translation || '').trim();
  if (!a || !b || a.length > CARD_MAX || b.length > CARD_MAX || a.includes('\n') || b.includes('\n')) return null;
  return from === 'es' ? { es: a, en: b } : { es: b, en: a };
}
