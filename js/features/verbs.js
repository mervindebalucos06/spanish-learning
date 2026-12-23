import { h, segmented, feedback, answerInput } from '../ui/dom.js';
import * as store from '../store.js';
import { VERBS, TENSES, PERSONS, conjugate, getVerb, stripPronoun } from '../lib/conjugate.js';
import { checkAnswer, WRONG } from '../lib/answer-check.js';
import { fromVerb } from '../lib/mistakes.js';
import { tenseAccuracy } from '../lib/stats.js';
import { loadCurriculum } from '../lib/content.js';
import { tenseStatus } from '../lib/course.js';
import { isLimited } from '../access.js';
import { FREE_LIMITS } from '../lib/access.js';
import { TOP_VERBS, SET_COUNT, topSet, setLabel, setOf } from '../../data/top-verbs.js';
import { VERB_MISTAKES } from '../../data/verb-mistakes.js';
import { playButton, stopAll } from '../ui/play-button.js';
import { markForm } from '../lib/mark-form.js';
import { verbFileSlug } from './verb-file.js';

const SETS = [['all', 'All'], ['regular', 'Regular'], ['stem', 'Stem-changing'], ['irregular', 'Irregular']];
const tenseName = id => TENSES.find(t => t.id === id);

let cleanupKeys = null;

