// Speak & listen (#/speak/<view>/<scope>): pronunciation check and dictation on short sentences.
//   view  = 'pronounce' (say the sentence; speech recognition checks it word by word)
//         | 'dictation' (hear the sentence; type it; checked word by word)
//   scope = 'top10' … 'top50' (examples of top verbs 1–10 … 41–50) | 'learned' (finished lessons) | a level ('A1'…)
// Speech recognition is the browser's own (Chrome, Edge, Safari): no AI service and no cost.

import { h, emptyState } from '../ui/dom.js';
import * as store from '../store.js';
import { speak, stopSpeaking, ttsSupported, recognitionSupported, listenOnce } from '../ui/speech.js';
import { playButton, stopAll, currentRate, RATES } from '../ui/play-button.js';
import { bestOf, PASS } from '../lib/speaking.js';
import { compareDictation, OK, ACCENT } from '../lib/dictation.js';
import * as T from '../lib/translation-practice.js';
import { normalizeProgress, isUnlocked } from '../lib/course.js';
import { SET_COUNT, topSet, setLabel } from '../../data/top-verbs.js';
import { isLimited } from '../access.js';
import { FREE_LEVELS, isFreeLevel } from '../lib/access.js';

export const SET_SIZE = 10;
export const MAX_CHARS = 90; // long sentences are hard to say or hold in your head: keep them short

const VIEWS = [['pronounce', '🎤 Pronunciation'], ['dictation', '✍ Dictation']];

// The example sentences of one set of ten top verbs (set counts from 0: 'top10' is set 0).
export const topSentences = (set = 0) => topSet(set).flatMap(t => t.examples.map(([, es, en]) => ({ es, en, lesson: 'top' + (set + 1) * 10 })));
const TOP_SCOPES = Array.from({ length: SET_COUNT }, (_, n) => ['top' + (n + 1) * 10, `Top verbs ${setLabel(n)}`, true]);
const topScopeSet = id => TOP_SCOPES.findIndex(([x]) => x === id);

// A set of up to SET_SIZE short sentences from the pool, in random order.
export function pickSet(pool, rand = Math.random) {
  const list = pool.filter(s => s.es.length <= MAX_CHARS);
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list.slice(0, SET_SIZE);
}

let cleanupFns = [];
const onCleanup = fn => cleanupFns.push(fn);

export function mount(root, params) {
  const view = params[0] === 'dictation' ? 'dictation' : 'pronounce';
  const body = h('div', {}, h('p', { class: 'muted' }, 'Loading sentences…'));
  root.append(
    h('div', { class: 'page-head' }, h('h1', {}, 'Speak & listen'),
      h('p', {}, view === 'pronounce'
        ? 'Hear a sentence, then say it. Your browser listens and shows which words came through clearly.'
        : 'Hear a sentence, then type what you heard. Every word is checked, accents included.')),
    h('div', { class: 'tabs', role: 'tablist' }, VIEWS.map(([id, label]) => h('button', {
      role: 'tab', 'aria-selected': String(id === view), class: id === view ? 'active' : '',
      onclick: () => { const scope = location.hash.split('/')[3]; location.hash = `#/speak/${id}${scope ? '/' + scope : ''}`; },
    }, label))),
    body);

  let alive = true;
  import('../../data/course-sentences.js').then(m => {
    if (alive) setup(body, view, params[1], T.toSentences(m.COURSE_SENTENCES));
  }).catch(() => { if (alive) setup(body, view, params[1], []); });

  return () => {
    alive = false;
    for (const fn of cleanupFns) fn();
    cleanupFns = [];
    stopAll();
    stopSpeaking();
  };
}

