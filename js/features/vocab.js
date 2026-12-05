import { h, feedback, answerInput, emptyState, segmented } from '../ui/dom.js';
import * as store from '../store.js';
import { THEMES, LEVELS } from '../../data/themes.js';
import { makeQuiz } from '../lib/quiz.js';
import { fromTheme } from '../lib/mistakes.js';
import { checkAnswer, CORRECT, WRONG } from '../lib/answer-check.js';

let cleanupKeys = null;

export function mount(root, params) {
  const theme = THEMES.find(t => t.id === params[0]);
  if (params[0] && !theme) root.append(emptyState('Theme not found', null, h('a', { class: 'btn', href: '#/vocab' }, 'All themes')));
  else if (!theme) renderIndex(root);
  else if (params[1] === 'quiz') renderQuiz(root, theme);
  else renderTheme(root, theme);
  return () => { cleanupKeys?.(); cleanupKeys = null; };
}

function bestScores() {
  return store.getRecord('vocab');
}

// ---------------------------------------------------------------------------

function renderIndex(root) {
  const best = bestScores();
  const card = t => h('a', { class: 'card theme-card', href: `#/vocab/${t.id}` },
      h('span', { class: 'theme-icon', 'aria-hidden': 'true' }, t.icon),
      h('div', {},
        h('div', { class: 'theme-name' }, t.name),
        h('div', { class: 'muted small', lang: 'es' }, t.es),
        h('div', { class: 'small', style: 'margin-top:.35rem' },
          h('span', { class: 'chip' }, `${t.words.length} words`), ' ',
          best[t.id] != null && h('span', { class: 'chip primary' }, `Best ${best[t.id]}%`))));
  const list = h('div');
  const draw = f => list.replaceChildren(...LEVELS.filter(l => f === 'all' || l === f).map(level => h('section', { style: 'margin-bottom:1.25rem' },
    h('h2', { class: 'small muted', style: 'text-transform:uppercase;letter-spacing:.08em' }, `Level ${level}`),
    h('div', { class: 'grid' }, THEMES.filter(t => t.level === level).map(card)))));
  const saved = store.getSettings().vocabLevel || 'all';
  root.append(
    h('div', { class: 'page-head' }, h('h1', {}, 'Vocabulary by level'), h('p', {}, 'Themed word sets from A1 beginner words to C2 idioms. Learn a set, then test yourself with a 10-question quiz.')),
    h('div', { class: 'option-row', style: 'margin-bottom:1rem' }, h('span', { class: 'option-label' }, 'Level'),
      segmented('Vocabulary level', [['all', 'All'], ...LEVELS.map(l => [l, l])], saved, f => { store.updateSettings({ vocabLevel: f }); draw(f); })),
    list);
  draw(saved);
}

// ---------------------------------------------------------------------------

function renderTheme(root, theme) {
  const status = h('span', { class: 'small muted', role: 'status' });
  const best = bestScores()[theme.id];

  root.append(
    h('a', { href: '#/vocab', class: 'btn ghost small', style: 'margin-bottom:.5rem' }, '← All themes'),
    h('div', { class: 'page-head' },
      h('h1', {}, theme.icon, ' ', theme.name, ' ', h('span', { class: 'chip' }, theme.level)),
      h('p', { lang: 'es' }, theme.es, best != null ? ` · best quiz score ${best}%` : '')),
    h('div', { class: 'btn-row', style: 'margin-bottom:1rem' },
      h('a', { class: 'btn primary', href: `#/vocab/${theme.id}/quiz` }, 'Take the quiz'),
      h('button', {
        class: 'btn', type: 'button',
        onclick: () => {
          const n = store.addCardsIfMissing(theme.words.map(([es, en, example]) => ({ es, en, example, tag: theme.id })));
          status.textContent = n ? `Added ${n} card${n === 1 ? '' : 's'} to your flashcards.` : 'All of these are already in your flashcards.';
        },
      }, 'Add all to flashcards')),
    status,
    h('div', { class: 'card', style: 'margin-top:.75rem' },
      h('ul', { class: 'list' }, theme.words.map(([es, en, ex]) => h('li', { class: 'list-item' },
        h('div', { class: 'list-main' },
          h('div', { class: 'es', lang: 'es' }, es),
          h('div', { class: 'en' }, en),
          ex && h('div', { class: 'ex', lang: 'es', style: 'white-space:normal' }, ex)))))));
}

// ---------------------------------------------------------------------------

function renderQuiz(root, theme) {
  const body = h('div');
  root.append(
    h('a', { href: `#/vocab/${theme.id}`, class: 'btn ghost small', style: 'margin-bottom:.5rem' }, '← ', theme.name),
    h('div', { class: 'page-head' }, h('h1', {}, theme.icon, ' ', theme.name, ' quiz')),
    body);
  run(body, theme);
}

function run(body, theme) {
  const qs = makeQuiz(theme.words);
  const results = [];
  let i = 0;

  const setKeys = fn => {
    cleanupKeys?.();
    cleanupKeys = null;
    if (fn) { document.addEventListener('keydown', fn); cleanupKeys = () => document.removeEventListener('keydown', fn); }
  };

  function show() {
    setKeys(null);
    if (i >= qs.length) return finish();
    const q = qs[i];
    let answered = false;
    let advanced = false;
    const next = h('button', { class: 'btn primary block', type: 'button', onclick: () => { if (!advanced) { advanced = true; i++; show(); } } }, i + 1 < qs.length ? 'Next →' : 'See results');
    const after = h('div', { class: 'stack', style: 'margin-top:1rem' });

    const done = (res) => {
      answered = true;
      results.push({ q, result: res.result });
      store.logResults([[fromTheme(theme, q), res.result !== WRONG]]);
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
    const rec = bestScores();
    const isBest = rec[theme.id] == null || pct > rec[theme.id];
    if (isBest) store.setRecord('vocab', { ...rec, [theme.id]: pct });
    store.logEvent('quizzes');

    const missed = results.filter(r => r.result !== CORRECT);
    body.replaceChildren(h('div', { class: 'stack' },
      h('div', { class: 'card empty stack' },
        h('h2', {}, `${right} / ${qs.length} · ${pct}%`),
        h('p', { class: 'muted' }, isBest ? '¡Nuevo récord! New best score for this theme.' : `Your best: ${rec[theme.id]}%`),
        h('div', { class: 'btn-row' },
          h('a', { class: 'btn', href: `#/vocab/${theme.id}` }, 'Study the words'),
          h('button', { class: 'btn primary', type: 'button', onclick: () => run(body, theme) }, 'Try again'))),
      missed.length > 0 && h('div', { class: 'card' }, h('h3', {}, 'Worth another look'),
        h('ul', { class: 'list' }, missed.map(({ q, result }) => {
          const [es, en] = q.kind === 'choice' ? [q.prompt, q.answer] : [q.answer, q.prompt];
          return h('li', { class: 'list-item' }, h('div', { class: 'list-main' },
            h('div', { class: 'es', lang: 'es' }, es, result === 'almost' ? h('span', { class: 'chip', style: 'margin-left:.4rem' }, 'accents') : null),
            h('div', { class: 'en' }, en)));
        })))));
  }

  show();
}