export function mount(root, params) {
  const view = ['table', 'top'].includes(params[0]) ? params[0] : 'drill';
  const body = h('div');
  root.append(
    h('div', { class: 'page-head' }, h('h1', {}, 'Verb drills'), h('p', {}, 'Type the conjugated form. Accents matter, but you get partial credit.')),
    h('div', { class: 'tabs', role: 'tablist' },
      h('button', { role: 'tab', 'aria-selected': String(view === 'drill'), class: view === 'drill' ? 'active' : '', onclick: () => (location.hash = '#/verbs') }, 'Drill'),
      h('button', { role: 'tab', 'aria-selected': String(view === 'table'), class: view === 'table' ? 'active' : '', onclick: () => (location.hash = '#/verbs/table') }, 'Conjugation tables'),
      h('button', { role: 'tab', 'aria-selected': String(view === 'top'), class: view === 'top' ? 'active' : '', onclick: () => (location.hash = '#/verbs/top') }, `Top ${TOP_VERBS.length} verbs`)),
    body);
  if (view === 'table') renderTables(body, params[1]);
  else if (view === 'top') renderTop(body, params[1]);
  else loadCurriculum().then(cur => renderSetup(body, cur), () => renderSetup(body, null));
  return () => { cleanupKeys?.(); cleanupKeys = null; stopAll(); };
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

// Which tenses the drill offers: the course unlocks them as you reach them. Tenses you have
// already practised stay open, and "Unlock all" opens everything.
export function tenseLocks(cur, progress, acc, unlockAll) {
  return Object.fromEntries(TENSES.map(t => {
    const st = cur ? tenseStatus(cur, progress, t.id) : { unlocked: true, where: null };
    return [t.id, { locked: !(unlockAll || st.unlocked || acc[t.id]), where: st.where }];
  }));
}

function renderSetup(body, cur) {
  if (!body.isConnected) return; // the page was left while the course index loaded
  const s = store.getSettings();
  const acc = tenseAccuracy(store.getActivity());
  const locks = tenseLocks(cur, store.getCourse(), acc, s.vbUnlockAll);
  // Free plan: only the free tenses (the present) can be drilled.
  const limited = isLimited();
  if (limited) for (const t of TENSES) if (!FREE_LIMITS.tenses.includes(t.id)) locks[t.id] = { locked: true, paid: true, where: 'paid plan' };
  const selected = new Set(s.vbTenses.filter(t => tenseName(t) && !locks[t].locked));
  if (!selected.size) selected.add('present');
  let set = s.vbSet, vos = s.vbVosotros, length = s.vbLength;

  const startBtn = h('button', { class: 'btn primary block', type: 'button' });
  const updateStart = () => {
    startBtn.disabled = selected.size === 0;
    startBtn.textContent = selected.size ? `Start drill (${length} questions)` : 'Pick at least one tense';
  };

  const tenseChips = h('div', { class: 'row' }, TENSES.map(t => {
    const a = acc[t.id];
    if (locks[t.id].paid) {
      return h('a', { class: 'chip-toggle', href: '#/pay', title: 'Part of the paid plan' }, '🔒 ', t.name, h('span', { class: 'muted small' }, ' · paid'));
    }
    if (locks[t.id].locked) {
      return h('button', { type: 'button', class: 'chip-toggle', disabled: true, title: `Unlocks in the course at ${locks[t.id].where}` },
        '🔒 ', t.name, h('span', { class: 'muted small' }, ` · ${locks[t.id].where}`));
    }
    return h('button', {
      type: 'button', class: 'chip-toggle', 'aria-pressed': String(selected.has(t.id)),
      title: t.es,
      onclick: e => {
        if (selected.has(t.id)) selected.delete(t.id); else selected.add(t.id);
        e.currentTarget.setAttribute('aria-pressed', String(selected.has(t.id)));
        store.updateSettings({ vbTenses: [...selected] });
        updateStart();
      },
    }, t.name, t.level && h('span', { class: 'muted small' }, ` ${t.level}+`), a?.pct != null && h('span', { class: 'muted small' }, ` · ${a.pct}%`));
  }));

  const counts = Object.fromEntries(SETS.map(([k]) => [k, k === 'all' ? VERBS.length : VERBS.filter(v => v.group === k).length]));

  startBtn.addEventListener('click', () => startDrill(body, { tenses: [...selected], set, vos, length }));
  updateStart();

  body.append(h('div', { class: 'card stack' },
    h('div', {}, h('div', { class: 'option-label', style: 'margin-bottom:.5rem' }, 'Tenses'), tenseChips,
      Object.keys(acc).length > 0 && h('p', { class: 'small muted', style: 'margin:.5rem 0 0' }, '% = your accuracy so far (accent slips count as right).'),
      limited
        ? h('p', { class: 'small muted', style: 'margin:.5rem 0 0' }, 'Free plan: the present tense, with every verb. The conjugation tables stay open for all tenses. ',
          h('a', { href: '#/pay' }, 'Unlock all 11 tenses'))
        : Object.values(locks).some(l => l.locked)
        ? h('p', { class: 'small muted', style: 'margin:.5rem 0 0' }, 'Locked tenses open as you reach them in the ', h('a', { href: '#/course' }, 'course'), '. Know them already? ',
          h('button', { type: 'button', class: 'btn ghost small', onclick: () => { store.updateSettings({ vbUnlockAll: true }); body.replaceChildren(); renderSetup(body, cur); } }, 'Unlock all tenses'))
        : s.vbUnlockAll && cur && h('p', { class: 'small muted', style: 'margin:.5rem 0 0' }, 'All tenses unlocked. ',
          h('button', { type: 'button', class: 'btn ghost small', onclick: () => { store.updateSettings({ vbUnlockAll: false }); body.replaceChildren(); renderSetup(body, cur); } }, 'Follow the course instead'))),
    h('div', { class: 'option-row' }, h('span', { class: 'option-label' }, 'Verbs'),
      segmented('Verbs', SETS.map(([k, l]) => [k, `${l} (${counts[k]})`]), set, v => { set = v; store.updateSettings({ vbSet: v }); })),
    h('div', { class: 'option-row' }, h('span', { class: 'option-label' }, 'Include vosotros'),
      segmented('Include vosotros', [[true, 'Yes'], [false, 'No']], vos, v => { vos = v; store.updateSettings({ vbVosotros: v }); })),
    h('div', { class: 'option-row' }, h('span', { class: 'option-label' }, 'Questions'),
      segmented('Questions', [[10, '10'], [20, '20'], [40, '40']], length, v => { length = v; store.updateSettings({ vbLength: v }); updateStart(); })),
    startBtn));
}

// ---------------------------------------------------------------------------
// Drill session
// ---------------------------------------------------------------------------

export function makeQuestions({ tenses, set, vos, length }, rand = Math.random) {
  const verbs = VERBS.filter(v => set === 'all' || v.group === set);
  const persons = [0, 1, 2, 3, 4, 5].filter(p => vos || p !== 4);
  const pick = arr => arr[Math.floor(rand() * arr.length)];
  const qs = [];
  let lastVerb = null;
  while (qs.length < length) {
    let verb = pick(verbs);
    if (verbs.length > 1 && verb === lastVerb) continue; // no back-to-back repeats
    lastVerb = verb;
    const tense = pick(tenses);
    const person = pick(persons);
    qs.push({ inf: verb.inf, tense, person, answer: conjugate(verb, tense)[person] });
  }
  return qs;
}

function startDrill(body, opts) {
  const questions = makeQuestions(opts);
  const results = []; // { q, given, result }
  let i = 0;

  const setKeys = fn => {
    cleanupKeys?.();
    cleanupKeys = null;
    if (fn) { document.addEventListener('keydown', fn); cleanupKeys = () => document.removeEventListener('keydown', fn); }
  };

  function show() {
    setKeys(null);
    if (i >= questions.length) return finish();
    const q = questions[i];
    const verb = getVerb(q.inf);
    const t = tenseName(q.tense);
    const score = results.filter(r => r.result !== WRONG).length;

    const input = answerInput({ placeholder: 'Conjugated form…', onSubmit: v => check(v) });
    const checkBtn = h('button', { class: 'btn primary block', type: 'button', onclick: () => check(input.value) }, 'Check');
    const controls = h('div', { class: 'stack', style: 'margin-top:1rem' }, input, checkBtn);

    body.replaceChildren(
      h('div', { class: 'session-head' },
        h('span', { class: 'small muted' }, `${i + 1} / ${questions.length}`),
        h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': questions.length, 'aria-valuenow': i },
          h('div', { style: `width:${(i / questions.length) * 100}%` })),
        h('span', { class: 'small muted', title: 'Correct so far' }, `✓ ${score}`),
        h('button', { class: 'btn ghost small', type: 'button', onclick: finish }, 'End')),
      h('div', { class: 'card flashcard' },
        h('div', { class: 'hint' }, t.name, ' · ', h('span', { lang: 'es' }, t.es)),
        h('div', { class: 'prompt', lang: 'es' }, verb.inf),
        h('div', { class: 'muted' }, verb.en),
        h('div', { class: 'chip primary', style: 'font-size:1rem;padding:.3rem .9rem;margin-top:.5rem', lang: 'es' }, PERSONS[q.person])),
      controls);
    input.focus();

    let done = false;
    function check(value) {
      if (done) return;
      if (!value.trim()) { input.focus(); return; }
      done = true;
      const res = checkAnswer(stripPronoun(value), q.answer);
      results.push({ q, given: value.trim(), result: res.result });
      store.logVerb(q.tense, res.result);
      store.logResults([[fromVerb(q), res.result !== WRONG]]);
      input.disabled = true;

      const table = conjugationTable(verb, q.tense, q.person);
      table.hidden = res.result === 'correct';
      const toggle = h('button', {
        class: 'btn ghost small', type: 'button',
        onclick: () => { table.hidden = !table.hidden; toggle.textContent = table.hidden ? 'Show full table' : 'Hide table'; },
      }, table.hidden ? 'Show full table' : 'Hide table');
      let advanced = false; // guards against Enter + click double-advancing
      const next = h('button', { class: 'btn primary', type: 'button', onclick: () => { if (!advanced) { advanced = true; i++; show(); } } }, 'Next →');

      checkBtn.replaceWith(feedback(res), table, h('div', { class: 'btn-row' }, toggle, next));
      next.focus();
      setTimeout(() => setKeys(e => { if (e.key === 'Enter') { e.preventDefault(); next.click(); } }), 0);
    }
  }

  function finish() {
    setKeys(null);
    const n = results.length;
    const tally = { correct: 0, almost: 0, wrong: 0 };
    for (const r of results) tally[r.result]++;
    const mistakes = results.filter(r => r.result !== 'correct');

    body.replaceChildren(h('div', { class: 'stack' },
      h('div', { class: 'card empty stack' },
        h('h2', {}, n ? `${Math.round(((tally.correct + tally.almost) / n) * 100)}% right` : 'Drill ended'),
        h('div', { class: 'stat-row' },
          h('div', { class: 'stat' }, h('b', { style: 'color:var(--ok)' }, tally.correct), h('span', {}, 'correct')),
          h('div', { class: 'stat' }, h('b', { style: 'color:var(--almost)' }, tally.almost), h('span', {}, 'almost (accents)')),
          h('div', { class: 'stat' }, h('b', { style: 'color:var(--bad)' }, tally.wrong), h('span', {}, 'wrong'))),
        h('div', { class: 'btn-row' },
          h('button', { class: 'btn', type: 'button', onclick: () => { body.replaceChildren(); renderSetup(body); } }, 'Change settings'),
          h('button', { class: 'btn primary', type: 'button', onclick: () => startDrill(body, opts) }, 'Drill again'))),
      mistakes.length > 0 && h('div', { class: 'card' },
        h('h3', {}, 'Review these'),
        h('ul', { class: 'list' }, mistakes.map(r => h('li', { class: 'list-item' },
          h('div', { class: 'list-main' },
            h('div', {}, h('span', { class: 'es', lang: 'es' }, `${PERSONS[r.q.person].split(' / ')[0]} ${r.q.answer}`), ' ',
              h('span', { class: 'chip' }, `${r.q.inf} · ${tenseName(r.q.tense).name}`)),
            h('div', { class: 'en' }, 'You wrote: ', h('span', { lang: 'es', style: `color:var(--${r.result === 'almost' ? 'almost' : 'bad'})` }, r.given)))))))));
  }

  show();
}

