// Word of the Day page (#/word, or #/word/YYYY-MM-DD for an earlier day):
// meaning, pronunciation, forms, examples, full conjugations for verbs, phrases, related words, a tip and the origin.
import { h } from '../ui/dom.js';
import { playButton } from '../ui/play-button.js';
import * as store from '../store.js';
import { today, parseKey, addDays } from '../lib/dates.js';
import { TENSES, PERSONS, conjugate } from '../lib/conjugate.js';
import { wordForDate, verbOf, verbForms, recentWords, posLabel } from '../lib/word-of-day.js';

const fmtDate = key => parseKey(key).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fmtShort = key => parseKey(key).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const ARCHIVE_DAYS = 30;

const es = text => h('span', { lang: 'es' }, text);

export function mount(root, params) {
  const now = today();
  let date = /^\d{4}-\d{2}-\d{2}$/.test(params[0] || '') ? params[0] : now;
  if (date > now) date = now; // no peeking ahead
  if (date < addDays(now, -(ARCHIVE_DAYS - 1))) date = addDays(now, -(ARCHIVE_DAYS - 1));
  const word = wordForDate(date);
  const verb = verbOf(word);
  const isToday = date === now;

  const prev = addDays(date, -1);
  const next = addDays(date, 1);
  const canPrev = prev >= addDays(now, -(ARCHIVE_DAYS - 1));
  const canNext = next <= now;

  const parts = [
    h('div', { class: 'page-head' },
      h('h1', {}, 'Word of the Day'),
      h('p', {}, isToday ? `Today · ${fmtDate(date)}` : fmtDate(date))),

    h('div', { class: 'row spread', style: 'margin-bottom:1rem' },
      canPrev ? h('a', { class: 'btn small', href: `#/word/${prev}` }, '← Previous day') : h('span'),
      !isToday && h('a', { class: 'btn small', href: '#/word' }, 'Today'),
      canNext ? h('a', { class: 'btn small', href: `#/word/${next}` }, 'Next day →') : h('span')),

    headCard(word),
    formsCard(word, verb),
    examplesCard(word),
    verb && conjugationCard(word, verb),
    verb && imperativeCard(verb),
    listCard('Common phrases', word.phrases),
    relatedCard(word),
    (word.tip || word.origin) && h('section', { class: 'card', style: 'margin-top:1rem' },
      word.tip && h('div', {}, h('h2', {}, '💡 Usage tip'), h('p', { style: 'margin:0' }, word.tip)),
      word.origin && h('div', { style: word.tip ? 'margin-top:1rem' : '' }, h('h2', {}, 'Origin'), h('p', { style: 'margin:0' }, word.origin))),
    archiveCard(date, now),
  ];
  root.append(...parts.flat().filter(Boolean));
}

function headCard(word) {
  const addBtn = h('button', { type: 'button', class: 'btn primary' }, '+ Add to flashcards');
  const have = () => store.getCards().some(c => c.es.toLowerCase() === word.es.toLowerCase());
  if (have()) { addBtn.disabled = true; addBtn.textContent = '✓ In your flashcards'; }
  addBtn.addEventListener('click', () => {
    const [example = '', exampleEn = ''] = word.examples[0] || [];
    store.addCardsIfMissing([{ es: word.es, en: word.en, example, exampleEn, tag: 'word-of-day', deck: 'general' }]);
    addBtn.disabled = true;
    addBtn.textContent = '✓ Added to your General deck';
  });

  return h('section', { class: 'card wotd-head' },
    h('div', { class: 'row', style: 'gap:.4rem' },
      h('span', { class: 'chip primary' }, posLabel(word)),
      h('span', { class: 'chip' }, word.level),
      word.gender && h('span', { class: 'chip' }, word.gender === 'm' ? 'masculine' : 'feminine')),
    h('div', { class: 'row', style: 'margin-top:.6rem' },
      h('h2', { class: 'wotd-word', lang: 'es' }, word.es),
      playButton(word.es, { label: `Listen: ${word.es}` })),
    h('p', { class: 'wotd-meaning' }, word.en),
    h('p', { class: 'muted small', style: 'margin:0 0 1rem' }, 'Syllables: ', h('strong', { lang: 'es' }, word.syl), ' (stressed syllable in capitals)'),
    h('div', { class: 'row' }, addBtn,
      word.pos === 'verb' && h('a', { class: 'btn', href: `#/verbs/table/${encodeURIComponent(word.es)}` }, 'Open in verb tables')));
}

function formsCard(word, verb) {
  let rows = null;
  if (word.pos === 'noun') {
    rows = [['Gender', word.gender === 'm' ? 'masculine' : 'feminine'], ['Singular', es(word.es)], ['Plural', es(word.plural)]];
  } else if (word.forms) {
    const [ms, fs, mp, fp] = word.forms;
    rows = [['Masculine singular', es(ms)], ['Feminine singular', es(fs)], ['Masculine plural', es(mp)], ['Feminine plural', es(fp)]];
  } else if (verb) {
    const f = verbForms(verb);
    const group = { regular: 'regular', stem: 'stem- or spelling-changing', irregular: 'irregular' }[verb.group];
    rows = [['Infinitive', es(verb.inf)], ['Type', `${group}, -${verb.inf.normalize('NFD').replace(/[̀-ͯ]/g, '').slice(-2)} verb`],
      ['Gerund (-ing)', es(f.gerund)], ['Past participle', es(f.participle)]];
  }
  if (!rows) return null;
  return h('section', { class: 'card', style: 'margin-top:1rem' },
    h('h2', {}, 'Forms'),
    h('table', { class: 'data-table grammar-table' },
      h('tbody', {}, rows.map(([k, v]) => h('tr', {}, h('th', { scope: 'row' }, k), h('td', {}, v))))));
}

