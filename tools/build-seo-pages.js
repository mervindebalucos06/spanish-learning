// Writes plain HTML pages that search engines can index, from the site's own data:
//   spanish-verbs/                 every drill verb, grouped
//   spanish-verbs/<verb>/          every tense of one verb, what is irregular, examples
//   spanish-verbs/most-common/   the 50 most used verbs in sets of ten (…/1-10/ … /41-50/)
//   spanish-verbs/cheat-sheets/    printable verb cheat sheets (PDFs: `node tools/build-pdfs.js`)
//   spanish-dictionary/            the dictionary: A–Z hub, one page per letter (letter-a/ …)
//   spanish-dictionary/<word>/     one word: meanings, level, examples from the lessons, verb forms
//   dele-exam/                     the six DELE levels
//   dele-exam/<level>/             one level's tests, timings and pass marks
//   sitemap.xml, robots.txt
// The app itself lives after the "#" in its addresses, which search engines treat as one page;
// these pages give them something to find, and link into the app to practise.
// Run after changing verbs, Word of the Day or DELE data: `npm run prepare-site` (a test checks they are up to date).

import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { VERBS, TENSES, PERSONS, conjugate, participle } from '../js/lib/conjugate.js';
import { WORDS } from '../data/word-of-day.js';
import { TOP_VERBS, SET_COUNT, topSet, setLabel, setOf } from '../data/top-verbs.js';
import { VERB_MISTAKES } from '../data/verb-mistakes.js';
import { DELE_LEVELS, DELE_CONFIG } from '../data/dele-config.js';
import { headwords, examplesFor, presentOf, ALPHABET, LEVELS } from '../js/lib/dictionary-browse.js';
import { verbFileSlug } from '../js/features/verb-file.js';

export const SITE = 'https://spanish-learning-sigma.vercel.app';
const root = new URL('../', import.meta.url);

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export const verbSlug = inf => verbFileSlug(inf).toLowerCase();
const GROUP = { regular: 'Regular verb', stem: 'Stem-changing verb', irregular: 'Irregular verb' };
const GROUP_PLURAL = { regular: 'Regular verbs', stem: 'Stem-changing and spelling-change verbs', irregular: 'Irregular verbs' };

// ---- Page shell ------------------------------------------------------------------------------

export const abs = path => SITE + encodeURI(path);

function page({ path, title, description, h1, lead, body, crumbs, ld }) {
  const url = abs(path);
  const crumbLd = {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })),
  };
  const depth = path.split('/').filter(Boolean).length;
  const up = '../'.repeat(depth);
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${url}">
  <meta name="theme-color" content="#6c47ff">
  <link rel="icon" href="${up}images/icons/icon-192.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap">
  <link rel="stylesheet" href="${up}css/base.css">
  <link rel="stylesheet" href="${up}css/seo.css">
  <script type="application/ld+json">${JSON.stringify(crumbLd)}</script>
${ld ? `  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
` : ''}  <script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
  <script defer src="/_vercel/insights/script.js"></script>
</head>
<body class="seo">
  <header class="seo-top"><a class="seo-brand" href="${up}"><img src="${up}images/icons/icon-192.png" alt="" width="32" height="32"> Hablalia</a>
    <nav><a href="${up}spanish-dictionary/">Dictionary</a><a href="${up}spanish-verbs/">Verb tables</a><a href="${up}dele-exam/">DELE exam</a><a class="seo-btn" href="${up}#/course">Start learning free</a></nav></header>
  <main class="seo-main">
    <nav class="seo-crumbs" aria-label="Breadcrumb">${crumbs.map(([name, p], i) => i === crumbs.length - 1 ? `<span>${esc(name)}</span>` : `<a href="${up}${p.replace(/^\//, '')}">${esc(name)}</a>`).join(' › ')}</nav>
    <h1>${h1}</h1>
    ${lead ? `<p class="seo-lead">${lead}</p>` : ''}
${body}
  </main>
  <footer class="seo-foot"><a href="${up}">Hablalia</a>: learn Spanish step by step, from A1 to C2, with stories, flashcards and DELE practice. · <a href="${up}#/privacy">Privacy</a></footer>
</body>
</html>
`;
}

const cta = (up, title, text, links) => `    <section class="seo-cta">
      <h2>${title}</h2>
      <p>${text}</p>
      <p class="seo-cta-links">${links.map(([label, href], i) => `<a class="${i ? 'seo-btn ghost' : 'seo-btn'}" href="${up}${href}">${esc(label)}</a>`).join(' ')}</p>
    </section>`;

// ---- Verbs ------------------------------------------------------------------------------------

// Where the course teaches each tense (content/curriculum.json → "Level · Unit n").
async function tenseLevels() {
  const cur = JSON.parse(await readFile(new URL('content/curriculum.json', root), 'utf8'));
  const out = {};
  for (const [tense, lessonId] of Object.entries(cur.tenses || {})) {
    for (const l of cur.levels) l.units.forEach((u, ui) => { if (u.lessons.some(x => x.id === lessonId)) out[tense] = `${l.id} · Unit ${ui + 1}`; });
  }
  return out;
}

// What is irregular about a verb, in plain words, from its data.
function irregularNotes(v) {
  if (v.group === 'regular') {
    const type = v.inf.slice(-2);
    return [`${cap(v.inf)} is a regular -${type} verb: every form follows the standard -${type} endings${v.part ? `, except the past participle, ${v.part}` : ''}.`];
  }
  const notes = [];
  if (v.full) for (const [t, forms] of Object.entries(v.full)) {
    const name = TENSES.find(x => x.id === t)?.name.toLowerCase();
    if (name) notes.push(`The ${name} of ${v.inf} can't be built from the usual rules: ${forms.slice(0, 3).join(', ')}… Learn it as it appears below.`);
  }
  if (v.change) notes.push(`Stem change in the present: ${v.change.replace('>', ' → ')} in every form except nosotros and vosotros (${conjugate(v, 'present')[1]}, but ${conjugate(v, 'present')[3]}). The present subjunctive follows the same pattern.`);
  if (v.yo) notes.push(`Irregular "yo" form in the present: ${v.yo}. The whole present subjunctive is built on it (${conjugate(v, 'subjunctive')[0]}).`);
  if (v.pret) notes.push(`Irregular preterite stem: ${v.pret}- (${conjugate(v, 'preterite')[0]}, ${conjugate(v, 'preterite')[2]}), with no written accents. The imperfect subjunctive uses it too (${conjugate(v, 'imperfectSubjunctive')[0]}).`);
  if (v.fut) notes.push(`Irregular stem in the future and conditional: ${v.fut}- (${conjugate(v, 'future')[0]}, ${conjugate(v, 'conditional')[0]}).`);
  if (v.part) notes.push(`Irregular past participle: ${v.part} (he ${v.part}, había ${v.part}).`);
  if (!notes.length) notes.push(`${cap(v.inf)} has a spelling change in some forms to keep its sound; the tables below show every form.`);
  return notes;
}