// ---------------------------------------------------------------------------
// Tables
// ---------------------------------------------------------------------------

function conjugationTable(verb, tense, highlight = -1) {
  const forms = conjugate(verb, tense);
  return h('table', { class: 'conj-table' },
    h('tbody', {}, forms.map((f, p) => h('tr', { class: p === highlight ? 'hl' : '' },
      h('th', { scope: 'row' }, PERSONS[p]), h('td', { lang: 'es' }, f)))));
}

// One example sentence, with the verb form in bold: a chip (person or tense), a listen button and the English.
function exampleItem(chip, es, en, form) {
  const parts = markForm(es, form);
  return h('li', {},
    h('div', { class: 'top-ex-head' }, h('span', { class: 'chip' }, chip), playButton(es, { label: 'Listen to the sentence' })),
    h('p', { class: 'top-ex-es', lang: 'es' }, parts ? [parts[0], h('strong', {}, parts[1]), parts[2]] : es),
    h('p', { class: 'top-ex-en muted' }, en));
}

// The list items for a tense's example sentences: one per person in order, or the note on why there are none.
function personExampleItems(verb, tense, rows) {
  if (typeof rows === 'string') return [h('li', {}, h('p', { class: 'muted', style: 'margin:0' }, rows))];
  const forms = conjugate(verb, tense);
  return rows.map(([es, en], p) => exampleItem(PERSONS[p], es, en, forms[p]));
}

