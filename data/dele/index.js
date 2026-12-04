// Practice content per level. A level without an entry shows "Content coming soon".
//
// Each content module exports SETS: [{ id, title, tests: { <testId>: [tasks] } }]
// Test ids match data/dele-config.js. `tests` below lists which tests have content, so the
// overview can show Practise buttons without loading the (large) content file.
//
// Task formats (see js/lib/dele-tasks.js):
//   reading / listening tasks:  { id, title, instructions, type: 'mc' | 'match', texts?, audio?, options?, items }
//     mc:    items: [{ q, options: [a, b, c], answer: index }]
//     match: options: [{ id: 'A', text }] shared by all items; items: [{ q, answer: 'A' }]
//   writing tasks:  { id, title, prompt, minWords, maxWords, minutes, options? }
//   speaking tasks: { id, title, prompt, prep, speak, options? }
export const CONTENT = {
  A1: { tests: ['reading', 'listening', 'writing', 'speaking'], load: () => import('./a1.js') },
  A2: { tests: ['reading', 'listening', 'writing', 'speaking'], load: () => import('./a2.js') },
  B1: { tests: ['reading', 'listening', 'writing', 'speaking'], load: () => import('./b1.js') },
  B2: { tests: ['reading', 'listening', 'writing', 'speaking'], load: () => import('./b2.js') },
  C1: { tests: ['reading-use', 'listening-use', 'integrated-writing', 'integrated-speaking'], load: () => import('./c1.js') },
  C2: { tests: ['use-reading-listening', 'integrated-writing', 'integrated-speaking'], load: () => import('./c2.js') },
};

export const hasContent = (level, test) => !!CONTENT[level] && (!test || CONTENT[level].tests.includes(test));

export async function loadSets(level) {
  return CONTENT[level] ? (await CONTENT[level].load()).SETS : [];
}
