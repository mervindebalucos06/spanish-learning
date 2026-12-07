import { h, segmented, feedback, answerInput, shuffle, emptyState } from '../ui/dom.js';
import * as store from '../store.js';
import { buildDeckSession, reviewCard, boxCounts, nextDueDate, isNew, createCard, deckOf, INTERVALS } from '../lib/leitner.js';

const DECK_NAMES = { all: 'All decks', general: 'General', callcenter: 'Call center', course: 'Course' };
const inDeck = (cards, deck) => (deck === 'all' ? cards : cards.filter(c => deckOf(c) === deck));
import { checkAnswer, CORRECT, WRONG } from '../lib/answer-check.js';
import { today, daysBetween } from '../lib/dates.js';
import { playButton, stopAll } from '../ui/play-button.js';
import { EXAMPLE_EN } from '../../data/example-translations.js';
import { isLimited } from '../access.js';
import { cardsLeft, FREE_LIMITS } from '../lib/access.js';
import { upgradeCard } from '../ui/upgrade.js';

// The card's own English example, or the built-in translation of its example sentence.
export const exampleEnOf = card => (card.exampleEn || '').trim() || (card.example ? EXAMPLE_EN[card.example.trim()] || '' : '');

const withAudio = (el, text, label) => h('div', { class: 'fc-line' }, el, playButton(text, { label }));

let sessionCleanup = null;

export function mount(root, params) {
  const view = params[0] === 'manage' ? 'manage' : 'review';
  const body = h('div');
  root.append(
    h('div', { class: 'page-head' }, h('h1', {}, 'Flashcards'), h('p', {}, 'Spaced repetition with 5 Leitner boxes.')),
    h('div', { class: 'tabs', role: 'tablist' },
      h('button', { role: 'tab', 'aria-selected': String(view === 'review'), class: view === 'review' ? 'active' : '', onclick: () => (location.hash = '#/flashcards') }, 'Review'),
      h('button', { role: 'tab', 'aria-selected': String(view === 'manage'), class: view === 'manage' ? 'active' : '', onclick: () => (location.hash = '#/flashcards/manage') }, 'My cards')),
    body,
  );
  if (view === 'manage') renderManage(body); else renderStart(body);
  return () => { sessionCleanup?.(); sessionCleanup = null; stopAll(); };
}

// ---------------------------------------------------------------------------
// Review: start screen
// ---------------------------------------------------------------------------