function renderTables(body, selectedInf) {
  const sorted = [...VERBS].sort((a, b) => a.inf.localeCompare(b.inf, 'es'));
  const current = getVerb(selectedInf) || getVerb('tener');
  const select = h('select', {
    'aria-label': 'Choose a verb',
    onchange: e => (location.hash = '#/verbs/table/' + encodeURIComponent(e.target.value)),
  }, sorted.map(v => h('option', { value: v.inf, selected: v === current }, `${v.inf} — ${v.en}`)));

  const groupLabel = { regular: 'Regular', stem: 'Stem / spelling change', irregular: 'Irregular' }[current.group];
  const cards = TENSES.map(t => {
    const box = h('div');
    return { t, box, card: h('div', { class: 'card' }, h('h3', { style: 'margin-bottom:.6rem' }, t.name, h('div', { class: 'muted small', lang: 'es', style: 'font-weight:500' }, t.es)), conjugationTable(current, t.id), box) };
  });
  body.append(
    h('div', { class: 'card stack' },
      select,
      h('div', { class: 'row' }, h('h2', { lang: 'es', style: 'margin:0' }, current.inf), h('span', { class: 'muted' }, current.en), h('span', { class: 'chip primary' }, groupLabel))),
    mistakesCard(current.inf),
    h('p', { class: 'small muted', style: 'margin-top:1rem' }, 'Want them on paper? ', h('a', { href: 'spanish-verbs/cheat-sheets/' }, 'Free printable verb cheat sheets (PDF) →')),
    h('div', { class: 'grid', style: 'margin-top:1rem' }, cards.map(c => c.card)));

  // Each tense card gets a "Show examples" button once the verb's sentences have loaded.
  loadVerbExamples(current.inf).then(data => {
    for (const { t, box } of cards) {
      const rows = data[t.id];
      if (!rows) continue;
      const list = h('ul', { class: 'top-examples', style: 'margin-top:.8rem' }, personExampleItems(current, t.id, rows));
      list.hidden = true;
      const btn = h('button', {
        type: 'button', class: 'btn ghost small', 'aria-expanded': 'false',
        onclick: () => {
          list.hidden = !list.hidden;
          btn.setAttribute('aria-expanded', String(!list.hidden));
          btn.textContent = list.hidden ? 'Show examples' : 'Hide examples';
          if (list.hidden) stopAll();
        },
      }, 'Show examples');
      box.style.marginTop = '.8rem';
      box.replaceChildren(btn, list);
    }
  }, () => {}); // no sentences for this verb yet: tables only
}

