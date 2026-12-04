import { group, test, eq, ok } from './harness.js';
import { lookup, norm } from '../js/lib/dictionary.js';
import { COURSE_VOCAB } from '../data/course-vocab.js';

const isNode = typeof process !== 'undefined' && !!process.versions?.node;
const esOf = r => r.whole?.entries.map(e => e.es) ?? [];

group('dictionary', () => {
  test('normalises punctuation and case', () => eq(norm('  ¿Dónde   ESTÁ? '), 'dónde está'));
  test('finds a lesson word, with or without the article', () => {
    ok(esOf(lookup('la sequía', 'es')).includes('la sequía'));
    ok(esOf(lookup('sequía', 'es')).includes('la sequía'));
  });
  test('typed without accents still matches, and says so', () => {
    const r = lookup('sequia', 'es');
    ok(esOf(r).includes('la sequía'));
    ok(r.whole.accentHint);
  });
  test('recognises conjugated verbs', () => {
    const f = lookup('tuviera', 'es').whole.forms;
    ok(f.some(x => x.inf === 'tener' && x.tense === 'Imperfect subjunctive'));
    ok(lookup('he hablado', 'es').whole.forms.some(x => x.inf === 'hablar' && x.tense === 'Present perfect'));
    ok(lookup('yo hablo', 'es').whole.forms.some(x => x.inf === 'hablar' && x.tense === 'Present'));
  });
  test('English to Spanish, ignoring "to" and plurals', () => {
    ok(esOf(lookup('drought', 'en')).includes('la sequía'));
    ok(esOf(lookup('to take off', 'en')).includes('despegar'));
    ok(esOf(lookup('tickets', 'en')).includes('el billete'));
  });
  test('lesson words are listed before reading glosses', () => {
    eq(lookup('tuviera', 'es').whole.entries[0].kind, 'course');
  });
  test('a sentence with no full match is looked up word by word', () => {
    const r = lookup('Quiero reservar una mesa', 'es');
    eq(r.whole, null);
    eq(r.words.map(w => w.word), ['quiero', 'reservar', 'una', 'mesa']);
    ok(r.words[0].forms.some(x => x.inf === 'querer'));
    ok(r.words[3].entries.some(e => e.es === 'la mesa'));
  });
  test('English filler words are skipped', () => {
    eq(lookup('I want a big house', 'en').words.map(w => w.word), ['want', 'big', 'house']);
  });
  test('unknown words give nothing, empty text gives nothing', () => {
    eq(lookup('xyzzy', 'es').whole, null);
    eq(lookup('  ', 'es').words, []);
  });
  test('links point to real pages', () => {
    const e = lookup('la sequía', 'es').whole.entries[0];
    eq(e.href, '#/course/b2/b2-u07-l1');
    eq(lookup('tuviera', 'es').whole.forms[0].href, '#/verbs/table/tener');
  });
  test('course vocabulary file matches the lessons (run `npm run prepare-site` if not)', async () => {
    if (!isNode) return;
    const { collectCourseVocab } = await import('../tools/build-course-vocab.js');
    eq(COURSE_VOCAB, await collectCourseVocab());
  });
});
