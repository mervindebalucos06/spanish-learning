// Full DELE mock exam: the four tests one after another, each against the official time.
// The clock never pauses: it is an absolute deadline saved in localStorage, so leaving or reloading
// the page doesn't stop it, and a test whose time ran out is handed in automatically.
// Reading and listening are marked automatically; writing and speaking are self-rated (or a score
// is entered). Result: points out of 100 by group, each group needing its minimum.
import { h, emptyState } from '../../ui/dom.js';
import * as store from '../../store.js';
import { levelConfig, scaleScore, examResult, totalMinutes } from '../../lib/dele.js';
import { itemOffsets, scoreTask } from '../../lib/dele-tasks.js';
import { loadSets, hasContent } from '../../../data/dele/index.js';
import { autoTask } from './auto-task.js';
import { countdown } from './timer.js';
import { clipPlayer, accentNotice, stopClips } from './clip-player.js';
import { writingRun } from './writing.js';
import { speakingRun } from './speaking.js';
import { fmtMinutes } from './overview.js';

const STATE = 'dele-mock';
const LAST = 'dele-mock-last';
const AUTO = ['reading', 'listening'];

export const getMockState = () => store.getRecord(STATE);
const putState = s => store.setRecord(STATE, s);

let cleanup = null;
const setCleanup = fn => { cleanup?.(); cleanup = fn; };

export function mount(body, level) {
  const cfg = levelConfig(level);
  if (!cfg.tests.every(t => hasContent(level, t.id))) {
    body.append(emptyState('Mock exam not available yet', `DELE ${level} needs practice content for all four tests first.`,
      h('a', { class: 'btn', href: `#/dele/${level}` }, 'Back to the overview')));
    return;
  }
  body.append(h('p', { class: 'muted' }, 'Loading…'));
  loadSets(level).then(sets => { render(body, level, cfg, sets); });
  return () => { cleanup?.(); cleanup = null; };
}

function render(body, level, cfg, sets) {
  cleanup?.(); cleanup = null;
  const st = getMockState();
  if (st.level && st.level !== level) return otherInProgress(body, st);
  if (!st.level) return intro(body, level, cfg, sets);
  const set = sets.find(s => s.id === st.setId) || sets[0];
  const again = () => render(body, level, cfg, sets);
  if (st.stage >= cfg.tests.length) return finalize(body, level, cfg, set, st);
  const test = cfg.tests[st.stage];
  if (st.phase === 'ready') return breakScreen(body, level, cfg, st, test, again);
  if (AUTO.includes(test.skill)) return autoStage(body, level, cfg, set, st, test, again);
  if (test.skill === 'writing') return writingStage(body, level, cfg, set, st, test, again);
  return speakingStage(body, level, cfg, set, st, test, again);
}

const advance = (st, patch = {}) => putState({ ...st, ...patch, stage: st.stage + 1, phase: 'ready', deadline: null, note: patch.note || null });

function abandon(onDone) {
  if (!confirm('Abandon this mock exam? Your answers so far will be discarded.')) return;
  const all = store.getRecord('dele-drafts');
  for (const k of Object.keys(all)) if (k.startsWith('mock:')) delete all[k];
  store.setRecord('dele-drafts', all);
  putState({});
  onDone();
}

function otherInProgress(body, st) {
  body.replaceChildren(h('div', { class: 'card stack' },
    h('h2', { style: 'margin:0' }, `A DELE ${st.level} mock exam is in progress`),
    h('p', { style: 'margin:0' }, 'Finish or abandon it before starting a mock at another level.'),
    h('a', { class: 'btn primary', href: `#/dele/${st.level}/mock` }, `Go to the ${st.level} mock`)));
}