// ---------------------------------------------------------------------------
// Top 50 verbs, in sets of ten: the most used verbs, with a table and example sentences
// ---------------------------------------------------------------------------

export { markForm };

// "Common mistakes" card for a verb: ✗ what learners say, ✓ the right Spanish, and why. Nothing if the verb has no notes.
function mistakesCard(inf) {
  const items = VERB_MISTAKES[inf];
  if (!items?.length) return null;
  return h('div', { class: 'card stack', style: 'margin-top:1rem' },
    h('h3', { style: 'margin:0' }, `Common mistakes with `, h('span', { lang: 'es' }, inf)),
    h('ul', { class: 'mistake-list' }, items.map(([wrong, right, why]) => h('li', {},
      h('p', { class: 'mistake-pair' },
        h('span', { class: 'mistake-wrong', lang: 'es' }, h('span', { 'aria-hidden': 'true' }, '✗ '), h('span', { class: 'sr-only' }, 'Not: '), wrong),
        h('span', { class: 'mistake-right', lang: 'es' }, h('span', { 'aria-hidden': 'true' }, '✓ '), h('span', { class: 'sr-only' }, 'Say: '), right)),
      h('p', { class: 'muted small', style: 'margin:0' }, why)))));
}

const TOP_TENSES = ['present', 'preterite', 'imperfect', 'future', 'conditional', 'subjunctive', 'perfect'];

