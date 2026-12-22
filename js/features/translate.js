import { h, segmented } from '../ui/dom.js';
import { playButton, stopAll } from '../ui/play-button.js';
import * as store from '../store.js';
import { createCard } from '../lib/leitner.js';
import { today } from '../lib/dates.js';
import { translate, cardFrom, MAX_CHARS } from '../lib/translate.js';
import { mountPractice } from './translate-practice.js';

const NAMES = { es: 'Spanish', en: 'English' };
const MODES = [['online', 'Online translation'], ['dict', 'Offline dictionary']];

// The dictionary module is large, so it loads only when first needed.
let dictModule = null;
const loadDict = () => (dictModule ??= import('../lib/dictionary.js'));

// Translator and Practice tabs, shown at the top of both views.
function pageHead(view) {
  return [
    h('div', { class: 'page-head' }, h('h1', {}, 'Translate'),
      h('p', {}, view === 'practice'
        ? 'Practise translating sentences from the lessons you\'ve learned, both ways.'
        : 'Spanish ↔ English, for words, phrases and short texts.')),
    h('div', { class: 'option-row', style: 'margin-bottom:1rem' },
      segmented('Translate page', [['tool', 'Translator'], ['practice', 'Practice']], view,
        v => { location.hash = v === 'practice' ? '#/translate/practice' : '#/translate'; })),
  ];
}

