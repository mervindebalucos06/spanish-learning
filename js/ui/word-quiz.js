// A short word quiz (used by Themes and the Dictionary): half multiple choice
// (Spanish → English), half typed (English → Spanish), then a results card.
// Returns a function that removes its keyboard shortcuts; call it when the page closes.
import { h, feedback, answerInput } from './dom.js';
import * as store from '../store.js';
import { makeQuiz } from '../lib/quiz.js';
import { checkAnswer, CORRECT, WRONG } from '../lib/answer-check.js';

/**
 * words:      [[es, en], …]
 * entryFor:   q => a My-mistakes entry for the question (see js/lib/mistakes.js)
 * onFinish:   ({ right, total, pct, missed }) => { note, extra } shown on the results card;
 *             missed is [[es, en, result], …]
 * studyHref / studyLabel: the "go back and study" button on the results card
 */
export function runWordQuiz(body, { words, length = 10, entryFor, onFinish, studyHref, studyLabel = 'Study the words' }) {
  let keyOff = null;
  const setKeys = fn => {
    keyOff?.();
    keyOff = null;
    if (fn) { document.addEventListener('keydown', fn); keyOff = () => document.removeEventListener('keydown', fn); }
  };

  function run() {
    const qs = makeQuiz(words, { length });
    const results = [];
    let i = 0;

    function show() {
      setKeys(null);
      if (i >= qs.length) return finish();
      const q = qs[i];
      let answered = false;
      let advanced = false;
      const next = h('button', { class: 'btn primary block', type: 'button', onclick: () => { if (!advanced) { advanced = true; i++; show(); } } }, i + 1 < qs.length ? 'Next →' : 'See results');
      const after = h('div', { class: 'stack', style: 'margin-top:1rem' });

      const done = res => {
        answered = true;
        results.push({ q, result: res.result });
        if (entryFor) store.logResults([[entryFor(q), res.result !== WRONG]]);
        after.append(feedback(res), next);
        next.focus();
        setTimeout(() => setKeys(e => { if (e.key === 'Enter') { e.preventDefault(); next.click(); } }), 0);
      };

      const head = h('div', { class: 'session-head' },
        h('span', { class: 'small muted' }, `${i + 1} / ${qs.length}`),
        h('div', { class: 'progress' }, h('div', { style: `width:${(i / qs.length) * 100}%` })));

      if (q.kind === 'choice') {
        const buttons = q.options.map((opt, k) => h('button', {
          class: 'btn option', type: 'button', dataset: { value: opt },
          onclick: () => choose(opt, buttons[k]),
        }, h('span', { class: 'option-key', 'aria-hidden': 'true' }, k + 1), opt));
        function choose(opt, btn) {
          if (answered) return;
          const right = opt === q.answer;
          for (const b of buttons) {
            b.disabled = true;
            if (b.dataset.value === q.answer) b.classList.add('ok');
          }
          if (!right) btn.classList.add('bad');
          done({ result: right ? CORRECT : WRONG, answer: q.answer });
        }
        body.replaceChildren(head,
          h('div', { class: 'card flashcard' }, h('div', { class: 'hint' }, 'What does this mean?'), h('div', { class: 'prompt', lang: 'es' }, q.prompt)),
          h('div', { class: 'options' }, buttons), after);
        setKeys(e => { const n = Number(e.key); if (n >= 1 && n <= buttons.length) buttons[n - 1].click(); });
      } else {
        const input = answerInput({ placeholder: 'Escribe en español…', onSubmit: v => check(v) });
        const checkBtn = h('button', { class: 'btn primary block', type: 'button', onclick: () => check(input.value) }, 'Check');
        function check(v) {
          if (answered || !v.trim()) return;
          input.disabled = true;
          checkBtn.remove();
          done(checkAnswer(v, q.answer, { lang: 'es' }));
        }
        body.replaceChildren(head,
          h('div', { class: 'card flashcard' }, h('div', { class: 'hint' }, 'How do you say it in Spanish?'), h('div', { class: 'prompt' }, q.prompt)),
          h('div', { class: 'stack', style: 'margin-top:1rem' }, input, checkBtn), after);
        input.focus();
      }
    }

    function finish() {
      setKeys(null);
      const right = results.filter(r => r.result !== WRONG).length;
      const pct = Math.round((right / qs.length) * 100);
      store.logEvent('quizzes');
      const missedRes = results.filter(r => r.result !== CORRECT);
      const missed = missedRes.map(({ q, result }) => (q.kind === 'choice' ? [q.prompt, q.answer, result] : [q.answer, q.prompt, result]));
      const { note = '', extra = null } = onFinish?.({ right, total: qs.length, pct, missed }) || {};

      body.replaceChildren(h('div', { class: 'stack' },
        h('div', { class: 'card empty stack' },
          h('h2', {}, `${right} / ${qs.length} · ${pct}%`),
          note && h('p', { class: 'muted' }, note),
          h('div', { class: 'btn-row' },
            studyHref && h('a', { class: 'btn', href: studyHref }, studyLabel),
            h('button', { class: 'btn primary', type: 'button', onclick: run }, 'Try again'))),
        missed.length > 0 && h('div', { class: 'card' }, h('h3', {}, 'Worth another look'),
          h('ul', { class: 'list' }, missed.map(([es, en, result]) => h('li', { class: 'list-item' }, h('div', { class: 'list-main' },
            h('div', { class: 'es', lang: 'es' }, es, result === 'almost' ? h('span', { class: 'chip', style: 'margin-left:.4rem' }, 'accents') : null),
            h('div', { class: 'en' }, en))))),
          extra)));
    }

    show();
  }

  run();
  return () => setKeys(null);
}