function setup(body, view, wanted, course) {
  const progress = normalizeProgress(store.getCourse());
  const limited = isLimited();
  const levelOpen = l => !(limited && !isFreeLevel(l)) && isUnlocked(progress, l);
  const hasLearned = T.sentencesFor(course, progress, 'learned').length > 0;
  const scopes = [ // [id, label, open, why closed]
    ...TOP_SCOPES,
    ['learned', 'My finished lessons', !limited && hasLearned, limited ? 'locked' : 'none yet'],
    ...T.sentenceLevels(course).map(l => [l, `Level ${l}`, levelOpen(l), 'locked']),
  ];
  let scope = scopes.find(([id, , open]) => id === wanted && open)?.[0] || 'top10';
  const poolFor = id => (topScopeSet(id) >= 0 ? topSentences(topScopeSet(id)) : T.sentencesFor(course, progress, id));

  const canSpeak = ttsSupported();
  const canListen = recognitionSupported();
  const select = h('select', { 'aria-label': 'Sentences', onchange: e => { scope = e.target.value; history.replaceState(null, '', `#/speak/${view}/${scope}`); } },
    scopes.map(([id, label, open, why]) => h('option', { value: id, disabled: !open }, open ? label : `${label} (${why})`)));
  select.value = scope;

  const warn = view === 'pronounce' && !canListen
    ? h('p', { class: 'feedback fb-almost', style: 'margin:0' }, 'Your browser can\'t listen to speech. Pronunciation check works in Chrome and Edge on a computer or Android, and in Safari on iPhone. You can still use ', h('a', { href: '#/speak/dictation' }, 'Dictation'), '.')
    : !canSpeak ? h('p', { class: 'feedback fb-almost', style: 'margin:0' }, 'Your browser has no Spanish voice to read sentences aloud, so this practice won\'t work here. Try Chrome or Edge.') : null;

  const start = h('button', { class: 'btn primary block', type: 'button', disabled: !!warn && (view === 'dictation' || !canListen) }, `Start (${SET_SIZE} sentences)`);
  const back = () => { stopAll(); body.replaceChildren(); setup(body, view, scope, course); };
  const begin = () => {
    const set = pickSet(poolFor(scope));
    if (!set.length) { body.replaceChildren(emptyState('No sentences here yet', 'Pick another set of sentences.')); return; }
    (view === 'pronounce' ? runPronounce : runDictation)(body, set, back, begin);
  };
  start.addEventListener('click', begin);

  body.replaceChildren(h('div', { class: 'card stack' },
    h('div', { class: 'option-row' }, h('span', { class: 'option-label' }, 'Sentences'), select),
    limited && h('p', { class: 'small muted', style: 'margin:0' }, `On the free plan: the top verbs, ${FREE_LEVELS.join(' and ')}. `, h('a', { href: '#/pay' }, 'Unlock every level'), '.'),
    view === 'pronounce'
      ? h('ol', { class: 'small muted', style: 'margin:0;padding-left:1.2rem' },
        h('li', {}, 'Press ▶ to hear the sentence (🐢 plays it slowly).'),
        h('li', {}, 'Press 🎤 and say it. Green words came through clearly; red ones were missed or unclear.'),
        h('li', {}, `${PASS}% or more is a pass. Try again as often as you like.`))
      : h('ol', { class: 'small muted', style: 'margin:0;padding-left:1.2rem' },
        h('li', {}, 'The sentence plays when it appears. Replay it as often as you need, or slowly with 🐢.'),
        h('li', {}, 'Type what you heard and press Check (or Enter).'),
        h('li', {}, 'Green = right, orange = right but check the accent, red = missed.')),
    warn,
    start,
    view === 'pronounce' && canListen && h('p', { class: 'small muted', style: 'margin:0' }, 'Your browser sends the audio to its speech service (Google, Microsoft or Apple) to write down what you said.')));
}

// ---- Shared session pieces ----------------------------------------------------------------

function sessionHead(i, n, score, onEnd) {
  return h('div', { class: 'session-head' },
    h('span', { class: 'small muted' }, `${i + 1} / ${n}`),
    h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': n, 'aria-valuenow': i },
      h('div', { style: `width:${(i / n) * 100}%` })),
    h('span', { class: 'small muted', title: 'Passed so far' }, `✓ ${score}`),
    h('button', { class: 'btn ghost small', type: 'button', onclick: onEnd }, 'End'));
}

function slowButton(text) {
  return h('button', { type: 'button', class: 'btn ghost small', title: 'Play slowly', onclick: () => { stopAll(); speak(text, { rate: RATES.slow }); } }, '🐢 Slow');
}

const verdict = score => (score >= PASS ? 'correct' : score >= 60 ? 'almost' : 'wrong');

