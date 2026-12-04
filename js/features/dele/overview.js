import { h, segmented } from '../../ui/dom.js';
import * as store from '../../store.js';
import { DELE_CONFIG, DELE_LEVELS, SOURCES } from '../../../data/dele-config.js';
import { hasContent } from '../../../data/dele/index.js';
import { totalMinutes } from '../../lib/dele.js';

export const fmtMinutes = m => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`);
const fmtPoints = p => (Number.isInteger(p) ? String(p) : p.toFixed(2).replace(/0$/, ''));

export function mount(body, levelParam) {
  const settings = store.getSettings();
  let level = levelParam || settings.deleLevel;
  if (levelParam && levelParam !== settings.deleLevel) store.updateSettings({ deleLevel: levelParam });
  const panel = h('div');

  const placement = store.getRecord('dele-placement');
  const placementCard = h('div', { class: 'card row spread', style: 'margin-bottom:1rem; gap:.75rem' },
    h('div', {},
      h('strong', {}, placement.level ? `Placement quiz: ${placement.level}` : 'Not sure which level to aim for?'),
      h('div', { class: 'small muted' }, placement.level
        ? `Taken ${placement.date}. Retake it any time.`
        : '25 quick questions from A1 to C1 suggest a level.')),
    h('a', { class: `btn ${placement.level ? '' : 'primary'}`, href: '#/dele/placement' }, placement.level ? 'Retake' : 'Take the quiz'));

  body.append(
    placementCard,
    h('div', { class: 'option-row', style: 'margin-bottom:1rem' },
      h('span', { class: 'option-label' }, 'Level'),
      segmented('DELE level', DELE_LEVELS.map(l => [l, l]), level, v => {
        level = v;
        store.updateSettings({ deleLevel: v });
        history.replaceState(null, '', '#/dele/' + v);
        draw();
      })),
    panel,
    h('details', { class: 'card small', style: 'margin-top:1rem' },
      h('summary', {}, 'Where these figures come from'),
      h('p', {}, 'Timings, tasks and pass marks are kept in one file, ', h('code', {}, 'data/dele-config.js'),
        '. In December 2026 the official exam site was under maintenance, so they were taken from Instituto Cervantes centre pages and official models. Figures marked ⚠ disagreed between sources: check the official exam guide before your exam.'),
      h('ul', {}, SOURCES.map(([label, url]) => h('li', {}, h('a', { href: url, target: '_blank', rel: 'noopener' }, label))))));

  function draw() {
    const cfg = DELE_CONFIG[level];
    const ready = hasContent(level);
    const mockReady = cfg.tests.every(t => hasContent(level, t.id));
    const prep = cfg.tests.reduce((s, t) => s + (t.prep || 0), 0);
    const nameOf = id => cfg.tests.find(t => t.id === id).name.replace(/ comprehension| expression and interaction/g, '');

    panel.replaceChildren(
      h('div', { class: 'card stack' },
        h('div', { class: 'row spread' },
          h('h2', { style: 'margin:0' }, `DELE ${level} `, h('span', { class: 'muted', lang: 'es' }, `· ${cfg.name}`)),
          h('span', { class: `chip ${ready ? 'primary' : ''}` }, mockReady ? 'Practice content ready' : ready ? 'Some content ready' : 'Content coming soon')),
        h('p', { style: 'margin:0' }, cfg.description),
        h('p', { class: 'small muted', style: 'margin:0' },
          `${cfg.tests.length} tests · ${fmtMinutes(totalMinutes(level))} in total`, prep ? ` (including ${prep} min preparation for the oral test)` : '', '.')),

      h('ul', { class: 'list dele-tests', style: 'margin-top:1rem' }, cfg.tests.map((t, i) => h('li', { class: 'list-item card' },
        h('div', { class: 'list-main' },
          h('div', { class: 'small muted' }, `Test ${i + 1}`),
          h('div', { class: 'es' }, t.name),
          h('div', { class: 'small muted', lang: 'es' }, t.es),
          h('div', { class: 'row', style: 'margin-top:.35rem; gap:.35rem' },
            h('span', { class: 'chip' }, t.prep ? `${t.minutes} min + ${t.prep} min prep` : `${t.minutes} min`),
            h('span', { class: 'chip' }, `${t.tasks} tasks${t.items ? ` · ${t.items} questions` : ''}`),
            h('span', { class: 'chip' }, `${fmtPoints(t.points)} points`),
            t.verify && h('span', { class: 'chip warn-chip', title: t.note || 'Not confirmed by an official source' }, '⚠ check')),
          t.verify && t.note && h('div', { class: 'small muted' }, '⚠ ', t.note)),
        h('div', { class: 'list-actions' },
          hasContent(level, t.id)
            ? h('a', { class: 'btn small', href: `#/dele/${level}/${t.id}` }, 'Practise')
            : h('span', { class: 'small muted' }, 'Soon'))))),

      h('div', { class: 'card stack', style: 'margin-top:1rem' },
        h('h3', { style: 'margin:0' }, 'How it is scored'),
        h('p', { style: 'margin:0' }, `The exam is out of ${Math.round(cfg.groups.reduce((s, g) => s + g.max, 0))} points. To pass, you need:`),
        h('ul', { style: 'margin:0' }, cfg.groups.map(g => h('li', {},
          h('strong', {}, `${g.name}: `), `at least ${g.min} of ${fmtPoints(g.max)}`,
          ` (${g.tests.map(nameOf).join(' + ')})`))),
        mockReady
          ? h('a', { class: 'btn primary block', href: `#/dele/${level}/mock` }, store.getRecord('dele-mock').level === level
            ? 'Resume your mock exam (the clock is running)'
            : `Start a ${fmtMinutes(totalMinutes(level))} mock exam`)
          : h('p', { class: 'small muted', style: 'margin:0' }, ready
            ? 'The mock exam opens once every test has practice content.'
            : `Practice content for ${level} will be added later; the structure above is ready for it.`)));
  }
  draw();
}