function intro(body, level, cfg, sets) {
  const last = store.getDeleMocks().filter(m => m.level === level).at(-1);
  const prep = cfg.tests.reduce((n, t) => n + (t.prep || 0), 0);
  body.replaceChildren(
    h('a', { href: `#/dele/${level}`, class: 'btn ghost small', style: 'margin-bottom:.5rem' }, `← DELE ${level}`),
    h('div', { class: 'card stack' },
      h('h2', { style: 'margin:0' }, `DELE ${level} mock exam`),
      h('p', { style: 'margin:0' }, `All four tests in exam order, about ${fmtMinutes(totalMinutes(level))} in total${prep ? ` including ${prep} minutes of speaking preparation` : ''}.`),
      h('ol', { class: 'mock-plan' }, cfg.tests.map(t => h('li', {}, h('strong', {}, t.name), ` · ${t.minutes} min${t.prep ? ` + ${t.prep} min preparation` : ''} · ${t.points} points`))),
      h('ul', { class: 'small mock-rules' },
        h('li', {}, 'Each test\'s clock starts when you start it and doesn\'t pause. If you leave or reload the page it keeps running; when it runs out, your answers are handed in.'),
        h('li', {}, 'You can take a break between tests, as in the exam.'),
        h('li', {}, 'Each listening recording plays twice. Reading and listening are marked automatically.'),
        h('li', {}, 'Writing and speaking: rate yourself with the DELE criteria, or enter a score (for example, from a teacher).'),
        h('li', {}, 'Speaking recordings stay in the tab; if you reload during the speaking test, it starts again from task 1.')),
      h('p', { class: 'small muted', style: 'margin:0' }, `Pass: at least ${cfg.groups.map(g => `${g.min} of ${g.max} in ${g.name.toLowerCase()} (${g.tests.map(id => cfg.tests.find(t => t.id === id).name.split(' ')[0].toLowerCase()).join(' + ')})`).join(' and ')}.`),
      last && h('p', { class: 'small', style: 'margin:0' }, `Your last mock (${last.date}): ${last.total} / 100, ${last.pass ? 'pass' : 'not a pass yet'}. `,
        h('a', { href: '#', onclick: e => { e.preventDefault(); showResults(body, level, cfg, sets, store.getRecord(LAST)); } }, 'See the results')),
      h('button', { class: 'btn primary block', type: 'button', onclick: () => {
        putState({ level, setId: sets[0].id, stage: 0, phase: 'ready', answers: {}, scores: {}, started: Date.now() });
        render(body, level, cfg, sets);
      } }, 'Start the mock exam')));
}

function header(body, level, cfg, st, label, timerEl, onLeave) {
  return h('div', { class: 'dele-bar' },
    h('button', { class: 'btn ghost small', type: 'button', onclick: onLeave || (() => { location.hash = `#/dele/${level}`; }) }, '✕ Leave'),
    h('span', { class: 'small muted' }, `Mock ${level} · ${label}`), timerEl || h('span'));
}

function breakScreen(body, level, cfg, st, test, again) {
  const done = cfg.tests.slice(0, st.stage);
  body.replaceChildren(
    header(body, level, cfg, st, `${st.stage + 1} of ${cfg.tests.length}`),
    st.note ? h('div', { class: 'notice warn card small', role: 'status' }, st.note) : '',
    h('div', { class: 'card stack' },
      done.length ? h('p', { class: 'small muted', style: 'margin:0' }, `Done: ${done.map(t => t.name).join(', ')}.`) : '',
      h('h2', { style: 'margin:0' }, `${st.stage ? 'Next' : 'First'}: ${test.name}`),
      h('p', { style: 'margin:0', lang: 'es' }, test.es),
      h('p', { style: 'margin:0' }, test.prep
        ? `${test.tasks} tasks: ${test.prep} minutes of preparation, then about ${test.minutes} minutes speaking.`
        : `${test.tasks} tasks, ${test.minutes} minutes. The clock starts when you press Start and doesn't pause.`),
      h('button', { class: 'btn primary block', type: 'button', onclick: () => {
        putState({ ...st, phase: 'running', note: null, deadline: test.skill === 'speaking' ? null : Date.now() + test.minutes * 60000 });
        again();
      } }, `Start ${test.name.toLowerCase()}`),
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => abandon(again) }, 'Abandon this mock exam')));
  window.scrollTo(0, 0);
}

