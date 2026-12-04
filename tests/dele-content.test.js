import { group, test, eq, ok } from './harness.js';
import { CONTENT, loadSets } from '../data/dele/index.js';
import { DELE_CONFIG } from '../data/dele-config.js';
import { countWords, wordStatus, WRITING_CRITERIA, SPEAKING_CRITERIA, MAX_BAND } from '../js/lib/dele-rubric.js';
import { validateTask, validateListening, itemOffsets, scoreTask, accentsOf, parseClip, clipsOf } from '../js/lib/dele-tasks.js';
import { testKind } from '../js/lib/dele.js';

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
    if (testKind(cfg.skill) !== 'auto') continue;
    const hasAudio = clipsOf(tasks).length > 0;
    test(`${l} ${set.id} ${testId}: tasks and items match the official structure`, () => {
      eq(tasks.length, cfg.tasks, 'tasks');
      if (cfg.items) eq(tasks.reduce((n, t) => n + t.items.length, 0), cfg.items, 'items');
      eq(new Set(tasks.map(t => t.id)).size, tasks.length, 'unique task ids');
    });
    test(`${l} ${set.id} ${testId}: every task is valid`, () => {
      for (const t of tasks) {
        const listen = t.audio || t.items.some(i => i.audio);
        eq([t.id, (listen ? validateListening : validateTask)(t)], [t.id, []]);
      }
      if (/listening/.test(cfg.skill)) ok(hasAudio, 'listening test has audio');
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
    if (hasAudio) test(`${l} ${set.id} ${testId}: accents`, () => {
      const acc = accentsOf(tasks);
      if (l === 'A1' || l === 'A2') eq(acc, ['es-MX']);
      else ok(acc.length >= 4, `several countries from B1 (${acc})`);
      for (const c of clipsOf(tasks)) ok(parseClip(c).every(x => x.lang && x.text), 'every line has a voice');
    });
  }
});

group('DELE writing', () => {
  for (const l of levels) for (const set of loaded[l]) {
    const cfg = DELE_CONFIG[l].tests.find(t => testKind(t.skill) === 'writing');
    const tasks = set.tests[cfg.id];
    if (!tasks) continue;
    test(`${l} ${set.id} ${cfg.id}: structure and timing`, () => {
      eq(tasks.length, cfg.tasks);
      eq(tasks.reduce((n, t) => n + t.minutes, 0), cfg.minutes, 'task minutes add up to the test');
    });
    test(`${l} ${set.id} ${cfg.id}: prompts and sample answers`, () => {
      for (const t of tasks) {
        ok(t.id && t.title && t.prompt && t.minWords > 0 && t.maxWords > t.minWords, `${t.id}: fields`);
        if (t.audio) eq(validateListening({ id: 'x', title: 'x', instructions: 'x', type: 'mc', audio: t.audio, items: [{ q: 'q', options: ['a', 'b', 'c'], answer: 0 }] }), []);
        for (const o of t.options || [t]) {
          ok(o.prompt && o.points?.length >= 3 && o.model, `${t.id}${o.id || ''}: prompt, points, model`);
          const n = countWords(o.model);
          ok(n >= t.minWords && n <= t.maxWords, `${t.id}${o.id || ''}: model has ${n} words, outside ${t.minWords}-${t.maxWords}`);
        }
        if (t.options) eq(new Set(t.options.map(o => o.id)).size, t.options.length, 'unique option ids');
      }
    });
  }
  test('countWords', () => {
    eq(countWords(''), 0);
    eq(countWords('  Hola, ¿qué tal?  Muy bien.'), 5);
    eq(countWords('El 14 de marzo, n.º 45821'), 6);
    eq(countWords('árbol niño pingüino'), 3);
  });
  test('wordStatus', () => {
    eq([wordStatus(59, 60, 70), wordStatus(60, 60, 70), wordStatus(70, 60, 70), wordStatus(71, 60, 70)], ['under', 'ok', 'ok', 'over']);
  });
  test('rubric criteria', () => {
    eq(WRITING_CRITERIA.map(c => c.id), ['task', 'coherence', 'accuracy', 'range']);
    ok(SPEAKING_CRITERIA.some(c => c.id === 'fluency') && SPEAKING_CRITERIA.some(c => c.id === 'pronunciation'));
    for (const c of SPEAKING_CRITERIA) eq(c.bands.length, MAX_BAND + 1, c.id);
  });
});

group('DELE speaking', () => {
  for (const l of levels) for (const set of loaded[l]) {
    const cfg = DELE_CONFIG[l].tests.find(t => testKind(t.skill) === 'speaking');
    const tasks = set.tests[cfg.id];
    if (!tasks) continue;
    test(`${l} ${set.id} ${cfg.id}: structure and timing`, () => {
      eq(tasks.length, cfg.tasks);
      eq(tasks.reduce((n, t) => n + t.prep, 0), cfg.prep, 'preparation minutes match the exam');
      ok(tasks.reduce((n, t) => n + t.speak, 0) <= cfg.minutes, 'speaking time fits the exam');
    });
    test(`${l} ${set.id} ${cfg.id}: prompts`, () => {
      for (const t of tasks) {
        ok(t.id && t.title && t.prompt && t.speak > 0 && t.prep >= 0, `${t.id}: fields`);
        ok(t.points?.length >= 2 && t.tips?.length >= 3, `${t.id}: points and tips`);
        if (t.examiner) ok(t.examiner.length >= 2 && /^es-[A-Z]{2}$/.test(t.voice || ''), `${t.id}: examiner questions and voice`);
      }
      eq(new Set(tasks.map(t => t.id)).size, tasks.length);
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