function renderStart(body) {
  const settings = store.getSettings();
  const deck = DECK_NAMES[settings.fcDeck] ? settings.fcDeck : 'all';
  const cards = inDeck(store.getCards(), deck);
  const d = today();
  const due = buildDeckSession(cards, d, { deck, newLimit: settings.newPerDay, newSeen: store.newCardsByDeck() });
  // Free plan: a daily number of reviews (the most urgent cards come first in the queue).
  const limited = isLimited();
  const left = limited ? cardsLeft(store.getActivity()[d]?.reviews) : Infinity;
  const queue = due.slice(0, left);
  const counts = boxCounts(cards);
  const newInQueue = queue.filter(isNew).length;

  let mode = settings.fcMode;
  let dir = settings.fcDir;

  const boxes = h('div', { class: 'boxes', 'aria-label': 'Cards per box' },
    counts.map((n, i) => h('div', { class: 'box' }, h('b', {}, n), h('span', {}, `Box ${i + 1} · ${INTERVALS[i]}d`))));

  const deckPicker = h('div', { class: 'option-row', style: 'margin-bottom:1rem' },
    h('span', { class: 'option-label' }, 'Deck'),
    segmented('Deck', Object.entries(DECK_NAMES).map(([k, v]) => [k, k === 'all' ? 'All' : v]), deck, v => {
      store.updateSettings({ fcDeck: v });
      body.replaceChildren();
      renderStart(body);
    }));

  let main;
  if (cards.length === 0) {
    main = emptyState(deck === 'all' ? 'No cards yet' : `No cards in the ${DECK_NAMES[deck]} deck`, 'Add your first card in "My cards".',
      h('a', { class: 'btn primary', href: '#/flashcards/manage' }, 'Add cards'));
  } else if (due.length > 0 && queue.length === 0) {
    main = upgradeCard(`You’ve done today’s ${FREE_LIMITS.cardsPerDay} free reviews 🎉`,
      `Come back tomorrow for ${FREE_LIMITS.cardsPerDay} more, or unlock unlimited reviews. ${due.length} card${due.length === 1 ? ' is' : 's are'} waiting.`);
  } else if (queue.length === 0) {
    const next = nextDueDate(cards);
    const inDays = next ? daysBetween(d, next) : null;
    main = emptyState('¡Todo listo! Nothing due right now.',
      next && inDays > 0 ? `Next review ${inDays === 1 ? 'tomorrow' : `in ${inDays} days`} (${next}).`
        : 'You have reached today\'s limit for new cards. You can raise it in Settings.');
  } else {
    main = h('div', { class: 'card stack' },
      h('div', { class: 'stat-row' },
        h('div', { class: 'stat' }, h('b', {}, queue.length), h('span', {}, 'cards in this session')),
        h('div', { class: 'stat' }, h('b', {}, queue.length - newInQueue), h('span', {}, 'reviews due')),
        h('div', { class: 'stat' }, h('b', {}, newInQueue), h('span', {}, 'new cards'))),
      h('div', { class: 'option-row' }, h('span', { class: 'option-label' }, 'Mode'),
        segmented('Mode', [['flip', 'Flip'], ['type', 'Type answer']], mode, v => { mode = v; store.updateSettings({ fcMode: v }); })),
      h('div', { class: 'option-row' }, h('span', { class: 'option-label' }, 'Direction'),
        segmented('Direction', [['es-en', 'ES → EN'], ['en-es', 'EN → ES'], ['mixed', 'Mixed']], dir, v => { dir = v; store.updateSettings({ fcDir: v }); })),
      h('button', { class: 'btn primary block', type: 'button', onclick: () => startSession(body, shuffleWithinBoxes(queue), mode, dir) },
        `Start review (${queue.length})`),
      limited && h('p', { class: 'small muted', style: 'margin:0;text-align:center' },
        `Free plan: ${left} of ${FREE_LIMITS.cardsPerDay} reviews left today. `, h('a', { href: '#/pay' }, 'Unlock unlimited')));
  }

  body.append(deckPicker, main, h('div', { class: 'card', style: 'margin-top:1rem' },
    h('h3', {}, deck === 'all' ? 'Your boxes' : `Your boxes · ${DECK_NAMES[deck]}`), boxes,
    h('p', { class: 'small muted', style: 'margin:.75rem 0 0' }, 'Right answers move a card up a box (seen less often). Misses send it back to box 1.')));
}

// Keep "lowest box first, new cards last" ordering but avoid always seeing cards in the same order.
// New cards from different decks are mixed together.
export function shuffleWithinBoxes(queue) {
  const groups = new Map();
  for (const c of queue) {
    const k = isNew(c) ? Infinity : c.box;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(c);
  }
  return [...groups.keys()].sort((a, b) => a - b).flatMap(k => shuffle(groups.get(k)));
}

// ---------------------------------------------------------------------------
// Review: session
// ---------------------------------------------------------------------------

