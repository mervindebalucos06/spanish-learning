// Learning roadmap (#/roadmap or #/roadmap/<level>): for each level, what you can do at the end,
// and the grammar, vocabulary and skills to learn, ticked off as you finish the lessons that teach them.
import { h, emptyState } from '../ui/dom.js';
import * as store from '../store.js';
import { loadCurriculum } from '../lib/content.js';
import * as C from '../lib/course.js';
import { ROADMAP, SECTIONS, roadmapFor, topicsOf, levelProgress, topicStatus, topicLesson } from '../lib/roadmap.js';
import { TENSES } from '../lib/conjugate.js';
import { THEMES } from '../../data/themes.js';
import { READINGS } from '../../data/readings.js';
import { STORIES } from '../../data/stories.js';

const href = level => `#/roadmap/${level.toLowerCase()}`;

export function mount(root, params) {
  let alive = true;
  const body = h('div', {}, h('p', { class: 'muted' }, 'Loading…'));
  root.append(body);
  loadCurriculum()
    .then(cur => { if (alive) { body.replaceChildren(); render(body, cur, params); } })
    .catch(e => { if (alive) body.replaceChildren(emptyState('Could not load the roadmap', String(e.message || e), h('a', { class: 'btn', href: '#/roadmap' }, 'Try again'))); });
  return () => { alive = false; };
}

// The level you are working on: the one with your next lesson, or the highest unlocked.
export function currentLevel(cur, p) {
  return C.nextLesson(cur, p)?.level.id || C.highestUnlocked(p);
}

// Progress-page card: topics learned at your level and the next few to learn.
export function roadmapCard() {
  const card = h('div', { class: 'card', style: 'margin-top:1rem' }, h('h2', {}, 'Roadmap'), h('p', { class: 'muted small' }, 'Loading…'));
  loadCurriculum().then(cur => card.replaceChildren(...roadmapSummary(cur, store.getCourse())), () => card.remove());
  return card;
}

export function roadmapSummary(cur, p) {
  const r = roadmapFor(currentLevel(cur, p));
  const prog = levelProgress(cur, p, r);
  const next = topicsOf(r).filter(t => !['done', 'soon'].includes(topicStatus(cur, p, t))).slice(0, 3);
  return [
    h('div', { class: 'row spread' },
      h('h2', { style: 'margin:0' }, `Roadmap · ${r.level} ${r.name}`),
      h('a', { class: 'btn ghost small', href: href(r.level) }, `${r.level} roadmap →`)),
    h('div', { style: 'margin:.75rem 0 .35rem' },
      h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': prog.total, 'aria-valuenow': prog.done },
        h('div', { style: `width:${prog.total ? (prog.done / prog.total) * 100 : 0}%` }))),
    h('div', { class: 'small muted' }, prog.total ? `${prog.done} / ${prog.total} topics learned` : `The ${r.level} lessons are coming soon`),
    next.length > 0 && h('div', { style: 'margin-top:.75rem' },
      h('div', { class: 'small muted', style: 'font-weight:700;margin-bottom:.35rem' }, 'Learn next'),
      h('ul', { class: 'lesson-list', style: 'margin:0' }, next.map(t => topicRow(cur, p, t, C.isUnlocked(p, r.level))))),
  ].filter(Boolean);
}

function render(root, cur, params) {
  const p = store.getCourse();
  const current = currentLevel(cur, p);
  const r = roadmapFor((params[0] || current).toUpperCase());
  if (!r) return root.append(emptyState('Level not found', null, h('a', { class: 'btn', href: '#/roadmap' }, 'Roadmap')));
  const level = C.levelOf(cur, r.level);
  const unlocked = C.isUnlocked(p, r.level);
  const prog = levelProgress(cur, p, r);

  root.append(
    h('div', { class: 'page-head' },
      h('h1', {}, 'Learning roadmap'),
      h('p', {}, 'Everything to learn at each level, from your first "hola" to mastery. Topics tick off as you finish the lessons that teach them.')),
    h('nav', { class: 'tabs scroll-tabs lesson-steps', 'aria-label': 'Levels' },
      ROADMAP.map(x => {
        const pr = levelProgress(cur, p, x);
        const done = pr.total > 0 && pr.done === pr.total;
        return h('a', { href: href(x.level), class: x === r ? 'active' : '', 'aria-current': x === r ? 'page' : null },
          `${done ? '✓ ' : ''}${x.level}`, x.level === current ? ' ●' : '');
      })),
    h('section', { class: 'card hero roadmap-hero', style: 'margin-bottom:1rem' },
      h('div', { class: 'row spread' },
        h('div', {},
          h('div', { class: 'hero-label' }, `${r.level} · ${r.name}`, r.level === current ? ' · you are here' : ''),
          h('div', { style: 'font-size:1.2rem;font-weight:800;margin:.25rem 0' }, r.goal)),
        h('span', { class: 'level-badge' }, r.level)),
      prog.total > 0
        ? h('div', { style: 'margin-top:.75rem' },
          h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': prog.total, 'aria-valuenow': prog.done },
            h('div', { style: `width:${prog.total ? (prog.done / prog.total) * 100 : 0}%` })),
          h('div', { class: 'small muted', style: 'margin-top:.35rem' }, `${prog.done} / ${prog.total} topics learned`, level.status === 'partial' ? ` · more ${r.level} lessons are on the way` : ''))
        : h('p', { class: 'small muted', style: 'margin:.6rem 0 0' }, `The ${r.level} lessons are still being written. Here is what the level covers, so you can plan ahead.`),
      !unlocked && level.status !== 'outline' && h('p', { class: 'small muted', style: 'margin:.6rem 0 0' },
        `🔒 ${r.level} is locked in the course. Pass the level test before it, or `, h('a', { href: '#/dele/placement' }, 'take the placement quiz'), '.')),
    h('section', { class: 'card', style: 'margin-bottom:1rem' },
      h('h2', {}, `By the end of ${r.level} you can…`),
      h('ul', { class: 'goal-list', style: 'margin-bottom:0' }, r.canDo.map(c => h('li', {}, c)))),
    ...SECTIONS.map(([id, title, icon]) => sectionCard(cur, p, r, unlocked, id, title, icon)),
    practiceCard(r, level),
  );
}

