// Practise one DELE test: the whole test against the official time, or a single task.
import { h, emptyState } from '../../ui/dom.js';
import * as store from '../../store.js';
import { testConfig, scaleScore } from '../../lib/dele.js';
import { itemOffsets } from '../../lib/dele-tasks.js';
import { loadSets, hasContent } from '../../../data/dele/index.js';
import { autoTask } from './auto-task.js';
import { countdown, stopwatch } from './timer.js';
import { clipPlayer, accentNotice, stopClips } from './clip-player.js';
import { writingMenu, writingRun } from './writing.js';
import { speakingMenu, speakingRun } from './speaking.js';

const AUTO = ['reading', 'listening'];
let cleanup = null;

export function mount(body, level, testId) {
  const cfg = testConfig(level, testId);
  const back = h('a', { href: `#/dele/${level}`, class: 'btn ghost small', style: 'margin-bottom:.5rem' }, `← DELE ${level}`);
  if (!cfg) { body.append(back, emptyState('Test not found')); return; }
  if (!hasContent(level, testId)) {
    body.append(back, emptyState('Content coming soon', `Practice for DELE ${level} · ${cfg.name} hasn't been written yet.`));
    return;
  }
  body.append(back, h('p', { class: 'muted' }, 'Loading…'));
  loadSets(level).then(sets => {
    const set = sets.find(s => s.tests[testId]);
    body.replaceChildren(back);
    const again = () => { cleanup?.(); cleanup = null; body.replaceChildren(); mount(body, level, testId); };
    if (AUTO.includes(cfg.skill)) menu(body, level, cfg, set);
    else if (cfg.skill === 'writing') writingMenu(body, level, cfg, set, i => writingRun(body, level, cfg, set, i, {
      onQuit: again, onDone: again, setCleanup: fn => { cleanup?.(); cleanup = fn; },
    }));
    else if (cfg.skill === 'speaking') speakingMenu(body, level, cfg, set, i => speakingRun(body, level, cfg, set, i, {
      onQuit: again, onDone: again, setCleanup: fn => { cleanup?.(); cleanup = fn; },
    }));
    else body.append(emptyState('Coming soon', 'This test type is being built.'));
  });
  return () => { cleanup?.(); cleanup = null; };
}

function menu(body, level, cfg, set) {
  const tasks = set.tests[cfg.id];
  const items = tasks.reduce((n, t) => n + t.items.length, 0);
  const attempts = store.getDeleAttempts().filter(a => a.level === level && a.test === cfg.id && !a.task && a.mode === 'practice');
  const best = attempts.length ? Math.max(...attempts.map(a => a.score)) : null;

  body.append(
    h('div', { class: 'card stack' },
      h('h2', { style: 'margin:0' }, `DELE ${level} · ${cfg.name}`),
      h('p', { class: 'small muted', style: 'margin:0', lang: 'es' }, cfg.es, ` · ${set.title}`),
      h('p', { style: 'margin:0' }, `${tasks.length} tasks, ${items} questions, ${cfg.minutes} minutes in the real exam.`),
      best != null && h('p', { class: 'small', style: 'margin:0' }, `Your best: ${best} / ${cfg.points} points (${attempts.length} attempt${attempts.length > 1 ? 's' : ''}).`),
      h('button', { class: 'btn primary block', type: 'button', onclick: () => run(body, level, cfg, set, null) }, `Whole test with a ${cfg.minutes}-minute timer`)),
    h('h3', { style: 'margin:1.25rem 0 .5rem' }, 'Or practise one task'),
    h('ul', { class: 'list dele-tests' }, tasks.map((t, i) => h('li', { class: 'list-item card' },
      h('div', { class: 'list-main' },
        h('div', { class: 'es' }, t.title, ' ', h('span', { class: 'muted small' }, `· ${t.items.length} questions`)),
        h('div', { class: 'small muted', lang: 'es' }, t.instructions)),
      h('div', { class: 'list-actions' },
        h('button', { class: 'btn small', type: 'button', onclick: () => run(body, level, cfg, set, i) }, 'Start'))))));
}

