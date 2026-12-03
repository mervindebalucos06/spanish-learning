import { h, segmented, feedback, answerInput } from '../../ui/dom.js';
import * as store from '../../store.js';
import { ALPHABET, SYMBOLS, makeSpellItem, parseSpelling, compareSpelled } from '../../lib/spelling.js';
import { speak, stopSpeaking, getSpanishVoice } from '../../ui/speech.js';
import { currentRate, RATES, playButton } from '../../ui/play-button.js';

const LENGTH = 8;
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
  setKeys(null);
  const s = store.getSettings();
  let mode = s.ccSpellMode || 'listen';
  let kind = s.ccSpellKind || 'mixed';
  const panel = h('div');

  const draw = () => {
    if (mode === 'alphabet') { panel.replaceChildren(alphabetCard()); return; }
    panel.replaceChildren(h('div', { class: 'card stack' },
      h('p', { style: 'margin:0' }, mode === 'listen'
        ? 'A customer spells a name or email letter by letter. Type the result.'
        : 'You see a name or email. Write how you would spell it aloud, using letter names (jota, o, ese…) and email words (arroba, punto, guion bajo).'),
      h('div', { class: 'option-row' }, h('span', { class: 'option-label' }, 'Practise'),
        segmented('Item type', [['name', 'Names'], ['email', 'Emails'], ['mixed', 'Both']], kind, v => { kind = v; store.updateSettings({ ccSpellKind: v }); })),
      h('button', { class: 'btn primary block', type: 'button', onclick: () => run(body, mode, kind) }, `Start (${LENGTH} items)`)));
  };

  body.replaceChildren(
    h('div', { class: 'option-row', style: 'margin-bottom:.75rem' },
      segmented('Spelling mode', [['listen', 'Listen & type'], ['spell', 'Spell it out'], ['alphabet', 'Alphabet']], mode,
        v => { mode = v; store.updateSettings({ ccSpellMode: v }); draw(); })),
    panel);
  draw();
}

function alphabetCard() {
  const cell = ([ch, name, alts]) => h('div', { class: 'alpha-cell' },
    h('div', { class: 'alpha-ch' }, ch === '.' ? '·' : ch),
    h('div', { class: 'alpha-name', lang: 'es' }, name),
    alts.length > 0 && h('div', { class: 'alpha-alt small muted', lang: 'es' }, alts.filter(a => a !== 'underscore').join(' · ')),
    playButton(name, { label: `Play ${name}` }));
  return h('div', { class: 'stack' },
    h('div', { class: 'card stack' },
      h('h3', { style: 'margin:0' }, 'Letters'),
      h('div', { class: 'alpha-grid' }, ALPHABET.map(cell))),
    h('div', { class: 'card stack' },
      h('h3', { style: 'margin:0' }, 'Email symbols'),
      h('div', { class: 'alpha-grid' }, SYMBOLS.map(cell))),
    h('div', { class: 'card stack small' },
      h('h3', { style: 'margin:0' }, 'Useful phrases'),
      h('ul', { class: 'tips' },
        h('li', {}, h('strong', { lang: 'es' }, '¿Me lo podría deletrear, por favor?'), ' – Could you spell it for me, please?'),
        h('li', {}, h('strong', { lang: 'es' }, '¿Con be larga o ve corta?'), ' – With B or V? (they sound the same)'),
        h('li', {}, h('strong', { lang: 'es' }, '¿Lleva acento?'), ' – Does it have an accent? Answer: ', h('em', { lang: 'es' }, 'u con acento')),
        h('li', {}, h('strong', { lang: 'es' }, 'be de burro, ese de sol'), ' – B as in burro, S as in sol'),
        h('li', {}, h('strong', { lang: 'es' }, 'todo junto, todo en minúsculas'), ' – all one word, all lowercase'))));
}

