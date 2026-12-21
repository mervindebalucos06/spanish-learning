import { group, test, eq, ok } from './harness.js';

const isNode = typeof process !== 'undefined' && !!process.versions?.node;

group('search pages', () => {
  test('search pages are up to date (run `npm run prepare-site` if not)', async () => {
    if (!isNode) return;
    const { readFile } = await import('node:fs/promises');
    const { renderSeoPages } = await import('../tools/build-seo-pages.js');
    const stale = [];
    for (const [f, html] of Object.entries(await renderSeoPages())) {
      let disk = null;
      try { disk = await readFile(new URL('../' + f, import.meta.url), 'utf8'); } catch {}
      if (disk !== html) stale.push(f);
    }
    eq(stale, []);
  });
  test('every drill verb and DELE level has a page in the sitemap, each with its own title', async () => {
    if (!isNode) return;
    const { renderSeoPages, verbSlug, SITE } = await import('../tools/build-seo-pages.js');
    const { VERBS } = await import('../js/lib/conjugate.js');
    const { DELE_LEVELS } = await import('../data/dele-config.js');
    const files = await renderSeoPages();
    const paths = [...VERBS.map(v => `spanish-verbs/${verbSlug(v.inf)}/`), ...DELE_LEVELS.map(l => `dele-exam/${l.toLowerCase()}/`), 'spanish-verbs/', 'dele-exam/'];
    for (const p of paths) {
      ok(files[p + 'index.html'], 'no page ' + p);
      ok(files['sitemap.xml'].includes(`<loc>${SITE}/${p}</loc>`), 'not in sitemap: ' + p);
    }
    const titles = Object.entries(files).filter(([f]) => f.endsWith('.html')).map(([, h]) => h.match(/<title>([^<]*)/)[1]);
    eq(new Set(titles).size, titles.length);
    ok(files['robots.txt'].includes(`Sitemap: ${SITE}/sitemap.xml`));
  });
  test('every cheat sheet has a page, a sitemap entry and a PDF (run `npm run build:pdfs` if not)', async () => {
    if (!isNode) return;
    const { stat } = await import('node:fs/promises');
    const { renderSeoPages, SHEETS, pdfName, SITE } = await import('../tools/build-seo-pages.js');
    const files = await renderSeoPages();
    ok(SHEETS.length >= 4, 'sheets');
    for (const s of ['cheat-sheets/', ...SHEETS.map(x => `cheat-sheets/${x.id}/`)]) {
      ok(files[`spanish-verbs/${s}index.html`], 'no page ' + s);
      ok(files['sitemap.xml'].includes(`<loc>${SITE}/spanish-verbs/${s}</loc>`), 'not in sitemap: ' + s);
    }
    for (const x of SHEETS) {
      ok(files['spanish-verbs/cheat-sheets/index.html'].includes(`downloads/${pdfName(x)}`), 'hub links ' + x.id);
      const size = (await stat(new URL(`../downloads/${pdfName(x)}`, import.meta.url)).catch(() => ({ size: 0 }))).size;
      ok(size > 10000, 'missing PDF ' + pdfName(x));
    }
    const irr = files['spanish-verbs/cheat-sheets/irregular-verbs/index.html'];
    for (const form of ['quepo', 'anduve', 'deshecho', 'obtendré']) ok(irr.includes(form), 'irregular sheet missing ' + form);
  });
  test('the most common verbs: a hub and one page per set of ten, in the sitemap', async () => {
    if (!isNode) return;
    const { renderSeoPages, SITE } = await import('../tools/build-seo-pages.js');
    const { TOP_VERBS } = await import('../data/top-verbs.js');
    const files = await renderSeoPages();
    for (const p of ['most-common/', 'most-common/1-10/', 'most-common/11-20/', 'most-common/21-30/', 'most-common/31-40/', 'most-common/41-50/']) {
      ok(files[`spanish-verbs/${p}index.html`], 'no page ' + p);
      ok(files['sitemap.xml'].includes(`<loc>${SITE}/spanish-verbs/${p}</loc>`), 'not in sitemap: ' + p);
    }
    const set2 = files['spanish-verbs/most-common/11-20/index.html'];
    for (const t of TOP_VERBS.slice(10, 20)) ok(set2.includes(`id="${t.inf}"`), 'set page lists ' + t.inf);
    ok(set2.includes('Nadie me <strong>creyó</strong>.'), 'examples with the form in bold');
    ok(files['spanish-verbs/creer/index.html'].includes('number 19 of the'), 'verb page links its set');
    ok(files['spanish-verbs/index.html'].includes('href="most-common/"'), 'hub links the list');
    eq((files['spanish-verbs/cheat-sheets/top-10-verbs/index.html'].match(/class="sheet-verb"/g) || []).length, 10);
  });
  test('verb pages show their common mistakes', async () => {
    if (!isNode) return;
    const { renderSeoPages } = await import('../tools/build-seo-pages.js');
    const files = await renderSeoPages();
    ok(files['spanish-verbs/tener/index.html'].includes('Common mistakes with tener'), 'tener');
    ok(files['spanish-verbs/tener/index.html'].includes('Tengo 25 años.'), 'tener note');
    ok(!files['spanish-verbs/bailar/index.html'].includes('Common mistakes'), 'no empty section');
  });
  test('tener shows its irregular forms', async () => {
    if (!isNode) return;
    const { renderSeoPages } = await import('../tools/build-seo-pages.js');
    const html = (await renderSeoPages())['spanish-verbs/tener/index.html'];
    for (const form of ['tengo', 'tienes', 'tuve', 'tendré', 'tuviera']) ok(html.includes(form), 'missing ' + form);
  });
});
