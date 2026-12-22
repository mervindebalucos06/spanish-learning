// Dictionary page (#/dictionary): every word the site teaches, A–Z, searchable in
// Spanish or English, filterable by level. #/dictionary/word/<word> shows one word:
// meanings, audio, where it is taught, example sentences from the lessons and,
// for verbs, the present tense. #/dictionary/quiz quizzes the words in the current list.
// Words already in the learner's flashcards are marked ✓. Works offline.
import { h } from '../ui/dom.js';
import { playButton, stopAll } from '../ui/play-button.js';
import * as store from '../store.js';
import { runWordQuiz } from '../ui/word-quiz.js';
import { fromDictionary } from '../lib/mistakes.js';
import {
  headwords, browse, search, wordByKey, verbFormsOf, presentOf, examplesFor, LEVELS, ALPHABET,
  savedSet, isSaved, filterSaved, quizPairs, QUIZ_MIN,
} from '../lib/dictionary-browse.js';

const PAGE_SIZE = 60;
const wordHref = w => `#/dictionary/word/${encodeURIComponent(w.key)}`;

// The list's filters survive a visit to a word page and back.
const state = { query: '', letter: 'A', level: '', saved: 'all', shown: PAGE_SIZE };
const SAVED_MODES = [['all', 'All words'], ['new', 'Not saved yet'], ['saved', '✓ In my flashcards']];

export function mount(root, params = []) {
  if (params[0] === 'word' && params[1]) return mountWord(root, params[1]);
  if (params[0] === 'quiz') return mountQuiz(root);
  return mountList(root);
}

// The words the list shows now (search or letter, level, saved filter): also what the quiz uses.
function currentList(saved) {
  const q = state.query.trim();
  const base = q ? search(q, { level: state.level, limit: 200 }) : browse({ letter: state.letter, level: state.level });
  return filterSaved(base, saved, state.saved);
}

// "A1 words under C, not saved yet" (n = 1 says "word").
function describeList(n = 2) {
  const q = state.query.trim();
  const noun = n === 1 ? 'word' : 'words';
  const saved = { new: ', not saved yet', saved: ', in your flashcards' }[state.saved] || '';
  return `${state.level ? `${state.level} ` : ''}${noun} ${q ? `matching “${q}”` : `under ${state.letter}`}${saved}`;
}

function cardFor(w) {
  const ex = examplesFor(w, 1)[0];
  return { es: w.es, en: w.meanings.join(', '), example: ex?.es || w.examples[0] || '', exampleEn: ex?.en || '', tag: 'dictionary', deck: 'general' };
}

// ---- The list --------------------------------------------------------------