export function mount(root, params = []) {
  if (params[0] === 'practice') {
    root.append(...pageHead('practice'));
    return mountPractice(root);
  }
  const settings = store.getSettings();
  let from = settings.trFrom === 'en' ? 'en' : 'es';
  let mode = settings.trMode === 'dict' || !navigator.onLine ? 'dict' : 'online';
  let controller = null;
  let lastSource = '';
  let lastOutput = '';

  const fromLabel = h('span', { class: 'tr-lang' });
  const toLabel = h('span', { class: 'tr-lang' });
  const input = h('textarea', { id: 'tr-input', class: 'tr-input', rows: 4, maxlength: MAX_CHARS, autocomplete: 'off', spellcheck: 'true' });
  const count = h('span', { class: 'small muted' });
  const result = h('div', { class: 'tr-result', 'aria-live': 'polite' });
  const actions = h('div', { class: 'tr-actions' });
  const dictBox = h('div', { class: 'tr-dict', 'aria-live': 'polite' });
  const status = h('p', { class: 'small muted', role: 'status' });
  const note = h('p', { class: 'small muted', style: 'margin-top:1rem' });
  const go = h('button', { class: 'btn primary', type: 'button', onclick: run });

  function setDir() {
    fromLabel.textContent = NAMES[from];
    toLabel.textContent = NAMES[from === 'es' ? 'en' : 'es'];
    input.lang = from;
    result.lang = from === 'es' ? 'en' : 'es';
    input.placeholder = from === 'es' ? 'Escribe aquí en español…' : 'Type in English here…';
    store.updateSettings({ trFrom: from });
  }

  function setMode() {
    go.textContent = mode === 'dict' ? 'Look up' : 'Translate';
    note.textContent = mode === 'dict'
      ? 'The offline dictionary uses the words taught on this site: course lessons, themes, flashcards, readings, call-center terms and every form of the drill verbs. '
        + 'It works without internet once this page is open, but it only knows those words, so for full sentences it looks up each word. To browse every word A–Z, open the Dictionary page.'
      : 'Translations come from MyMemory, a free online service, so what you type here is sent to it. Don\'t enter personal details. '
        + 'The free limit is about 5,000 characters a day. Machine translation can be wrong: check important text with a person.';
  }

  const updateCount = () => { count.textContent = `${input.value.length} / ${MAX_CHARS}`; };

  function clearResult() {
    result.replaceChildren();
    actions.replaceChildren();
    dictBox.replaceChildren();
    status.textContent = '';
    lastOutput = '';
  }

  async function run() {
    const text = input.value.trim();
    if (!text) { input.focus(); return; }
    controller?.abort();
    controller = new AbortController();
    const mine = controller;
    clearResult();
    lastSource = text;
    if (mode === 'dict') { await showDictionary(text, from); return; }

    go.disabled = true;
    status.textContent = 'Translating…';
    const dirFrom = from;
    try {
      const out = await translate(text, dirFrom, dirFrom === 'es' ? 'en' : 'es', { signal: mine.signal });
      if (mine !== controller) return;
      status.textContent = '';
      showResult(text, out, dirFrom);
    } catch (e) {
      if (e?.name === 'AbortError' || mine !== controller) return;
      status.textContent = '';
      result.replaceChildren(h('p', { class: 'tr-error' }, e.message || 'Something went wrong.'));
      if (e.kind === 'network' || e.kind === 'limit') {
        await showDictionary(text, dirFrom, 'Meanwhile, here is what the offline dictionary has:');
      }
    } finally {
      if (mine === controller) go.disabled = false;
    }
  }

  function cardButton(card) {
    const exists = store.getCards().some(c => c.es.toLowerCase() === card.es.toLowerCase());
    const btn = h('button', { class: 'btn small', type: 'button', disabled: exists }, exists ? 'In your cards' : '+ Card');
    btn.addEventListener('click', () => {
      store.upsertCard(createCard({ es: card.es, en: card.en, tag: 'translator', deck: 'general' }, today()));
      btn.textContent = 'Added ✓';
      btn.disabled = true;
    });
    return btn;
  }

  function showResult(source, out, dirFrom) {
    lastOutput = out;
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

  // ---- Offline dictionary ----------------------------------------------------

  function entryRow(e) {
    return h('li', { class: 'tr-entry' },
      h('span', { class: 'tr-entry-main' },
        h('strong', { lang: 'es' }, e.es), ' ', h('span', { class: 'muted' }, '—'), ' ', h('span', { lang: 'en' }, e.en)),
      h('span', { class: 'tr-entry-side' },
        playButton(e.es, { label: `Listen: ${e.es}` }),
        h('a', { class: 'small', href: e.href }, e.src),
        e.es.length <= 80 && cardButton(e)));
  }

  function formRow(f) {
    return h('li', { class: 'tr-entry' },
      h('span', { class: 'tr-entry-main' },
        'Form of ', h('strong', { lang: 'es' }, f.inf), ' (', f.en, '): ',
        h('span', { class: 'muted' }, f.person ? `${f.tense}, ${f.person}` : f.tense)),
      h('span', { class: 'tr-entry-side' }, h('a', { class: 'small', href: f.href }, 'Verb table')));
  }

  function block(r) {
    return [
      r.accentHint && h('p', { class: 'small muted' }, 'No exact match, so accents were ignored:'),
      h('ul', { class: 'tr-entries' }, r.forms.map(formRow), r.entries.map(entryRow)),
    ];
  }

  async function showDictionary(text, dirFrom, heading) {
    let dict;
    try { dict = await loadDict(); } catch {
      dictBox.replaceChildren(h('p', { class: 'tr-error' }, 'The dictionary could not be loaded. Reload the page while online once, then it works offline.'));
      return;
    }
    const r = dict.lookup(text, dirFrom);
    const parts = [heading && h('h3', { class: 'tr-dict-head' }, heading)];
    if (r.whole) parts.push(...block(r.whole));
    else if (r.words.length) {
      parts.push(h('p', { class: 'small muted' }, 'No match for the whole text, so here is each word:'));
      for (const w of r.words) {
        const hit = w.entries.length || w.forms.length;
        parts.push(h('div', { class: 'tr-word' },
          h('h4', { lang: dirFrom }, w.word),
          hit ? block(w) : h('p', { class: 'small muted' }, 'Not in the site dictionary.')));
      }
    } else {
      parts.push(h('p', { class: 'muted' }, 'Not in the site dictionary. ',
        navigator.onLine && mode === 'dict' ? 'Try the online translation for words the site doesn\'t teach.' : ''));
    }
    dictBox.replaceChildren(...parts.filter(Boolean));
  }

  // ---- Controls --------------------------------------------------------------

  const swap = h('button', { class: 'icon-btn tr-swap', type: 'button', 'aria-label': 'Swap languages', title: 'Swap languages' }, '⇄');
  swap.addEventListener('click', () => {
    from = from === 'es' ? 'en' : 'es';
    // Put the last translation into the box so it can be checked the other way.
    if (lastOutput && input.value.trim() === lastSource) input.value = lastOutput;
    lastSource = '';
    clearResult();
    setDir();
    updateCount();
    input.focus();
  });

  input.addEventListener('input', updateCount);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || (mode === 'dict' && !e.shiftKey))) { e.preventDefault(); run(); }
  });

  const onOffline = () => {
    if (mode === 'online') status.textContent = 'You are offline. Switch to the offline dictionary to keep looking words up.';
  };
  const onOnline = () => { if (status.textContent.startsWith('You are offline')) status.textContent = ''; };
  window.addEventListener('offline', onOffline);
  window.addEventListener('online', onOnline);

  root.append(
    ...pageHead('tool'),
    h('div', { class: 'option-row', style: 'margin-bottom:1rem' },
      segmented('Translator', MODES, mode, v => { mode = v; store.updateSettings({ trMode: v }); clearResult(); setMode(); if (input.value.trim()) run(); else input.focus(); })),
    h('div', { class: 'card stack' },
      h('div', { class: 'tr-dir' }, fromLabel, swap, toLabel),
      h('label', { class: 'sr-only', for: 'tr-input' }, 'Text to translate'),
      input,
      h('div', { class: 'tr-bar' }, count, h('span', { class: 'small muted tr-hint' }, 'Ctrl + Enter'), go),
      status, result, actions, dictBox),
    note,
  );
  setDir();
  setMode();
  updateCount();
  if (!navigator.onLine && mode === 'online') onOffline();
  loadDict().catch(() => {}); // fetch it now so it's ready if the connection drops
  input.focus();

  return () => {
    controller?.abort();
    stopAll();
    window.removeEventListener('offline', onOffline);
    window.removeEventListener('online', onOnline);
  };
}