function renderTop(body, selectedInf) {
  const idx = Math.max(0, TOP_VERBS.findIndex(t => t.inf === selectedInf));
  const top = TOP_VERBS[idx];
  const verb = getVerb(top.inf);
  const go = inf => (location.hash = '#/verbs/top/' + encodeURIComponent(inf));
  const groupLabel = { regular: 'Regular', stem: 'Stem / spelling change', irregular: 'Irregular' }[verb.group];

  const prev = TOP_VERBS[idx - 1], next = TOP_VERBS[idx + 1];
  const set = setOf(top.inf), base = set * 10, label = setLabel(set);

  // The conjugation table and the example sentences follow the tense picked: one sentence per person, in order.
  let tense = 'present';
  let persons = null; // this verb's sentences once loaded, {} if they could not be
  const tableBox = h('div');
  const examplesTitle = h('h3', { style: 'margin:0' });
  const examples = h('ul', { class: 'top-examples' });
  const showTense = () => {
    stopAll();
    tableBox.replaceChildren(conjugationTable(verb, tense));
    const rows = persons?.[tense];
    if (!persons) {
      examplesTitle.textContent = 'Example sentences';
      examples.replaceChildren(h('li', { class: 'muted' }, 'Loading…'));
    } else if (rows) {
      examplesTitle.textContent = `Example sentences: ${tenseName(tense).name}`;
      examples.replaceChildren(...personExampleItems(verb, tense, rows));
    } else { // sentences could not be loaded (offline, first visit): the one-per-tense examples
      examplesTitle.textContent = 'Example sentences';
      examples.replaceChildren(...top.examples.map(([t, es, en, form]) => exampleItem(tenseName(t).name, es, en, form)));
    }
  };
  const tensePick = h('div', { class: 'row', role: 'group', 'aria-label': 'Tense' }, TOP_TENSES.map(id => h('button', {
    type: 'button', class: 'chip-toggle', 'aria-pressed': String(id === tense), title: tenseName(id).es,
    onclick: e => {
      tense = id;
      for (const b of tensePick.children) b.setAttribute('aria-pressed', String(b === e.currentTarget));
      showTense();
    },
  }, tenseName(id).name)));
  showTense();
  loadVerbExamples(verb.inf).then(d => { persons = d; }, () => { persons = {}; }).then(() => { if (examples.isConnected) showTense(); });
  const speakScope = topScope(set);
  body.append(
    h('div', { class: 'card stack' },
      h('p', { style: 'margin:0' }, set === 0
        ? `The ${TOP_VERBS.length} verbs you will hear and use most in Spanish, in sets of ten. Start with 1–10: each verb comes with its forms and example sentences. `
        : `Verbs ${label} of the ${TOP_VERBS.length} most used in Spanish. Each one comes with its forms and example sentences. `,
        h('a', { href: 'spanish-verbs/most-common/' + label.replace('–', '-') + '/' }, 'Read this set as a page →')),
      h('div', { class: 'row', role: 'group', 'aria-label': 'Choose a set of ten verbs' }, Array.from({ length: SET_COUNT }, (_, n) => h('button', {
        type: 'button', class: n === set ? 'btn primary small' : 'btn ghost small', 'aria-pressed': String(n === set), onclick: () => go(topSet(n)[0].inf),
      }, setLabel(n)))),
      h('div', { class: 'row', role: 'group', 'aria-label': 'Choose a verb' }, topSet(set).map((t, i) => h('button', {
        type: 'button', class: 'chip-toggle', 'aria-pressed': String(base + i === idx), lang: 'es', onclick: () => go(t.inf),
      }, `${base + i + 1}. ${t.inf}`)))),
    h('div', { class: 'card stack', style: 'margin-top:1rem' },
      h('div', { class: 'row' },
        h('h2', { style: 'margin:0' }, h('span', { class: 'muted' }, `#${idx + 1} `), h('span', { lang: 'es' }, verb.inf)),
        h('span', { class: 'muted' }, verb.en), h('span', { class: 'chip primary' }, groupLabel), playButton(verb.inf, { label: 'Listen to ' + verb.inf })),
      h('p', { style: 'margin:0' }, top.note),
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn primary', onclick: () => startTopQuiz(body, top.inf, top.inf) }, `Quiz me on ${verb.inf}`),
        h('button', { type: 'button', class: 'btn', onclick: () => startTopQuiz(body, 'set:' + set, top.inf) }, `Quick quiz: verbs ${label}`)),
      h('p', { class: 'small', style: 'margin:0' }, 'Practise the example sentences out loud: ',
        h('a', { href: '#/speak/pronounce/' + speakScope }, '🎤 pronunciation check'), ' · ', h('a', { href: '#/speak/dictation/' + speakScope }, '✍ dictation'))),
    h('div', { class: 'top-layout' },
      h('div', { class: 'card stack' },
        h('h3', { style: 'margin:0' }, 'Conjugation'),
        tensePick, tableBox,
        h('a', { href: '#/verbs/table/' + encodeURIComponent(verb.inf), class: 'small' }, `All ${TENSES.length} tenses of ${verb.inf} →`)),
      h('div', { class: 'card stack' },
        examplesTitle,
        examples)),
    mistakesCard(verb.inf),
    h('div', { class: 'btn-row', style: 'margin-top:1rem' },
      prev && h('button', { type: 'button', class: 'btn ghost', onclick: () => go(prev.inf) }, `← ${prev.inf}`),
      next && h('button', { type: 'button', class: 'btn primary', onclick: () => go(next.inf) }, `Next: ${next.inf} →`)));
}

