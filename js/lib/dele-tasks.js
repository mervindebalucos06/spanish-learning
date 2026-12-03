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
