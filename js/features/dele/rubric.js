// Self-check rubric: one 0–3 choice per criterion, each band described in words.
import { h } from '../../ui/dom.js';
import { MAX_BAND } from '../../lib/dele-rubric.js';

let uid = 0;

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
