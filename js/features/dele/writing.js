// DELE writing practice: timed tasks with a live word count, then a self-check rubric.
import { h } from '../../ui/dom.js';
import * as store from '../../store.js';
import { rubricToPoints } from '../../lib/dele.js';
import { WRITING_CRITERIA, MAX_BAND, countWords, wordStatus } from '../../lib/dele-rubric.js';
import { countdown } from './timer.js';
import { clipPlayer, stopClips } from './clip-player.js';
import { rubricForm } from './rubric.js';

const DRAFTS = 'dele-drafts';
const draftKey = (level, setId, taskId) => `${level}/${setId}/${taskId}`;
const getDraft = key => store.getRecord(DRAFTS)[key] || { text: '', option: null };
function putDraft(key, d) {
  const all = store.getRecord(DRAFTS);
  if (d) all[key] = d; else delete all[key];
  store.setRecord(DRAFTS, all);
}

const STATUS_TEXT = { under: 'below the minimum', ok: 'within the range', over: 'over the maximum' };

export function writingMenu(body, level, cfg, set, start) {
  const tasks = set.tests.writing;
  const attempts = store.getDeleAttempts().filter(a => a.level === level && a.test === 'writing' && !a.task);
  const best = attempts.length ? Math.max(...attempts.map(a => a.score)) : null;
  body.append(
    h('div', { class: 'card stack' },
      h('h2', { style: 'margin:0' }, `DELE ${level} · ${cfg.name}`),
      h('p', { class: 'small muted', style: 'margin:0', lang: 'es' }, cfg.es, ` · ${set.title}`),
      h('p', { style: 'margin:0' }, `${tasks.length} tasks, ${cfg.minutes} minutes in the real exam. Write, watch the word count, then rate yourself with the DELE criteria and compare with a sample answer.`),
      best != null && h('p', { class: 'small', style: 'margin:0' }, `Your best self-rating: ${best} / ${cfg.points} points.`),
      h('button', { class: 'btn primary block', type: 'button', onclick: () => start(null) }, `Whole test with a ${cfg.minutes}-minute timer`)),
    h('h3', { style: 'margin:1.25rem 0 .5rem' }, 'Or practise one task'),
    h('ul', { class: 'list dele-tests' }, tasks.map((t, i) => h('li', { class: 'list-item card' },
      h('div', { class: 'list-main' },
        h('div', { class: 'es' }, t.title, ' ', h('span', { class: 'muted small' }, `· ${t.minWords}–${t.maxWords} words · about ${t.minutes} min`)),
        h('div', { class: 'small muted', lang: 'es' }, t.options ? t.options.map(o => o.title).join(' / ') : t.prompt.split('\n')[0])),
      h('div', { class: 'list-actions' },
        getDraft(draftKey(level, set.id, t.id)).text && h('span', { class: 'chip' }, 'Draft'),
        h('button', { class: 'btn small', type: 'button', onclick: () => start(i) }, 'Start'))))));
}

function taskView(level, set, t, num) {
  const key = draftKey(level, set.id, t.id);
  const draft = getDraft(key);
  let option = t.options ? (t.options.find(o => o.id === draft.option) || null) : t;
  let player = null;

  const brief = h('div', { class: 'writing-brief', lang: 'es' });
  const drawBrief = () => brief.replaceChildren(
    option && option !== t && h('p', { style: 'margin:.5rem 0 .25rem', class: 'writing-prompt' }, option.prompt),
    option && h('ul', { class: 'writing-points' }, option.points.map(p => h('li', {}, p))));

  const area = h('textarea', {
    class: 'writing-area', lang: 'es', rows: '10', spellcheck: 'false', autocorrect: 'off', autocapitalize: 'sentences',
    'aria-label': `Your text for ${t.title}`, placeholder: 'Escriba aquí su texto…',
  });
  area.value = draft.text;
  const counter = h('div', { class: 'word-count', 'aria-live': 'polite' });
  const update = () => {
    const n = countWords(area.value);
    const st = wordStatus(n, t.minWords, t.maxWords);
    counter.className = `word-count wc-${st}`;
    counter.textContent = `${n} words · ${t.minWords}–${t.maxWords} required · ${STATUS_TEXT[st]}`;
    putDraft(key, area.value || (t.options && option) ? { text: area.value, option: t.options ? option?.id || null : null } : null);
  };
  area.addEventListener('input', update);

  const chooser = t.options && h('div', { class: 'segmented writing-options', role: 'radiogroup', 'aria-label': 'Choose an option' },
    t.options.map(o => h('button', {
      type: 'button', role: 'radio', 'aria-checked': String(option === o), class: option === o ? 'active' : '',
      onclick: e => {
        option = o;
        for (const b of e.currentTarget.parentNode.children) { b.classList.remove('active'); b.setAttribute('aria-checked', 'false'); }
        e.currentTarget.classList.add('active'); e.currentTarget.setAttribute('aria-checked', 'true');
        drawBrief(); update();
      },
    }, o.title)));
  drawBrief();
  update();

  if (t.audio) player = clipPlayer(t.audio, { label: 'Play the message' });

  const el = h('section', { class: 'dele-task card' },
    h('h3', { style: 'margin:0 0 .35rem' }, t.title, h('span', { class: 'muted small' }, ` · ${t.minWords}–${t.maxWords} words`)),
    h('p', { class: 'writing-prompt', lang: 'es', style: 'margin:0 0 .5rem' }, t.prompt),
    player?.el, chooser, brief,
    h('label', { class: 'small muted', style: 'display:block;margin:.75rem 0 .3rem' }, 'Your text (spell-check is off, as in the exam)'),
    area, counter);

  return {
    el, task: t, key,
    words: () => countWords(area.value),
    text: () => area.value,
    option: () => option,
    lock() { area.readOnly = true; el.querySelectorAll('.writing-options button').forEach(b => { b.disabled = true; }); player?.reveal(); },
    clearDraft: () => putDraft(key, null),
  };
}