function mistakesSection(v) {
  const items = VERB_MISTAKES[v.inf];
  if (!items?.length) return '';
  return `    <section>
      <h2>Common mistakes with ${esc(v.inf)}</h2>
      <ul class="seo-mistakes">
${items.map(([wrong, right, why]) => `        <li><p><span class="seo-wrong" lang="es">✗ ${esc(wrong)}</span> <span class="seo-right" lang="es">✓ ${esc(right)}</span></p><p class="seo-muted">${esc(why)}</p></li>`).join('\n')}
      </ul>
    </section>
`;
}

function table(v, t, where) {
  const forms = conjugate(v, t.id);
  return `      <section class="seo-tense" id="${t.id}">
        <h3>${esc(t.name)} <span lang="es">· ${esc(t.es)}</span></h3>
        ${where ? `<p class="seo-where">In the Hablalia course: ${esc(where)}</p>` : ''}
        <table><tbody>
${PERSONS.map((p, i) => `          <tr><th scope="row" lang="es">${esc(p)}</th><td lang="es">${esc(forms[i])}</td></tr>`).join('\n')}
        </tbody></table>
      </section>`;
}

const tenseLabel = id => TENSES.find(t => t.id === id).name;
const setSlug = n => setLabel(n).replace('–', '-');
// An example sentence with the verb form in bold.
function markedEs(es, form) {
  const i = es.toLowerCase().search(new RegExp(`(?<!\\p{L})${form.toLowerCase()}(?!\\p{L})`, 'u'));
  return i < 0 ? esc(es) : `${esc(es.slice(0, i))}<strong>${esc(es.slice(i, i + form.length))}</strong>${esc(es.slice(i + form.length))}`;
}
const topExamples = t => `<ul class="seo-examples">
${t.examples.map(([tense, es, en, form]) => `        <li><span class="seo-muted">${esc(tenseLabel(tense))}:</span> <span lang="es">${markedEs(es, form)}</span><br><span class="seo-muted">${esc(en)}</span></li>`).join('\n')}
      </ul>`;

function topSection(v, up) {
  const i = TOP_VERBS.findIndex(t => t.inf === v.inf);
  if (i < 0) return '';
  const t = TOP_VERBS[i], n = setOf(v.inf);
  return `    <section>
      <h2>${esc(cap(v.inf))} in every tense: example sentences</h2>
      <p>${cap(v.inf)} is number ${i + 1} of the <a href="${up}spanish-verbs/most-common/${setSlug(n)}/">${TOP_VERBS.length} most used Spanish verbs</a>. ${esc(t.note)}</p>
      ${topExamples(t)}
    </section>
`;
}

