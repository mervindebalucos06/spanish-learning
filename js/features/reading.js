import { h, emptyState, segmented } from '../ui/dom.js';
import * as store from '../store.js';
import { READINGS, WORD_RE } from '../../data/readings.js';
import { COMMON } from '../../data/common-words.js';
import { inputTimer } from '../ui/input-timer.js';

const LEVELS = ['A1', 'A2', 'A2+', 'B1', 'B2', 'C1', 'C2'];
const FILTERS = [['all', 'All'], ['A1', 'A1'], ['A2', 'A2'], ['B1', 'B1'], ['B2', 'B2'], ['C1', 'C1'], ['C2', 'C2']];
const inFilter = (level, f) => f === 'all' || level.replace('+', '') === f;

export function lookup(reading, word) {
  const k = word.toLowerCase();
  return reading.glossary[k] ?? COMMON[k] ?? null;
}

export function splitSentences(paragraph) {
  return paragraph.split(/(?<=[.!?…])\s+/).filter(Boolean);
}

let cleanup = null;

export function mount(root, params) {
  const reading = READINGS.find(r => r.id === params[0]);
  if (params[0] && !reading) root.append(emptyState('Passage not found', null, h('a', { class: 'btn', href: '#/reading' }, 'All passages')));
  else if (reading) renderReading(root, reading);
  else renderIndex(root);
  return () => { cleanup?.(); cleanup = null; };
}

function renderIndex(root) {
  const rec = store.getRecord('reading');
  const list = h('div');
  const draw = f => list.replaceChildren(...LEVELS.filter(l => inFilter(l, f) && READINGS.some(r => r.level === l)).map(level => h('section', { style: 'margin-bottom:1.25rem' },
      h('h2', { class: 'small muted', style: 'text-transform:uppercase;letter-spacing:.08em' }, `Level ${level}`),
      h('div', { class: 'grid' }, READINGS.filter(r => r.level === level).map(r => {
        const best = rec[r.id]?.best;
        const words = r.text.match(WORD_RE).length;
        return h('a', { class: 'card theme-card', href: `#/reading/${r.id}` },
          h('div', {},
            h('div', { class: 'theme-name', lang: 'es' }, r.title),
            h('div', { class: 'small', style: 'margin-top:.35rem' },
              h('span', { class: 'chip' }, `${words} words`), ' ',
              best != null && h('span', { class: 'chip primary' }, `✓ ${best}/${r.questions.length}`))));
      })))));
  const saved = store.getSettings().readingLevel || 'all';
  root.append(
    h('div', { class: 'page-head' }, h('h1', {}, 'Reading'), h('p', {}, 'Graded texts from A1 to C2. Tap any word for its translation, then answer the questions.')),
    h('a', { class: 'card row spread', href: '#/stories', style: 'margin-bottom:1rem;text-decoration:none;color:inherit' },
      h('div', {}, h('strong', {}, '❝ Stories'), h('div', { class: 'small muted' }, '26 easy-to-follow stories you can read or listen to, with audio and listen mode.')),
      h('span', { class: 'btn primary small' }, 'Open →')),
    h('div', { class: 'option-row', style: 'margin-bottom:1rem' }, h('span', { class: 'option-label' }, 'Level'),
      segmented('Reading level', FILTERS, saved, f => { store.updateSettings({ readingLevel: f }); draw(f); })),
    list);
  draw(saved);
}

// ---------------------------------------------------------------------------