// A verb's example sentences: { tense: six [es, en] in person order, or a note }. Loaded when needed.
export const loadVerbExamples = inf => import(`../../data/verb-examples/${verbFileSlug(inf)}.js`).then(m => m.default);

// The Speak & listen scope for a set of ten: 'top10', 'top20' … 'top50'.
export const topScope = set => 'top' + (set + 1) * 10;

// Quick quiz: fill the verb back into the example sentences.
// scope = one verb's infinitive (its sentences, shuffled) or 'set:<n>' (one random sentence per verb of set n, from 0).
export function makeTopQuiz(scope, rand = Math.random) {
  const pick = arr => arr[Math.floor(rand() * arr.length)];
  const toQ = inf => ([tense, es, en, form]) => ({ inf, tense, es, en, form });
  const set = /^set:\d+$/.test(scope) ? Number(scope.slice(4)) : null;
  const qs = set !== null
    ? topSet(set).map(t => toQ(t.inf)(pick(t.examples)))
    : (TOP_VERBS.find(t => t.inf === scope)?.examples || []).map(toQ(scope));
  for (let i = qs.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [qs[i], qs[j]] = [qs[j], qs[i]]; }
  return qs;
}

function startTopQuiz(body, scope, backInf) {
  stopAll();
  const questions = makeTopQuiz(scope);
  const results = [];
  let i = 0;
  const back = () => { stopAll(); body.replaceChildren(); renderTop(body, backInf); };
  const title = scope.startsWith('set:') ? `Quick quiz: verbs ${setLabel(Number(scope.slice(4)))}` : `Quiz: ${scope}`;
  const setKeys = fn => {
    cleanupKeys?.();
    cleanupKeys = null;
    if (fn) { document.addEventListener('keydown', fn); cleanupKeys = () => document.removeEventListener('keydown', fn); }
  };

  function show() {
    setKeys(null);
    stopAll();
    if (i >= questions.length) return finish();
    const q = questions[i];
    const [before, asWritten, after] = markForm(q.es, q.form);
    const blank = h('span', { class: 'top-blank' }, '_____');
    const score = results.filter(r => r.result !== WRONG).length;
    const input = answerInput({ placeholder: `Form of ${q.inf}…`, onSubmit: v => check(v) });
    const checkBtn = h('button', { class: 'btn primary block', type: 'button', onclick: () => check(input.value) }, 'Check');
    const controls = h('div', { class: 'stack', style: 'margin-top:1rem' }, input, checkBtn);

    body.replaceChildren(
      h('div', { class: 'session-head' },
        h('span', { class: 'small muted' }, `${i + 1} / ${questions.length}`),
        h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': questions.length, 'aria-valuenow': i },
          h('div', { style: `width:${(i / questions.length) * 100}%` })),
        h('span', { class: 'small muted', title: 'Correct so far' }, `✓ ${score}`),
        h('button', { class: 'btn ghost small', type: 'button', onclick: finish }, 'End')),
      h('div', { class: 'card stack top-quiz' },
        h('div', { class: 'hint' }, title, ' · fill in the verb'),
        h('div', { class: 'row' },
          h('span', { class: 'chip primary', lang: 'es' }, q.inf),
          h('span', { class: 'chip' }, tenseName(q.tense).name)),
        h('p', { class: 'top-quiz-es', lang: 'es' }, before, blank, after),
        h('p', { class: 'muted', style: 'margin:0' }, q.en)),
      controls);
    input.focus();

    let done = false;
    function check(value) {
      if (done) return;
      if (!value.trim()) { input.focus(); return; }
      done = true;
      const res = checkAnswer(stripPronoun(value), q.form);
      results.push({ q, given: value.trim(), result: res.result });
      store.logVerb(q.tense, res.result);
      input.disabled = true;
      blank.textContent = asWritten;
      blank.className = `top-blank filled fb-${res.result}`;
      let advanced = false; // guards against Enter + click double-advancing
      const next = h('button', { class: 'btn primary', type: 'button', onclick: () => { if (!advanced) { advanced = true; i++; show(); } } },
        i + 1 < questions.length ? 'Next →' : 'See results');
      checkBtn.replaceWith(feedback(res), h('div', { class: 'btn-row' }, playButton(q.es, { label: 'Listen to the sentence' }), next));
      next.focus();
      setTimeout(() => setKeys(e => { if (e.key === 'Enter') { e.preventDefault(); next.click(); } }), 0);
    }
  }

  function finish() {
    setKeys(null);
    stopAll();
    const n = results.length;
    const tally = { correct: 0, almost: 0, wrong: 0 };
    for (const r of results) tally[r.result]++;
    const mistakes = results.filter(r => r.result !== 'correct');
    body.replaceChildren(h('div', { class: 'stack' },
      h('div', { class: 'card empty stack' },
        h('h2', {}, n ? `${tally.correct + tally.almost} / ${n} right` : 'Quiz ended'),
        h('div', { class: 'stat-row' },
          h('div', { class: 'stat' }, h('b', { style: 'color:var(--ok)' }, tally.correct), h('span', {}, 'correct')),
          h('div', { class: 'stat' }, h('b', { style: 'color:var(--almost)' }, tally.almost), h('span', {}, 'almost (accents)')),
          h('div', { class: 'stat' }, h('b', { style: 'color:var(--bad)' }, tally.wrong), h('span', {}, 'wrong'))),
        h('div', { class: 'btn-row' },
          h('button', { class: 'btn', type: 'button', onclick: back }, '← Back to the verbs'),
          h('button', { class: 'btn primary', type: 'button', onclick: () => startTopQuiz(body, scope, backInf) }, 'Quiz again'))),
      mistakes.length > 0 && h('div', { class: 'card' },
        h('h3', {}, 'Review these'),
        h('ul', { class: 'list' }, mistakes.map(r => {
          const [b, f, a] = markForm(r.q.es, r.q.form);
          return h('li', { class: 'list-item' },
            h('div', { class: 'list-main' },
              h('div', { lang: 'es' }, b, h('strong', {}, f), a, ' ', h('span', { class: 'chip' }, `${r.q.inf} · ${tenseName(r.q.tense).name}`)),
              h('div', { class: 'en' }, r.q.en, ' · You wrote: ', h('span', { lang: 'es', style: `color:var(--${r.result === 'almost' ? 'almost' : 'bad'})` }, r.given))));
        })))));
  }

  show();
}
