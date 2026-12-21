import { group, test, eq, ok } from './harness.js';
import { EXAMPLE_EN } from '../data/example-translations.js';
import { THEMES } from '../data/themes.js';
import { STARTER_DECK } from '../data/starter-deck.js';
import { CALLCENTER_DECK } from '../data/callcenter-deck.js';
import { createCard } from '../js/lib/leitner.js';

const isNode = typeof process !== 'undefined' && !!process.versions?.node;

group('example translations', () => {
  test('every theme and deck example has an English translation', () => {
    const missing = [
      ...THEMES.flatMap(t => t.words.map(w => w[2])),
      ...STARTER_DECK.map(w => w[2]),
      ...CALLCENTER_DECK.map(w => w[2]),
    ].filter(ex => ex && !EXAMPLE_EN[ex.trim()]);
    eq(missing, []);
  });
  test('every lesson example has an English translation', async () => {
    if (!isNode) return;
    const { readFile } = await import('node:fs/promises');
    const root = new URL('../content/', import.meta.url);
    const cur = JSON.parse(await readFile(new URL('curriculum.json', root), 'utf8'));
    const missing = [];
    for (const l of cur.levels.filter(l => l.status === 'full' || l.status === 'partial')) {
      for (const u of l.units.filter(u => l.status === 'full' || u.ready)) for (const ls of u.lessons) {
        const d = JSON.parse(await readFile(new URL(`${l.id.toLowerCase()}/${ls.id}.json`, root), 'utf8'));
        for (const v of d.vocab) if (!EXAMPLE_EN[v.ex.trim()]) missing.push(`${ls.id}: ${v.ex}`);
      }
    }
    eq(missing, []);
  });
  test('translations are filled in and not left in Spanish', () => {
    for (const [es, en] of Object.entries(EXAMPLE_EN)) {
      ok(en.trim().length > 0, 'empty translation for ' + es);
      ok(en !== es, 'untranslated: ' + es);
    }
  });
  test('cards can carry their own English example', () => {
    const c = createCard({ es: 'la sequía', en: 'drought', example: 'Hay sequía.', exampleEn: ' There is a drought. ' }, '2026-01-01', 'x');
    eq(c.exampleEn, 'There is a drought.');
    eq(createCard({ es: 'a', en: 'b' }, '2026-01-01', 'y').exampleEn, '');
  });
});