function renderReading(root, r) {
  const sentences = [];
  let selected = null;

  // ---- word panel
  const panelWord = h('div', { class: 'wp-word', lang: 'es' });
  const panelTr = h('div', { class: 'wp-tr' });
  const addBtn = h('button', { class: 'btn small', type: 'button' }, '+ Flashcard');
  const panel = h('div', { class: 'word-panel', hidden: true, role: 'dialog', 'aria-label': 'Word translation', 'aria-live': 'polite' },
    h('div', { class: 'wp-main' }, panelWord, panelTr),
    addBtn,
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', onclick: () => closePanel() }, '✕'));

  function closePanel() {
    panel.hidden = true;
    selected?.classList.remove('selected');
    selected = null;
  }

  function openWord(span) {
    selected?.classList.remove('selected');
    selected = span;
    span.classList.add('selected');
    const word = span.textContent;
    const tr = lookup(r, word);
    panelWord.textContent = word;
    panelTr.textContent = tr ?? 'No translation available';
    const card = { es: word.toLowerCase(), en: tr ?? '', example: sentences[span.dataset.s], tag: 'reading' };
    const exists = store.getCards().some(c => c.es.toLowerCase() === card.es);
    addBtn.disabled = !tr || exists;
    addBtn.textContent = exists ? '✓ In flashcards' : '+ Flashcard';
    addBtn.onclick = () => {
      store.addCardsIfMissing([card]);
      addBtn.disabled = true;
      addBtn.textContent = '✓ Added';
    };
    panel.hidden = false;
  }

  // ---- passage
  const passage = h('div', { class: 'passage', lang: 'es' },
    r.text.split(/\n\s*\n/).map(para => h('p', {}, splitSentences(para.trim()).map((sentence, k, all) => {
      const idx = sentences.push(sentence) - 1;
      const parts = [];
      let last = 0;
      for (const m of sentence.matchAll(WORD_RE)) {
        if (m.index > last) parts.push(sentence.slice(last, m.index));
        parts.push(h('span', { class: 'w', tabindex: '0', role: 'button', dataset: { s: idx } }, m[0]));
        last = m.index + m[0].length;
      }
      parts.push(sentence.slice(last));
      if (k < all.length - 1) parts.push(' ');
      return parts;
    }))));

  passage.addEventListener('click', e => {
    const w = e.target.closest('.w');
    if (w) openWord(w);
  });
  passage.addEventListener('keydown', e => {
    const w = e.target.closest('.w');
    if (w && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openWord(w); }
  });
  const onKey = e => { if (e.key === 'Escape') closePanel(); };
  document.addEventListener('keydown', onKey);
  const timer = inputTimer('read');
  timer.start();
  cleanup = () => { document.removeEventListener('keydown', onKey); timer.pause(); };

  root.append(
    h('a', { href: '#/reading', class: 'btn ghost small', style: 'margin-bottom:.5rem' }, '← All passages'),
    h('div', { class: 'page-head' },
      h('h1', { lang: 'es' }, r.title),
      h('p', {}, h('span', { class: 'chip primary' }, r.level), ' Tap any word to see its translation.')),
    h('div', { class: 'card' }, passage),
    renderQuestions(r),
    panel);
}

function renderQuestions(r) {
  const chosen = r.questions.map(() => null);
  const wrap = h('div', { class: 'card stack', style: 'margin-top:1rem' });
  const checkBtn = h('button', { class: 'btn primary', type: 'button', disabled: true }, 'Check answers');
  const result = h('div', { role: 'status' });

  const blocks = r.questions.map((q, qi) => {
    const buttons = q.options.map((opt, oi) => h('button', {
      class: 'btn option', type: 'button', 'aria-pressed': 'false', lang: 'es',
      onclick: () => {
        chosen[qi] = oi;
        buttons.forEach((b, k) => b.setAttribute('aria-pressed', String(k === oi)));
        checkBtn.disabled = chosen.includes(null);
      },
    }, opt));
    return { buttons, el: h('fieldset', { class: 'question' }, h('legend', { lang: 'es' }, `${qi + 1}. ${q.q}`), h('div', { class: 'options' }, buttons)) };
  });

  checkBtn.addEventListener('click', () => {
    let score = 0;
    r.questions.forEach((q, qi) => {
      const right = chosen[qi] === q.answer;
      if (right) score++;
      blocks[qi].buttons.forEach((b, k) => {
        b.disabled = true;
        if (k === q.answer) b.classList.add('ok');
        else if (k === chosen[qi]) b.classList.add('bad');
      });
    });
    const rec = store.getRecord('reading');
    const prev = rec[r.id]?.best ?? -1;
    store.setRecord('reading', { ...rec, [r.id]: { best: Math.max(prev, score), last: score } });
    store.logEvent('readings');

    const n = r.questions.length;
    result.replaceChildren(h('div', { class: `feedback fb-${score === n ? 'correct' : score >= n / 2 ? 'almost' : 'wrong'}` },
      h('div', { class: 'fb-title' }, `${score} / ${n} correct`, score === n ? ' — ¡perfecto!' : '')));
    checkBtn.replaceWith(h('div', { class: 'btn-row' },
      h('button', { class: 'btn', type: 'button', onclick: () => wrap.replaceWith(renderQuestions(r)) }, 'Try again'),
      nextLink(r)));
  });

  wrap.append(h('h2', {}, 'Comprehension'), ...blocks.map(b => b.el), result, checkBtn);
  return wrap;
}

function nextLink(r) {
  const i = READINGS.indexOf(r);
  const next = READINGS[i + 1];
  return next
    ? h('a', { class: 'btn primary', href: `#/reading/${next.id}` }, 'Next passage →')
    : h('a', { class: 'btn primary', href: '#/reading' }, 'All passages');
}
