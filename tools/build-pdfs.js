// Prints each verb cheat sheet (spanish-verbs/cheat-sheets/<id>/) to downloads/hablalia-<id>.pdf with headless Chrome.
// Run after `npm run prepare-site` whenever verbs or the sheets change: `npm run build:pdfs`.
// Uses Chrome or Edge from the usual install folders, or the CHROME environment variable.

import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, stat } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import { SHEETS, pdfName } from './build-seo-pages.js';

const run = promisify(execFile);
const root = new URL('../', import.meta.url);

const CANDIDATES = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
].filter(Boolean);

const chrome = CANDIDATES.find(p => existsSync(p));
if (!chrome) {
  console.error('Chrome not found: set the CHROME environment variable to its path.');
  process.exit(1);
}

await mkdir(new URL('downloads/', root), { recursive: true });
for (const s of SHEETS) {
  const src = pathToFileURL(fileURLToPath(new URL(`spanish-verbs/cheat-sheets/${s.id}/index.html`, root))).href;
  const out = fileURLToPath(new URL(`downloads/${pdfName(s)}`, root));
  await run(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--run-all-compositor-stages-before-draw',
    '--virtual-time-budget=4000', `--print-to-pdf=${out}`, src]);
  console.log(`Wrote downloads/${pdfName(s)} (${Math.round((await stat(out)).size / 1024)} KB)`);
}