function run(body, mode, kind) {
  const items = Array.from({ length: LENGTH }, (_, i) =>
    makeSpellItem(kind === 'mixed' ? (i % 2 ? 'email' : 'name') : kind));
  const results = [];
  let i = 0;
  let noVoice = false;
  body.replaceChildren(h('p', { class: 'muted' }, 'Loading voice…'));
  getSpanishVoice().then(v => { noVoice = !v; show(); });

  function show() {
    setKeys(null);
    stopSpeaking();
    if (i >= items.length) return finish();
    const item = items[i];
    const after = h('div', { class: 'stack', style: 'margin-top:1rem' });
    const play = rate => speak(item.spoken, { rate });
    let prompt, input;

    if (mode === 'listen') {
      const words = h('div', { class: 'spoken-words', lang: 'es', hidden: !noVoice }, noVoice ? item.spoken : '');
      prompt = h('div', { class: 'card flashcard' },
        h('div', { class: 'hint' }, item.kind === 'email' ? 'Email address' : 'Name'),
        noVoice
          ? h('p', { class: 'small muted', style: 'margin:0' }, 'No Spanish voice on this device: read the spelling instead.')
          : h('div', { class: 'btn-row', style: 'justify-content:center' },
            h('button', { class: 'btn primary big-play', type: 'button', onclick: () => play(currentRate()) }, '▶ Play'),
            h('button', { class: 'btn', type: 'button', onclick: () => play(RATES.slow) }, '🐢 Slow')),
        words);
      prompt.words = words;
      input = answerInput({ placeholder: item.kind === 'email' ? 'nombre@correo.com' : 'Type the name…', onSubmit: v => check(v) });
      input.autocapitalize = 'off';
    } else {
      prompt = h('div', { class: 'card flashcard' },
        h('div', { class: 'hint' }, item.kind === 'email' ? 'Spell this email address' : 'Spell this name'),
        h('div', { class: item.kind === 'email' ? 'prompt prompt-email' : 'prompt' }, item.target));
      input = h('textarea', { rows: 3, lang: 'es', class: 'answer-input', spellcheck: 'false', autocapitalize: 'off',
        placeholder: 'jota, o, ese, e con acento…', 'aria-label': 'Your spelling' });
      input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); check(input.value); } });
    }
    const checkBtn = h('button', { class: 'btn primary block', type: 'button', onclick: () => check(input.value) }, 'Check');

    body.replaceChildren(
      h('div', { class: 'session-head' },
        h('span', { class: 'small muted' }, `${i + 1} / ${items.length}`),
        h('div', { class: 'progress' }, h('div', { style: `width:${(i / items.length) * 100}%` })),
        h('button', { class: 'btn ghost small', type: 'button', onclick: finish }, 'End')),
      prompt,
      h('div', { class: 'stack', style: 'margin-top:1rem' }, input, checkBtn),
      after);
    input.focus();
    if (mode === 'listen' && !noVoice) play(currentRate());

    let done = false;
    function check(v) {
      if (done || !v.trim()) return;
      done = true;
      let result, extra = null;
      if (mode === 'listen') {
        result = compareSpelled(v, item.target);
        prompt.words.hidden = false;
        prompt.words.textContent = `Spelled: “${item.spoken}”`;
      } else {
        const p = parseSpelling(v);
        result = p.unknown.length ? 'wrong' : compareSpelled(p.text, item.target);
        extra = h('div', { class: 'fb-note' },
          h('p', {}, 'Your spelling gives: ', h('strong', {}, p.text || '—')),
          p.unknown.length > 0 && h('p', {}, 'Not letter names: ', h('strong', {}, p.unknown.join(', ')),
            '. Write the name of each letter (jota, not j).'),
          h('p', { lang: 'es' }, 'Model: ', item.spoken, ' ', playButton(item.spoken, { label: 'Play model spelling' })));
      }
      results.push({ item, given: v.trim(), result });
      store.logSpell(result);
      input.disabled = true;
      checkBtn.remove();
      let adv = false;
      const next = h('button', { class: 'btn primary block', type: 'button', onclick: () => { if (!adv) { adv = true; i++; show(); } } }, 'Next →');
      after.append(feedback({ result, answer: item.target }, extra), next);
      next.focus();
      setTimeout(() => setKeys(e => { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') { e.preventDefault(); next.click(); } }), 0);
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
          h('button', { class: 'btn', type: 'button', onclick: () => renderSetup(body) }, 'Change mode'),
          h('button', { class: 'btn primary', type: 'button', onclick: () => run(body, mode, kind) }, 'Again'))),
      missed.length > 0 && h('div', { class: 'card' }, h('h3', {}, 'Review'),
        h('ul', { class: 'list' }, missed.map(r => h('li', { class: 'list-item' }, h('div', { class: 'list-main' },
          h('div', { class: 'es' }, r.item.target),
          h('div', { class: 'en' }, 'You wrote: ', r.given),
          h('div', { class: 'ex', lang: 'es', style: 'white-space:normal' }, r.item.spoken))))))));
  }
}
