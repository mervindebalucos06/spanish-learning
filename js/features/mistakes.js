// My mistakes (#/mistakes): every question answered wrong in lessons, unit reviews, level tests,
// verb drills and theme quizzes. Practise them in sets of 10; one is removed after MASTER right answers in a row.
import { h, emptyState } from '../ui/dom.js';
import * as store from '../store.js';
import * as C from '../lib/course.js';
import { MASTER, pickForReview } from '../lib/mistakes.js';
import { makeItem } from './course/items.js';
import { today } from '../lib/dates.js';
import { isLimited } from '../access.js';
import { FREE_LIMITS } from '../lib/access.js';
import { upgradeCard } from '../ui/upgrade.js';

// Free plan: practice sets started today (record 'mistake-sets' = { date, n }).
const setsToday = () => { const r = store.getRecord('mistake-sets'); return r.date === today() ? r.n || 0 : 0; };
const countSet = () => store.setRecord('mistake-sets', { date: today(), n: setsToday() + 1 });
const setsLeft = () => (isLimited() ? Math.max(0, FREE_LIMITS.mistakeSetsPerDay - setsToday()) : Infinity);

const SET = 10;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function mount(root) {
  const body = h('div');
  root.append(
    h('div', { class: 'page-head' },
      h('h1', {}, 'My mistakes'),
      h('p', {}, `Questions you got wrong in lessons, reviews, tests, verb drills and theme quizzes. Get one right ${MASTER} times in a row and it leaves the list.`)),
    body);
  overview(body);
}

function overview(body) {
  const list = store.getMistakes();
  if (!list.length) {
    body.replaceChildren(emptyState('No mistakes to review 🎉',
      'When you answer a question wrong in a lesson, a review, a verb drill or a theme quiz, it will appear here so you can practise it again.',
      h('a', { class: 'btn primary', href: '#/course' }, 'Go to the course')));
    return;
  }
  const groups = new Map();
  for (const m of list) groups.set(m.from, [...(groups.get(m.from) || []), m]);

  body.replaceChildren(
    h('div', { class: 'card hero', style: 'margin-bottom:1rem' },
      h('div', {},
        h('div', { class: 'hero-label' }, 'To review'),
        h('div', { class: 'hero-value' }, list.length),
        h('div', { class: 'hero-unit' }, list.length === 1 ? 'question' : 'questions')),
      setsLeft() > 0
        ? h('button', { class: 'btn', type: 'button', onclick: () => practise(body) }, `Practise ${Math.min(SET, list.length)} now →`)
        : h('a', { class: 'btn', href: '#/pay' }, 'Unlock more sets')),
    setsLeft() === 0 && upgradeCard('You’ve done today’s free set 🎉',
      `Free learners get ${FREE_LIMITS.mistakeSetsPerDay} set of ${SET} a day. Come back tomorrow, or unlock unlimited practice.`),
    h('section', { class: 'card' },
      h('div', { class: 'row spread' },
        h('h2', { style: 'margin:0' }, 'Where they came from'),
        h('button', {
          class: 'btn ghost small', type: 'button',
          onclick: () => { if (confirm('Remove every question from My mistakes?')) { store.clearMistakes(); overview(body); } },
        }, 'Clear all')),
      h('ul', { class: 'list', style: 'margin-top:.5rem' }, [...groups].map(([from, ms]) => h('li', { class: 'list-item' },
        h('div', { class: 'list-main' },
          h('div', { class: 'es' }, from),
          h('div', { class: 'en' }, plural(ms.length, 'question'), ms.some(m => m.streak) ? ` · ${ms.filter(m => m.streak).length} almost mastered` : '')),
        ms[0].href && h('a', { class: 'btn ghost small', href: ms[0].href }, 'Go there'))))));
}

function practise(body) {
  if (setsLeft() <= 0) { overview(body); return; }
  if (isLimited()) countSet();
  const picked = pickForReview(store.getMistakes(), SET);
  const made = picked.map((m, i) => makeItem(m.item, i + 1));
  const submit = h('button', { class: 'btn primary', type: 'button' }, 'Check answers');
  const out = h('div');
  submit.addEventListener('click', () => {
    if (!made.every(m => m.answered()) && !confirm('Some questions are unanswered. Check anyway?')) return;
    const results = made.map((m, i) => { const r = C.grade(picked[i].item, m.response()); m.mark(r); return r; });
    const before = new Set(store.getMistakes().map(m => m.key));
    const after = new Set(store.logResults(picked.map((m, i) => [m, C.countsAsRight(results[i])])).map(m => m.key));
    const mastered = picked.filter(m => before.has(m.key) && !after.has(m.key)).length;
    const s = C.score(results);
    submit.hidden = true;
    out.replaceChildren(h('div', { class: `card empty stack dele-result${s.pct >= C.TEST_PASS ? ' good' : ''}`, style: 'margin-top:1rem' },
      h('h2', {}, `${s.right} / ${s.total}`),
      h('p', {}, mastered ? `¡Muy bien! ${plural(mastered, 'question')} mastered and removed from your list.` : 'Keep going: each question leaves the list after two right answers in a row.'),
      h('p', { class: 'small muted' }, `${plural(after.size, 'question')} left to review.`),
      h('div', { class: 'btn-row', style: 'justify-content:center' },
        after.size > 0 && setsLeft() > 0 && h('button', { class: 'btn primary', type: 'button', onclick: () => { practise(body); window.scrollTo(0, 0); } }, 'Another set'),
        h('button', { class: 'btn', type: 'button', onclick: () => { overview(body); window.scrollTo(0, 0); } }, 'Back to the list'))));
    out.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  body.replaceChildren(
    h('button', { class: 'btn ghost small', type: 'button', style: 'margin-bottom:.5rem', onclick: () => overview(body) }, '← My mistakes'),
    h('div', { class: 'card' },
      h('h2', {}, 'Practise your mistakes'),
      h('p', { class: 'small muted' }, 'Answer them all, then check. Accents are optional.'),
      h('ol', { class: 'dele-items' }, made.map(m => m.el)),
      h('div', { class: 'row', style: 'margin-top:1rem' }, submit)),
    out);
}

// Progress-page card.
export function mistakesCard() {
  const n = store.getMistakes().length;
  return h('div', { class: 'card row spread', style: 'margin-top:1rem' },
    h('div', {},
      h('h2', { style: 'margin:0' }, 'My mistakes'),
      h('div', { class: 'small muted' }, n ? `${plural(n, 'question')} you got wrong, ready to practise again.` : 'Nothing to review. Wrong answers will collect here.')),
    h('a', { class: `btn${n ? ' primary' : ''}`, href: '#/mistakes' }, n ? 'Practise →' : 'Open'));
}
