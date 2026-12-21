import { group, test, eq, ok } from './harness.js';
import { usableVoices } from '../js/ui/speech.js';

const isNode = typeof process !== 'undefined' && !!process.versions?.node;

group('offline', () => {
  test('sw.js is up to date with the site files (run `npm run prepare-site` if not)', async () => {
    if (!isNode) return;
    const { readFile } = await import('node:fs/promises');
    const { renderServiceWorker } = await import('../tools/build-offline.js');
    const current = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
    ok(current === await renderServiceWorker(), 'sw.js is out of date: run npm run prepare-site');
  });
  test('the offline copy covers every page, lesson and data file', async () => {
    if (!isNode) return;
    const { offlineFiles } = await import('../tools/build-offline.js');
    const files = await offlineFiles();
    for (const f of ['index.html', 'css/base.css', 'js/app.js', 'js/features/translate.js', 'js/lib/dictionary.js',
      'data/course-vocab.js', 'content/curriculum.json', 'content/b2/b2-u10-l3.json']) ok(files.includes(f), 'missing ' + f);
    ok(!files.some(f => /^(tests|tools|supabase)\//.test(f)), 'test and tool files are not shipped');
    const cur = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../content/curriculum.json', import.meta.url), 'utf8'));
    for (const l of cur.levels.filter(l => l.status === 'full' || l.status === 'partial')) {
      for (const u of l.units.filter(u => l.status === 'full' || u.ready)) for (const ls of u.lessons) ok(files.includes(`content/${l.id.toLowerCase()}/${ls.id}.json`), 'missing lesson ' + ls.id);
    }
  });
  test('every script the site ships is valid JavaScript', async () => {
    if (!isNode) return;
    const { offlineFiles } = await import('../tools/build-offline.js');
    const { execFile } = await import('node:child_process');
    const { fileURLToPath } = await import('node:url');
    const root = fileURLToPath(new URL('../', import.meta.url));
    const scripts = [...(await offlineFiles()).filter(f => f.endsWith('.js')), 'sw.js'];
    const bad = [];
    for (let i = 0; i < scripts.length; i += 16) {
      await Promise.all(scripts.slice(i, i + 16).map(f => new Promise(resolve =>
        execFile(process.execPath, ['--check', root + f], err => { if (err) bad.push(f + ': ' + String(err.message).split(String.fromCharCode(10)).slice(1, 3).join(' ')); resolve(); }))));
    }
    eq(bad, []);
  });
  test('offline, voices that need the internet are skipped', () => {
    const online = { name: 'Dalia Online (Natural)', lang: 'es-MX', localService: false };
    const local = { name: 'Sabina', lang: 'es-MX', localService: true };
    eq(usableVoices([online, local], true), [online, local]);
    eq(usableVoices([online, local], false), [local]);
    eq(usableVoices([online], false), [online], 'no device voice: keep what there is');
  });
});