function mountList(root) {
  const words = headwords();
  const input = h('input', {
    type: 'search', id: 'dict-search', class: 'dict-search', value: state.query, autocomplete: 'off', spellcheck: 'false',
    placeholder: 'Search in Spanish or English…', 'aria-label': 'Search the dictionary',
  });
  let saved = savedSet(store.getCards());
  const progress = h('p', { class: 'small muted dict-progress' });
  const levelBar = h('div', { class: 'row dict-levels', role: 'group', 'aria-label': 'Level' });
  const savedBar = h('div', { class: 'row dict-levels', role: 'group', 'aria-label': 'Show' });
  const quizBtn = h('a', { class: 'btn small primary', href: '#/dictionary/quiz' }, 'Quiz me on these');
  const letterBar = h('nav', { class: 'dict-letters', 'aria-label': 'Letters' });
  const summary = h('p', { class: 'small muted', role: 'status', style: 'margin:.25rem 0 .5rem' });
  const hint = h('div');
  const list = h('ul', { class: 'list dict-list' });
  const more = h('button', { type: 'button', class: 'btn', hidden: true }, 'Show more');

  function chip(label, pressed, onClick, disabled = false) {
    return h('button', { type: 'button', class: 'chip-toggle', 'aria-pressed': String(pressed), disabled, onclick: onClick }, label);
  }

  function drawLevels() {
    levelBar.replaceChildren(
      chip('All levels', !state.level, () => setLevel('')),
      ...LEVELS.map(l => chip(l, state.level === l, () => setLevel(l))));
  }

  function drawSaved() {
    savedBar.replaceChildren(...SAVED_MODES.map(([m, label]) =>
      chip(label, state.saved === m, () => { state.saved = m; state.shown = PAGE_SIZE; drawSaved(); draw(); })));
  }

  function drawProgress() {
    const n = words.filter(w => isSaved(w, saved)).length;
    progress.replaceChildren(`You have saved ${n.toLocaleString('en')} of these words to your flashcards`, n ? '.' : '. Tap + on a word to save it.');
  }

  // ✓ if the word is in the flashcards, otherwise a + button that adds it.
  function saveButton(w) {
    if (isSaved(w, saved)) return h('span', { class: 'dict-saved', title: 'In your flashcards', 'aria-label': 'In your flashcards' }, '✓');
    return h('button', {
      type: 'button', class: 'dict-add', title: 'Add to flashcards', 'aria-label': `Add ${w.es} to flashcards`,
      onclick: e => {
        store.addCardsIfMissing([cardFor(w)]);
        saved = savedSet(store.getCards());
        e.currentTarget.replaceWith(saveButton(w));
        drawProgress();
      },
    }, '+');
  }

  function drawLetters() {
    const pool = state.level ? browse({ level: state.level }) : words;
    const counts = new Map();
    for (const w of pool) counts.set(w.letter, (counts.get(w.letter) || 0) + 1);
    letterBar.hidden = !!state.query.trim();
    letterBar.replaceChildren(...ALPHABET.map(L => {
      const n = counts.get(L) || 0;
      return h('button', {
        type: 'button', class: 'dict-letter', 'aria-pressed': String(state.letter === L), disabled: !n,
        'aria-label': `${L}: ${n} words`, onclick: () => { state.letter = L; state.shown = PAGE_SIZE; draw(); },
      }, L);
    }));
  }

  function row(w) {
    return h('li', { class: 'list-item' },
      h('div', { class: 'list-main' },
        h('a', { class: 'es dict-word', href: wordHref(w), lang: 'es' }, w.es),
        h('div', { class: 'en' }, w.meanings.slice(0, 2).join('; '))),
      h('div', { class: 'list-actions' },
        w.level && h('span', { class: 'chip' }, w.level),
        playButton(w.es, { label: `Listen: ${w.es}` }),
        saveButton(w)));
  }

  function draw() {
    stopAll();
    drawLetters();
    const q = state.query.trim();
    const found = currentList(saved);
    quizBtn.hidden = found.length < QUIZ_MIN;
    quizBtn.textContent = found.length > 10 ? 'Quiz me on 10 of these' : `Quiz me on these ${found.length}`;

    // "tengo", "fuimos": point to the verb it comes from.
    const forms = q ? verbFormsOf(q) : [];
    hint.replaceChildren(forms.length ? h('p', { class: 'dict-hint' },
      h('strong', { lang: 'es' }, q), ' is a form of ',
      forms.slice(0, 3).map((f, i) => {
        const w = wordByKey(f.inf);
        const label = `${f.inf} (${f.person ? `${f.tense}, ${f.person}` : f.tense})`;
        return [i ? ', ' : '', w ? h('a', { href: wordHref(w), lang: 'es' }, label) : h('a', { href: f.href, lang: 'es' }, label)];
      }), '.') : []);

    summary.textContent = found.length ? `${q && found.length >= 200 ? '200+' : found.length} ${describeList(found.length)}` : ''; // search stops at 200

    if (!found.length) {
      list.replaceChildren(h('li', { class: 'empty' },
        h('p', {}, `No ${describeList()}.`),
        state.saved !== 'all' && h('button', { type: 'button', class: 'btn small', onclick: () => { state.saved = 'all'; drawSaved(); draw(); } }, 'Show all words'),
        q && state.saved === 'all' && h('p', { class: 'small muted' }, 'The dictionary has the words taught on this site. For anything else, try ',
          h('a', { href: '#/translate' }, 'the translator'), '.')));
      more.hidden = true;
      return;
    }
    list.replaceChildren(...found.slice(0, state.shown).map(row));
    more.hidden = found.length <= state.shown;
  }

  function setLevel(l) { state.level = l; state.shown = PAGE_SIZE; drawLevels(); draw(); }

  let timer = null;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.query = input.value; state.shown = PAGE_SIZE; draw(); }, 120);
  });
  input.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const first = list.querySelector('a.dict-word');
    if (first && state.query.trim()) location.hash = first.getAttribute('href');
  });
  more.addEventListener('click', () => {
    state.shown += PAGE_SIZE;
    const before = list.children.length;
    draw();
    list.children[before]?.querySelector('a')?.focus();
  });

  root.append(
    h('div', { class: 'page-head' }, h('h1', {}, 'Dictionary'),
      h('p', {}, `${words.length.toLocaleString('en')} Spanish words and expressions from the course, themes, verbs and readings. Tap a word for examples and audio.`),
      progress),
    h('div', { class: 'card stack' },
      input, levelBar, savedBar, letterBar, hint,
      h('div', { class: 'row spread dict-bar' }, summary, quizBtn),
      list,
      h('div', { class: 'row', style: 'justify-content:center' }, more)),
    h('p', { class: 'small muted', style: 'margin-top:1rem' },
      'Works without internet. Need a whole sentence translated? Use ', h('a', { href: '#/translate' }, 'Translate'), '.'));
  drawLevels();
  drawSaved();
  drawProgress();
  draw();
  if (!state.query) input.focus({ preventScroll: true });

  return () => { clearTimeout(timer); stopAll(); };
}

