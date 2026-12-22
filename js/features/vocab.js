import { h, emptyState, segmented } from '../ui/dom.js';
import { runWordQuiz } from '../ui/word-quiz.js';
import * as store from '../store.js';
import { THEMES, LEVELS } from '../../data/themes.js';
import { fromTheme } from '../lib/mistakes.js';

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
  cleanupKeys = runWordQuiz(body, {
    words: theme.words,
    entryFor: q => fromTheme(theme, q),
    studyHref: `#/vocab/${theme.id}`,
    onFinish: ({ pct }) => {
      const rec = bestScores();
      const isBest = rec[theme.id] == null || pct > rec[theme.id];
      if (isBest) store.setRecord('vocab', { ...rec, [theme.id]: pct });
      return { note: isBest ? '¡Nuevo récord! New best score for this theme.' : `Your best: ${rec[theme.id]}%` };
    },
  });
}
