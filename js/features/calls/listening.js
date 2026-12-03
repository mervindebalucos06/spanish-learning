import { h, feedback, answerInput, shuffle } from '../../ui/dom.js';
import * as store from '../../store.js';
import { CATEGORIES, makeItem, checkItem } from '../../lib/listening.js';
import { speak, stopSpeaking, getSpanishVoice } from '../../ui/speech.js';
import { currentRate, RATES } from '../../ui/play-button.js';
import { ccSummary } from '../../lib/stats.js';

const LENGTH = 10;
let keyHandler = null;

function setKeys(fn) {
  if (keyHandler) document.removeEventListener('keydown', keyHandler);
  keyHandler = fn;
  if (fn) document.addEventListener('keydown', fn);
}

export function mount(body) {
  renderSetup(body);
  return () => { stopSpeaking(); setKeys(null); };
}

function renderSetup(body) {
  const selected = new Set(store.getSettings().ccListenCats || CATEGORIES.map(c => c.id));
  const acc = ccSummary(store.getActivity()).listen;
  const start = h('button', { class: 'btn primary block', type: 'button' });
  const update = () => {
    start.disabled = !selected.size;
    start.textContent = selected.size ? `Start (${LENGTH} items)` : 'Pick at least one category';
  };
  start.addEventListener('click', () => run(body, [...selected]));
  update();

  body.replaceChildren(
    h('p', { class: 'muted' }, 'Listen to customer details read aloud, then type what you heard, exactly as you would in the account system.'),
    h('div', { class: 'card stack' },
      h('div', { class: 'option-label' }, 'Categories'),
      h('div', { class: 'row' }, CATEGORIES.map(c => h('button', {
        type: 'button', class: 'chip-toggle', 'aria-pressed': String(selected.has(c.id)),
        onclick: e => {
          if (selected.has(c.id)) selected.delete(c.id); else selected.add(c.id);
          e.currentTarget.setAttribute('aria-pressed', String(selected.has(c.id)));
          store.updateSettings({ ccListenCats: [...selected] });
          update();
        },
      }, c.name, acc[c.id]?.pct != null && h('span', { class: 'muted small' }, ` · ${acc[c.id].pct}%`)))),
      start));
}

function run(body, cats) {
  const items = shuffle(Array.from({ length: LENGTH }, (_, i) => makeItem(cats[i % cats.length])));
  const results = [];
  let i = 0;
  let noVoice = false;
  body.replaceChildren(h('p', { class: 'muted' }, 'Loading voice…'));
  getSpanishVoice().then(voice => { noVoice = !voice; show(); });

  function show() {
    setKeys(null);
    stopSpeaking();
    if (i >= items.length) return finish();
    const item = items[i];
    const cat = CATEGORIES.find(c => c.id === item.category);

    const words = h('div', { class: 'spoken-words', lang: 'es', hidden: !noVoice }, noVoice ? item.spoken : '');
    const play = rate => speak(item.spoken, { rate });
    const playBtn = h('button', { class: 'btn primary big-play', type: 'button', disabled: noVoice, onclick: () => play(currentRate()) }, '▶ Play');
    const slowBtn = h('button', { class: 'btn', type: 'button', disabled: noVoice, onclick: () => play(RATES.slow) }, '🐢 Slow');
    const input = answerInput({ placeholder: 'Type what you hear…', onSubmit: v => check(v) });
    const checkBtn = h('button', { class: 'btn primary block', type: 'button', onclick: () => check(input.value) }, 'Check');
    const after = h('div', { class: 'stack', style: 'margin-top:1rem' });

    body.replaceChildren(
      h('div', { class: 'session-head' },
        h('span', { class: 'small muted' }, `${i + 1} / ${items.length}`),
        h('div', { class: 'progress' }, h('div', { style: `width:${(i / items.length) * 100}%` })),
        h('button', { class: 'btn ghost small', type: 'button', onclick: finish }, 'End')),
      h('div', { class: 'card flashcard' },
        h('div', { class: 'hint' }, cat.name),
        noVoice
          ? h('p', { class: 'small muted', style: 'margin:0' }, 'No Spanish voice on this device: read the words instead.')
          : h('div', { class: 'btn-row', style: 'justify-content:center' }, playBtn, slowBtn),
        words,
        h('div', { class: 'small muted' }, cat.hint)),
      h('div', { class: 'stack', style: 'margin-top:1rem' }, input, checkBtn),
      after);
    input.focus();
    if (!noVoice) play(currentRate());

    let done = false;
    function check(v) {
      if (done || !v.trim()) return;
      done = true;
      const result = checkItem(item, v);
      results.push({ item, given: v.trim(), result });
      store.logListen(item.category, result);
      input.disabled = true;
      checkBtn.remove();
      words.hidden = false;
      words.textContent = `Spoken: “${item.spoken}”`;
      let adv = false; // guards against Enter + click double-advancing
      const next = h('button', { class: 'btn primary block', type: 'button', onclick: () => { if (!adv) { adv = true; i++; show(); } } }, 'Next →');
      after.append(feedback({ result, answer: item.answer }), next);
      next.focus();
      setTimeout(() => setKeys(e => { if (e.key === 'Enter') { e.preventDefault(); next.click(); } }), 0);
    }
  }

  function finish() {
    setKeys(null);
    stopSpeaking();
    const right = results.filter(r => r.result !== 'wrong').length;
    const missed = results.filter(r => r.result !== 'correct');
    body.replaceChildren(h('div', { class: 'stack' },
      h('div', { class: 'card empty stack' },
        h('h2', {}, `${right} / ${results.length} right`),
        h('div', { class: 'btn-row' },
          h('button', { class: 'btn', type: 'button', onclick: () => renderSetup(body) }, 'Change categories'),
          h('button', { class: 'btn primary', type: 'button', onclick: () => run(body, cats) }, 'Again'))),
      missed.length > 0 && h('div', { class: 'card' }, h('h3', {}, 'Review'),
        h('ul', { class: 'list' }, missed.map(r => h('li', { class: 'list-item' }, h('div', { class: 'list-main' },
          h('div', { class: 'es' }, r.item.answer, ' ', h('span', { class: 'chip' }, CATEGORIES.find(c => c.id === r.item.category).name)),
          h('div', { class: 'en' }, 'You typed: ', r.given),
          h('div', { class: 'ex', lang: 'es', style: 'white-space:normal' }, r.item.spoken))))))));
  }
}