function sectionCard(cur, p, r, unlocked, id, title, icon) {
  const topics = r[id];
  const done = topics.filter(t => topicStatus(cur, p, t) === 'done').length;
  return h('section', { class: 'card', style: 'margin-bottom:1rem' },
    h('div', { class: 'row spread' },
      h('h2', { style: 'margin:0' }, h('span', { 'aria-hidden': 'true' }, icon, ' '), title),
      h('span', { class: 'chip' }, `${done} / ${topics.length}`)),
    h('ul', { class: 'lesson-list' }, topics.map(t => topicRow(cur, p, t, unlocked))));
}

function topicRow(cur, p, t, unlocked) {
  const status = topicStatus(cur, p, t);
  const found = topicLesson(cur, p, t);
  const where = found ? `Unit ${found.unitIndex + 1}` : '';
  const dot = { done: '✓', started: '½', todo: '', soon: '' }[status];
  const inner = [
    h('span', { class: `lesson-dot ${status}`, 'aria-hidden': 'true' }, dot),
    h('span', { class: 'list-main' }, h('span', { class: 'es' }, t.t), t.en && h('span', { class: 'en' }, t.en)),
    h('span', { class: `chip${status === 'done' ? ' primary' : ''}` }, status === 'soon' ? 'Coming soon' : where),
  ];
  const label = `${t.t}: ${{ done: 'learned', started: 'started', todo: 'not started', soon: 'coming soon' }[status]}`;
  return h('li', {}, status !== 'soon' && unlocked && found
    ? h('a', { class: 'lesson-link', href: `#/course/${found.level.id.toLowerCase()}/${found.lesson.id}`, 'aria-label': label, title: found.lesson.title }, inner)
    : h('div', { class: 'lesson-link disabled', 'aria-label': label }, inner));
}

function practiceCard(r, level) {
  const tenses = r.tenses.map(id => TENSES.find(t => t.id === id)).filter(Boolean);
  const themes = r.themes.map(id => THEMES.find(t => t.id === id)).filter(Boolean);
  const readings = r.readings.map(id => READINGS.find(x => x.id === id)).filter(Boolean);
  const links = (label, items) => items.length > 0 && h('div', { style: 'margin-top:.75rem' },
    h('div', { class: 'small muted', style: 'font-weight:700;margin-bottom:.35rem' }, label),
    h('div', { class: 'roadmap-links' }, items));
  return h('section', { class: 'card' },
    h('h2', {}, 'Practise this level'),
    h('div', { class: 'btn-row' },
      h('a', { class: 'btn primary', href: `#/course/${level.id.toLowerCase()}` }, `${r.level} lessons →`),
      h('a', { class: 'btn', href: `#/dele/${r.level}` }, `DELE ${r.level} practice`)),
    links('Verb tenses', tenses.map(t => h('a', { class: 'btn small', href: '#/verbs' }, t.name))),
    links('Vocabulary themes', themes.map(t => h('a', { class: 'btn small', href: `#/vocab/${t.id}` }, `${t.icon} ${t.name}`))),
    links('Stories to read and listen to', STORIES.filter(x => x.level === r.level).map(x => h('a', { class: 'btn small', href: `#/stories/${x.id}`, lang: 'es' }, `${x.pic} ${x.title}`))),
    links('Reading', readings.map(x => h('a', { class: 'btn small', href: `#/reading/${x.id}`, lang: 'es' }, x.title))));
}
