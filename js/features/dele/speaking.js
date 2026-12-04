// DELE speaking practice: preparation timer, speaking timer with a recording to play back,
// examiner questions read aloud, then a self-check rubric.
import { h } from '../../ui/dom.js';
import * as store from '../../store.js';
import { rubricToPoints } from '../../lib/dele.js';
import { SPEAKING_CRITERIA, MAX_BAND } from '../../lib/dele-rubric.js';
import { speakAs, stopSpeaking, ttsSupported } from '../../ui/speech.js';
import { countdown, fmtClock } from './timer.js';
import { rubricForm, manualScore } from './rubric.js';
import { recSupported, startRecording, micError } from './recorder.js';
import { sourceTexts } from './writing.js';

const TASK_CRIT = SPEAKING_CRITERIA.find(c => c.id === 'task');
const OTHER_CRIT = SPEAKING_CRITERIA.filter(c => c.id !== 'task');

export function speakingMenu(body, level, cfg, set, start) {
  const tasks = set.tests[cfg.id];
  const attempts = store.getDeleAttempts().filter(a => a.level === level && a.test === cfg.id && !a.task);
  const best = attempts.length ? Math.max(...attempts.map(a => a.score)) : null;
  body.append(
    h('div', { class: 'card stack' },
      h('h2', { style: 'margin:0' }, `DELE ${level} · ${cfg.name}`),
      h('p', { class: 'small muted', style: 'margin:0', lang: 'es' }, cfg.es, ` · ${set.title}`),
      h('p', { style: 'margin:0' }, `${tasks.length} tasks: ${cfg.prep} minutes of preparation, then about ${cfg.minutes} minutes speaking with the examiner. Record yourself, listen back, and rate yourself with the DELE criteria.`),
      h('p', { class: 'small muted', style: 'margin:0' }, recSupported()
        ? 'Recordings stay in this browser tab: nothing is uploaded or saved.'
        : 'This browser can\'t record audio, but you can still practise with the timers and examiner questions.'),
      best != null && h('p', { class: 'small', style: 'margin:0' }, `Your best self-rating: ${best} / ${cfg.points} points.`),
      h('button', { class: 'btn primary block', type: 'button', onclick: () => start(null) }, 'Whole test, task by task')),
    h('h3', { style: 'margin:1.25rem 0 .5rem' }, 'Or practise one task'),
    h('ul', { class: 'list dele-tests' }, tasks.map((t, i) => h('li', { class: 'list-item card' },
      h('div', { class: 'list-main' },
        h('div', { class: 'es' }, t.title),
        h('div', { class: 'small muted' }, `${t.prep ? `${t.prep} min preparation · ` : ''}${t.speak} min speaking${t.examiner ? ' · examiner questions' : ''}${t.scene ? ' · photo' : ''}`)),
      h('div', { class: 'list-actions' },
        h('button', { class: 'btn small', type: 'button', onclick: () => start(i) }, 'Start'))))));
}

function taskBrief(t) {
  return [
    h('p', { class: 'writing-prompt', lang: 'es', style: 'margin:0 0 .4rem' }, t.prompt),
    sourceTexts(t.texts),
    t.scene && h('div', { class: 'scene' },
      h('div', { class: 'small muted' }, '📷 The photo shows (described in English, so the Spanish words are yours to find):'),
      h('p', { style: 'margin:.3rem 0 0' }, t.scene)),
    h('ul', { class: 'writing-points', lang: 'es' }, t.points.map(p => h('li', {}, p))),
  ];
}

