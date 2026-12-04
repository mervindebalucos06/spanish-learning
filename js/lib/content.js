// Loads course content (JSON files in /content). Works in the browser (fetch) and in Node (file URLs).

const BASE = new URL('../../content/', import.meta.url);
const cache = new Map();

async function readJSON(url) {
  if (url.protocol === 'file:') {
    const { readFile } = await import('node:fs/promises');
    return JSON.parse(await readFile(url, 'utf8'));
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not load ${url.pathname} (${res.status})`);
  return res.json();
}

export function loadContent(path) {
  if (!cache.has(path)) {
    const p = readJSON(new URL(path, BASE));
    p.catch(() => cache.delete(path)); // allow a retry after a network error
    cache.set(path, p);
  }
  return cache.get(path);
}

export const loadCurriculum = () => loadContent('curriculum.json');