function summary(body, title, rows, again, back) {
  const n = rows.length;
  const passed = rows.filter(r => r.score >= PASS).length;
  const avg = n ? Math.round(rows.reduce((s, r) => s + r.score, 0) / n) : 0;
  const review = rows.filter(r => r.score < PASS);
  body.replaceChildren(h('div', { class: 'stack' },
    h('div', { class: 'card empty stack' },
      h('h2', {}, n ? `${passed} / ${n} passed` : `${title} ended`),
      n > 0 && h('p', { class: 'muted', style: 'margin:0' }, `Average ${avg}%`),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', type: 'button', onclick: back }, 'Change sentences'),
        h('button', { class: 'btn primary', type: 'button', onclick: again }, 'New set'))),
    review.length > 0 && h('div', { class: 'card' },
      h('h3', {}, 'Practise these again'),
      h('ul', { class: 'list' }, review.map(r => h('li', { class: 'list-item' },
        h('div', { class: 'list-main' },
          h('div', { class: 'row', style: 'gap:.5rem;flex-wrap:nowrap' }, playButton(r.s.es, { label: 'Listen' }), h('span', { class: 'es', lang: 'es' }, r.s.es)),
          h('div', { class: 'en' }, r.s.en, ` · ${r.score}%`))))))));
}

// ---- Pronunciation ------------------------------------------------------------------------

function runPronounce(body, set, back, again) {
  const rows = [];
  let i = 0;
  let handle = null;
  let disposed = false;
  onCleanup(() => { disposed = true; handle?.stop(); });

  function show() {
    handle?.stop();
    stopAll();
    if (i >= set.length) return summary(body, 'Practice', rows, again, back);
    const s = set[i];
    let best = null;
    const result = h('div', { 'aria-live': 'polite' });
    const status = h('div', { class: 'small muted', role: 'status' });
    const mic = h('button', { class: 'btn primary mic-btn', type: 'button' }, '🎤 Say it');
    const next = h('button', { class: 'btn', type: 'button', onclick: () => { rows.push({ s, score: best?.score ?? 0 }); i++; show(); } },
      i + 1 < set.length ? 'Next →' : 'See results');

    mic.addEventListener('click', async () => {
      if (handle) { handle.stop(); return; }
      stopAll();
      result.replaceChildren();
      mic.classList.add('listening');
      mic.textContent = '■ Stop';
      status.textContent = 'Listening… say the sentence now.';
      try {
        const { transcripts } = await listenOnce({ lang: 'es-MX', onStart: hd => { handle = hd; } });
        if (disposed) return;
        status.textContent = '';
        const r = bestOf(s.es, transcripts);
        if (!best || r.score > best.score) best = r;
        store.logEvent('pronunciations');
        const v = verdict(r.score);
        result.replaceChildren(h('div', { class: `feedback fb-${v}` },
          h('div', { class: 'fb-title' }, h('span', { class: 'fb-icon', 'aria-hidden': 'true' }, v === 'correct' ? '✓' : v === 'almost' ? '~' : '✗'),
            `${r.score}% match`, v === 'correct' ? ' · ¡Muy bien!' : ''),
          h('p', { class: 'speech-diff', lang: 'es' }, r.tokens.map(t => [h('span', { class: t.ok ? 'w-ok' : 'w-miss' }, t.text), ' '])),
          h('p', { class: 'fb-note' }, 'Heard: ', h('em', { lang: 'es' }, `“${r.heard}”`)),
          r.missed.length > 0 && h('p', { class: 'fb-note small' }, 'Listen again and focus on: ', h('strong', { lang: 'es' }, r.missed.join(' ')))));
        body.querySelector('.session-head span[title]').textContent = `✓ ${rows.filter(x => x.score >= PASS).length + (best.score >= PASS ? 1 : 0)}`;
      } catch (err) {
        if (!disposed) status.textContent = err.message;
      } finally {
        handle = null;
        if (!disposed) { mic.classList.remove('listening'); mic.textContent = '🎤 Try again'; }
      }
    });

    body.replaceChildren(
      sessionHead(i, set.length, rows.filter(x => x.score >= PASS).length, () => { rows.push(...(best ? [{ s, score: best.score }] : [])); i = set.length; show(); }),
      h('div', { class: 'card flashcard stack' },
        h('div', { class: 'hint' }, 'Say this sentence'),
        h('div', { class: 'prompt phrase-prompt', lang: 'es' }, s.es),
        h('div', { class: 'example' }, s.en),
        h('div', { class: 'row', style: 'justify-content:center' }, playButton(s.es, { label: 'Hear it' }), slowButton(s.es)),
        h('div', { class: 'stack', style: 'align-items:center' }, mic, status)),
      h('div', { style: 'margin-top:1rem' }, result),
      h('div', { class: 'btn-row', style: 'margin-top:.75rem' }, next));
  }
  show();
}

