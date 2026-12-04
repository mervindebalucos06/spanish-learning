import { group, test, eq, ok } from './harness.js';
import { CONTENT, loadSets } from '../data/dele/index.js';
import { DELE_CONFIG } from '../data/dele-config.js';
import { validateTask, validateListening, itemOffsets, scoreTask, accentsOf, parseClip, clipsOf } from '../js/lib/dele-tasks.js';

const levels = Object.keys(CONTENT);
const loaded = Object.fromEntries(await Promise.all(levels.map(async l => [l, await loadSets(l)])));

group('DELE content', () => {
  test('content index matches the files', () => {
    for (const l of levels) {
      ok(loaded[l].length >= 1, `${l} has a set`);
      for (const t of CONTENT[l].tests) ok(loaded[l].every(s => s.tests[t]?.length), `${l} ${t} in every set`);
      for (const t of CONTENT[l].tests) ok(DELE_CONFIG[l].tests.some(c => c.id === t), `${l} ${t} is a config test`);
    }
  });
  for (const l of levels) for (const set of loaded[l]) for (const [testId, tasks] of Object.entries(set.tests)) {
    const cfg = DELE_CONFIG[l].tests.find(t => t.id === testId);
    if (!['reading', 'listening'].includes(cfg.skill)) continue;
    test(`${l} ${set.id} ${testId}: tasks and items match the official structure`, () => {
      eq([tasks.length, tasks.reduce((n, t) => n + t.items.length, 0)], [cfg.tasks, cfg.items]);
      eq(new Set(tasks.map(t => t.id)).size, tasks.length, 'unique task ids');
    });
    test(`${l} ${set.id} ${testId}: every task is valid`, () => {
      const check = cfg.skill === 'listening' ? validateListening : validateTask;
      for (const t of tasks) eq([t.id, check(t)], [t.id, []]);
    });
    test(`${l} ${set.id} ${testId}: numbering (instructions, gaps) follows the paper`, () => {
      const offs = itemOffsets(tasks);
      tasks.forEach((t, i) => {
        const first = offs[i], last = first + t.items.length - 1;
        const m = /\((\d+)\s*[–-]\s*(\d+)\)/.exec(t.instructions);
        ok(m, `${t.id}: instructions give the question range`);
        eq([t.id, +m[1], +m[2]], [t.id, first, last]);
        const body = (t.texts || []).map(x => x.body).join('\n');
        t.items.forEach((it, k) => {
          const g = /^Hueco (\d+)$/.exec(it.q);
          if (g) {
            eq([t.id, +g[1]], [t.id, first + k], 'gap number');
            ok(body.includes(`[${g[1]}]`), `${t.id}: text has gap [${g[1]}]`);
          }
        });
        const gapsInText = [...body.matchAll(/\[(\d+)\]/g)].map(x => +x[1]);
        eq(gapsInText.filter(n => n < first || n > last), [], `${t.id}: stray gaps`);
      });
    });
    test(`${l} ${set.id} ${testId}: answers are spread out`, () => {
      for (const t of tasks) {
        const ans = t.items.map(it => it.answer);
        if (ans.length >= 4) ok(new Set(ans).size >= 2, `${t.id}: all answers identical`);
        if (t.type === 'match' && t.options.length > t.items.length) {
          // fragment/ad tasks: each option used at most once
          eq(new Set(ans).size, ans.length, `${t.id}: option reused`);
        }
        eq(scoreTask(t, ans), { correct: t.items.length, total: t.items.length });
      }
    });
    if (cfg.skill === 'listening') test(`${l} ${set.id} listening: accents`, () => {
      const acc = accentsOf(tasks);
      if (l === 'A2') eq(acc, ['es-MX']);
      else ok(acc.length >= 4, `several countries from B1 (${acc})`);
      for (const c of clipsOf(tasks)) ok(parseClip(c).every(x => x.lang && x.text), 'every line has a voice');
    });
  }
});

group('DELE clips', () => {
  test('parseClip: speakers, continuation lines', () => {
    const clip = { speakers: { A: ['es-AR', 0], B: ['es-ES', 1] }, script: 'A: Hola.\nB: ¿Qué tal?\nBien, gracias.\n\nA: Chau.' };
    eq(parseClip(clip).map(x => [x.who, x.lang, x.n, x.text]), [
      ['A', 'es-AR', 0, 'Hola.'], ['B', 'es-ES', 1, '¿Qué tal?'], ['B', 'es-ES', 1, 'Bien, gracias.'], ['A', 'es-AR', 0, 'Chau.']]);
  });
  test('validateListening catches missing audio and unknown speakers', () => {
    const base = { id: 't', title: 'T', instructions: 'x', type: 'mc' };
    const item = { q: 'q', options: ['a', 'b', 'c'], answer: 0 };
    ok(validateListening({ ...base, items: [item] }).some(e => /no audio/.test(e)));
    ok(validateListening({ ...base, audio: { speakers: { A: ['es-MX', 0] }, script: 'C: hola' }, items: [item] }).some(e => /unknown speaker/.test(e)));
    eq(validateListening({ ...base, audio: { speakers: { A: ['es-MX', 0] }, script: 'A: hola' }, items: [item] }), []);
  });
});