function autoStage(body, level, cfg, set, st, test, again) {
  const tasks = set.tests[test.id];
  const saved = st.answers[test.id] || tasks.map(() => []);
  const total = tasks.reduce((n, t) => n + t.items.length, 0);

  const submit = (note) => {
    const s = getMockState();
    const answers = s.answers[test.id] || saved;
    const correct = tasks.reduce((n, t, i) => n + scoreTask(t, answers[i] || []).correct, 0);
    advance(s, { scores: { ...s.scores, [test.id]: scaleScore(correct, total, test.points) }, note });
    again();
  };
  if (Date.now() >= st.deadline) { submit(`Time ran out for ${test.name.toLowerCase()} while you were away, so your answers were handed in.`); return; }

  const listening = test.skill === 'listening';
  const offs = itemOffsets(tasks);
  const player = clip => clipPlayer(clip, { label: 'Play' }).el;
  const count = h('span', { class: 'small muted dele-count' });
  const views = tasks.map((t, i) => autoTask(t, {
    start: offs[i], initial: saved[i] || [],
    media: listening && t.audio ? player(t.audio) : null,
    itemMedia: listening ? it => it.audio && player(it.audio) : null,
    onChange: () => {
      const s = getMockState();
      putState({ ...s, answers: { ...s.answers, [test.id]: views.map(v => [...v.answers]) } });
      updateCount();
    },
  }));
  function updateCount() { count.textContent = `${views.reduce((n, v) => n + v.answeredCount(), 0)} / ${total} answered`; }
  updateCount();
  const timer = countdown(st.deadline, { onEnd: () => setTimeout(() => submit(`Time is up: your ${test.name.toLowerCase()} answers were handed in.`)) });
  setCleanup(() => { timer.stop(); stopClips(); });
  const notice = h('div');
  if (listening) accentNotice(tasks).then(n => notice.replaceWith(n));

  body.replaceChildren(
    h('div', { class: 'dele-bar' },
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => { location.hash = `#/dele/${level}`; } }, '✕ Leave'),
      count, timer.el),
    h('p', { class: 'small muted' }, `Mock ${level} · ${test.name}. ${listening ? 'Each recording plays twice. ' : ''}Answers save as you go; results come at the end of the exam.`),
    ...(listening ? [notice] : []),
    ...views.map(v => v.el),
    h('button', { class: 'btn primary block', type: 'button', onclick: () => {
      const left = total - views.reduce((n, v) => n + v.answeredCount(), 0);
      if (!confirm(left ? `${left} question${left > 1 ? 's are' : ' is'} unanswered. Hand in anyway?` : `Hand in your ${test.name.toLowerCase()} answers?`)) return;
      timer.stop(); stopClips(); submit(null);
    } }, 'Hand in and continue'));
  window.scrollTo(0, 0);
}

function writingStage(body, level, cfg, set, st, test, again) {
  writingRun(body, level, test, set, null, {
    deadline: st.deadline,
    draftPrefix: 'mock:',
    submitted: st.phase === 'submitted' || Date.now() >= st.deadline,
    quitLabel: '✕ Leave',
    barLabel: `Mock ${level} · ${test.name.split(' ')[0]}`,
    onQuit: () => { location.hash = `#/dele/${level}`; },
    onDone: again,
    setCleanup,
    onSubmit: () => { const s = getMockState(); if (s.phase !== 'submitted') putState({ ...s, phase: 'submitted' }); },
    onScore: pts => { const s = getMockState(); advance(s, { scores: { ...s.scores, writing: pts } }); again(); },
  });
}

function speakingStage(body, level, cfg, set, st, test, again) {
  speakingRun(body, level, test, set, null, {
    quitLabel: '✕ Leave',
    onQuit: () => { location.hash = `#/dele/${level}`; },
    onDone: again,
    setCleanup,
    onScore: pts => { const s = getMockState(); advance(s, { scores: { ...s.scores, speaking: pts } }); again(); },
  });
}

