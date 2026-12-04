import { h } from '../ui/dom.js';
import { playButton, stopAll } from '../ui/play-button.js';
import * as store from '../store.js';
import { createCard } from '../lib/leitner.js';
import { today } from '../lib/dates.js';
import { translate, cardFrom, MAX_CHARS } from '../lib/translate.js';

const NAMES = { es: 'Spanish', en: 'English' };

export function mount(root) {
  let from = store.getSettings().trFrom === 'en' ? 'en' : 'es';
  let controller = null;
  let lastSource = '';

  const fromLabel = h('span', { class: 'tr-lang' });
  const toLabel = h('span', { class: 'tr-lang' });
  const input = h('textarea', { class: 'tr-input', rows: 4, maxlength: MAX_CHARS, autocomplete: 'off', spellcheck: 'true' });
  const count = h('span', { class: 'small muted' });
  const result = h('div', { class: 'tr-result', 'aria-live': 'polite' });
  const actions = h('div', { class: 'tr-actions' });
  const status = h('p', { class: 'small muted', role: 'status' });
  const go = h('button', { class: 'btn primary', type: 'button', onclick: run }, 'Translate');

  function setDir() {
    fromLabel.textContent = NAMES[from];
    toLabel.textContent = NAMES[from === 'es' ? 'en' : 'es'];
    input.lang = from;
    result.lang = from === 'es' ? 'en' : 'es';
    input.placeholder = from === 'es' ? 'Escribe aquí en español…' : 'Type in English here…';
    store.updateSettings({ trFrom: from });
  }

  function updateCount() {
    count.textContent = `${input.value.length} / ${MAX_CHARS}`;
  }

  function clearResult() {
    result.replaceChildren();
    actions.replaceChildren();
    status.textContent = '';
  }

  async function run() {
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    controller?.abort();
    controller = new AbortController();
    const mine = controller;
    clearResult();
    go.disabled = true;
    status.textContent = 'Translating…';
    const dirFrom = from;
    try {
      const out = await translate(text, dirFrom, dirFrom === 'es' ? 'en' : 'es', { signal: mine.signal });
      if (mine !== controller) return;
      lastSource = text;
      status.textContent = '';
      showResult(text, out, dirFrom);
    } catch (e) {
      if (e?.name === 'AbortError') return;
      status.textContent = '';
      result.replaceChildren(h('p', { class: 'tr-error' }, e.message || 'Something went wrong.'));
    } finally {
      if (mine === controller) go.disabled = false;
    }
  }

  function showResult(source, out, dirFrom) {
    result.replaceChildren(...out.split('\n').map(line => h('p', {}, line || ' ')));
    const spanish = dirFrom === 'es' ? source : out;
    const copy = h('button', { class: 'btn', type: 'button' }, 'Copy');
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(out); copy.textContent = 'Copied ✓'; }
      catch { copy.textContent = 'Copy failed'; }
      setTimeout(() => { copy.textContent = 'Copy'; }, 1800);
    });
    const card = cardFrom(source, out, dirFrom);
    let save = null;
    if (card) {
      const exists = store.getCards().some(c => c.es.toLowerCase() === card.es.toLowerCase());
      save = h('button', { class: 'btn', type: 'button', disabled: exists }, exists ? 'Already in your cards' : '+ Add to flashcards');
      save.addEventListener('click', () => {
        store.upsertCard(createCard({ ...card, tag: 'translator', deck: 'general' }, today()));
        save.textContent = 'Added to your General deck ✓';
        save.disabled = true;
      });
    }
    actions.replaceChildren(
      h('span', { class: 'tr-listen' }, playButton(spanish, { label: 'Listen to the Spanish' }), h('span', { class: 'small muted' }, 'Listen to the Spanish')),
      copy, save);
  }

  const swap = h('button', { class: 'icon-btn tr-swap', type: 'button', 'aria-label': 'Swap languages', title: 'Swap languages' }, '⇄');
  swap.addEventListener('click', () => {
    from = from === 'es' ? 'en' : 'es';
    // Put the last translation into the box so it can be checked the other way.
    const shown = [...result.querySelectorAll('p:not(.tr-error)')].map(p => p.textContent.replace(/ /g, '')).join('\n').trim();
    if (shown && input.value.trim() === lastSource) input.value = shown;
    lastSource = '';
    clearResult();
    setDir();
    updateCount();
    input.focus();
  });

  input.addEventListener('input', updateCount);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); run(); }
  });

  root.append(
    h('div', { class: 'page-head' }, h('h1', {}, 'Translate'), h('p', {}, 'Spanish ↔ English, for words, phrases and short texts.')),
    h('div', { class: 'card stack' },
      h('div', { class: 'tr-dir' }, fromLabel, swap, toLabel),
      h('label', { class: 'sr-only', for: 'tr-input' }, 'Text to translate'),
      Object.assign(input, { id: 'tr-input' }),
      h('div', { class: 'tr-bar' }, count, h('span', { class: 'small muted tr-hint' }, 'Ctrl + Enter to translate'), go),
      status, result, actions),
    h('p', { class: 'small muted', style: 'margin-top:1rem' },
      'Translations come from MyMemory, a free online service, so what you type here is sent to it. Don\'t enter personal details. ',
      'The free limit is about 5,000 characters a day. Machine translation can be wrong: check important text with a person.'),
  );
  setDir();
  updateCount();
  input.focus();

  return () => { controller?.abort(); stopAll(); };
}
