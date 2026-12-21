// Translate → Practice (#/translate/practice): translate sentences from the course lessons,
// English → Spanish or Spanish → English, typed or with word tiles. Sentences come from the lessons
// the learner has finished, or from one level. Logic lives in js/lib/translation-practice.js.

import { h, segmented, emptyState } from '../ui/dom.js';
import { playButton, stopAll } from '../ui/play-button.js';
import * as store from '../store.js';
import * as T from '../lib/translation-practice.js';
import { normalizeProgress, isUnlocked, allLessons } from '../lib/course.js';
import { fromCourse } from '../lib/mistakes.js';
import { loadCurriculum } from '../lib/content.js';
import { isLimited } from '../access.js';
import { FREE_LEVELS, isFreeLevel } from '../lib/access.js';

const DIRS = [['en', 'English → Spanish'], ['es', 'Spanish → English']];
const STYLES = [['type', 'Type it'], ['tiles', 'Word tiles']];
const RECENT = 60; // sentences remembered so the next sets bring new ones
const FROM = 'Translation practice';
const HREF = '#/translate/practice';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function mountPractice(root) {
  const body = h('div', { class: 'tp' }, h('p', { class: 'muted' }, 'Loading sentences…'));
  root.append(body);
  let alive = true;
  let onKey = null;

  Promise.all([import('../../data/course-sentences.js'), loadCurriculum().catch(() => null)]).then(([m, cur]) => {
    if (!alive) return;
    const all = T.toSentences(m.COURSE_SENTENCES);
    const lessons = new Map(cur ? allLessons(cur).map(x => [x.lesson.id, x]) : []);
    const ctx = { body, all, lessons, setKey: fn => { onKey = fn; } };
    setup(ctx);
  }).catch(() => {
    if (alive) body.replaceChildren(emptyState('Sentences could not be loaded', 'Check your connection and reload the page.'));
  });

  const keyHandler = e => onKey?.(e);
  document.addEventListener('keydown', keyHandler);
  return () => { alive = false; stopAll(); document.removeEventListener('keydown', keyHandler); };
}

// ---- Setup -----------------------------------------------------------------------------

function setup(ctx) {
  const { body, all } = ctx;
  ctx.setKey(null);
  const progress = normalizeProgress(store.getCourse());
  const settings = store.getSettings();
  const limited = isLimited();
  let dir = settings.tpDir === 'es' ? 'es' : 'en';
  let style = settings.tpStyle === 'tiles' ? 'tiles' : 'type';

  const learnedCount = T.sentencesFor(all, progress, 'learned').length;
  const levelOpen = l => !(limited && !isFreeLevel(l)) && isUnlocked(progress, l);
  const levels = T.sentenceLevels(all);
  let scope = settings.tpScope;
  const scopeOk = s => (s === 'learned' ? learnedCount >= 1 && !limited : levels.includes(s) && levelOpen(s));
  if (!scopeOk(scope)) scope = limited ? [...FREE_LEVELS].reverse().find(scopeOk) || 'A1' : T.defaultScope(all, progress);
  if (!scopeOk(scope)) scope = 'A1';

  const select = h('select', { class: 'dele-select', id: 'tp-scope', 'aria-label': 'Sentences from' },
    h('option', { value: 'learned', disabled: !learnedCount || limited, selected: scope === 'learned' },
      learnedCount ? `Lessons I’ve finished (${learnedCount} sentences)` : 'Lessons I’ve finished (finish a lesson first)'),
    levels.map(l => h('option', { value: l, disabled: !levelOpen(l), selected: scope === l },
      `All of ${l} (${T.sentencesFor(all, progress, l).length} sentences)${levelOpen(l) ? '' : ' 🔒'}`)));
  select.addEventListener('change', () => { scope = select.value; });

  const start = h('button', { class: 'btn primary', type: 'button' }, `Start ${T.SET_SIZE} sentences`);
  start.addEventListener('click', () => {
    store.updateSettings({ tpDir: dir, tpStyle: style, tpScope: scope });
    const pool = T.sentencesFor(all, progress, scope);
    if (!pool.length) return;
    const skip = store.getRecord('translation-recent').list || [];
    run(ctx, { dir, style, scope, set: T.pickSet(pool, T.SET_SIZE, { skip }), pool });
  });

  body.replaceChildren(
    h('div', { class: 'card stack' },
      h('h2', { style: 'margin:0' }, 'Translation practice'),
      h('p', { class: 'muted', style: 'margin:0' },
        'Translate real sentences from the course. Pick the lessons you’ve finished to practise what you’ve learned, or a whole level for a challenge.'),
      h('div', { class: 'option-row' }, h('span', { class: 'small muted' }, 'Direction'), segmented('Direction', DIRS, dir, v => { dir = v; })),
      h('div', { class: 'option-row' }, h('span', { class: 'small muted' }, 'Answer by'), segmented('Answer style', STYLES, style, v => { style = v; })),
      h('div', { class: 'option-row' }, h('label', { class: 'small muted', for: 'tp-scope' }, 'Sentences from'), select),
      !learnedCount && h('p', { class: 'small muted', style: 'margin:0' },
        'Tip: once you finish lessons in the ', h('a', { href: '#/course' }, 'Course'), ', you can practise just the sentences from those lessons.'),
      limited && h('p', { class: 'small muted', style: 'margin:0' },
        `On the free plan, practice uses ${FREE_LEVELS.join(' and ')} sentences. `, h('a', { href: '#/pay' }, 'Unlock every level'), '.'),
      h('div', { class: 'row' }, start)));
}

