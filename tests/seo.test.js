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
  test('tener shows its irregular forms', async () => {
    if (!isNode) return;
    const { renderSeoPages } = await import('../tools/build-seo-pages.js');
    const html = (await renderSeoPages())['spanish-verbs/tener/index.html'];
    for (const form of ['tengo', 'tienes', 'tuve', 'tendré', 'tuviera']) ok(html.includes(form), 'missing ' + form);
  });
});