function run(body, level, cfg, set, taskIndex) {
  cleanup?.();
  const all = set.tests[cfg.id];
  const offsets = itemOffsets(all);
  const chosen = taskIndex == null ? all.map((t, i) => [t, offsets[i]]) : [[all[taskIndex], offsets[taskIndex]]];
  const listening = cfg.skill === 'listening';
  const players = [];
  const player = (clip, label) => { const p = clipPlayer(clip, { label }); players.push(p); return p.el; };
  const views = chosen.map(([t, start]) => autoTask(t, {
    start, onChange: updateCount,
    media: listening && t.audio ? player(t.audio, 'Play recording') : null,
    itemMedia: listening ? it => it.audio && player(it.audio, 'Play') : null,
  }));
  const notice = h('div');
  if (listening) accentNotice(chosen.map(([t]) => t)).then(n => notice.replaceWith(n));
  const total = chosen.reduce((n, [t]) => n + t.items.length, 0);

  const whole = taskIndex == null;
  const timer = whole
    ? countdown(Date.now() + cfg.minutes * 60000, { onEnd: () => { timeUp.hidden = false; } })
    : stopwatch();
  const timeUp = h('div', { class: 'notice warn card small', hidden: true, role: 'alert' }, 'Time is up. In the real exam your answer sheet would be collected now; you can still finish here.');
  const count = h('span', { class: 'small muted dele-count', 'aria-live': 'polite' });
  const finishBtn = h('button', { class: 'btn primary block', type: 'button', onclick: finish }, 'Finish and check');
  function updateCount() { count.textContent = `${views.reduce((n, v) => n + v.answeredCount(), 0)} / ${total} answered`; }
  updateCount();

  body.replaceChildren(
    h('div', { class: 'dele-bar' },
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => { cleanup?.(); body.replaceChildren(); mount(body, level, cfg.id); } }, '← Quit'),
      count, timer.el),
    timeUp,
    ...(listening ? [notice, h('p', { class: 'small muted' }, 'As in the exam, each recording plays twice. Read the questions first. Transcripts appear after you check your answers.')] : []),
    ...views.map(v => v.el),
    finishBtn);
  window.scrollTo(0, 0);
  cleanup = () => { timer.stop(); stopClips(); };

  function finish() {
    const unanswered = total - views.reduce((n, v) => n + v.answeredCount(), 0);
    if (unanswered && !confirm(`${unanswered} question${unanswered > 1 ? 's are' : ' is'} unanswered. Check anyway?`)) return;
    timer.stop();
    stopClips();
    players.forEach(p => p.reveal());
    const correct = views.reduce((n, v) => n + v.reveal().correct, 0);
    const points = scaleScore(correct, total, cfg.points);
    if (whole) store.addDeleAttempt({ level, test: cfg.id, mode: 'practice', score: points, max: cfg.points });
    else store.addDeleAttempt({ level, test: cfg.id, mode: 'practice', task: chosen[0][0].id, score: correct, max: total });

    const pct = Math.round((correct / total) * 100);
    const summary = h('div', { class: `card stack dele-result ${pct >= 60 ? 'good' : ''}`, role: 'status' },
      h('h2', { style: 'margin:0' }, `${correct} / ${total} correct`),
      whole && h('p', { style: 'margin:0' }, `That is ${points} of ${cfg.points} points for this test.`),
      h('p', { class: 'small muted', style: 'margin:0' }, pct >= 60
        ? 'At or above 60%, the share you need on average to pass a group.'
        : 'Below 60%: groups need 30 of 50 points, so aim for at least 60% in each test.'),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', type: 'button', onclick: () => { body.replaceChildren(); mount(body, level, cfg.id); } }, 'Back to tasks'),
        h('button', { class: 'btn primary', type: 'button', onclick: () => run(body, level, cfg, set, taskIndex) }, 'Try again')));
    finishBtn.replaceWith(h('p', { class: 'small muted' }, 'Your answers are marked above. Scroll up to review them.'));
    body.firstElementChild.after(summary);
    timeUp.hidden = true;
    window.scrollTo(0, 0);
  }
}
