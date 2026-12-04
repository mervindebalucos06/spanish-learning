import { group, test, eq, ok } from './harness.js';
import { splitText, decodeEntities, parseResponse, buildUrl, translate, cardFrom, TranslateError, CHUNK_BYTES, MAX_CHARS } from '../js/lib/translate.js';

const okJson = text => ({ responseStatus: 200, responseData: { translatedText: text } });
const fakeFetch = (handler, calls = []) => async url => {
  const q = new URL(url).searchParams.get('q');
  calls.push(q);
  const out = handler(q, url);
  return { status: out.httpStatus ?? 200, json: async () => out };
};
async function rejects(promise, kind) {
  try { await promise; } catch (e) { ok(e instanceof TranslateError, 'expected a TranslateError'); eq(e.kind, kind); return; }
  throw new Error('expected an error');
}

group('translate', () => {
  test('short text is one piece', () => eq(splitText('Hola, ¿qué tal?'), ['Hola, ¿qué tal?']));
  test('long text splits at sentences, each piece under the limit', () => {
    const s = 'Esta es una frase bastante larga para la prueba. '.repeat(30);
    const parts = splitText(s);
    ok(parts.length > 1, 'should split');
    ok(parts.every(p => new TextEncoder().encode(p).length <= CHUNK_BYTES), 'every piece fits');
    ok(parts.every(p => /\.$/.test(p)), 'breaks at sentence ends');
    eq(parts.join(' ').replace(/\s+/g, ' ').trim(), s.replace(/\s+/g, ' ').trim());
  });
  test('a sentence with no full stops splits at spaces', () => {
    const s = 'palabra '.repeat(120);
    const parts = splitText(s);
    ok(parts.length > 1 && parts.every(p => new TextEncoder().encode(p).length <= CHUNK_BYTES));
    eq(parts.join(' ').split(' ').length, 120);
  });
  test('accented letters count as two bytes', () => {
    const parts = splitText('ñ'.repeat(300));
    ok(parts.length === 2 && parts.every(p => new TextEncoder().encode(p).length <= CHUNK_BYTES));
  });
  test('entities are decoded', () => eq(decodeEntities('It&#39;s &quot;fine&quot; &amp; good &#x2014; ok'), 'It\'s "fine" & good — ok'));
  test('a good response gives the text', () => eq(parseResponse(okJson(' Hello ')), 'Hello'));
  test('the daily limit is recognised', () => {
    let kind;
    try { parseResponse({ responseStatus: 429, responseData: { translatedText: 'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY.' } }); } catch (e) { kind = e.kind; }
    eq(kind, 'limit');
    try { parseResponse(okJson('MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY.')); } catch (e) { kind = e.kind + '2'; }
    eq(kind, 'limit2');
  });
  test('other failures are service errors', () => {
    let kind;
    try { parseResponse({ responseStatus: 403, responseData: { translatedText: 'INVALID LANGUAGE PAIR' } }); } catch (e) { kind = e.kind; }
    eq(kind, 'service');
  });
  test('url carries the text and language pair', () => {
    const u = new URL(buildUrl('¿Dónde está?', 'es', 'en'));
    eq(u.searchParams.get('q'), '¿Dónde está?');
    eq(u.searchParams.get('langpair'), 'es|en');
  });
  test('translate keeps line breaks and joins pieces', async () => {
    const calls = [];
    const out = await translate('Hola\n\nAdiós', 'es', 'en', { fetchImpl: fakeFetch(q => okJson(q === 'Hola' ? 'Hello' : 'Goodbye'), calls) });
    eq(out, 'Hello\n\nGoodbye');
    eq(calls, ['Hola', 'Adiós']);
  });
  test('empty and over-long text are refused without a request', async () => {
    const calls = [];
    const f = fakeFetch(() => okJson('x'), calls);
    await rejects(translate('   ', 'es', 'en', { fetchImpl: f }), 'empty');
    await rejects(translate('a'.repeat(MAX_CHARS + 1), 'es', 'en', { fetchImpl: f }), 'too-long');
    eq(calls.length, 0);
  });
  test('network and limit errors', async () => {
    await rejects(translate('Hola', 'es', 'en', { fetchImpl: async () => { throw new TypeError('Failed to fetch'); } }), 'network');
    await rejects(translate('Hola', 'es', 'en', { fetchImpl: fakeFetch(() => ({ httpStatus: 429 })) }), 'limit');
  });
  test('short translations can become flashcards, Spanish on the Spanish side', () => {
    eq(cardFrom('la sequía', 'drought', 'es'), { es: 'la sequía', en: 'drought' });
    eq(cardFrom('drought', 'la sequía', 'en'), { es: 'la sequía', en: 'drought' });
    eq(cardFrom('a'.repeat(81), 'b', 'es'), null);
    eq(cardFrom('uno\ndos', 'one\ntwo', 'es'), null);
  });
});