// ---- One set ------------------------------------------------------------------------------

function run(ctx, opts) {
  const { body } = ctx;
  const { dir, style, set } = opts;
  const answerLang = dir === 'en' ? 'es' : 'en';
  const results = []; // { s, right, given }
  let i = 0;

  const counter = h('span', { class: 'small muted' });
  const bar = h('div', { class: 'tp-progress' }, h('div', { class: 'tp-progress-fill' }));
  const stage = h('div', { class: 'card stack' });

  body.replaceChildren(
    h('div', { class: 'row spread', style: 'margin-bottom:.5rem' },
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => setup(ctx) }, '← Settings'),
      counter),
    bar, stage);

  function show() {
    stopAll();
    const s = set[i];
    const source = dir === 'en' ? s.en : s.es;
    const model = dir === 'en' ? s.es : s.en;
    counter.textContent = `${i + 1} / ${set.length}`;
    bar.firstChild.style.width = `${(i / set.length) * 100}%`;
    let done = false;

    const feedback = h('div', { 'aria-live': 'polite' });
    const next = h('button', { class: 'btn primary', type: 'button', hidden: true }, i + 1 < set.length ? 'Next →' : 'See results');
    next.addEventListener('click', advance);
    const check = h('button', { class: 'btn primary', type: 'button' }, 'Check');
    const reveal = h('button', { class: 'btn ghost', type: 'button' }, 'Show answer');

    // Answer area
    let getAnswer, lock, answerEl;
    if (style === 'tiles') {
      const others = set.filter(x => x !== s).map(x => (dir === 'en' ? x.es : x.en));
      const tiles = T.tileSet(model, others, answerLang).map((w, k) => ({ w, k }));
      const picked = [];
      const line = h('div', { class: 'tiles tiles-line', 'aria-label': 'Your translation' });
      const pool = h('div', { class: 'tiles' });
      const draw = () => {
        line.replaceChildren(...(picked.length
          ? picked.map(t => h('button', { type: 'button', class: 'tile on', lang: answerLang, disabled: done, onclick: () => { picked.splice(picked.indexOf(t), 1); draw(); } }, t.w))
          : [h('span', { class: 'muted small' }, 'Tap the words in order. Some words are extra.')]));
        pool.replaceChildren(...tiles.filter(t => !picked.includes(t))
          .map(t => h('button', { type: 'button', class: 'tile', lang: answerLang, disabled: done, onclick: () => { picked.push(t); draw(); } }, t.w)));
      };
      draw();
      answerEl = h('div', { class: 'stack' }, line, pool);
      getAnswer = () => picked.map(t => t.w).join(' ');
      lock = draw;
    } else {
      const input = h('textarea', {
        class: 'tr-input tp-input', rows: 2, lang: answerLang, autocomplete: 'off', autocapitalize: 'sentences', spellcheck: 'false',
        placeholder: answerLang === 'es' ? 'Escribe la frase en español…' : 'Type the sentence in English…',
        'aria-label': 'Your translation',
      });
      input.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); if (!done) grade(); else advance(); }
      });
      answerEl = input;
      getAnswer = () => input.value;
      lock = () => { input.readOnly = true; };
      setTimeout(() => input.focus(), 0);
    }

    function finish(r, given) {
      done = true;
      lock();
      check.hidden = true;
      reveal.hidden = true;
      next.hidden = false;
      const entry = { s, right: T.isRight(r.result), given };
      results.push(entry);
      feedback.replaceChildren(resultBox(r, s, dir, given, () => { entry.right = true; }, ctx.lessons));
      next.focus({ preventScroll: true });
    }

    function grade() {
      const given = getAnswer();
      if (!given.trim()) { answerEl.focus?.(); return; }
      const r = style === 'tiles' ? T.checkTiles(given.split(' '), model, answerLang) : T.checkTranslation(given, model, answerLang);
      finish(r, given);
    }

    check.addEventListener('click', grade);
    reveal.addEventListener('click', () => finish({ ...T.checkTranslation('', model, answerLang), revealed: true }, ''));
    ctx.setKey(e => {
      if (e.key === 'Enter' && done && e.target.tagName !== 'BUTTON') { e.preventDefault(); advance(); }
    });

    stage.replaceChildren(
      h('div', { class: 'small muted' }, dir === 'en' ? 'Translate into Spanish' : 'Translate into English'),
      h('div', { class: 'tp-source' },
        dir === 'es' && playButton(s.es, { label: 'Listen to the Spanish' }),
        h('p', { lang: dir }, source)),
      answerEl,
      h('div', { class: 'row', style: 'gap:.5rem;flex-wrap:wrap' }, check, reveal, next),
      feedback);
  }

  function advance() {
    if (i + 1 < set.length) { i++; show(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    else summary();
  }

  function summary() {
    stopAll();
    ctx.setKey(null);
    bar.firstChild.style.width = '100%';
    counter.textContent = '';
    store.logEvent('quizzes');
    // English → Spanish answers also go to My mistakes as word-order questions.
    if (dir === 'en') {
      store.logResults(results.map(r => [fromCourse({ type: 'order', answer: r.s.es, en: r.s.en }, FROM, HREF), r.right]));
    }
    const recent = store.getRecord('translation-recent').list || [];
    store.setRecord('translation-recent', { list: [...recent, ...set.map(s => s.es)].slice(-RECENT) });

    const right = results.filter(r => r.right).length;
    const pct = Math.round((right / results.length) * 100);
    const missed = results.filter(r => !r.right);
    stage.replaceChildren(
      h('div', { class: `empty stack dele-result${pct >= 70 ? ' good' : ''}` },
        h('h2', {}, `${right} / ${results.length}`),
        h('p', {}, pct === 100 ? '¡Perfecto! Every sentence right.' : pct >= 70 ? '¡Muy bien! Keep it up.' : 'Good practice. Look over the sentences below and try another set.'),
        dir === 'en' && missed.length > 0 && h('p', { class: 'small muted' }, `${plural(missed.length, 'sentence')} added to `, h('a', { href: '#/mistakes' }, 'My mistakes'), '.')),
      h('ol', { class: 'tp-review' }, results.map(r => h('li', { class: r.right ? 'is-ok' : 'is-bad' },
        h('div', {}, h('span', { 'aria-hidden': 'true' }, r.right ? '✓ ' : '✗ '), h('span', { lang: dir }, dir === 'en' ? r.s.en : r.s.es)),
        h('div', { class: 'small' }, h('strong', { lang: answerLang }, dir === 'en' ? r.s.es : r.s.en)),
        !r.right && r.given && h('div', { class: 'small muted' }, 'You wrote: ', h('span', { lang: answerLang }, r.given))))),
      h('div', { class: 'btn-row' },
        h('button', {
          class: 'btn primary', type: 'button',
          onclick: () => {
            const skip = store.getRecord('translation-recent').list || [];
            run(ctx, { ...opts, set: T.pickSet(opts.pool, T.SET_SIZE, { skip }) });
          },
        }, 'Another set'),
        h('button', { class: 'btn', type: 'button', onclick: () => setup(ctx) }, 'Change settings')));
  }

  show();
}

// The box shown after an answer: verdict, the model answer with the words you missed marked,
// the Spanish read aloud, and a link to the lesson the sentence comes from.
function resultBox(r, s, dir, given, claimRight, lessons) {
  const answerLang = dir === 'en' ? 'es' : 'en';
  const titles = {
    correct: ['✓', '¡Correcto!'],
    almost: ['~', 'Right — just check the accents'],
    close: ['≈', 'Close! Compare with the model answer'],
    wrong: ['✗', r.revealed ? 'Here’s the answer' : 'Not quite'],
  };
  const cls = r.result === 'correct' ? 'fb-correct' : r.result === 'wrong' ? 'fb-wrong' : 'fb-almost';
  const modelWords = r.model.split(/\s+/);
  const marked = r.missing.length === T.words(r.model, answerLang).length && !r.revealed && given
    ? markMissing(modelWords, r.missing, answerLang)
    : r.model;
  const found = lessons.get(s.lesson);
  const claim = (r.result === 'close' || (r.result === 'wrong' && given && !r.revealed))
    ? h('button', { class: 'btn small', type: 'button' }, 'I was right')
    : null;
  claim?.addEventListener('click', () => {
    claimRight();
    claim.textContent = 'Counted as right ✓';
    claim.disabled = true;
  });
  return h('div', { class: `feedback ${cls}`, role: 'status' },
    h('div', { class: 'fb-title' }, h('span', { class: 'fb-icon', 'aria-hidden': 'true' }, titles[r.result][0]), titles[r.result][1]),
    r.result !== 'correct' && h('div', { class: 'fb-answer' },
      r.result === 'almost' ? 'Spelling: ' : 'Model answer: ', h('strong', { lang: answerLang }, marked)),
    r.result !== 'correct' && r.result !== 'almost' && !r.revealed && answerLang === 'en' && h('p', { class: 'fb-note small' },
      'There’s often more than one good translation. If yours means the same, tap “I was right”.'),
    r.result !== 'correct' && r.result !== 'almost' && !r.revealed && answerLang === 'es' && h('p', { class: 'fb-note small' },
      'Highlighted words are the ones your answer is missing or has differently. If yours is another correct way to say it, tap “I was right”.'),
    h('div', { class: 'tp-after' },
      h('span', { class: 'tr-listen' }, playButton(s.es, { label: 'Listen to the Spanish' }), h('span', { class: 'small' }, 'Listen')),
      claim,
      found && h('a', { class: 'small', href: `#/course/${s.lesson.slice(0, 2)}/${s.lesson}` },
        `From ${found.level.id} · ${found.lesson.title}`)));
}

// Model answer with the words the learner missed in <mark>. Words are matched to the
// checker's word list, which drops punctuation-only pieces.
function markMissing(modelWords, missing, lang) {
  let k = 0;
  const out = [];
  modelWords.forEach((w, idx) => {
    const n = T.words(w, lang).length; // usually 1; 0 for "—", 2 for "I'm" in English
    const miss = missing.slice(k, k + n).some(Boolean);
    k += n;
    out.push(miss ? h('mark', { class: 'tp-miss' }, w) : w);
    if (idx < modelWords.length - 1) out.push(' ');
  });
  return out;
}