export function writingRun(body, level, cfg, set, taskIndex, { onQuit, onDone, setCleanup }) {
  const all = set.tests.writing;
  const tasks = taskIndex == null ? all : [all[taskIndex]];
  const views = tasks.map((t, i) => taskView(level, set, t, i));
  const minutes = taskIndex == null ? cfg.minutes : tasks[0].minutes;
  const timeUp = h('div', { class: 'notice warn card small', hidden: true, role: 'alert' }, 'Time is up. In the exam you would stop writing now; finish your sentence and go to the self-check.');
  const timer = countdown(Date.now() + minutes * 60000, { onEnd: () => { timeUp.hidden = false; } });
  setCleanup(() => { timer.stop(); stopClips(); });

  const finishBtn = h('button', { class: 'btn primary block', type: 'button', onclick: finish }, 'Finish and self-check');
  body.replaceChildren(
    h('div', { class: 'dele-bar' },
      h('button', { class: 'btn ghost small', type: 'button', onclick: onQuit }, '← Quit'),
      h('span', { class: 'small muted' }, 'Drafts save as you type'), timer.el),
    timeUp, ...views.map(v => v.el), finishBtn);
  window.scrollTo(0, 0);

  function finish() {
    const missing = views.find(v => v.task.options && !v.option());
    if (missing) { alert(`Choose an option for ${missing.task.title} first.`); return; }
    const empty = views.filter(v => !v.words()).length;
    if (empty && !confirm(`${empty === views.length ? 'You haven\'t written anything' : 'One task is empty'}. Self-check anyway?`)) return;
    timer.stop(); stopClips(); timeUp.hidden = true;
    views.forEach(v => v.lock());

    const rubrics = views.map(v => {
      const n = v.words(), st = wordStatus(n, v.task.minWords, v.task.maxWords);
      const r = rubricForm(WRITING_CRITERIA, { title: `Self-check · ${v.task.title}`, onChange: refresh });
      const model = v.option().model;
      v.el.append(h('div', { class: 'selfcheck' },
        st !== 'ok' && h('div', { class: 'notice warn small', role: 'note' },
          `Your text has ${n} words (${STATUS_TEXT[st]} of ${v.task.minWords}–${v.task.maxWords}). `,
          st === 'under' ? 'Examiners mark short texts down in Task completion, and in Range because there is less to judge.' : 'Long texts are not rejected, but staying in range is part of the task.'),
        h('details', { class: 'model-answer' },
          h('summary', {}, 'Sample answer'),
          h('div', { class: 'dele-text', lang: 'es' }, model.split(/\n{2,}/).map(p => h('p', {}, p.split('\n').flatMap((l, i) => (i ? [h('br'), l] : [l]))))),
          h('p', { class: 'small muted', style: 'margin:.4rem 0 0' }, `${countWords(model)} words. One possible answer, not the only right one.`)),
        h('p', { class: 'small muted' }, 'Read your text again with the points in the task. Choose the band that describes it best for each criterion.'),
        r.el));
      return r;
    });

    const scoreBox = h('div', { class: 'card stack dele-result', role: 'status' });
    const saveBtn = h('button', { class: 'btn primary block', type: 'button', disabled: true, onclick: save }, 'Save my score');
    finishBtn.replaceWith(scoreBox, saveBtn);
    refresh();
    views[0].el.querySelector('.selfcheck').scrollIntoView({ block: 'start', behavior: 'smooth' });

    function bands() { return rubrics.flatMap(r => r.bands()); }
    function refresh() {
      const done = rubrics.every(r => r.complete());
      const rated = bands().filter(b => b != null);
      const pts = rubricToPoints(bands().map(b => b ?? 0), cfg.points, MAX_BAND);
      scoreBox.replaceChildren(
        h('h2', { style: 'margin:0' }, done ? `${pts} / ${cfg.points} points` : `${rated.length} of ${bands().length} criteria rated`),
        h('p', { class: 'small muted', style: 'margin:0' }, done
          ? (taskIndex == null ? 'Self-rated score for the whole writing test.' : `Self-rating for this task, scaled to the ${cfg.points}-point test.`) + ' You need about 15 of 25 to be on track for Group 1.'
          : 'Rate every criterion to see your score.'));
      saveBtn.disabled = !done;
    }
    function save() {
      const b = bands();
      const pts = rubricToPoints(b, cfg.points, MAX_BAND);
      if (taskIndex == null) store.addDeleAttempt({ level, test: 'writing', mode: 'practice', score: pts, max: cfg.points });
      else store.addDeleAttempt({ level, test: 'writing', mode: 'practice', task: tasks[0].id, score: b.reduce((a, x) => a + x, 0), max: b.length * MAX_BAND });
      views.forEach(v => v.clearDraft());
      saveBtn.replaceWith(h('div', { class: 'btn-row' },
        h('span', { class: 'small', role: 'status' }, '✓ Saved.'),
        h('button', { class: 'btn', type: 'button', onclick: onDone }, 'Back to tasks')));
    }
  }
}
