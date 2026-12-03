// Thin, safe wrapper around localStorage. Every key is namespaced so the app
// never collides with other sites on the same GitHub Pages origin.

const PREFIX = 'hablemos:';
export const DATA_VERSION = 1;

export function load(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw == null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch (e) {
    console.error('Could not save', key, e);
    return false;
  }
}

export function remove(key) {
  localStorage.removeItem(PREFIX + key);
}

function ownKeys() {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(PREFIX)) keys.push(k.slice(PREFIX.length));
  }
  return keys;
}

export function exportAll() {
  const data = {};
  for (const k of ownKeys()) data[k] = load(k, null);
  return JSON.stringify({ app: 'hablemos', version: DATA_VERSION, exported: new Date().toISOString(), data }, null, 2);
}

export function importAll(json) {
  const parsed = JSON.parse(json);
  if (!parsed || parsed.app !== 'hablemos' || typeof parsed.data !== 'object') {
    throw new Error('This file is not a backup from this app.');
  }
  for (const k of ownKeys()) remove(k);
  for (const [k, v] of Object.entries(parsed.data)) save(k, v);
}

export function clearAll() {
  for (const k of ownKeys()) remove(k);
}
