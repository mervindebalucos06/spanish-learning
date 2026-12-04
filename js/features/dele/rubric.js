// Self-check rubric: one 0–3 choice per criterion, each band described in words.
import { h } from '../../ui/dom.js';
import { MAX_BAND } from '../../lib/dele-rubric.js';

let uid = 0;

/** "Or enter a score": for a mark from a teacher or from your own judgement. Calls onUse(number). */
export function manualScore(points, onUse) {
  const input = h('input', { type: 'number', min: '0', max: String(points), step: '0.5', inputmode: 'decimal', class: 'score-input', 'aria-label': `Score out of ${points}`, 'data-accents': 'off' });
  const err = h('span', { class: 'small', role: 'alert' });
  return h('details', { class: 'model-answer manual-score' },
    h('summary', {}, 'Or enter a score yourself (for example, a teacher\'s mark)'),
    h('div', { class: 'btn-row', style: 'align-items:center;margin-top:.4rem' },
      input, h('span', {}, `/ ${points}`),
      h('button', { class: 'btn', type: 'button', onclick: () => {
        const v = Number(String(input.value).replace(',', '.'));
        if (input.value === '' || !(v >= 0 && v <= points)) { err.textContent = `Enter a number from 0 to ${points}.`; return; }
        onUse(Math.round(v * 100) / 100);
      } }, 'Use this score'), err));
}

/** Returns { el, bands() (array with null for unrated), complete() } */
export function rubricForm(criteria, { title = 'Rate your answer', onChange } = {}) {
  const id = `rub${++uid}`;
  const values = criteria.map(() => null);
  const el = h('div', { class: 'rubric' },
    h('h4', { style: 'margin:0 0 .4rem' }, title),
    criteria.map((c, i) => h('fieldset', { class: 'rubric-crit' },
      h('legend', {}, c.name, ' ', h('span', { class: 'muted small', lang: 'es' }, `· ${c.es}`)),
      h('div', { class: 'rubric-bands' }, c.bands.map((text, b) => h('label', { class: 'rubric-band' },
        h('input', { type: 'radio', name: `${id}-${c.id}`, value: String(b), onchange: () => { values[i] = b; onChange?.(); } }),
        h('span', { class: 'rubric-score' }, `${b}`),
        h('span', { class: 'small' }, text)))))));
  return {
    el,
    bands: () => [...values],
    complete: () => values.every(v => v != null),
    max: criteria.length * MAX_BAND,
  };
}
