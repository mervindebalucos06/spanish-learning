// Pure helpers for auto-scored DELE tasks (reading and listening).

export const LETTERS = ['a', 'b', 'c', 'd'];

export function isCorrect(task, item, given) {
  if (given == null || given === '') return false;
  return task.type === 'match' ? given === item.answer : Number(given) === item.answer;
}

/** answers: array aligned with task.items (option index for mc, option id for match). */
export function scoreTask(task, answers) {
  const correct = task.items.reduce((n, it, i) => n + (isCorrect(task, it, answers[i]) ? 1 : 0), 0);
  return { correct, total: task.items.length };
}

export function answerText(task, item) {
  if (task.type === 'match') {
    const o = task.options.find(x => x.id === item.answer);
    return o ? `${o.id}${o.text.length < 40 ? ` (${o.text})` : ''}` : item.answer;
  }
  return `${LETTERS[item.answer]}) ${item.options[item.answer]}`;
}

/** First item number of each task, numbering continuously through the test as DELE papers do. */
export function itemOffsets(tasks) {
  let n = 1;
  return tasks.map(t => { const s = n; n += t.items.length; return s; });
}

/** Clip script 'A: hola\nB: adiós' -> [{ who: 'A', lang, n, text }]. A line without 'X:' continues the last speaker. */
export function parseClip(clip) {
  let last = Object.keys(clip.speakers)[0];
  return clip.script.split('\n').map(l => l.trim()).filter(Boolean).map(line => {
    const m = /^([A-Z]):\s*(.+)$/.exec(line);
    const who = m ? m[1] : last;
    last = who;
    const [lang, n] = clip.speakers[who] || [];
    return { who, lang, n, text: m ? m[2] : line };
  });
}

/** Every clip in a list of tasks (task-level and item-level). */
export const clipsOf = tasks => tasks.flatMap(t => [t.audio, ...t.items.map(i => i.audio)].filter(Boolean));

/** Distinct accents (lang codes) used by a list of tasks, in order of first use. */
export const accentsOf = tasks => [...new Set(clipsOf(tasks).flatMap(c => Object.values(c.speakers).map(s => s[0])))];

function validateClip(clip, where) {
  const errs = [];
  if (!clip.speakers || !clip.script) return [`${where}: clip needs speakers and script`];
  clip.script.split('\n').filter(l => l.trim()).forEach((line, i) => {
    const m = /^([A-Z]):\s*\S/.exec(line.trim());
    if (!m && i === 0) errs.push(`${where}: first line needs a speaker`);
    else if (m && !clip.speakers[m[1]]) errs.push(`${where}: unknown speaker ${m[1]}`);
  });
  for (const [k, v] of Object.entries(clip.speakers)) if (!/^es-[A-Z]{2}$/.test(v[0])) errs.push(`${where}: speaker ${k} bad lang ${v[0]}`);
  return errs;
}

/** Problems in a listening task: every question must have audio, either its own or the task's. */
export function validateListening(task) {
  const errs = validateTask(task);
  if (task.audio) errs.push(...validateClip(task.audio, 'task'));
  task.items.forEach((it, i) => {
    if (it.audio) errs.push(...validateClip(it.audio, `item ${i}`));
    else if (!task.audio) errs.push(`item ${i}: no audio`);
  });
  if (task.audio && task.items.some(i => i.audio)) errs.push('mixes task and item audio');
  return errs;
}

/** Problems in a task definition (used by the content tests). */
export function validateTask(task) {
  const errs = [];
  if (!task.id || !task.title || !task.instructions) errs.push('missing id/title/instructions');
  if (!['mc', 'match'].includes(task.type)) errs.push(`bad type ${task.type}`);
  if (!task.items?.length) errs.push('no items');
  for (const [i, it] of (task.items || []).entries()) {
    if (!it.q) errs.push(`item ${i}: no question`);
    if (task.type === 'mc') {
      if (!Array.isArray(it.options) || it.options.length !== 3) errs.push(`item ${i}: needs 3 options`);
      else if (new Set(it.options).size !== 3) errs.push(`item ${i}: duplicate options`);
      if (!(it.answer >= 0 && it.answer < (it.options?.length || 0))) errs.push(`item ${i}: bad answer`);
    } else if (!task.options?.some(o => o.id === it.answer)) errs.push(`item ${i}: answer ${it.answer} not an option`);
  }
  return errs;
}
