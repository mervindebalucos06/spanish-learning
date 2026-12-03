import { group, test, eq, ok } from './harness.js';
import { READINGS, tokens } from '../data/readings.js';
import { COMMON } from '../data/common-words.js';

group('readings', () => {
  test('six passages: two each at A2, A2+, B1', () => {
    eq(READINGS.length, 6);
    for (const lvl of ['A2', 'A2+', 'B1']) eq(READINGS.filter(r => r.level === lvl).length, 2, lvl);
  });
  test('unique ids', () => eq(new Set(READINGS.map(r => r.id)).size, READINGS.length));
  for (const r of READINGS) {
    test(`${r.id}: every word has a translation`, () => {
      const missing = [...new Set(tokens(r.text).map(w => w.toLowerCase()))]
        .filter(w => !(w in r.glossary) && !(w in COMMON));
      eq(missing, []);
    });
    test(`${r.id}: glossary has no unused entries and lowercase keys`, () => {
      const used = new Set(tokens(r.text).map(w => w.toLowerCase()));
      eq(Object.keys(r.glossary).filter(k => !used.has(k) || k !== k.toLowerCase()), []);
    });
    test(`${r.id}: 3-4 questions with 4 options and a valid answer`, () => {
      ok(r.questions.length >= 3 && r.questions.length <= 4);
      for (const q of r.questions) {
        eq(q.options.length, 4, q.q);
        eq(new Set(q.options).size, 4, q.q);
        ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, q.q);
      }
    });
    test(`${r.id}: length fits its level`, () => {
      const n = tokens(r.text).length;
      const [min, max] = { A2: [60, 120], 'A2+': [80, 140], B1: [100, 180] }[r.level];
      ok(n >= min && n <= max, `${n} words`);
    });
  }
  test('answers are not always in the same position', () => {
    const positions = new Set(READINGS.flatMap(r => r.questions.map(q => q.answer)));
    ok(positions.size >= 3);
  });
});

group('reading helpers', () => {
  test('lookup prefers passage glossary, falls back to common, case-insensitive', async () => {
    const { lookup } = await import('../js/features/reading.js');
    const r = READINGS[0];
    eq(lookup(r, 'Lucía'), 'Lucía (name)');
    eq(lookup(r, 'Y'), 'and');
    eq(lookup(r, 'xyz'), null);
  });
  test('splitSentences', async () => {
    const { splitSentences } = await import('../js/features/reading.js');
    eq(splitSentences('Hola. ¿Qué tal? Bien, gracias.'), ['Hola.', '¿Qué tal?', 'Bien, gracias.']);
  });
});