// ---- Quiz on the current list -----------------------------------------------

function mountQuiz(root) {
  const list = currentList(savedSet(store.getCards()));
  const what = describeList();
  const back = h('a', { href: '#/dictionary', class: 'btn ghost small', style: 'margin-bottom:.5rem' }, '← Dictionary');
  root.append(back, h('div', { class: 'page-head' }, h('h1', {}, 'Dictionary quiz'),
    h('p', {}, list.length > 10 ? `10 random ${what} (of ${list.length}).` : `${list.length} ${describeList(list.length)}.`)));
  if (list.length < QUIZ_MIN) {
    root.append(h('div', { class: 'card empty' }, h('p', {}, `A quiz needs at least ${QUIZ_MIN} words. Pick a letter, level or search with more words.`),
      h('a', { class: 'btn primary', href: '#/dictionary' }, 'Back to the dictionary')));
    return;
  }
  const body = h('div');
  root.append(body);
  return runWordQuiz(body, {
    words: quizPairs(list),
    entryFor: fromDictionary,
    studyHref: '#/dictionary',
    studyLabel: 'Back to the words',
    onFinish: ({ missed }) => {
      const toAdd = missed.map(([es]) => wordByKey(es)).filter(Boolean);
      const have = savedSet(store.getCards());
      const fresh = toAdd.filter(w => !isSaved(w, have));
      if (!fresh.length) return { note: missed.length ? 'The words you missed are already in your flashcards, so they will come back in your reviews.' : '¡Perfecto! Try another letter or level.' };
      const status = h('span', { class: 'small muted', role: 'status' });
      const add = h('button', { type: 'button', class: 'btn primary' }, `Add ${fresh.length === 1 ? 'this word' : `these ${fresh.length} words`} to flashcards`);
      add.addEventListener('click', () => {
        const n = store.addCardsIfMissing(fresh.map(cardFor));
        add.disabled = true;
        status.textContent = `Added ${n} to your General deck ✓`;
      });
      return { extra: h('div', { class: 'row', style: 'margin-top:1rem' }, add, status) };
    },
  });
}

// ---- One word --------------------------------------------------------------

