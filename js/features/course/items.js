// One auto-checked question: multiple choice, fill in the blank, matching or sentence ordering.
// makeItem(item, n) -> { el, response(), answered(), mark(result) }

import { h, shuffle } from '../../ui/dom.js';
import { orderTiles, answerText, countsAsRight, ALMOST } from '../../lib/course.js';

let uid = 0;

const PROMPTS = {
  choice: 'Choose the right answer.',
  gap: 'Fill in the blank.',
  match: 'Match each item with its pair.',
  order: 'Put the words in order.',
};

// Sentence with "___" shown as a highlighted gap.
function withGap(text) {
  const parts = text.split('___');
  return parts.flatMap((p, i) => (i < parts.length - 1 ? [p, h('span', { class: 'gap' }, '?')] : [p]));
}

export function makeItem(item, n) {
  const id = `q${++uid}`;
  const mark = h('div', { class: 'dele-mark', role: 'status' });
  let body, response, answered;

  if (item.type === 'choice') {
    const order = shuffle(item.options.map((_, i) => i));
    const inputs = [];
    body = h('div', { class: 'dele-choices' }, order.map(i => {
      const input = h('input', { type: 'radio', name: id, value: String(i) });
      inputs.push(input);
      return h('label', { class: 'dele-choice' }, input, h('span', { lang: 'es' }, item.options[i]));
    }));
    response = () => { const c = inputs.find(x => x.checked); return c ? Number(c.value) : null; };
    answered = () => response() != null;
  } else if (item.type === 'gap') {
    const input = h('input', { type: 'text', class: 'answer-input', lang: 'es', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', placeholder: 'Escribe aquí…', 'aria-label': 'Your answer' });
    body = h('div', {}, input);
    response = () => input.value;
    answered = () => input.value.trim() !== '';
  } else if (item.type === 'match') {
    const rights = shuffle(item.pairs.map(p => p[1]));
    const selects = item.pairs.map(([left]) => h('select', { class: 'dele-select', 'aria-label': `Match for ${left}` },
      h('option', { value: '' }, '—'), rights.map(r => h('option', { value: r }, r))));
    body = h('div', { class: 'match-grid' }, item.pairs.map(([left], i) => [h('span', { class: 'match-left', lang: 'es' }, left), selects[i]]));
    response = () => selects.map(s => s.value);
    answered = () => selects.every(s => s.value);
  } else if (item.type === 'order') {
    const picked = [];
    const pool = h('div', { class: 'tiles' });
    const line = h('div', { class: 'tiles tiles-line', 'aria-label': 'Your sentence' });
    const tiles = shuffle(orderTiles(item).map((w, i) => ({ w, i })));
    const draw = () => {
      line.replaceChildren(...(picked.length ? picked.map(t => h('button', { type: 'button', class: 'tile on', lang: 'es', onclick: () => { picked.splice(picked.indexOf(t), 1); draw(); } }, t.w))
        : [h('span', { class: 'muted small' }, 'Tap the words below in order.')]));
      pool.replaceChildren(...tiles.filter(t => !picked.includes(t)).map(t => h('button', { type: 'button', class: 'tile', lang: 'es', onclick: () => { picked.push(t); draw(); } }, t.w)));
    };
    draw();
    body = h('div', { class: 'stack' }, line, pool);
    response = () => picked.map(t => t.w);
    answered = () => picked.length === tiles.length;
  } else {
    body = h('p', { class: 'muted' }, `Unknown question type: ${item.type}`);
    response = () => null;
    answered = () => true;
  }

  const prompt = item.q ? withGap(item.q) : item.en ? `“${item.en}”` : PROMPTS[item.type];
  const el = h('li', { class: 'dele-item' },
    h('div', { class: 'dele-q' }, h('span', { class: 'dele-num' }, n), h('span', { lang: item.q ? 'es' : 'en' },
      item.q || item.en ? [h('span', { class: 'muted small', style: 'display:block;font-weight:500' }, PROMPTS[item.type]), prompt] : prompt)),
    body, mark);

  return {
    el,
    response,
    answered,
    mark(result) {
      const right = countsAsRight(result);
      el.classList.toggle('is-ok', right);
      el.classList.toggle('is-bad', !right);
      for (const c of el.querySelectorAll('input, select, button')) c.disabled = true;
      mark.replaceChildren(
        right ? (result === ALMOST ? '✓ Right, but check the accents: ' : '✓ Correct') : '✗ Answer: ',
        (!right || result === ALMOST) ? h('strong', { lang: 'es' }, answerText(item)) : null,
        item.why ? h('div', { class: 'muted small', style: 'font-weight:400' }, item.why) : null);
    },
  };
}
