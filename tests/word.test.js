import { group, test, eq, ok } from './harness.js';
import { WORDS, EPOCH, indexForDate, wordForDate, verbOf, gerund, imperative, recentWords } from '../js/lib/word-of-day.js';
import { getVerb } from '../js/lib/conjugate.js';
import { addDays } from '../js/lib/dates.js';

const POS = ['verb', 'noun', 'adjective', 'adverb', 'expression', 'conjunction', 'interjection'];
const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

group('word of the day', () => {
  test('every word has the details the page shows', () => {
    for (const w of WORDS) {
      ok(w.es && w.en, `${w.es}: Spanish and English`);
      ok(POS.includes(w.pos), `${w.es}: part of speech ${w.pos}`);
      ok(LEVELS.includes(w.level), `${w.es}: level ${w.level}`);
      ok(/[A-ZÁÉÍÓÚÜÑ]/.test(w.syl), `${w.es}: syllables mark the stress`);
      ok(w.examples.length >= 3, `${w.es}: at least three examples`);
      for (const ex of w.examples) ok(ex.length === 2 && ex[0] && ex[1], `${w.es}: example has a translation`);
      for (const list of [w.family, w.phrases]) for (const p of list || []) ok(p.length === 2 && p[0] && p[1], `${w.es}: ${p[0]} has English`);
      ok(w.tip, `${w.es}: usage tip`);
      if (w.pos === 'noun') ok(['m', 'f'].includes(w.gender) && w.plural, `${w.es}: gender and plural`);
      if (w.pos === 'adjective') eq(w.forms.length, 4, `${w.es}: four forms`);
      if (w.pos === 'verb') ok(verbOf(w), `${w.es} is in data/verbs.js`);
    }
  });

  test('no word appears twice', () => {
    eq(new Set(WORDS.map(w => w.es)).size, WORDS.length);
  });

  test('one word per day, the same for everyone, cycling through the list', () => {
    eq(indexForDate(EPOCH), 0);
    eq(indexForDate(addDays(EPOCH, 1)), 1);
    eq(indexForDate(addDays(EPOCH, WORDS.length)), 0);
    eq(indexForDate(addDays(EPOCH, -1)), WORDS.length - 1);
    eq(wordForDate('2026-12-05'), wordForDate('2026-12-05'));
    const seen = new Set(Array.from({ length: WORDS.length }, (_, i) => wordForDate(addDays('2026-12-05', i)).es));
    eq(seen.size, WORDS.length, 'no repeats until the list is used up');
  });

  test('recent words go back day by day', () => {
    const r = recentWords('2026-12-05', 3);
    eq(r.map(x => x.date), ['2026-12-05', '2026-12-04', '2026-12-03']);
    eq(r[1].word, wordForDate('2026-12-04'));
  });

  test('gerunds', () => {
    const cases = {
      hablar: 'hablando', comer: 'comiendo', vivir: 'viviendo', ir: 'yendo', leer: 'leyendo', creer: 'creyendo',
      oír: 'oyendo', construir: 'construyendo', seguir: 'siguiendo', dormir: 'durmiendo', sentir: 'sintiendo',
      pedir: 'pidiendo', decir: 'diciendo', venir: 'viniendo', poder: 'pudiendo', elegir: 'eligiendo', ser: 'siendo',
      traer: 'trayendo', morir: 'muriendo', preferir: 'prefiriendo',
    };
    for (const [inf, g] of Object.entries(cases)) eq(gerund(getVerb(inf)), g, inf);
  });

  test('commands', () => {
    const imp = inf => Object.fromEntries(imperative(getVerb(inf)).map(r => [r.person, [r.yes, r.no]]));
    eq(imp('hablar'), {
      tú: ['habla', 'no hables'], usted: ['hable', 'no hable'], nosotros: ['hablemos', 'no hablemos'],
      vosotros: ['hablad', 'no habléis'], ustedes: ['hablen', 'no hablen'],
    });
    eq(imp('ir'), {
      tú: ['ve', 'no vayas'], usted: ['vaya', 'no vaya'], nosotros: ['vamos', 'no vayamos'],
      vosotros: ['id', 'no vayáis'], ustedes: ['vayan', 'no vayan'],
    });
    eq(imp('tener').tú, ['ten', 'no tengas']);
    eq(imp('decir').tú, ['di', 'no digas']);
    eq(imp('dormir').nosotros, ['durmamos', 'no durmamos']);
    eq(imp('empezar').usted, ['empiece', 'no empiece']);
    eq(imp('volver').tú, ['vuelve', 'no vuelvas']);
    eq(imp('estar').tú, ['está', 'no estés']);
    eq(imp('ser').tú, ['sé', 'no seas']);
    eq(imp('oír').vosotros, ['oíd', 'no oigáis']);
    eq(imp('elegir').ustedes, ['elijan', 'no elijan']);
  });
});
