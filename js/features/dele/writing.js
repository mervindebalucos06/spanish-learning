// DELE writing practice: timed tasks with a live word count, then a self-check rubric.
import { h } from '../../ui/dom.js';
import * as store from '../../store.js';
import { rubricToPoints } from '../../lib/dele.js';
import { WRITING_CRITERIA, MAX_BAND, countWords, wordStatus } from '../../lib/dele-rubric.js';
import { countdown } from './timer.js';
import { clipPlayer, stopClips } from './clip-player.js';
import { rubricForm, manualScore } from './rubric.js';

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
  const tasks = set.tests[cfg.id];
  const attempts = store.getDeleAttempts().filter(a => a.level === level && a.test === cfg.id && !a.task);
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

// Source texts for integrated tasks (C1, C2): read before writing.
export function sourceTexts(texts) {
  return texts?.length ? h('div', { class: 'dele-texts' }, texts.map(x => h('article', { class: 'dele-text', lang: 'es' },
    x.title && h('h4', {}, x.title), x.body.split(/\n{2,}/).map(p => h('p', {}, p))))) : null;
}

function taskView(level, set, t, prefix = '') {
  const key = prefix + draftKey(level, set.id, t.id);
  const draft = getDraft(key);
  let option = t.options ? (t.options.find(o => o.id === draft.option) || null) : t;
  let player = null;

  const brief = h('div', { class: 'writing-brief', lang: 'es' });
  const drawBrief = () => brief.replaceChildren(h('div', {},
    option && option !== t && h('p', { style: 'margin:.5rem 0 .25rem', class: 'writing-prompt' }, option.prompt),
    option && h('ul', { class: 'writing-points' }, option.points.map(p => h('li', {}, p)))));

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

  if (t.audio) player = clipPlayer(t.audio, { label: t.audioLabel || 'Play the message' });

  const el = h('section', { class: 'dele-task card' },
    h('h3', { style: 'margin:0 0 .35rem' }, t.title, h('span', { class: 'muted small' }, ` · ${t.minWords}–${t.maxWords} words`)),
    h('p', { class: 'writing-prompt', lang: 'es', style: 'margin:0 0 .5rem' }, t.prompt),
    sourceTexts(t.texts), player?.el, chooser, brief,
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

/**
 * Practice runs save attempts. The mock exam passes deadline (shared clock), draftPrefix, onScore(points)
 * (instead of saving), onSubmit() when the texts are handed in, and submitted=true to reopen the self-check.
 */
export function writingRun(body, level, cfg, set, taskIndex, { onQuit, onDone, setCleanup, deadline, draftPrefix = '', onScore, onSubmit, submitted = false, quitLabel = '← Quit', barLabel = 'Drafts save as you type' }) {
  const all = set.tests[cfg.id];
  const tasks = taskIndex == null ? all : [all[taskIndex]];
  const views = tasks.map(t => taskView(level, set, t, draftPrefix));
  const minutes = taskIndex == null ? cfg.minutes : tasks[0].minutes;
  const timeUp = h('div', { class: 'notice warn card small', hidden: true, role: 'alert' }, 'Time is up. In the exam you would stop writing now; finish your sentence and go to the self-check.');
  const timer = countdown(deadline ?? Date.now() + minutes * 60000, { onEnd: () => setTimeout(() => { if (onScore) finish(true); else timeUp.hidden = false; }) });
  setCleanup(() => { timer.stop(); stopClips(); });

  let finished = false;
  const finishBtn = h('button', { class: 'btn primary block', type: 'button', onclick: () => finish() }, onScore ? 'Hand in and self-check' : 'Finish and self-check');
  body.replaceChildren(
    h('div', { class: 'dele-bar' },
      h('button', { class: 'btn ghost small', type: 'button', onclick: onQuit }, quitLabel),
      h('span', { class: 'small muted' }, barLabel), timer.el),
    timeUp, ...views.map(v => v.el), finishBtn);
  window.scrollTo(0, 0);

  if (submitted) finish(true);

  function finish(forced = false) {
    if (finished) return;
    const missing = views.find(v => v.task.options && !v.option());
    if (missing && !forced) { alert(`Choose an option for ${missing.task.title} first.`); return; }
    const empty = views.filter(v => !v.words()).length;
    if (empty && !forced && !confirm(`${empty === views.length ? 'You haven\'t written anything' : 'One task is empty'}. Self-check anyway?`)) return;
    finished = true;
    timer.stop(); stopClips(); timeUp.hidden = true;
    onSubmit?.();
    views.forEach(v => v.lock());

    const rubrics = views.map(v => {
      const n = v.words(), st = wordStatus(n, v.task.minWords, v.task.maxWords);
      const r = rubricForm(WRITING_CRITERIA, { title: `Self-check · ${v.task.title}`, onChange: refresh });
      const models = v.option() ? [v.option()] : v.task.options;
      v.el.append(h('div', { class: 'selfcheck' },
        st !== 'ok' && h('div', { class: 'notice warn small', role: 'note' },
          `Your text has ${n} words (${STATUS_TEXT[st]} of ${v.task.minWords}–${v.task.maxWords}). `,
          st === 'under' ? 'Examiners mark short texts down in Task completion, and in Range because there is less to judge.' : 'Long texts are not rejected, but staying in range is part of the task.'),
        !v.option() && h('div', { class: 'notice warn small', role: 'note' }, 'No option was chosen, so this task counts as not done.'),
        models.map(o => h('details', { class: 'model-answer' },
          h('summary', {}, models.length > 1 ? `Sample answer · ${o.title}` : 'Sample answer'),
          h('div', { class: 'dele-text', lang: 'es' }, o.model.split(/\n{2,}/).map(p => h('p', {}, p.split('\n').flatMap((l, i) => (i ? [h('br'), l] : [l]))))),
          h('p', { class: 'small muted', style: 'margin:.4rem 0 0' }, `${countWords(o.model)} words. One possible answer, not the only right one.`))),
        h('p', { class: 'small muted' }, 'Read your text again with the points in the task. Choose the band that describes it best for each criterion.'),
        r.el));
      return r;
    });

    const scoreBox = h('div', { class: 'card stack dele-result', role: 'status' });
    const saveBtn = h('button', { class: 'btn primary block', type: 'button', disabled: true, onclick: save }, onScore ? 'Use my rating and continue' : 'Save my score');
    finishBtn.replaceWith(scoreBox, saveBtn, ...(onScore ? [manualScore(cfg.points, v => { views.forEach(x => x.clearDraft()); onScore(v); })] : []));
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
          ? (taskIndex == null ? 'Self-rated score for the whole writing test.' : `Self-rating for this task, scaled to the ${cfg.points}-point test.`) + ` You need about ${Math.round(cfg.points * 0.6)} of ${cfg.points} to be on track.`
          : 'Rate every criterion to see your score.'));
      saveBtn.disabled = !done;
    }
    function save() {
      const b = bands();
      const pts = rubricToPoints(b, cfg.points, MAX_BAND);
      if (onScore) { views.forEach(v => v.clearDraft()); onScore(pts); return; }
      if (taskIndex == null) store.addDeleAttempt({ level, test: cfg.id, mode: 'practice', score: pts, max: cfg.points });
      else store.addDeleAttempt({ level, test: cfg.id, mode: 'practice', task: tasks[0].id, score: b.reduce((a, x) => a + x, 0), max: b.length * MAX_BAND });
      views.forEach(v => v.clearDraft());
      saveBtn.replaceWith(h('div', { class: 'btn-row' },
        h('span', { class: 'small', role: 'status' }, '✓ Saved.'),
        h('button', { class: 'btn', type: 'button', onclick: onDone }, 'Back to tasks')));
    }
  }
}
