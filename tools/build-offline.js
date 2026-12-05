// Writes sw.js, the service worker that keeps a copy of the whole site on the device
// so it works offline. The file list and a version built from the files' contents are
// written into it, so any change to the site makes browsers download a fresh copy.
// Run after changing site files: `npm run prepare-site` (a test fails if sw.js is out of date).

import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const DIRS = ['css', 'js', 'data', 'content', 'images'];
const TYPES = /\.(js|json|css|html|svg|png|jpe?g|webmanifest)$/;

async function walk(dir) {
  const out = [];
  for (const e of await readdir(new URL(dir + '/', root), { withFileTypes: true })) {
    const p = `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(...await walk(p));
    else if (TYPES.test(e.name)) out.push(p);
  }
  return out;
}

export async function offlineFiles() {
  const files = ['index.html', 'manifest.webmanifest'];
  for (const d of DIRS) files.push(...await walk(d));
  return files.sort((a, b) => (a === 'index.html' ? -1 : b === 'index.html' ? 1 : a < b ? -1 : 1));
}

export async function renderServiceWorker() {
  const files = await offlineFiles();
  const hash = createHash('sha256');
  for (const f of files) {
    hash.update(f + '\0');
    hash.update(await readFile(new URL(f, root)));
  }
  const version = hash.digest('hex').slice(0, 12);
  const template = await readFile(new URL('tools/sw-template.js', root), 'utf8');
  return template
    .replace('__VERSION__', version)
    .replace('__FILES__', JSON.stringify(['./', ...files.map(f => './' + f)], null, 2).replace(/\n/g, '\n  '));
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('tools/build-offline.js')) {
  await writeFile(new URL('sw.js', root), await renderServiceWorker());
  console.log(`Wrote sw.js (${(await offlineFiles()).length} files)`);
}