function mountWord(root, key) {
  const w = wordByKey(key);
  const back = h('a', { class: 'btn small', href: '#/dictionary' }, '← Dictionary');
  if (!w) {
    root.append(h('div', { class: 'row', style: 'margin-bottom:1rem' }, back),
      h('div', { class: 'empty card' }, h('h2', {}, 'Word not found'),
        h('p', { class: 'muted' }, `“${key}” isn't in the dictionary.`),
        h('a', { class: 'btn primary', href: '#/dictionary', onclick: () => { state.query = key; } }, 'Search for it')));
    return;
  }

  const have = () => store.getCards().some(c => c.es.toLowerCase() === w.es.toLowerCase());
  const examples = examplesFor(w);
  const addBtn = h('button', { type: 'button', class: 'btn primary' }, '+ Add to flashcards');
  if (have()) { addBtn.disabled = true; addBtn.textContent = '✓ In your flashcards'; }
  addBtn.addEventListener('click', () => {
    const ex = examples[0];
    store.addCardsIfMissing([{ es: w.es, en: w.meanings.join(', '), example: ex?.es || '', exampleEn: ex?.en || '', tag: 'dictionary', deck: 'general' }]);
    addBtn.disabled = true;
    addBtn.textContent = '✓ Added to your General deck';
  });

  const present = w.verb ? presentOf(w.key) : [];
  const idx = headwords().indexOf(w);
  const prev = headwords()[idx - 1];
  const next = headwords()[idx + 1];

  root.append(
    h('div', { class: 'row', style: 'margin-bottom:1rem' }, back),

    h('section', { class: 'card wotd-head' },
      h('div', { class: 'row', style: 'gap:.4rem' },
        w.verb && h('span', { class: 'chip primary' }, 'verb'),
        w.level && h('span', { class: 'chip' }, w.level)),
      h('div', { class: 'row', style: 'margin-top:.6rem' },
        h('h2', { class: 'wotd-word', lang: 'es' }, w.es),
        playButton(w.es, { label: `Listen: ${w.es}` })),
      w.meanings.length === 1
        ? h('p', { class: 'wotd-meaning' }, w.meanings[0])
        : h('ol', { class: 'dict-meanings' }, w.meanings.map(m => h('li', {}, m))),
      h('div', { class: 'row', style: 'margin-top:1rem' }, addBtn,
        w.verb && h('a', { class: 'btn', href: `#/verbs/table/${encodeURIComponent(w.key)}` }, 'All verb tenses'))),

    present.length > 0 && h('section', { class: 'card', style: 'margin-top:1rem' },
      h('h2', {}, 'Present tense'),
      h('table', { class: 'dict-conj' }, h('tbody', {},
        present.map(([p, f]) => h('tr', {}, h('th', { scope: 'row' }, p), h('td', { lang: 'es' }, f)))))),

    (examples.length > 0 || w.examples.length > 0) && h('section', { class: 'card', style: 'margin-top:1rem' },
      h('h2', {}, 'Examples'),
      h('ul', { class: 'list' },
        w.examples.map(ex => h('li', { class: 'list-item' },
          h('div', { class: 'list-main' }, h('div', { lang: 'es' }, ex)),
          h('div', { class: 'list-actions' }, playButton(ex, { label: `Listen: ${ex}` })))),
        examples.filter(ex => !w.examples.includes(ex.es)).map(ex => h('li', { class: 'list-item' },
          h('div', { class: 'list-main' },
            h('div', { lang: 'es' }, ex.es),
            h('div', { class: 'en' }, ex.en, ' · ', h('a', { href: ex.href }, 'lesson'))),
          h('div', { class: 'list-actions' }, playButton(ex.es, { label: `Listen: ${ex.es}` })))))),

    h('section', { class: 'card', style: 'margin-top:1rem' },
      h('h2', {}, 'Where you learn it'),
      h('ul', { class: 'dict-sources' }, w.sources.map(s => h('li', {}, h('a', { href: s.href }, s.src))))),

    h('nav', { class: 'dict-pager', 'aria-label': 'Nearby words' },
      prev ? h('a', { class: 'btn small', href: wordHref(prev), lang: 'es', title: prev.es }, '← ', prev.key) : h('span'),
      next ? h('a', { class: 'btn small', href: wordHref(next), lang: 'es', title: next.es }, next.key, ' →') : h('span')),
  );

  return () => stopAll();
}
