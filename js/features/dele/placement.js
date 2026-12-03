import { h, shuffle } from '../../ui/dom.js';
import * as store from '../../store.js';
import { PLACEMENT } from '../../../data/dele-placement.js';
import { placementResult, PLACEMENT_PASS } from '../../lib/dele.js';
import { DELE_CONFIG } from '../../../data/dele-config.js';
import { today } from '../../lib/dates.js';

let keyHandler = null;
const setKeys = fn => {
  if (keyHandler) document.removeEventListener('keydown', keyHandler);
  keyHandler = fn;
  if (fn) document.addEventListener('keydown', fn);
};

export function mount(body) {
  intro(body);
  return () => setKeys(null);
}

function intro(body) {
  body.replaceChildren(
    h('a', { href: '#/dele', class: 'btn ghost small', style: 'margin-bottom:.5rem' }, '← DELE overview'),
    h('div', { class: 'card stack' },
      h('h2', { style: 'margin:0' }, 'Placement quiz'),
      h('p', { style: 'margin:0' }, `${PLACEMENT.length} questions, getting harder from A1 to C1. It takes about five minutes.`),
      h('p', { class: 'small muted', style: 'margin:0' }, 'Answer without help. If you don’t know, pick your best guess: you won’t see right or wrong until the end. This quiz only checks grammar, vocabulary and short reading, so treat the result as a starting point, not a verdict.'),
      h('button', { class: 'btn primary block', type: 'button', onclick: () => run(body) }, 'Start')));
}

function run(body) {
  // Questions stay in level order (that is what makes it a placement test); options are shuffled.
  const qs = PLACEMENT.map(q => ({ ...q, shown: shuffle(q.options) }));
  const answers = [];
  let i = 0;

  function show() {
    setKeys(null);
    if (i >= qs.length) return finish();
    const q = qs[i];
    const choose = opt => {
      if (answers.length > i) return;
      answers.push({ level: q.level, correct: opt === q.options[0], chosen: opt, q });
      i++;
      show();
    };
    body.replaceChildren(
      h('div', { class: 'session-head' },
        h('span', { class: 'small muted' }, `${i + 1} / ${qs.length}`),
        h('div', { class: 'progress' }, h('div', { style: `width:${(i / qs.length) * 100}%` })),
        h('button', { class: 'btn ghost small', type: 'button', onclick: () => intro(body) }, 'Quit')),
      h('div', { class: 'card stack' },
        h('div', { class: 'prompt-q', lang: 'es' }, q.q),
        h('div', { class: 'options' }, q.shown.map((o, k) => h('button', { class: 'btn option', type: 'button', lang: 'es', onclick: () => choose(o) },
          h('span', { class: 'option-key', 'aria-hidden': 'true' }, k + 1), o))),
        h('p', { class: 'small muted', style: 'margin:0' }, 'Keys 1–3 choose an answer.')));
    body.querySelector('.btn.option').focus();
    setKeys(e => { const n = Number(e.key); if (n >= 1 && n <= q.shown.length) choose(q.shown[n - 1]); });
  }

  function finish() {
    const r = placementResult(answers);
    const suggest = r.level || 'A1';
    store.setRecord('dele-placement', { level: suggest, raw: r.level, near: r.near, date: today(), byLevel: r.byLevel });
    const levels = Object.keys(r.byLevel);
    const why = !r.level
      ? 'Fewer than 3 of the 5 A1 questions were right, so DELE A1 is the place to start.'
      : `You got at least ${Math.round(PLACEMENT_PASS * 5)} of 5 right at every level up to ${r.level}.`;
    const nearText = r.near
      ? `You also got some ${r.near} questions right. If your exam is several months away, ${r.near} is a realistic stretch goal.`
      : null;
    const wrong = answers.filter(a => !a.correct);

    body.replaceChildren(h('div', { class: 'stack' },
      h('div', { class: 'card stack' },
        h('div', { class: 'hint' }, 'Suggested DELE level'),
        h('div', { class: 'placement-level' }, suggest, ' ', h('span', { class: 'muted', lang: 'es' }, `· ${DELE_CONFIG[suggest].name}`)),
        h('p', { style: 'margin:0' }, DELE_CONFIG[suggest].description),
        h('p', { style: 'margin:0' }, why),
        nearText && h('p', { style: 'margin:0' }, nearText),
        h('ul', { class: 'tense-rows', style: 'margin-top:.5rem' }, levels.map(l => {
          const s = r.byLevel[l], pct = Math.round((s.c / s.n) * 100);
          return h('li', { class: 'tense-row' },
            h('div', { class: 'tr-name' }, l),
            h('div', { class: 'tr-track', role: 'img', 'aria-label': `${l}: ${s.c} of ${s.n} right` }, h('div', { class: 'tr-fill', style: `width:${pct}%` })),
            h('div', { class: 'tr-pct' }, `${s.c}/${s.n}`));
        })),
        h('div', { class: 'btn-row' },
          h('button', { class: 'btn', type: 'button', onclick: () => run(body) }, 'Retake'),
          h('a', { class: 'btn primary', href: `#/dele/${suggest}`, onclick: () => store.updateSettings({ deleLevel: suggest }) }, `Aim for ${suggest}`),
          r.near && h('a', { class: 'btn', href: `#/dele/${r.near}`, onclick: () => store.updateSettings({ deleLevel: r.near }) }, `Aim for ${r.near}`))),
      wrong.length > 0 && h('details', { class: 'card' },
        h('summary', {}, `Review the ${wrong.length} question${wrong.length > 1 ? 's' : ''} you missed`),
        h('ul', { class: 'list' }, wrong.map(a => h('li', { class: 'list-item' }, h('div', { class: 'list-main' },
          h('div', { class: 'small muted' }, a.level),
          h('div', { lang: 'es' }, a.q.q),
          h('div', { class: 'en' }, 'You chose: ', a.chosen),
          h('div', { class: 'es', lang: 'es' }, 'Answer: ', a.q.options[0]))))))));
    window.scrollTo(0, 0);
  }

  show();
}