function startSession(body, initial, mode, dir) {
  // Each queue item: { id, retry } — retries are extra practice for missed cards
  // at the end of the session and don't change scheduling or stats.
  const queue = initial.map(c => ({ id: c.id, retry: false, dir: pickDir(dir) }));
  const total = queue.length;
  let pos = 0;
  const tally = { correct: 0, almost: 0, wrong: 0 };
  let keyHandler = null;

  function setKeys(fn) {
    if (keyHandler) document.removeEventListener('keydown', keyHandler);
    keyHandler = fn;
    if (fn) document.addEventListener('keydown', fn);
  }

  function grade(item, card, result) {
    if (item.graded) return; // guards against double input (Enter + click)
    item.graded = true;
    if (!item.retry) {
      const ok = result !== WRONG;
      const updated = reviewCard(card, ok, today());
      store.upsertCard(updated);
      store.logCard(result, isNew(card), deckOf(card));
      tally[result]++;
    }
    if (result === WRONG && !item.retry) queue.push({ id: item.id, dir: item.dir, retry: true });
    pos++;
    show();
  }

  function show() {
    setKeys(null);
    stopAll();
    body.replaceChildren();
    if (pos >= queue.length) return finish();

    const item = queue[pos];
    const card = store.getCards().find(c => c.id === item.id);
    if (!card) { pos++; return show(); } // deleted meanwhile

    const toEn = item.dir === 'es-en';
    const prompt = toEn ? card.es : card.en;
    const answer = toEn ? card.en : card.es;
    const done = Math.min(pos, total);

    const head = h('div', { class: 'session-head' },
      h('span', { class: 'small muted' }, item.retry ? 'Practice again' : `${done + 1} / ${total}`),
      h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': done },
        h('div', { style: `width:${(done / total) * 100}%` })),
      h('button', { class: 'btn ghost small', type: 'button', onclick: finish }, 'End'));

    const face = h('div', { class: 'card flashcard' },
      h('div', { class: 'hint' }, toEn ? 'Spanish → English' : 'English → Spanish',
        deckOf(card) === 'callcenter' ? ' · ☎ call center' : '',
        card.tag ? ' · ' : '', card.tag),
      toEn ? withAudio(h('div', { class: 'prompt', lang: 'es' }, prompt), card.es, `Listen: ${card.es}`)
        : h('div', { class: 'prompt', lang: 'en' }, prompt));

    const exampleEn = exampleEnOf(card);
    const reveal = () => face.append(
      h('hr'),
      toEn ? h('div', { class: 'answer', lang: 'en' }, answer)
        : withAudio(h('div', { class: 'answer', lang: 'es' }, answer), card.es, `Listen: ${card.es}`),
      card.example && h('div', { class: 'fc-example' },
        withAudio(h('div', { class: 'example', lang: 'es' }, card.example), card.example, 'Listen to the example'),
        exampleEn && h('div', { class: 'example-en', lang: 'en' }, exampleEn)));

    const controls = h('div', { class: 'stack', style: 'margin-top:1rem' });
    body.append(head, face, controls);

    if (mode === 'flip') {
      const showBtn = h('button', { class: 'btn primary block', type: 'button' }, 'Show answer');
      let revealed = false;
      const gradeButtons = () => {
        if (revealed) return;
        revealed = true;
        reveal();
        controls.replaceChildren(h('div', { class: 'btn-row' },
          h('button', { class: 'btn bad', type: 'button', onclick: () => grade(item, card, WRONG) }, '✗ Missed it'),
          h('button', { class: 'btn ok', type: 'button', onclick: () => grade(item, card, CORRECT) }, '✓ Got it')),
        h('p', { class: 'small muted', style: 'text-align:center' }, 'Keys: 1 = missed, 2 = got it'));
        setKeys(e => {
          if (e.key === '1') grade(item, card, WRONG);
          if (e.key === '2') grade(item, card, CORRECT);
        });
      };
      showBtn.addEventListener('click', gradeButtons);
      controls.append(showBtn);
      setKeys(e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); gradeButtons(); } });
      showBtn.focus();
    } else {
      const input = answerInput({
        placeholder: toEn ? 'Type the English…' : 'Escribe en español…',
        lang: toEn ? 'en' : 'es',
        onSubmit: v => check(v),
      });
      const checkBtn = h('button', { class: 'btn primary block', type: 'button', onclick: () => check(input.value) }, 'Check');
      controls.append(input, checkBtn);
      input.focus();

      let checked = false;
      function check(value) {
        if (checked) return;
        if (!value.trim()) { input.focus(); return; }
        checked = true;
        const res = checkAnswer(value, answer, { lang: toEn ? 'en' : 'es' });
        input.disabled = true;
        reveal();
        const next = h('button', { class: 'btn primary', type: 'button', onclick: () => grade(item, card, res.result) }, 'Next →');
        const override = res.result === WRONG && h('button', {
          class: 'btn ghost', type: 'button', title: 'Count this as correct (e.g. a valid synonym)',
          onclick: () => grade(item, card, CORRECT),
        }, 'I was right');
        checkBtn.replaceWith(feedback(res), h('div', { class: 'btn-row' }, override, next));
        next.focus();
        // Enter moves on, but not the same keypress that submitted the answer
        setTimeout(() => setKeys(e => { if (e.key === 'Enter') { e.preventDefault(); next.click(); } }), 0);
      }
    }
  }

  function finish() {
    setKeys(null);
    const reviewed = tally.correct + tally.almost + tally.wrong;
    body.replaceChildren(h('div', { class: 'card empty stack' },
      h('h2', {}, reviewed ? '¡Buen trabajo!' : 'Session ended'),
      h('div', { class: 'stat-row' },
        h('div', { class: 'stat' }, h('b', {}, reviewed), h('span', {}, 'reviewed')),
        h('div', { class: 'stat' }, h('b', { style: 'color:var(--ok)' }, tally.correct), h('span', {}, 'correct')),
        h('div', { class: 'stat' }, h('b', { style: 'color:var(--almost)' }, tally.almost), h('span', {}, 'almost (accents)')),
        h('div', { class: 'stat' }, h('b', { style: 'color:var(--bad)' }, tally.wrong), h('span', {}, 'missed'))),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', type: 'button', onclick: () => { body.replaceChildren(); renderStart(body); } }, 'Back to cards'),
        h('a', { class: 'btn primary', href: '#/' }, 'See progress'))));
  }

  sessionCleanup = () => { setKeys(null); stopAll(); };
  show();
}