// The mock exam passes onScore(points) instead of saving, and its own quit label.
export function speakingRun(body, level, cfg, set, taskIndex, { onQuit, onDone, setCleanup, onScore, quitLabel = '← Quit' }) {
  const all = set.tests[cfg.id];
  const tasks = taskIndex == null ? all : [all[taskIndex]];
  const results = tasks.map(() => ({ url: null, seconds: 0, done: false }));
  const notes = tasks.map(() => '');
  let timer = null, recording = null, startedAt = 0;

  const stopAll = () => { timer?.stop(); timer = null; recording?.cancel(); recording = null; stopSpeaking(); };
  setCleanup(() => { stopAll(); results.forEach(r => r.url && URL.revokeObjectURL(r.url)); });

  const bar = (label, timerEl) => h('div', { class: 'dele-bar' },
    h('button', { class: 'btn ghost small', type: 'button', onclick: onQuit }, quitLabel),
    h('span', { class: 'small muted' }, label), timerEl || h('span'));

  function show(i) {
    if (tasks[i].prep) prep(i); else speak(i);
    window.scrollTo(0, 0);
  }

  function prep(i) {
    stopAll();
    const t = tasks[i];
    const area = h('textarea', { class: 'writing-area', rows: '6', lang: 'es', spellcheck: 'false', placeholder: 'Notas…', 'aria-label': 'Your notes' });
    area.value = notes[i];
    area.addEventListener('input', () => { notes[i] = area.value; });
    timer = countdown(Date.now() + t.prep * 60000, { label: 'Preparation', warnAt: 60, onEnd: () => { notes[i] = area.value; speak(i, true); } });
    body.replaceChildren(bar(`Task ${i + 1} of ${tasks.length} · preparation`, timer.el),
      h('section', { class: 'dele-task card' },
        h('h3', { style: 'margin:0 0 .35rem' }, t.title), ...taskBrief(t),
        h('details', { class: 'model-answer', open: true }, h('summary', {}, 'Useful phrases'),
          h('ul', { class: 'writing-points', lang: 'es' }, t.tips.map(p => h('li', {}, p)))),
        h('label', { class: 'small muted', style: 'display:block;margin:.75rem 0 .3rem' }, 'Notes: in the exam you may glance at them, but not read them out'),
        area),
      h('button', { class: 'btn primary block', type: 'button', onclick: () => { notes[i] = area.value; speak(i); } }, 'I\'m ready: go to speaking'));
  }

  function speak(i, fromTimeout = false) {
    stopAll();
    const t = tasks[i];
    const timerSlot = h('span', { class: 'timer' }, h('span', { class: 'timer-label' }, 'Speaking'), h('span', { class: 'timer-value' }, fmtClock(t.speak * 60)));
    let timerEl = timerSlot;
    const status = h('div', { class: 'small rec-status', role: 'status' });
    const playback = h('div', { class: 'playback' });
    const recBtn = h('button', { class: 'btn primary rec-btn', type: 'button', onclick: toggleRec }, recSupported() ? '● Start recording' : '▶ Start the speaking timer');
    const nextBtn = h('button', { class: 'btn block', type: 'button', onclick: next }, i + 1 < tasks.length ? 'Next task →' : 'Finish and self-check');
    const noRec = recSupported() && h('button', { class: 'btn ghost small', type: 'button', onclick: () => begin(false) }, 'Speak without recording');

    let qi = 0;
    const qText = h('div', { class: 'examiner-q', lang: 'es', hidden: true });
    const qBtn = t.examiner && h('button', { class: 'btn small', type: 'button', onclick: askNext }, `▶ Examiner question 1 of ${t.examiner.length}`);
    async function askNext() {
      const q = t.examiner[qi];
      qText.hidden = false; qText.textContent = `${qi + 1}. ${q}`;
      qi++;
      qBtn.disabled = true;
      if (ttsSupported()) await speakAs(q, { lang: t.voice || 'es-MX', n: 1 });
      qBtn.disabled = qi >= t.examiner.length;
      qBtn.textContent = qi >= t.examiner.length ? 'No more questions' : `▶ Examiner question ${qi + 1} of ${t.examiner.length}`;
    }

    const notesBox = notes[i].trim() && h('details', { class: 'model-answer' }, h('summary', {}, 'Your notes'), h('p', { class: 'writing-prompt', lang: 'es' }, notes[i]));

    body.replaceChildren(bar(`Task ${i + 1} of ${tasks.length} · speaking`, timerSlot),
      fromTimeout ? h('div', { class: 'notice warn card small', role: 'alert' }, 'Preparation time is over. Start speaking when you are ready.') : '',
      h('section', { class: 'dele-task card' },
        h('h3', { style: 'margin:0 0 .35rem' }, t.title), ...taskBrief(t), notesBox,
        t.examiner && h('div', { class: 'examiner' },
          h('div', { class: 'small muted' }, `The examiner's questions are read aloud${ttsSupported() ? '' : ' (no speech on this device: read them instead)'}. Ask for the next one when you have answered.`),
          qBtn, qText),
        h('div', { class: 'rec-row' }, recBtn, noRec), status, playback),
      nextBtn);

    async function begin(withMic) {
      recBtn.disabled = true; if (noRec) noRec.hidden = true;
      status.textContent = '';
      if (withMic) {
        try { recording = await startRecording(); } catch (e) {
          status.textContent = micError(e);
          recording = null;
        }
      }
      startedAt = Date.now();
      timer = countdown(startedAt + t.speak * 60000, { label: 'Speaking', warnAt: 30, onEnd: () => { status.textContent = 'Time is up.'; finishSpeaking(); } });
      timerEl.replaceWith(timer.el);
      timerEl = timer.el;
      recBtn.disabled = false;
      recBtn.textContent = recording ? '■ Stop recording' : '■ Stop';
      recBtn.classList.toggle('recording', !!recording);
      if (recording) status.textContent = '● Recording…';
    }

    async function finishSpeaking() {
      timer?.stop();
      timer = null;
      results[i].seconds = Math.round((Date.now() - startedAt) / 1000);
      results[i].done = true;
      recBtn.disabled = true;
      recBtn.classList.remove('recording');
      if (recording) {
        const blob = await recording.stop();
        recording = null;
        if (results[i].url) URL.revokeObjectURL(results[i].url);
        results[i].url = URL.createObjectURL(blob);
        playback.replaceChildren(h('div', { class: 'small muted' }, `Your recording (${fmtClock(results[i].seconds)}). Listen for pauses, unfinished sentences and pronunciation.`),
          h('audio', { controls: true, src: results[i].url, class: 'rec-audio' }));
        if (!/Time is up/.test(status.textContent)) status.textContent = '';
      } else if (!/Time is up/.test(status.textContent)) status.textContent = `You spoke for ${fmtClock(results[i].seconds)}.`;
      recBtn.disabled = false;
      recBtn.textContent = recSupported() ? '● Record again' : '▶ Again';
      recBtn.dataset.done = '1';
    }

    function toggleRec() {
      if (recBtn.dataset.done) { delete recBtn.dataset.done; begin(recSupported()); return; }
      if (timer) { finishSpeaking(); return; }
      begin(recSupported());
    }
    function next() {
      if (timer) { if (!confirm('Stop speaking and move on?')) return; finishSpeaking().then(go); return; }
      go();
    }
    function go() { if (i + 1 < tasks.length) show(i + 1); else review(); }
  }

  function review() {
    stopAll();
    const criteria = taskIndex == null
      ? [...tasks.map(t => ({ ...TASK_CRIT, id: `task-${t.id}`, name: `Task completion · ${t.title.split(' · ')[0]}` })), ...OTHER_CRIT]
      : SPEAKING_CRITERIA;
    const r = rubricForm(criteria, { title: 'Self-check', onChange: refresh });
    const scoreBox = h('div', { class: 'card stack dele-result', role: 'status' });
    const saveBtn = h('button', { class: 'btn primary block', type: 'button', disabled: true, onclick: save }, onScore ? 'Use my rating and see the results' : 'Save my score');
    body.replaceChildren(bar('Self-check'),
      h('section', { class: 'card stack' },
        h('h3', { style: 'margin:0' }, 'Listen to yourself'),
        tasks.map((t, i) => h('div', { class: 'review-task' },
          h('div', { style: 'font-weight:600' }, t.title),
          results[i].url ? h('audio', { controls: true, src: results[i].url, class: 'rec-audio' })
            : h('div', { class: 'small muted' }, results[i].done ? `No recording. You spoke for ${fmtClock(results[i].seconds)}.` : 'Not attempted.'),
          h('details', { class: 'model-answer' }, h('summary', {}, 'Useful phrases'), h('ul', { class: 'writing-points', lang: 'es' }, t.tips.map(p => h('li', {}, p)))))),
        h('p', { class: 'small muted', style: 'margin:0' }, 'In the exam each task is marked against what it asked for. Rate the task completion for each task, then the other criteria for your speaking overall.')),
      h('section', { class: 'card' }, r.el),
      scoreBox, saveBtn, ...(onScore ? [manualScore(cfg.points, v => onScore(v))] : []));
    window.scrollTo(0, 0);
    refresh();

    function refresh() {
      const b = r.bands();
      const done = r.complete();
      scoreBox.replaceChildren(
        h('h2', { style: 'margin:0' }, done ? `${rubricToPoints(b, cfg.points, MAX_BAND)} / ${cfg.points} points` : `${b.filter(x => x != null).length} of ${b.length} criteria rated`),
        h('p', { class: 'small muted', style: 'margin:0' }, done
          ? (taskIndex == null ? 'Self-rated score for the whole speaking test.' : `Self-rating for this task, scaled to the ${cfg.points}-point test.`) + ` You need about ${Math.round(cfg.points * 0.6)} of ${cfg.points} to be on track.`
          : 'Rate every criterion to see your score.'));
      saveBtn.disabled = !done;
    }
    function save() {
      const b = r.bands();
      if (onScore) { onScore(rubricToPoints(b, cfg.points, MAX_BAND)); return; }
      if (taskIndex == null) store.addDeleAttempt({ level, test: cfg.id, mode: 'practice', score: rubricToPoints(b, cfg.points, MAX_BAND), max: cfg.points });
      else store.addDeleAttempt({ level, test: cfg.id, mode: 'practice', task: tasks[0].id, score: b.reduce((a, x) => a + x, 0), max: b.length * MAX_BAND });
      saveBtn.replaceWith(h('div', { class: 'btn-row' },
        h('span', { class: 'small', role: 'status' }, '✓ Saved. Your recordings are discarded when you leave this page.'),
        h('button', { class: 'btn', type: 'button', onclick: onDone }, 'Back to tasks')));
    }
  }

  show(0);
}