function finalize(body, level, cfg, set, st) {
  const res = examResult(level, st.scores);
  const last = { level, setId: set.id, date: new Date().toISOString().slice(0, 10), scores: st.scores, answers: st.answers };
  store.addDeleMock({ level, setId: set.id, scores: st.scores, total: res.total, pass: res.pass,
    groups: res.groups.map(g => ({ id: g.id, score: g.score, max: g.max, min: g.min, pass: g.pass })) });
  for (const t of cfg.tests) store.addDeleAttempt({ level, test: t.id, mode: 'mock', score: st.scores[t.id] ?? 0, max: t.points });
  store.setRecord(LAST, last);
  putState({});
  loadSets(level).then(sets => showResults(body, level, cfg, sets, last));
}

function showResults(body, level, cfg, sets, last) {
  if (!last?.scores) { intro(body, level, cfg, sets); return; }
  const set = sets.find(s => s.id === last.setId) || sets[0];
  const res = examResult(level, last.scores);
  const testName = id => cfg.tests.find(t => t.id === id).name;
  body.replaceChildren(
    h('a', { href: `#/dele/${level}`, class: 'btn ghost small', style: 'margin-bottom:.5rem' }, `← DELE ${level}`),
    h('div', { class: `card stack mock-result ${res.pass ? 'pass' : 'fail'}`, role: 'status' },
      h('div', { class: 'small muted' }, `DELE ${level} mock · ${last.date}`),
      h('h2', { style: 'margin:0' }, `${res.total} / 100`),
      h('p', { class: 'mock-verdict', style: 'margin:0' }, res.pass ? '✓ Pass (APTO): both groups reached their minimum.' : '✗ Not a pass yet (NO APTO): every group needs its minimum.'),
      h('div', { class: 'mock-groups' }, res.groups.map(g => h('div', { class: `mock-group ${g.pass ? 'pass' : 'fail'}` },
        h('div', { class: 'mock-group-head' },
          h('strong', {}, g.name), h('span', {}, `${g.score} / ${g.max}`),
          h('span', { class: 'small' }, g.pass ? `✓ reached ${g.min}` : `✗ needs ${g.min}`)),
        h('div', { class: 'mock-bar', role: 'img', 'aria-label': `${g.score} of ${g.max}, minimum ${g.min}` },
          h('span', { class: 'mock-fill', style: `width:${(g.score / g.max) * 100}%` }),
          h('span', { class: 'mock-min', style: `left:${(g.min / g.max) * 100}%` })),
        h('ul', { class: 'mock-tests small' }, g.tests.map(id => h('li', {}, `${testName(id)}: `, h('strong', {}, `${last.scores[id] ?? 0}`), ` / ${cfg.tests.find(t => t.id === id).points}`))))))),
    h('h3', { style: 'margin:1.25rem 0 .5rem' }, 'Review your answers'),
    ...cfg.tests.filter(t => AUTO.includes(t.skill)).map(t => {
      const det = h('details', { class: 'card mock-review' }, h('summary', {}, `${t.name} · ${last.scores[t.id]} / ${t.points}`));
      det.addEventListener('toggle', () => {
        if (!det.open || det.dataset.built) return;
        det.dataset.built = '1';
        const tasks = set.tests[t.id];
        const offs = itemOffsets(tasks);
        tasks.forEach((task, i) => {
          const players = [];
          const p = clip => { const x = clipPlayer(clip, { label: 'Play' }); players.push(x); return x.el; };
          const v = autoTask(task, { start: offs[i], initial: last.answers?.[t.id]?.[i] || [],
            media: t.skill === 'listening' && task.audio ? p(task.audio) : null,
            itemMedia: t.skill === 'listening' ? it => it.audio && p(it.audio) : null });
          v.reveal(); players.forEach(x => x.reveal());
          det.append(v.el);
        });
      });
      return det;
    }),
    h('div', { class: 'btn-row', style: 'margin-top:1rem' },
      h('a', { class: 'btn', href: `#/dele/${level}` }, 'Back to the overview'),
      h('button', { class: 'btn primary', type: 'button', onclick: () => intro(body, level, cfg, sets) }, 'Another mock')));
  window.scrollTo(0, 0);
  setCleanup(() => stopClips());
}
