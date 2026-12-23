// Adds example sentences to data/verb-examples/<verb>.js, one file per verb.
// Usage: node tools/merge-verb-examples.js <batch.mjs> [more batches…]
// A batch is an ES module whose default export is { infinitive: { tense: [[es, en] × 6] | 'note' } }.
// Tenses in the batch replace the same tenses in the verb's file; the others are kept.
// Nothing is written if any sentence does not use the right form for its person.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { TENSES, PERSONS, conjugate, getVerb } from '../js/lib/conjugate.js';
import { markForm } from '../js/lib/mark-form.js';

const root = new URL('../', import.meta.url);
export { verbFileSlug } from '../js/features/verb-file.js';
import { verbFileSlug } from '../js/features/verb-file.js';
const fileOf = inf => new URL(`data/verb-examples/${verbFileSlug(inf)}.js`, root);

const q = s => `'${s.replace(/\\/g, '\\\\').replace(/'/g, '\\\'')}'`;
export function serialize(inf, data) {
  const lines = [
    `// Example sentences for ${inf}: for each tense, one sentence per person in order`,
    `// (${PERSONS.join(', ')}), as [Spanish, English]. A string instead explains why the tense is not used.`,
    '// Add or change sentences with tools/merge-verb-examples.js: it checks each one uses the right form.',
    '',
    'export default {',
  ];
  for (const t of TENSES) {
    const rows = data[t.id];
    if (rows === undefined) continue;
    if (typeof rows === 'string') { lines.push(`  ${t.id}: ${q(rows)},`); continue; }
    lines.push(`  ${t.id}: [`);
    for (const [es, en] of rows) lines.push(`    [${q(es)}, ${q(en)}],`);
    lines.push('  ],');
  }
  lines.push('};', '');
  return lines.join('\n');
}

// Problems with one verb's sentences, as messages (empty when all is well).
export function problems(inf, data) {
  const verb = getVerb(inf);
  if (!verb) return [`${inf}: not in the verb list`];
  const out = [];
  for (const [tense, rows] of Object.entries(data)) {
    if (!TENSES.some(t => t.id === tense)) { out.push(`${inf}: unknown tense ${tense}`); continue; }
    if (typeof rows === 'string') { if (rows.length < 30) out.push(`${inf} ${tense}: note too short`); continue; }
    if (!Array.isArray(rows) || rows.length !== 6) { out.push(`${inf} ${tense}: needs six sentences`); continue; }
    const forms = conjugate(verb, tense);
    rows.forEach(([es, en], p) => {
      if (!markForm(es, forms[p])) out.push(`${inf} ${tense} ${PERSONS[p]}: "${forms[p]}" not in "${es}"`);
      if (!en || en.length < 4) out.push(`${inf} ${tense}: no English for "${es}"`);
      if (es.length > 90) out.push(`${inf} ${tense}: too long: "${es}"`);
    });
  }
  return out;
}

async function current(inf) {
  try { return (await import(fileOf(inf).href + '?' + Date.now())).default; } catch { return {}; }
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('tools/merge-verb-examples.js')) {
  const merged = {};
  for (const arg of process.argv.slice(2)) {
    const batch = (await import(pathToFileURL(resolve(arg)).href)).default;
    for (const [inf, data] of Object.entries(batch)) merged[inf] = { ...(merged[inf] || await current(inf)), ...data };
  }
  const errors = Object.entries(merged).flatMap(([inf, data]) => problems(inf, data));
  if (errors.length) { console.error(errors.join('\n')); console.error(`${errors.length} problem(s); nothing written.`); process.exit(1); }
  await mkdir(new URL('data/verb-examples/', root), { recursive: true });
  for (const [inf, data] of Object.entries(merged)) await writeFile(fileOf(inf), serialize(inf, data));
  console.log(`Wrote ${Object.keys(merged).length} verb file(s): ${Object.keys(merged).join(', ')}`);
}