// ---- Dictation ----------------------------------------------------------------------------

function runDictation(body, set, back, again) {
  const rows = [];
  let i = 0;
  let onKey = null;
  const keyHandler = e => onKey?.(e);
  document.addEventListener('keydown', keyHandler);
  onCleanup(() => document.removeEventListener('keydown', keyHandler));

  function show() {
    onKey = null;
    stopAll();
    if (i >= set.length) {
      document.removeEventListener('keydown', keyHandler);
      return summary(body, 'Dictation', rows, again, back);
    }
    const s = set[i];
    const input = h('textarea', { rows: 2, class: 'answer-input', lang: 'es', spellcheck: 'false', autocomplete: 'off', autocapitalize: 'off', placeholder: 'Type what you hear…', 'aria-label': 'What you heard' });
    const checkBtn = h('button', { class: 'btn primary block', type: 'button' }, 'Check');
    const sentence = h('div', { class: 'prompt phrase-prompt dict-hidden', lang: 'es', 'aria-hidden': 'true' }, '• • •');
    let done = false;

    const check = () => {
      if (done) return;
      if (!input.value.trim()) { input.focus(); return; }
      done = true;
      input.disabled = true;
      const r = compareDictation(s.es, input.value);
      rows.push({ s, score: r.score });
      store.logEvent('dictations');
      sentence.classList.remove('dict-hidden');
      sentence.removeAttribute('aria-hidden');
      sentence.replaceChildren(...r.tokens.flatMap(t => [h('span', { class: t.status === OK ? 'w-ok' : t.status === ACCENT ? 'w-accent' : 'w-miss' }, t.text), ' ']));
      const v = r.result === 'wrong' ? (r.score >= 60 ? 'almost' : 'wrong') : r.result;
      const nextBtn = h('button', { class: 'btn primary', type: 'button' }, i + 1 < set.length ? 'Next →' : 'See results');
      let advanced = false;
      nextBtn.addEventListener('click', () => { if (!advanced) { advanced = true; i++; show(); } });
      checkBtn.replaceWith(
        h('div', { class: `feedback fb-${v}`, role: 'status' },
          h('div', { class: 'fb-title' }, h('span', { class: 'fb-icon', 'aria-hidden': 'true' }, v === 'correct' ? '✓' : v === 'almost' ? '~' : '✗'),
            r.result === 'correct' ? '¡Perfecto!' : r.result === 'almost' ? 'Every word heard: check the accents in orange' : `${r.score}% · words in red were missed`),
          h('p', { class: 'fb-note' }, 'You wrote: ', h('em', { lang: 'es' }, `“${input.value.trim()}”`)),
          r.extra.length > 0 && h('p', { class: 'fb-note small' }, 'Not in the sentence: ', h('strong', { lang: 'es' }, r.extra.join(' '))),
          h('p', { class: 'fb-note' }, s.en)),
        h('div', { class: 'btn-row' }, nextBtn));
      nextBtn.focus();
      setTimeout(() => { onKey = e => { if (e.key === 'Enter') { e.preventDefault(); nextBtn.click(); } }; }, 0);
    };
    checkBtn.addEventListener('click', check);
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.stopPropagation(); check(); } });

    body.replaceChildren(
      sessionHead(i, set.length, rows.filter(x => x.score >= PASS).length, () => { i = set.length; show(); }),
      h('div', { class: 'card flashcard stack' },
        h('div', { class: 'hint' }, 'Type what you hear'),
        h('div', { class: 'row', style: 'justify-content:center' }, playButton(s.es, { label: 'Play the sentence' }), slowButton(s.es)),
        sentence),
      h('div', { class: 'stack', style: 'margin-top:1rem' }, input, checkBtn));
    input.focus();
    speak(s.es, { rate: currentRate() });
  }
  show();
}
