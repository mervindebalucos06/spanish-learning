import { h } from '../../ui/dom.js';
import * as store from '../../store.js';
import { STAGES } from '../../../data/callcenter-phrases.js';
import { playButton, stopAll, currentRate } from '../../ui/play-button.js';
import { speak, ttsSupported } from '../../ui/speech.js';

export function mount(body) {
  let stage = 'all';
  let query = '';
  let playAllRun = 0;

  const search = h('input', {
    type: 'search', placeholder: 'Search phrases (Spanish or English)…', 'aria-label': 'Search phrases',
    oninput: e => { query = e.target.value; render(); },
  });
  const chips = h('div', { class: 'row stage-chips' },
    [['all', 'All'], ...STAGES.map(s => [s.id, s.name])].map(([id, label]) => h('button', {
      type: 'button', class: 'chip-toggle', 'aria-pressed': String(id === stage),
      onclick: e => {
        stage = id;
        for (const b of chips.children) b.setAttribute('aria-pressed', 'false');
        e.currentTarget.setAttribute('aria-pressed', 'true');
        render();
      },
    }, label)));
  const list = h('div');
  body.append(h('div', { class: 'card stack' }, search, chips), list);

  function addCard(btn, [es, en], s) {
    store.addCardsIfMissing([{ es, en, example: '', tag: s.id, deck: 'callcenter' }]);
    btn.disabled = true;
    btn.textContent = '✓';
    btn.setAttribute('aria-label', 'Added to flashcards');
  }

  async function playAll(s, btn) {
    const run = ++playAllRun;
    stopAll();
    btn.textContent = '■ Stop';
    btn.onclick = () => { playAllRun++; stopAll(); btn.textContent = '▶ Play all'; btn.onclick = () => playAll(s, btn); };
    for (const [es] of s.phrases) {
      if (run !== playAllRun) return;
      await speak(es, { rate: currentRate() });
      await new Promise(r => setTimeout(r, 400));
    }
    if (run === playAllRun) { btn.textContent = '▶ Play all'; btn.onclick = () => playAll(s, btn); }
  }

  function render() {
    const q = query.trim().toLowerCase();
    const have = new Set(store.getCards().map(c => c.es.toLowerCase()));
    const sections = STAGES.filter(s => stage === 'all' || s.id === stage).map(s => {
      const phrases = s.phrases.filter(([es, en]) => !q || es.toLowerCase().includes(q) || en.toLowerCase().includes(q));
      if (!phrases.length) return null;
      const playAllBtn = h('button', { type: 'button', class: 'btn small', disabled: !ttsSupported() }, '▶ Play all');
      playAllBtn.onclick = () => playAll(s, playAllBtn);
      return h('section', { class: 'card', style: 'margin-top:1rem' },
        h('div', { class: 'row spread' },
          h('h2', { style: 'margin:0' }, s.name, ' ', h('span', { class: 'muted small', lang: 'es' }, s.es)),
          !q && playAllBtn),
        h('ul', { class: 'list' }, phrases.map(p => {
          const added = have.has(p[0].toLowerCase());
          const addBtn = h('button', {
            type: 'button', class: 'btn small ghost', disabled: added,
            'aria-label': added ? 'Already in flashcards' : `Add "${p[0]}" to flashcards`, title: 'Add to flashcards',
          }, added ? '✓' : '+');
          addBtn.onclick = () => addCard(addBtn, p, s);
          return h('li', { class: 'list-item phrase' },
            playButton(p[0], { label: `Play: ${p[0]}` }),
            h('div', { class: 'list-main' },
              h('div', { class: 'phrase-es', lang: 'es' }, p[0]),
              h('div', { class: 'en' }, p[1])),
            addBtn);
        })));
    }).filter(Boolean);
    list.replaceChildren(...(sections.length ? sections : [h('p', { class: 'muted', style: 'margin-top:1rem' }, 'No phrases match.')]));
  }

  render();
  return () => { playAllRun++; };
}
