// Renders one auto-scored task (reading or listening): texts, questions, then the marked results.
import { h } from '../../ui/dom.js';
import { LETTERS, isCorrect, scoreTask, answerText } from '../../lib/dele-tasks.js';

// Paragraphs, line breaks and [n] gap markers. Text nodes only, so content can't inject HTML.
function richText(body, gapLabel) {
  return body.split(/\n{2,}/).map(par => h('p', {}, par.split('\n').flatMap((line, li) => {
    const parts = line.split(/\[(\d+)\]/).map((seg, k) => (k % 2
      ? h('span', { class: 'gap', dataset: { gap: seg } }, gapLabel(seg))
      : seg));
    return li ? [h('br'), ...parts] : parts;
  })));
}

/**
 * task: reading/listening task. opts.start = number of the first item; opts.media = optional element
 * (e.g. the audio player for listening) shown above the questions.
 * Returns { el, answers, score(), reveal(), answeredCount() }
 */
export function autoTask(task, { start = 1, media = null, itemMedia = null, onChange, initial = [] } = {}) {
  const answers = task.items.map((_, i) => initial[i] ?? null);
  const gapItems = new Map(); // gap number -> item index, for showing chosen fragments in the text
  task.items.forEach((it, i) => { const m = /(\d+)$/.exec(it.q); if (m && /^Hueco/.test(it.q)) gapItems.set(m[1], i); });
  const gapLabel = n => (gapItems.has(n) && answers[gapItems.get(n)] != null
    ? `${n} · ${task.type === 'match' ? answers[gapItems.get(n)] : LETTERS[answers[gapItems.get(n)]]}` : n);

  const textsEl = h('div', { class: 'dele-texts' });
  const drawTexts = () => textsEl.replaceChildren(...(task.texts || []).map(t => h('article', { class: 'dele-text', lang: 'es' },
    t.title && h('h4', {}, t.title), richText(t.body, gapLabel))));
  drawTexts();

  // Shared options with long texts (ads, fragments) are listed once; short ones (names) live in the selects.
  const longOptions = task.type === 'match' && task.options.some(o => o.text.length > 40);
  const optionList = longOptions && h('ol', { class: 'dele-options', lang: 'es' },
    task.options.map(o => h('li', {}, h('b', {}, o.id), ' ', o.text)));

  const itemEls = task.items.map((it, i) => {
    const num = start + i;
    const set = v => { answers[i] = v; if (gapItems.size) drawTexts(); onChange?.(); };
    let control;
    if (task.type === 'mc') {
      control = h('div', { class: 'dele-choices', role: 'radiogroup', 'aria-label': `Question ${num}` },
        it.options.map((o, k) => h('label', { class: 'dele-choice' },
          h('input', { type: 'radio', name: `${task.id}-${num}`, value: String(k), checked: answers[i] === k, onchange: () => set(k) }),
          h('span', { class: 'dele-letter' }, `${LETTERS[k]})`), h('span', { lang: 'es' }, o))));
    } else {
      control = h('select', { class: 'dele-select', 'aria-label': `Answer for ${num}`, onchange: e => set(e.target.value || null) },
        h('option', { value: '' }, '—'),
        task.options.map(o => h('option', { value: o.id, selected: answers[i] === o.id }, longOptions ? o.id : `${o.id} · ${o.text}`)));
    }
    const mark = h('div', { class: 'dele-mark', hidden: true });
    return h('li', { class: 'dele-item' },
      it.text && h('div', { class: 'dele-text small-text', lang: 'es' }, richText(it.text, n => n)),
      itemMedia?.(it, i),
      h('div', { class: 'dele-q' }, h('span', { class: 'dele-num' }, num), h('span', { lang: 'es' }, it.q)),
      control, mark);
  });

  const el = h('section', { class: 'dele-task card' },
    h('h3', { style: 'margin:0 0 .25rem' }, task.title),
    h('p', { class: 'dele-instructions', lang: 'es' }, task.instructions),
    media, textsEl, optionList,
    h('ol', { class: 'dele-items' }, itemEls));

  return {
    el,
    answers,
    score: () => scoreTask(task, answers),
    answeredCount: () => answers.filter(a => a != null).length,
    reveal() {
      el.querySelectorAll('input, select').forEach(x => { x.disabled = true; });
      task.items.forEach((it, i) => {
        const ok = isCorrect(task, it, answers[i]);
        const li = itemEls[i];
        li.classList.add(ok ? 'is-ok' : 'is-bad');
        const mark = li.querySelector('.dele-mark');
        mark.hidden = false;
        if (ok) mark.replaceChildren('✓ Correct');
        else mark.replaceChildren(answers[i] == null ? '✗ No answer. ' : '✗ ', 'Answer: ', h('strong', { lang: 'es' }, answerText(task, it)));
      });
      return scoreTask(task, answers);
    },
  };
}
