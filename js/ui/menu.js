// The app's features in one list, with a name and a one-line description each.
// It drives the phone "More" menu (a bottom sheet) and the feature grid on the home page,
// so a learner can always see what each part of the site does.

import { h } from './dom.js';

// Each feature has its own colour (the same tints as the desktop sidebar).
export const GROUPS = [
  {
    title: 'Learn',
    items: [
      { route: 'course', icon: '✦', tint: '#c026d3', name: 'Course', desc: 'Step-by-step lessons, A1 → C2' },
      { route: 'roadmap', icon: '⌖', tint: '#9333ea', name: 'Roadmap', desc: 'What to learn at each level' },
      { route: 'stories', icon: '❝', tint: '#0891b2', name: 'Stories', desc: 'Short stories with audio and English' },
      { route: 'reading', icon: '¶', tint: '#e0407b', name: 'Reading', desc: 'Graded texts, tap any word' },
      { route: 'videos', icon: '▶', tint: '#e11d48', name: 'Videos', desc: 'Swipe through short Spanish clips' },
      { route: 'word', icon: '✱', tint: '#7c4dff', name: 'Word of the Day', desc: 'One new word, fully explained' },
    ],
  },
  {
    title: 'Practise',
    items: [
      { route: 'flashcards', icon: '▤', tint: '#f2711c', name: 'Flashcards', desc: 'Review words at the right time' },
      { route: 'verbs', icon: '⟳', tint: '#16a34a', name: 'Verb drills', desc: 'Conjugate the 200 top verbs' },
      { route: 'vocab', icon: '❖', tint: '#2f7cf6', name: 'Themes', desc: 'Vocabulary quizzes by topic' },
      { route: 'challenge', icon: '◉', tint: '#ea580c', name: 'Daily challenge', desc: '5 questions, new every day' },
      { route: 'speak', icon: '♪', tint: '#db2777', name: 'Speak & listen', desc: 'Pronunciation check and dictation' },
      { route: 'translate/practice', icon: '✎', tint: '#7c3aed', name: 'Translation practice', desc: 'Translate sentences from your lessons' },
      { route: 'mistakes', icon: '✗', tint: '#dc2626', name: 'My mistakes', desc: 'Practise what you got wrong' },
      { route: 'calls', icon: '☎', tint: '#0d9488', name: 'Call Center', desc: 'Phone role-plays and spelling' },
    ],
  },
  {
    title: 'Exams & tools',
    items: [
      { route: 'dele', icon: '✪', tint: '#d97706', name: 'DELE exam', desc: 'Practice tests and mock exams' },
      { route: 'dictionary', icon: 'Aa', tint: '#0284c7', name: 'Dictionary', desc: 'Every word on the site, A–Z' },
      { route: 'translate', icon: '⇄', tint: '#4f46e5', name: 'Translate', desc: 'Spanish ⇄ English, words and texts' },
      { route: 'leaderboard', icon: '🏆', tint: '#ca8a04', name: 'Leaderboard', desc: 'This week’s top learners' },
    ],
  },
];

export const FEATURES = GROUPS.flatMap(g => g.items);

// The routes that have their own tab in the phone bottom bar; everything else lights up "More".
export const TAB_ROUTES = ['', 'course', 'flashcards', 'stories'];

export function featureTile(f, { compact = false } = {}) {
  return h('a', { class: `feature-tile${compact ? ' compact' : ''}`, href: `#/${f.route}`, style: `--tint:${f.tint}`, dataset: { route: f.route } },
    h('span', { class: 'feature-icon', 'aria-hidden': 'true' }, f.icon),
    h('span', { class: 'feature-text' },
      h('span', { class: 'feature-name' }, f.name),
      h('span', { class: 'feature-desc' }, f.desc)));
}

function sheetLink(href, icon, name, extra = {}) {
  return h('a', { class: 'sheet-link', href, ...extra },
    h('span', { class: 'sheet-link-icon', 'aria-hidden': 'true' }, icon), h('span', {}, name));
}

// Fills the <dialog id="more-sheet"> and wires the "More" tab.
export function initMenu() {
  const sheet = document.getElementById('more-sheet');
  const openBtn = document.getElementById('more-btn');
  if (!sheet || !openBtn) return;

  const themeBtn = h('button', { type: 'button', class: 'sheet-link', id: 'sheet-theme' },
    h('span', { class: 'sheet-link-icon', 'aria-hidden': 'true' }, '◐'), h('span', {}, 'Dark / light mode'));
  themeBtn.addEventListener('click', () => document.getElementById('theme-toggle')?.click());

  sheet.replaceChildren(
    h('div', { class: 'sheet-head' },
      h('span', { class: 'sheet-grip', 'aria-hidden': 'true' }),
      h('h2', { id: 'more-title' }, 'Everything in Hablalia'),
      h('button', { type: 'button', class: 'sheet-close', 'aria-label': 'Close menu', onclick: () => sheet.close() }, '✕')),
    h('div', { class: 'sheet-body' },
      GROUPS.map(g => h('section', { class: 'sheet-group' },
        h('h3', {}, g.title),
        h('div', { class: 'feature-grid' }, g.items.map(f => featureTile(f, { compact: true }))))),
      h('section', { class: 'sheet-group' },
        h('h3', {}, 'You'),
        h('div', { class: 'sheet-links' },
          sheetLink('#/account', '👤', 'Account & sync'),
          sheetLink('#/settings', '⚙', 'Settings'),
          themeBtn,
          sheetLink('#/privacy', '🔒', 'Privacy')))));

  openBtn.addEventListener('click', () => {
    if (sheet.open) sheet.close();
    else { sheet.showModal(); openBtn.setAttribute('aria-expanded', 'true'); }
  });
  sheet.addEventListener('close', () => openBtn.setAttribute('aria-expanded', 'false'));
  // Tapping the dimmed backdrop (outside the panel) closes it.
  sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  // Following a link closes it; the router then shows the page.
  sheet.addEventListener('click', e => { if (e.target.closest('a')) sheet.close(); });
  window.addEventListener('hashchange', () => { if (sheet.open) sheet.close(); });
}

// Marks the current page in the phone tab bar and the sheet.
export function markActive(name) {
  document.querySelectorAll('.tabbar a').forEach(a => {
    const on = a.dataset.route === name;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  document.getElementById('more-btn')?.classList.toggle('active', !TAB_ROUTES.includes(name));
  document.querySelectorAll('#more-sheet .feature-tile').forEach(a => a.classList.toggle('active', a.dataset.route === name));
}