function examplesCard(word) {
  return h('section', { class: 'card', style: 'margin-top:1rem' },
    h('h2', {}, 'Examples'),
    h('ul', { class: 'wotd-examples' }, word.examples.map(([s, e]) =>
      h('li', {},
        h('div', { class: 'row', style: 'flex-wrap:nowrap;align-items:flex-start' },
          playButton(s, { label: 'Listen to the example' }),
          h('div', {}, h('div', { lang: 'es' }, s), h('div', { class: 'muted small' }, e)))))));
}

function conjTable(forms) {
  return h('table', { class: 'conj-table' },
    h('tbody', {}, forms.map((f, p) => h('tr', {}, h('th', { scope: 'row' }, PERSONS[p]), h('td', { lang: 'es' }, f)))));
}

function conjugationCard(word, verb) {
  return h('section', { style: 'margin-top:1rem' },
    h('h2', {}, 'Conjugation'),
    h('p', { class: 'muted small' }, `All ${TENSES.length} tenses of `, es(verb.inf), '. Indicative and subjunctive, simple and compound.'),
    h('div', { class: 'grid' }, TENSES.map(t =>
      h('div', { class: 'card' },
        h('h3', { style: 'margin-bottom:.6rem' }, t.name, h('div', { class: 'muted small', lang: 'es', style: 'font-weight:500' }, t.es)),
        conjTable(conjugate(verb, t.id))))));
}

function imperativeCard(verb) {
  const rows = verbForms(verb).imperative;
  return h('section', { class: 'card', style: 'margin-top:1rem' },
    h('h2', {}, 'Commands (imperative)', h('div', { class: 'muted small', lang: 'es', style: 'font-weight:500' }, 'Imperativo')),
    h('div', { class: 'table-wrap' }, h('table', { class: 'data-table grammar-table' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, ''), h('th', { scope: 'col' }, 'Affirmative'), h('th', { scope: 'col' }, 'Negative'))),
      h('tbody', {}, rows.map(r => h('tr', {}, h('th', { scope: 'row' }, r.person), h('td', { lang: 'es' }, r.yes), h('td', { lang: 'es' }, r.no)))))),
    h('p', { class: 'muted small', style: 'margin:.5rem 0 0' }, 'Pronouns attach to affirmative commands (', es('dímelo'), ') and go before negative ones (', es('no me lo digas'), ').'));
}

function listCard(title, items) {
  if (!items?.length) return null;
  return h('section', { class: 'card', style: 'margin-top:1rem' },
    h('h2', {}, title),
    h('table', { class: 'data-table grammar-table' },
      h('tbody', {}, items.map(([s, e]) => h('tr', {}, h('td', { lang: 'es' }, h('strong', {}, s)), h('td', {}, e))))));
}

function relatedCard(word) {
  const words = (label, list) => list?.length
    ? h('div', { style: 'margin-bottom:.75rem' }, h('div', { class: 'small muted' }, label),
      h('div', { class: 'row', style: 'margin-top:.3rem' }, list.map(w => h('span', { class: 'chip', lang: 'es' }, w))))
    : null;
  const syn = words('Synonyms (similar meaning)', word.syn);
  const ant = words('Antonyms (opposite meaning)', word.ant);
  const fam = listCard('Word family', word.family);
  if (!syn && !ant) return fam;
  return [
    h('section', { class: 'card', style: 'margin-top:1rem' }, h('h2', {}, 'Similar and opposite words'), syn, ant),
    fam,
  ];
}

function archiveCard(date, now) {
  return h('section', { class: 'card', style: 'margin-top:1rem' },
    h('h2', {}, 'Past words'),
    h('ul', { class: 'wotd-archive' }, recentWords(now, 7).map(({ date: d, word }) =>
      h('li', {}, h('a', { href: d === now ? '#/word' : `#/word/${d}`, 'aria-current': d === date ? 'page' : null },
        h('span', { class: 'muted small' }, d === now ? 'Today' : fmtShort(d)),
        h('strong', { lang: 'es' }, word.es),
        h('span', { class: 'muted small' }, word.en))))));
}

// Small card for the Progress page.
export function wordOfDayCard(date = today()) {
  const word = wordForDate(date);
  return h('section', { class: 'card wotd-mini', style: 'margin-top:1rem', 'aria-labelledby': 'wotd-title' },
    h('div', { class: 'row spread' },
      h('h2', { id: 'wotd-title', style: 'margin:0' }, '☀ Word of the Day'),
      h('span', { class: 'chip' }, `${posLabel(word)} · ${word.level}`)),
    h('div', { class: 'row', style: 'margin-top:.6rem' },
      h('span', { class: 'wotd-mini-word', lang: 'es' }, word.es),
      playButton(word.es, { label: `Listen: ${word.es}` })),
    h('p', { style: 'margin:.2rem 0 .3rem' }, word.en),
    word.examples[0] && h('p', { class: 'small muted', style: 'margin:0 0 .75rem' }, h('span', { lang: 'es' }, word.examples[0][0]), ' — ', word.examples[0][1]),
    h('a', { class: 'btn small primary', href: '#/word' }, word.pos === 'verb' ? 'See conjugations, examples and more →' : 'See forms, examples and more →'));
}