function verbPage(v, levels) {
  const slug = verbSlug(v.inf);
  const path = `/spanish-verbs/${slug}/`;
  const up = '../../';
  const w = WORDS.find(x => x.pos === 'verb' && x.es === v.inf);
  const pres = conjugate(v, 'present');
  const pret = conjugate(v, 'preterite');
  const part = participle(v);
  const related = VERBS.filter(x => x.group === v.group && x.inf !== v.inf).slice(0, 10);
  const extras = w ? `
    <section>
      <h2>${cap(v.inf)} in sentences</h2>
      <ul class="seo-examples">
${w.examples.map(([es, en]) => `        <li><span lang="es">${esc(es)}</span><br><span class="seo-muted">${esc(en)}</span></li>`).join('\n')}
      </ul>
      ${w.phrases?.length ? `<h3>Common phrases</h3>
      <ul>
${w.phrases.map(([es, en]) => `        <li><strong lang="es">${esc(es)}</strong>: ${esc(en)}</li>`).join('\n')}
      </ul>` : ''}
      ${w.tip ? `<p class="seo-tip"><strong>Tip:</strong> ${esc(w.tip)}</p>` : ''}
      ${w.origin ? `<p class="seo-muted"><strong>Origin:</strong> ${esc(w.origin)}</p>` : ''}
    </section>` : '';
  const body = `
    <div class="seo-quick">
      <p><strong>Present:</strong> <span lang="es">${pres.map(esc).join(', ')}</span></p>
      <p><strong>Preterite:</strong> <span lang="es">${pret.map(esc).join(', ')}</span></p>
      <p><strong>Past participle:</strong> <span lang="es">${esc(part)}</span></p>
    </div>

    <section>
      <h2>${v.group === 'regular' ? `Is ${v.inf} regular?` : `What's irregular about ${v.inf}`}</h2>
${irregularNotes(v).map(n => `      <p>${esc(n)}</p>`).join('\n')}
    </section>

${topSection(v, up)}${mistakesSection(v)}
    <section>
      <h2>${cap(v.inf)} in all ${TENSES.length} tenses</h2>
      <p class="seo-muted">Jump to: ${TENSES.map(t => `<a href="#${t.id}">${esc(t.name)}</a>`).join(' · ')}</p>
      <div class="seo-tenses">
${TENSES.map(t => table(v, t, levels[t.id])).join('\n')}
      </div>
    </section>
${extras}
${cta(up, `Practise ${esc(v.inf)} until it's automatic`, `Reading a table is a start. In the Hablalia verb drill you type the forms of ${esc(v.inf)} and ${VERBS.length - 1} other verbs, accents optional, and the ones you get wrong come back until you know them.`,
    [['Practise this verb free', '#/verbs'], ['Start the Spanish course', '#/course']])}

    <section>
      <h2>More ${esc(GROUP_PLURAL[v.group].toLowerCase())}</h2>
      <p class="seo-links">${related.map(x => `<a href="${up}spanish-verbs/${verbSlug(x.inf)}/" lang="es">${esc(x.inf)}</a>`).join(' ')} <a href="${up}spanish-verbs/">All ${VERBS.length} verbs →</a></p>
    </section>`;
  return {
    path,
    html: page({
      path,
      title: `${cap(v.inf)} conjugation: all Spanish tenses${w || TOP_VERBS.some(t => t.inf === v.inf) ? ' with examples' : ''} | Hablalia`,
      description: `${cap(v.inf)} (${v.en}) conjugated in all ${TENSES.length} Spanish tenses. Present: ${pres.slice(0, 3).join(', ')}… Preterite: ${pret[0]}, ${pret[1]}… Past participle: ${part}. ${GROUP[v.group]}.`,
      h1: `<span lang="es">${esc(cap(v.inf))}</span> conjugation`,
      lead: `<span lang="es">${esc(v.inf)}</span> = ${esc(v.en)} · ${GROUP[v.group]}`,
      body,
      crumbs: [['Hablalia', '/'], ['Spanish verbs', '/spanish-verbs/'], [v.inf, path]],
    }),
  };
}

function verbHub() {
  const path = '/spanish-verbs/';
  const up = '../';
  const body = `
    <p class="seo-tip"><strong>Where to start:</strong> the ${TOP_VERBS.length} most used verbs, in sets of ten, with example sentences in every tense. <a href="most-common/">The most common Spanish verbs →</a></p>
    <p class="seo-tip"><strong>Printable cheat sheets:</strong> the top 10 verbs, regular endings, stem-changing and irregular verbs on a few pages each. <a href="cheat-sheets/">Download the free PDFs →</a></p>` + ['regular', 'stem', 'irregular'].map(g => `
    <section>
      <h2>${GROUP_PLURAL[g]}</h2>
      <ul class="seo-verb-list">
${VERBS.filter(v => v.group === g).map(v => `        <li><a href="${verbSlug(v.inf)}/" lang="es">${esc(v.inf)}</a> <span class="seo-muted">${esc(v.en)}</span></li>`).join('\n')}
      </ul>
    </section>`).join('\n') + '\n' + cta(up, 'Learn the tenses in order', 'The Hablalia course teaches each tense when you need it, from the present at A1 to the subjunctive at B1, and the verb drill opens each tense as you reach it.', [['Start the course free', '#/course'], ['Go to the verb drill', '#/verbs']]);
  return {
    path,
    html: page({
      path,
      title: `Spanish verb conjugation tables: the ${VERBS.length} most used verbs | Hablalia`,
      description: `Free conjugation tables for the ${VERBS.length} most used Spanish verbs (ser, estar, tener, ir, hacer…) in all ${TENSES.length} tenses, with what makes each irregular verb irregular.`,
      h1: `Spanish verb conjugation: the ${VERBS.length} most used verbs`,
      lead: `Every verb below has its own page with all ${TENSES.length} tenses, from the present to the conditional perfect.`,
      body,
      crumbs: [['Hablalia', '/'], ['Spanish verbs', path]],
    }),
  };
}

// ---- Most common verbs, in sets of ten ---------------------------------------------------------

function topSetPage(n) {
  const label = setLabel(n), path = `/spanish-verbs/most-common/${setSlug(n)}/`, up = '../../../';
  const verbs = topSet(n), base = n * 10;
  const names = verbs.map(t => t.inf);
  const body = `
    <p class="seo-links">${Array.from({ length: SET_COUNT }, (_, k) => k === n ? `<strong>${setLabel(k)}</strong>` : `<a href="../${setSlug(k)}/">${setLabel(k)}</a>`).join(' ')}</p>
    <p class="seo-links">${verbs.map((t, i) => `<a href="#${verbSlug(t.inf)}" lang="es">${base + i + 1}. ${esc(t.inf)}</a>`).join(' ')}</p>
${verbs.map((t, i) => {
  const v = VERBS.find(x => x.inf === t.inf);
  return `    <section id="${verbSlug(t.inf)}">
      <h2><span class="seo-muted">${base + i + 1}.</span> <span lang="es">${esc(v.inf)}</span> <small class="seo-muted">${esc(v.en)}</small></h2>
      <p>${esc(t.note)}</p>
      <p class="seo-muted"><strong>Present:</strong> <span lang="es">${conjugate(v, 'present').map(esc).join(', ')}</span> · <strong>Preterite:</strong> <span lang="es">${conjugate(v, 'preterite').map(esc).join(', ')}</span></p>
      ${topExamples(t)}
      <p><a href="${up}spanish-verbs/${verbSlug(v.inf)}/">${esc(cap(v.inf))} in all ${TENSES.length} tenses →</a></p>
    </section>`;
}).join('\n')}
${cta(up, `Quiz yourself on verbs ${label}`, 'In the Hablalia app each of these verbs has its conjugation table, the sentences above read aloud, and a quick quiz where you fill the verb back in. You can also say the sentences out loud and get them checked.',
    [[`Quiz verbs ${label}`, `#/verbs/top/${encodeURIComponent(verbs[0].inf)}`], ['Say them out loud', `#/speak/pronounce/top${(n + 1) * 10}`]])}
    <p class="seo-links">${n > 0 ? `<a href="../${setSlug(n - 1)}/">← Verbs ${setLabel(n - 1)}</a>` : ''} ${n < SET_COUNT - 1 ? `<a href="../${setSlug(n + 1)}/">Verbs ${setLabel(n + 1)} →</a>` : ''}</p>`;
  return {
    path,
    html: page({
      path,
      title: `The most common Spanish verbs ${label}: forms and example sentences | Hablalia`,
      description: `Spanish verbs ${label} by frequency (${names.join(', ')}): what each one means, its present and preterite, and six example sentences in different tenses with English translations.`,
      h1: `The most common Spanish verbs: ${label}`,
      lead: `Verbs ${label} of the ${TOP_VERBS.length} you will hear and use most, each with example sentences in different tenses.`,
      body,
      crumbs: [['Hablalia', '/'], ['Spanish verbs', '/spanish-verbs/'], ['Most common verbs', '/spanish-verbs/most-common/'], [label, path]],
    }),
  };
}

function topHub() {
  const path = '/spanish-verbs/most-common/', up = '../../';
  const body = `
${Array.from({ length: SET_COUNT }, (_, n) => `    <section>
      <h2><a href="${setSlug(n)}/">Verbs ${setLabel(n)}</a></h2>
      <ol class="seo-verb-list" start="${n * 10 + 1}">
${topSet(n).map(t => `        <li><a href="${setSlug(n)}/#${verbSlug(t.inf)}" lang="es">${esc(t.inf)}</a> <span class="seo-muted">${esc(VERBS.find(x => x.inf === t.inf).en)}</span></li>`).join('\n')}
      </ol>
    </section>`).join('\n')}
${cta(up, 'Learn them ten at a time', 'In the Hablalia app every set has conjugation tables, the example sentences read aloud and a quick quiz.', [['Start with verbs 1–10', '#/verbs/top'], ['Printable cheat sheets', 'spanish-verbs/cheat-sheets/']])}`;
  return {
    path,
    html: page({
      path,
      title: `The ${TOP_VERBS.length} most common Spanish verbs, with example sentences | Hablalia`,
      description: `The ${TOP_VERBS.length} most used Spanish verbs in order of frequency, in sets of ten: ${TOP_VERBS.slice(0, 8).map(t => t.inf).join(', ')}… Each verb with its meaning, key forms and example sentences in English and Spanish.`,
      h1: `The ${TOP_VERBS.length} most common Spanish verbs`,
      lead: `In order of how often they are used, in sets of ten. Learn the first ten and you can already say a lot.`,
      body,
      crumbs: [['Hablalia', '/'], ['Spanish verbs', '/spanish-verbs/'], ['Most common verbs', path]],
    }),
  };
}

// ---- Cheat sheets ------------------------------------------------------------------------------
// Printable pages (A4, see the print rules in css/seo.css); tools/build-pdfs.js prints each one to downloads/<file>.

const SHORT = ['yo', 'tú', 'él / ella', 'nosotros', 'vosotros', 'ellos / ellas'];
const byInf = (a, b) => a.inf.localeCompare(b.inf, 'es');
const formsTable = (cols, rows) => `<table class="sheet-table"><thead><tr>${cols.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>
${rows.map(r => `<tr>${r.map((c, i) => i ? `<td lang="es">${c}</td>` : `<th scope="row" lang="es">${c}</th>`).join('')}</tr>`).join('\n')}
</tbody></table>`;
const f = (v, t, p) => esc(conjugate(v, t)[p]);

// What changes in a stem-changing or spelling-change verb, in a few words.
function stemChange(v) {
  const out = [];
  if (v.change) out.push(v.change.replace('>', ' → '));
  if (v.yo) out.push(`yo: ${v.yo}`);
  if (v.full?.present) out.push(`accent: ${v.full.present[0]}`);
  const stem = v.inf.slice(0, -2);
  if (v.inf.endsWith('ar') && /[cgz]$/.test(stem)) out.push({ c: 'c → qu', g: 'g → gu', z: 'z → c' }[stem.at(-1)] + ' before e');
  return out.join(' · ');
}

export const SHEETS = [
  {
    id: 'top-10-verbs', title: 'The 10 most used Spanish verbs',
    description: 'A printable cheat sheet of the 10 most used Spanish verbs (ser, haber, estar, tener, hacer, poder, decir, ir, ver, dar): present, preterite, imperfect and future, the past participle and an example for each.',
    body: () => `<div class="sheet-grid">
${topSet(0).map((t, i) => {
  const v = VERBS.find(x => x.inf === t.inf);
  const [, es, en] = t.examples[0];
  return `      <section class="sheet-verb">
        <h2><span class="seo-muted">${i + 1}.</span> <span lang="es">${esc(v.inf)}</span> <small>${esc(v.en)}</small></h2>
        ${formsTable(['', 'Present', 'Preterite', 'Imperfect', 'Future'], SHORT.map((p, k) => [p, f(v, 'present', k), f(v, 'preterite', k), f(v, 'imperfect', k), f(v, 'future', k)]))}
        <p class="sheet-note">Past participle: <strong lang="es">${esc(participle(v))}</strong> · Subjunctive: <strong lang="es">${f(v, 'subjunctive', 0)}</strong></p>
        <p class="sheet-note"><span lang="es">${esc(es)}</span> <span class="seo-muted">${esc(en)}</span></p>
      </section>`;
}).join('\n')}
    </div>`,
  },
  {
    id: 'regular-verb-endings', title: 'Spanish regular verb endings',
    description: 'A printable cheat sheet of the regular -ar, -er and -ir verb endings in every Spanish tense, shown with hablar, comer and vivir.',
    body: () => {
      const [ar, er, ir] = ['hablar', 'comer', 'vivir'].map(inf => VERBS.find(x => x.inf === inf));
      const block = t => `      <section class="sheet-verb">
        <h2>${esc(TENSES.find(x => x.id === t).name)} <small lang="es">${esc(TENSES.find(x => x.id === t).es)}</small></h2>
        ${formsTable(['', '-ar (hablar)', '-er (comer)', '-ir (vivir)'], SHORT.map((p, k) => [p, f(ar, t, k), f(er, t, k), f(ir, t, k)]))}
      </section>`;
      return `<div class="sheet-grid">
${['present', 'preterite', 'imperfect', 'future', 'conditional', 'subjunctive', 'imperfectSubjunctive', 'perfect'].map(block).join('\n')}
    </div>
    <p class="sheet-note">The future and conditional add the same endings to the whole infinitive for all three groups. The perfect tenses are haber + past participle (-ar → -ado, -er/-ir → -ido): he hablado, había comido, habré vivido, habría vivido.</p>`;
    },
  },
  {
    id: 'stem-changing-verbs', title: 'Spanish stem-changing and spelling-change verbs',
    description: `A printable cheat sheet of ${VERBS.filter(v => v.group === 'stem').length} Spanish stem-changing and spelling-change verbs: what changes, with the key present, preterite and subjunctive forms.`,
    body: () => `<p class="sheet-note">The stem change (e → ie, o → ue, e → i) happens in the present in every form except nosotros and vosotros. -ar verbs ending in -car, -gar, -zar change their spelling before e to keep the sound.</p>
    ${formsTable(['Verb', 'Meaning', 'What changes', 'Present yo · nosotros', 'Preterite yo · él', 'Subjunctive yo'],
      VERBS.filter(v => v.group === 'stem').sort(byInf).map(v => [esc(v.inf), `<span lang="en">${esc(v.en)}</span>`, esc(stemChange(v)), `${f(v, 'present', 0)} · ${f(v, 'present', 3)}`, `${f(v, 'preterite', 0)} · ${f(v, 'preterite', 2)}`, f(v, 'subjunctive', 0)]))}`,
  },
  {
    id: 'irregular-verbs', title: 'Spanish irregular verbs',
    description: `A printable cheat sheet of ${VERBS.filter(v => v.group === 'irregular').length} Spanish irregular verbs with their key forms: present, preterite and future "yo", past participle and subjunctive.`,
    body: () => `<p class="sheet-note">Learn the "yo" forms: the rest of each tense usually follows. The present subjunctive is built on the present "yo" form, and the imperfect subjunctive on the preterite.</p>
    ${formsTable(['Verb', 'Meaning', 'Present yo', 'Preterite yo · él', 'Future yo', 'Participle', 'Subjunctive yo'],
      VERBS.filter(v => v.group === 'irregular').sort(byInf).map(v => [esc(v.inf), `<span lang="en">${esc(v.en)}</span>`, f(v, 'present', 0), `${f(v, 'preterite', 0)} · ${f(v, 'preterite', 2)}`, f(v, 'future', 0), esc(participle(v)), f(v, 'subjunctive', 0)]))}`,
  },
];
export const pdfName = s => `hablalia-${s.id}.pdf`;

function sheetPage(s) {
  const path = `/spanish-verbs/cheat-sheets/${s.id}/`;
  const up = '../../../';
  return {
    path,
    html: page({
      path,
      title: `${s.title}: free printable cheat sheet (PDF) | Hablalia`,
      description: s.description,
      h1: esc(s.title),
      lead: `Free printable cheat sheet · <a href="${up}downloads/${pdfName(s)}" download>Download the PDF</a> · <a href="javascript:print()">Print this page</a>`,
      body: `
    ${s.body()}
${cta(up, 'Practise until you know them by heart', 'A cheat sheet is for looking things up. In the Hablalia verb drill you type the forms, accents optional, and the ones you get wrong come back until you know them.', [['Go to the verb drill', '#/verbs'], ['Quiz the top verbs', '#/verbs/top'], ['All cheat sheets', 'spanish-verbs/cheat-sheets/']])}`,
      crumbs: [['Hablalia', '/'], ['Spanish verbs', '/spanish-verbs/'], ['Cheat sheets', '/spanish-verbs/cheat-sheets/'], [s.title, path]],
    }),
  };
}

function sheetHub() {
  const path = '/spanish-verbs/cheat-sheets/';
  const up = '../../';
  return {
    path,
    html: page({
      path,
      title: 'Free printable Spanish verb cheat sheets (PDF) | Hablalia',
      description: 'Free printable Spanish verb cheat sheets as PDFs: the 10 most used verbs, regular verb endings, stem-changing verbs and irregular verbs.',
      h1: 'Spanish verb cheat sheets',
      lead: 'Free to print or save. Each sheet is a page you can read here and a PDF to download.',
      body: `
    <section>
      <ul class="seo-cards">
${SHEETS.map(s => `        <li><a href="${s.id}/"><strong>${esc(s.title)}</strong></a><span class="seo-muted">${esc(s.description)}</span><p class="sheet-dl"><a class="seo-btn" href="${up}downloads/${pdfName(s)}" download>Download PDF</a></p></li>`).join('\n')}
      </ul>
    </section>
${cta(up, 'Then practise them', 'The Hablalia verb drill and the top 10 verbs quiz turn these tables into forms you can use without looking.', [['Quiz the top 10 verbs', '#/verbs/top'], ['Go to the verb drill', '#/verbs']])}`,
      crumbs: [['Hablalia', '/'], ['Spanish verbs', '/spanish-verbs/'], ['Cheat sheets', path]],
    }),
  };
}

// ---- DELE -------------------------------------------------------------------------------------

const testMinutes = t => t.prep ? `${t.minutes} min (+ ${t.prep} min preparation)` : `${t.minutes} min`;

function delePage(level) {
  const c = DELE_CONFIG[level];
  const slug = level.toLowerCase();
  const path = `/dele-exam/${slug}/`;
  const up = '../../';
  const total = c.tests.reduce((s, t) => s + t.minutes + (t.prep || 0), 0);
  const byId = Object.fromEntries(c.tests.map(t => [t.id, t]));
  const unsure = c.tests.filter(t => t.verify);
  const body = `
    <div class="seo-quick">
      <p><strong>Level:</strong> ${level} · <span lang="es">${esc(c.name)}</span></p>
      <p><strong>Tests:</strong> ${c.tests.length} · about ${total} minutes in all</p>
      <p><strong>To pass:</strong> ${c.groups.map(g => `${Number(g.min)} of ${Number(g.max)} points in ${g.tests.map(id => byId[id]?.name.toLowerCase() || id).join(' + ')}`).join('; ')}</p>
    </div>

    <section>
      <h2>What DELE ${level} tests</h2>
      <p>${esc(c.description)}</p>
      <div class="seo-scroll"><table class="seo-dele">
        <thead><tr><th scope="col">Test</th><th scope="col">Time</th><th scope="col">Tasks</th><th scope="col">Points</th></tr></thead>
        <tbody>
${c.tests.map(t => `          <tr><th scope="row">${esc(t.name)}<br><span class="seo-muted" lang="es">${esc(t.es)}</span></th><td>${esc(testMinutes(t))}</td><td>${t.tasks}${t.items ? ` (${t.items} questions)` : ''}</td><td>${t.points}</td></tr>`).join('\n')}
        </tbody>
      </table></div>
    </section>

    <section>
      <h2>How you pass DELE ${level}</h2>
      <p>The tests are scored in ${c.groups.length} groups, and you need the minimum in every group. A strong score in one group can't make up for a weak one in another.</p>
      <ul>
${c.groups.map(g => `        <li><strong>${esc(g.tests.map(id => byId[id]?.name || id).join(' + '))}</strong>: at least ${Number(g.min)} of ${Number(g.max)} points</li>`).join('\n')}
      </ul>
      ${unsure.length ? `<p class="seo-muted">Sources disagree on some figures (${esc(unsure.map(t => t.name.toLowerCase()).join(', '))}${unsure.some(t => t.note) ? ': ' + esc(unsure.filter(t => t.note).map(t => t.note).join(' ')) : ''}). Check the official exam guide on the Instituto Cervantes website before your exam.</p>` : ''}
    </section>

${cta(up, `Free DELE ${level} practice`, `Hablalia has original practice for every DELE ${level} test in the official task formats: auto-scored ${['C1', 'C2'].includes(level) ? 'reading, listening and use-of-language tests' : 'reading and listening'}, timed writing with a word counter and a sample answer, and speaking with a preparation timer and a recorder. The mock exam runs every test against the official times.`,
    [[`Practise DELE ${level}`, `#/dele/${level}`], ['Take a timed mock exam', `#/dele/${level}/mock`], ['Not sure of your level? Placement quiz', '#/dele/placement']])}

    <section>
      <h2>Other DELE levels</h2>
      <p class="seo-links">${DELE_LEVELS.filter(l => l !== level).map(l => `<a href="${up}dele-exam/${l.toLowerCase()}/">DELE ${l}</a>`).join(' ')}</p>
    </section>`;
  return {
    path,
    html: page({
      path,
      title: `DELE ${level} exam: format, timings, pass mark and free practice | Hablalia`,
      description: `DELE ${level} (${c.name}) explained: ${c.tests.length} tests, about ${total} minutes, what each test asks and the points you need to pass. Free practice tests and a timed mock exam.`,
      h1: `DELE ${level} exam: format and free practice`,
      lead: `The Instituto Cervantes Spanish diploma at level ${level} (<span lang="es">${esc(c.name)}</span>).`,
      body,
      crumbs: [['Hablalia', '/'], ['DELE exam', '/dele-exam/'], [`DELE ${level}`, path]],
    }),
  };
}

function deleHub() {
  const path = '/dele-exam/';
  const up = '../';
  const body = `
    <section>
      <ul class="seo-cards">
${DELE_LEVELS.map(l => `        <li><a href="${l.toLowerCase()}/"><strong>DELE ${l}</strong> <span lang="es">${esc(DELE_CONFIG[l].name)}</span></a><span class="seo-muted">${esc(DELE_CONFIG[l].description)}</span></li>`).join('\n')}
      </ul>
    </section>
${cta(up, 'Find your DELE level', 'The free placement quiz suggests which DELE level to aim for, then you can practise every test for that level.', [['Take the placement quiz', '#/dele/placement'], ['DELE practice', '#/dele']])}`;
  return {
    path,
    html: page({
      path,
      title: 'DELE exam levels A1 to C2: format, pass marks and free practice | Hablalia',
      description: 'The six DELE Spanish exam levels (A1, A2, B1, B2, C1, C2): what each one tests, how long it takes, the pass marks, and free practice tests with a timed mock exam.',
      h1: 'DELE Spanish exam: levels A1 to C2',
      lead: 'The DELE diplomas (Diplomas de Español como Lengua Extranjera) are the official Spanish exams of the Instituto Cervantes. Pick a level to see its format and practise it.',
      body,
      crumbs: [['Hablalia', '/'], ['DELE exam', path]],
    }),
  };
}

// ---- Dictionary ---------------------------------------------------------------------------------
// Words with only a one-line gloss (no level, no example, not a verb) are listed but get no page of
// their own: a page that says one line isn't worth a search engine's time.

const DICT = '/spanish-dictionary/';
const LEVEL_NAME = { A1: 'beginner', A2: 'elementary', B1: 'intermediate', B2: 'upper intermediate', C1: 'advanced', C2: 'mastery' };
export const letterSlug = L => (L === 'Ñ' ? 'letter-enye' : `letter-${L.toLowerCase()}`);
// Accents go, ñ stays (año, not ano). Addresses are percent-encoded where they leave the page: abs().
const slugOf = key => key.replace(/ñ/g, '\u0000').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\u0000/g, 'ñ').replace(/[^a-zñ0-9]+/g, '-').replace(/^-|-$/g, '').normalize('NFC');

// Every word with its slug, examples, and whether it gets a page. Words that differ only by an
// accent share a slug: the plain one keeps it, the other gets -accent (que, que-accent).
let DICT_WORDS = null;
const RESERVED = /^(con|prn|aux|nul|comd|lptd)$/;
const isPlain = key => slugOf(key) === key.replace(/ /g, '-');

export function dictWords() {
  if (DICT_WORDS) return DICT_WORDS;
  const used = new Set();
  const words = headwords();
  const order = [...words].sort((a, b) => isPlain(b.key) - isPlain(a.key)); // plain spellings claim slugs first
  const slugs = new Map();
  for (const w of order) {
    const base = slugOf(w.key) || 'word';
    let slug = base;
    if (RESERVED.test(slug)) slug = `${base}-word`; // Windows can't have a folder called con, aux…
    if (used.has(slug) || slug.startsWith('letter-')) slug = `${base}-accent`;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    used.add(slug);
    slugs.set(w, slug);
  }
  DICT_WORDS = words.map(w => {
    const slug = slugs.get(w);
    const examples = examplesFor(w, 8).filter(e => !w.examples.includes(e.es));
    return { ...w, slug, lessonExamples: examples, hasPage: !!(w.level || w.verb || w.examples.length || examples.length) };
  });
  return DICT_WORDS;
}

function dictWordPage(w, i, all) {
  const path = `${DICT}${w.slug}/`;
  const up = '../../';
  const verb = w.verb && VERBS.find(v => v.inf === w.key);
  const present = verb ? presentOf(w.key) : [];
  const meaning = w.meanings.join('; ');
  const lessons = w.sources.filter(s => s.href.startsWith('#/course/'));
  // Other words from the first lesson that teaches this one.
  const lesson = lessons[0]?.href;
  const sameLesson = lesson ? all.filter(x => x !== w && x.hasPage && x.sources.some(s => s.href === lesson)).slice(0, 12) : [];
  const near = [];
  for (let k = i - 1; k >= 0 && near.length < 4; k--) if (all[k].hasPage) near.unshift(all[k]);
  for (let k = i + 1; k < all.length && near.length < 8; k++) if (all[k].hasPage) near.push(all[k]);
  const link = x => `<a href="${up}spanish-dictionary/${x.slug}/" lang="es">${esc(x.es)}</a>`;
  const exCount = w.examples.length + w.lessonExamples.length;

  const body = `
    <div class="seo-quick">
      <p><strong>Meaning:</strong> ${esc(meaning)}</p>
      ${w.level ? `<p><strong>Level:</strong> ${w.level} (${LEVEL_NAME[w.level]})${lessons.length ? ` · taught in the Hablalia course, ${esc(lessons[0].src.replace(/^Course /, ''))}` : ''}</p>` : ''}
      ${verb ? `<p><strong>Part of speech:</strong> verb · <a href="${up}spanish-verbs/${verbSlug(w.key)}/">${esc(w.key)} conjugation</a></p>` : ''}
    </div>
${w.meanings.length > 1 ? `
    <section>
      <h2>What does <span lang="es">${esc(w.es)}</span> mean?</h2>
      <ol>
${w.meanings.map(m => `        <li>${esc(m)}</li>`).join('\n')}
      </ol>
    </section>` : ''}
${present.length ? `
    <section>
      <h2><span lang="es">${esc(cap(w.key))}</span> in the present tense</h2>
      <div class="seo-tense"><table><tbody>
${present.map(([p, f]) => `        <tr><th scope="row" lang="es">${esc(p)}</th><td lang="es">${esc(f)}</td></tr>`).join('\n')}
      </tbody></table></div>
      <p><a href="${up}spanish-verbs/${verbSlug(w.key)}/">${esc(cap(w.key))} in all ${TENSES.length} tenses →</a></p>
    </section>` : ''}
${exCount ? `
    <section>
      <h2><span lang="es">${esc(cap(w.es))}</span> in example sentences</h2>
      <ul class="seo-examples">
${w.examples.map(es => `        <li><span lang="es">${esc(es)}</span></li>`).join('\n')}
${w.lessonExamples.map(e => `        <li><span lang="es">${esc(e.es)}</span><br><span class="seo-muted">${esc(e.en)}</span></li>`).join('\n')}
      </ul>
    </section>` : ''}
${cta(up, `Hear and practise <span lang="es">${esc(w.es)}</span>`, `Open ${esc(w.es)} in the Hablalia app to hear it read aloud, save it to your flashcards and review it until you remember it${lessons.length ? ', or go to the lesson that teaches it' : ''}.`,
    [['Open in the app', `#/dictionary/word/${encodeURIComponent(w.key)}`], ...(lessons.length ? [['Go to the lesson', lessons[0].href]] : []), ['Start the course free', '#/course']])}
${sameLesson.length ? `
    <section>
      <h2>Words from the same lesson</h2>
      <p class="seo-links">${sameLesson.map(link).join(' ')}</p>
    </section>` : ''}
    <section>
      <h2>Nearby in the dictionary</h2>
      <p class="seo-links">${near.map(link).join(' ')} <a href="${up}spanish-dictionary/${letterSlug(w.letter === '#' ? 'A' : w.letter)}/">All words in ${esc(w.letter)} →</a></p>
    </section>`;
  return {
    path,
    html: page({
      path,
      title: `${w.es} in English: meaning${exCount ? ' and examples' : ''} | Hablalia Spanish dictionary`,
      description: `What does "${w.es}" mean in English? ${cap(w.es)} means ${meaning}.${w.level ? ` A ${w.level} Spanish ${verb ? 'verb' : 'word'}.` : ''}${exCount ? ` With ${exCount} example sentence${exCount === 1 ? '' : 's'}${w.lessonExamples.length ? ' and their English translations' : ''}.` : ''}${verb ? ` Present tense: ${present.slice(0, 3).map(x => x[1]).join(', ')}…` : ''}`,
      h1: `<span lang="es">${esc(w.es)}</span> in English`,
      lead: `<span lang="es">${esc(w.es)}</span> = ${esc(w.meanings[0])}${w.level ? ` · Spanish level ${w.level}` : ''}`,
      body,
      crumbs: [['Hablalia', '/'], ['Spanish dictionary', DICT], [w.letter, `${DICT}${letterSlug(w.letter === '#' ? 'A' : w.letter)}/`], [w.es, path]],
      ld: { '@context': 'https://schema.org', '@type': 'DefinedTerm', name: w.es, inLanguage: 'es', description: meaning, url: abs(path),
        inDefinedTermSet: { '@type': 'DefinedTermSet', name: 'Hablalia Spanish–English dictionary', url: abs(DICT) } },
    }),
  };
}

const letterNav = (up, current) => `<p class="seo-links seo-letters">${ALPHABET.filter(L => dictWords().some(w => w.letter === L)).map(L => L === current ? `<strong>${L}</strong>` : `<a href="${up}spanish-dictionary/${letterSlug(L)}/">${L}</a>`).join(' ')}</p>`;

function dictLetterPage(L) {
  const path = `${DICT}${letterSlug(L)}/`;
  const up = '../../';
  const words = dictWords().filter(w => w.letter === L);
  const body = `
    ${letterNav(up, L)}
    <ul class="seo-verb-list seo-dict-list">
${words.map(w => `      <li>${w.hasPage ? `<a href="${up}spanish-dictionary/${w.slug}/" lang="es">${esc(w.es)}</a>` : `<strong lang="es">${esc(w.es)}</strong>`} <span class="seo-muted">${esc(w.meanings[0])}</span></li>`).join('\n')}
    </ul>
${cta(up, 'Search the whole dictionary', 'In the Hablalia app the dictionary searches Spanish and English at once, recognises conjugated verbs, reads every word aloud and works offline.', [['Open the dictionary', '#/dictionary'], ['Start the course free', '#/course']])}`;
  return {
    path,
    html: page({
      path,
      title: `Spanish words starting with ${L}: Spanish–English dictionary | Hablalia`,
      description: `${words.length} Spanish words and expressions starting with ${L}, with their English meanings: ${words.slice(0, 6).map(w => w.es).join(', ')}… Tap a word for its level and example sentences.`,
      h1: `Spanish words starting with ${L}`,
      lead: `${words.length} words and expressions, with their meaning in English.`,
      body,
      crumbs: [['Hablalia', '/'], ['Spanish dictionary', DICT], [L, path]],
    }),
  };
}

// n items spread evenly through a list (so examples aren't all from the letter A).
const spread = (list, n) => (list.length <= n ? list : Array.from({ length: n }, (_, i) => list[Math.floor(i * list.length / n)]));

function dictHub() {
  const path = DICT;
  const up = '../';
  const all = dictWords();
  const byLevel = LEVELS.map(l => [l, all.filter(w => w.level === l && w.hasPage)]);
  const body = `
    <section>
      <h2>Browse A–Z</h2>
      ${letterNav(up, '')}
    </section>
${byLevel.map(([l, ws]) => `
    <section>
      <h2>${l} words (${LEVEL_NAME[l]})</h2>
      <p>${ws.length} words taught at ${l}, for example:</p>
      <p class="seo-links">${spread(ws.filter(w => w.lessonExamples.length), 24).map(w => `<a href="${w.slug}/" lang="es">${esc(w.es)}</a>`).join(' ')}</p>
    </section>`).join('\n')}
${cta(up, 'Look words up in the app', 'The Hablalia dictionary app searches Spanish and English at once, recognises conjugated verbs (tengo → tener), reads every word aloud and works without internet.', [['Open the dictionary', '#/dictionary'], ['Start the course free', '#/course']])}`;
  return {
    path,
    html: page({
      path,
      title: `Free Spanish–English dictionary for learners, A1 to C2 | Hablalia`,
      description: `A free Spanish–English dictionary of ${all.length.toLocaleString('en')} words and expressions for learners, sorted A–Z and by level from A1 to C2, with example sentences and English translations.`,
      h1: 'Spanish–English dictionary for learners',
      lead: `${all.length.toLocaleString('en')} Spanish words and expressions from the Hablalia course, each with its meaning, its level and example sentences.`,
      body,
      crumbs: [['Hablalia', '/'], ['Spanish dictionary', path]],
    }),
  };
}

function dictPages() {
  const all = dictWords();
  const letters = ALPHABET.filter(L => all.some(w => w.letter === L));
  return [dictHub(), ...letters.map(dictLetterPage), ...all.map((w, i) => (w.hasPage ? dictWordPage(w, i, all) : null)).filter(Boolean)];
}

// ---- All pages ----------------------------------------------------------------------------------

export async function renderSeoPages() {
  const levels = await tenseLevels();
  const pages = [verbHub(), ...VERBS.map(v => verbPage(v, levels)), topHub(), ...Array.from({ length: SET_COUNT }, (_, n) => topSetPage(n)), sheetHub(), ...SHEETS.map(sheetPage), deleHub(), ...DELE_LEVELS.map(delePage), ...dictPages()];
  const files = Object.fromEntries(pages.map(p => [p.path.slice(1) + 'index.html', p.html]));
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', ...pages.map(p => p.path)].map(p => `  <url><loc>${abs(p)}</loc></url>`).join('\n')}
</urlset>
`;
  files['robots.txt'] = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
  return files;
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('tools/build-seo-pages.js')) {
  const files = await renderSeoPages();
  await rm(new URL('spanish-verbs/', root), { recursive: true, force: true });
  await rm(new URL('dele-exam/', root), { recursive: true, force: true });
  await rm(new URL('spanish-dictionary/', root), { recursive: true, force: true });
  for (const [f, html] of Object.entries(files)) {
    const url = new URL(f, root);
    await mkdir(new URL('./', url), { recursive: true });
    await writeFile(url, html);
  }
  console.log(`Wrote ${Object.keys(files).length} search pages and files`);
}
