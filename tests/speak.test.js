import { group, test, eq, ok } from './harness.js';
import { compareDictation, OK, ACCENT, MISS } from '../js/lib/dictation.js';

const statuses = r => r.tokens.map(t => t.status);

group('dictation', () => {
  test('exact answer: case and punctuation do not matter', () => {
    const r = compareDictation('¿Dónde está la estación?', 'dónde está la estación');
    eq(r.result, 'correct');
    eq(r.score, 100);
    eq(statuses(r), [OK, OK, OK, OK]);
  });
  test('missing accents: every word heard, accent slips marked', () => {
    const r = compareDictation('¿Dónde está la estación?', 'Donde esta la estacion');
    eq(r.result, 'almost');
    eq(statuses(r), [ACCENT, ACCENT, OK, ACCENT]);
    ok(r.score > 0 && r.score < 100);
  });
  test('ñ typed as n is an accent slip', () => {
    eq(statuses(compareDictation('Tengo veinte años.', 'tengo veinte anos')), [OK, OK, ACCENT]);
  });
  test('missed and extra words', () => {
    const r = compareDictation('Mi hermana es médica.', 'mi hermano es médica');
    eq(r.result, 'wrong');
    eq(statuses(r), [OK, MISS, OK, OK]);
    eq(r.extra, ['hermano']);
    eq(r.score, 63); // (3 - 0.5) / 4
  });
  test('words must be in order; empty answer scores 0', () => {
    eq(statuses(compareDictation('Vamos al cine', 'cine al')), [MISS, MISS, OK]); // only one word can match in order
    eq(compareDictation('Vamos al cine', '').score, 0);
    eq(compareDictation('Vamos al cine', '').result, 'wrong');
  });
  test('the displayed tokens keep the sentence as written', () => {
    eq(compareDictation('¡Hola, Marta!', 'hola marta').tokens.map(t => t.text), ['¡Hola,', 'Marta!']);
  });
});

group('speak & listen', () => {
  test('sets: up to 10 short sentences, no repeats; top 10 has all examples', async () => {
    const { pickSet, topSentences, SET_SIZE, MAX_CHARS } = await import('../js/features/speak.js');
    const top = topSentences();
    eq(top.length, 60);
    ok(top.every(s => s.es && s.en), 'top sentences have both languages');
    const set = pickSet(top);
    eq(set.length, SET_SIZE);
    eq(new Set(set.map(s => s.es)).size, SET_SIZE);
    ok(set.every(s => s.es.length <= MAX_CHARS));
    eq(pickSet([{ es: 'x'.repeat(MAX_CHARS + 1), en: 'long' }]), []);
    const last = topSentences(4);
    eq(last.length, 60);
    ok(last.every(s => s.lesson === 'top50'), 'set 5 scope');
    ok(!last.some(s => top.some(t => t.es === s.es)), 'sets do not overlap');
  });
  test('the page is on the menu and free', async () => {
    const { FEATURES } = await import('../js/ui/menu.js');
    const { FREE_ROUTES } = await import('../js/lib/access.js');
    ok(FEATURES.some(f => f.route === 'speak'), 'menu');
    ok(FREE_ROUTES.includes('speak'), 'free route');
  });
});