function pickDir(dir) {
  return dir === 'mixed' ? (Math.random() < 0.5 ? 'es-en' : 'en-es') : dir;
}

// ---------------------------------------------------------------------------
// Manage: add / edit / delete
// ---------------------------------------------------------------------------

function renderManage(body) {
  let editing = null; // card being edited, or null when adding
  let query = '';
  let tagFilter = '';
  let deckFilter = 'all';

  const fields = {
    es: h('input', { type: 'text', required: true, lang: 'es', placeholder: 'la palabra', autocomplete: 'off' }),
    en: h('input', { type: 'text', required: true, lang: 'en', placeholder: 'the word (commas for alternatives)', autocomplete: 'off' }),
    example: h('input', { type: 'text', lang: 'es', placeholder: 'Una frase de ejemplo.', autocomplete: 'off' }),
    exampleEn: h('input', { type: 'text', lang: 'en', placeholder: 'An example sentence.', autocomplete: 'off', 'data-accents': 'off' }),
    tag: h('input', { type: 'text', placeholder: 'e.g. verb, food', autocomplete: 'off', list: 'tag-list' }),
    deck: h('select', {}, ['general', 'callcenter', 'course'].map(k => h('option', { value: k }, DECK_NAMES[k]))),
  };
  const defaultDeck = () => (['callcenter', 'course'].includes(store.getSettings().fcDeck) ? store.getSettings().fcDeck : 'general');
  const tagList = h('datalist', { id: 'tag-list' });
  const formTitle = h('h2', {}, 'Add a card');
  const submitBtn = h('button', { class: 'btn primary', type: 'submit' }, 'Add card');
  const cancelBtn = h('button', { class: 'btn', type: 'button', hidden: true, onclick: () => setEditing(null) }, 'Cancel');
  const formMsg = h('p', { class: 'small muted', role: 'status', style: 'margin:0' });

  const form = h('form', { class: 'card stack', onsubmit: onSave },
    formTitle,
    h('div', { class: 'form-grid' },
      h('label', { class: 'field' }, h('span', {}, 'Spanish *'), fields.es),
      h('label', { class: 'field' }, h('span', {}, 'English *'), fields.en),
      h('label', { class: 'field full' }, h('span', {}, 'Example sentence'), fields.example),
      h('label', { class: 'field full' }, h('span', {}, 'Example in English (optional)'), fields.exampleEn),
      h('label', { class: 'field' }, h('span', {}, 'Tag'), fields.tag),
      h('label', { class: 'field' }, h('span', {}, 'Deck'), fields.deck)),
    tagList,
    h('div', { class: 'row' }, submitBtn, cancelBtn, formMsg));

  const search = h('input', { type: 'search', placeholder: 'Search cards…', 'aria-label': 'Search cards', oninput: e => { query = e.target.value; renderList(); } });
  const tagSelect = h('select', { 'aria-label': 'Filter by tag', onchange: e => { tagFilter = e.target.value; renderList(); } });
  const deckSelect = h('select', { 'aria-label': 'Filter by deck', onchange: e => { deckFilter = e.target.value; renderList(); } },
    Object.entries(DECK_NAMES).map(([k, v]) => h('option', { value: k }, v)));
  const count = h('p', { class: 'small muted', style: 'margin:0 0 .25rem' });
  const list = h('ul', { class: 'list' });

  body.append(form,
    h('div', { class: 'card', style: 'margin-top:1rem' },
      h('div', { class: 'toolbar' }, search, deckSelect, tagSelect), count, list));

  function setEditing(card) {
    editing = card;
    for (const k of Object.keys(fields)) fields[k].value = card ? card[k] ?? '' : '';
    if (card) fields.exampleEn.value = exampleEnOf(card);
    fields.deck.value = card ? deckOf(card) : defaultDeck();
    formTitle.textContent = card ? 'Edit card' : 'Add a card';
    submitBtn.textContent = card ? 'Save changes' : 'Add card';
    cancelBtn.hidden = !card;
    formMsg.textContent = '';
    if (card) { form.scrollIntoView({ behavior: 'smooth', block: 'start' }); fields.es.focus(); }
  }

  function onSave(e) {
    e.preventDefault();
    const data = Object.fromEntries(Object.entries(fields).map(([k, el]) => [k, el.value.trim()]));
    if (!data.es || !data.en) { formMsg.textContent = 'Spanish and English are required.'; return; }
    const dup = store.getCards().find(c => c.es.toLowerCase() === data.es.toLowerCase() && c.id !== editing?.id);
    if (dup && !confirm(`You already have a card for "${dup.es}". Save anyway?`)) return;

    if (editing) {
      store.upsertCard({ ...editing, ...data, tag: data.tag.toLowerCase() });
      setEditing(null);
      formMsg.textContent = 'Card updated.';
    } else {
      store.upsertCard(createCard(data, today()));
      const keepTag = data.tag;
      setEditing(null);
      fields.tag.value = keepTag; // handy when adding several cards with one tag
      fields.deck.value = data.deck;
      formMsg.textContent = `Added "${data.es}".`;
      fields.es.focus();
    }
    renderList();
  }

  function renderList() {
    const all = store.getCards();
    const cards = inDeck(all, deckFilter);
    const tags = [...new Set(cards.map(c => c.tag).filter(Boolean))].sort();
    tagSelect.replaceChildren(h('option', { value: '' }, 'All tags'), tags.map(t => h('option', { value: t, selected: t === tagFilter }, t)));
    tagList.replaceChildren(...[...new Set(all.map(c => c.tag).filter(Boolean))].sort().map(t => h('option', { value: t })));
    if (!tags.includes(tagFilter)) tagFilter = '';

    const q = query.trim().toLowerCase();
    const shown = cards
      .filter(c => !tagFilter || c.tag === tagFilter)
      .filter(c => !q || [c.es, c.en, c.example].some(f => f.toLowerCase().includes(q)))
      .sort((a, b) => a.es.localeCompare(b.es, 'es'));

    count.textContent = `${shown.length} of ${all.length} cards`;
    list.replaceChildren(...shown.map(c => h('li', { class: 'list-item' },
      h('div', { class: 'list-main' },
        h('div', {}, h('span', { class: 'es', lang: 'es' }, c.es), ' ',
          deckOf(c) === 'callcenter' && deckFilter === 'all' ? [h('span', { class: 'chip', title: 'Call center deck' }, '☎'), ' '] : null,
          c.tag && h('span', { class: 'chip' }, c.tag), ' ',
          h('span', { class: 'chip primary', title: `Due ${c.due}` }, `Box ${c.box}`)),
        h('div', { class: 'en' }, c.en),
        c.example && h('div', { class: 'ex', lang: 'es' }, c.example),
        c.example && exampleEnOf(c) && h('div', { class: 'ex ex-en', lang: 'en' }, exampleEnOf(c))),
      h('div', { class: 'list-actions' },
        h('button', { class: 'btn small', type: 'button', 'aria-label': `Edit ${c.es}`, onclick: () => setEditing(c) }, 'Edit'),
        h('button', {
          class: 'btn small bad', type: 'button', 'aria-label': `Delete ${c.es}`,
          onclick: () => {
            if (!confirm(`Delete "${c.es}"?`)) return;
            store.deleteCard(c.id);
            if (editing?.id === c.id) setEditing(null);
            renderList();
          },
        }, 'Delete')))));
    if (!shown.length) list.append(h('li', { class: 'list-item muted' }, 'No cards match.'));
  }

  fields.deck.value = defaultDeck();
  renderList();
}
