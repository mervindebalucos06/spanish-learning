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

group('dictionary page', () => {
  test('lists each word once, A–Z, with a letter and meanings', async () => {
    const { headwords, ALPHABET } = await import('../js/lib/dictionary-browse.js');
    const w = headwords();
    ok(w.length > 1500, 'has the site\'s words');
    eq(new Set(w.map(x => x.key)).size, w.length);
    ok(w.every(x => x.meanings.length && (ALPHABET.includes(x.letter) || x.letter === '#')));
    ok(w.findIndex(x => x.key === 'casa') < w.findIndex(x => x.key === 'comer'), 'alphabetical');
  });
  test('the article is dropped from the key but kept for display', async () => {
    const { wordByKey } = await import('../js/lib/dictionary-browse.js');
    const w = wordByKey('la sequía');
    eq(w.key, 'sequía');
    eq(w.es, 'la sequía');
    eq(w.level, 'B2');
    eq(wordByKey('sequia'), w, 'accents optional');
  });
  test('search works in Spanish and English, best match first', async () => {
    const { search } = await import('../js/lib/dictionary-browse.js');
    eq(search('casa')[0].key, 'casa');
    eq(search('drought')[0].key, 'sequía');
    eq(search('to have')[0].key, 'tener');
    eq(search('xyzzy'), []);
    ok(search('casa', { level: 'C2' }).every(w => w.level === 'C2'));
  });
  test('browsing by letter and level', async () => {
    const { browse } = await import('../js/lib/dictionary-browse.js');
    const a1 = browse({ letter: 'C', level: 'A1' });
    ok(a1.length > 0 && a1.every(w => w.letter === 'C' && w.level === 'A1'));
  });
  test('verbs: forms, present tense and examples from lessons', async () => {
    const { verbFormsOf, presentOf, examplesFor, wordByKey } = await import('../js/lib/dictionary-browse.js');
    ok(verbFormsOf('tengo').some(f => f.inf === 'tener'));
    eq(presentOf('tener')[0], ['yo', 'tengo']);
    const ex = examplesFor(wordByKey('tener'));
    ok(ex.length > 0 && ex[0].href.startsWith('#/course/'));
  });
  test('the page is free, in the menu and in the router', async () => {
    const { FREE_ROUTES } = await import('../js/lib/access.js');
    const { FEATURES } = await import('../js/ui/menu.js');
    ok(FREE_ROUTES.includes('dictionary'));
    ok(FEATURES.some(f => f.route === 'dictionary'));
  });
});

group('dictionary: my words and quiz', () => {
  test('words in the flashcards count as saved, with or without the article', async () => {
    const { savedSet, isSaved, wordByKey, filterSaved, browse } = await import('../js/lib/dictionary-browse.js');
    const saved = savedSet([{ es: 'La sequía' }, { es: 'tener' }]);
    ok(isSaved(wordByKey('sequía'), saved));
    ok(!isSaved(wordByKey('casa'), saved));
    const t = browse({ letter: 'T' });
    ok(filterSaved(t, saved, 'saved').every(w => w.key === 'tener'));
    eq(filterSaved(t, saved, 'new').length, t.length - 1);
    eq(filterSaved(t, saved, 'all'), t);
  });
  test('quiz pairs keep two meanings at most and make a full quiz', async () => {
    const { quizPairs, browse } = await import('../js/lib/dictionary-browse.js');
    const { makeQuiz } = await import('../js/lib/quiz.js');
    const pairs = quizPairs(browse({ letter: 'C', level: 'A1' }));
    ok(pairs.every(([es, en]) => es && en && en.split(', ').length <= 4));
    const qs = makeQuiz(pairs);
    eq(qs.length, 10);
    ok(qs.filter(q => q.kind === 'choice').every(q => q.options.length === 4 && q.options.includes(q.answer)));
  });
  test('missed dictionary questions go to My mistakes', async () => {
    const { fromDictionary } = await import('../js/lib/mistakes.js');
    const c = fromDictionary({ kind: 'choice', prompt: 'la casa', answer: 'house', options: ['dog', 'house', 'car', 'sun'] });
    eq(c.item.answer, 1);
    eq(c.href, '#/dictionary');
    eq(fromDictionary({ kind: 'type', prompt: 'house', answer: 'la casa' }).item, { type: 'gap', en: 'house', answer: 'la casa' });
  });
});
