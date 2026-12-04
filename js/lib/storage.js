// Thin, safe wrapper around localStorage. Every key is namespaced so the app
// never collides with other sites on the same GitHub Pages origin.

const PREFIX = 'hablemos:';
export const DATA_VERSION = 1;

// Listeners told whenever the app's saved data changes (used for cloud sync).
const listeners = new Set();
let quiet = 0;
export function onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
function changed() { if (!quiet) for (const fn of listeners) fn(); }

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
    changed();
    return true;
  } catch (e) {
    console.error('Could not save', key, e);
    return false;
  }
}

export function remove(key) {
  localStorage.removeItem(PREFIX + key);
  changed();
}

function ownKeys() {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(PREFIX)) keys.push(k.slice(PREFIX.length));
  }
  return keys;
}

// Every saved value, keyed without the prefix.
export function snapshot() {
  const data = {};
  for (const k of ownKeys()) data[k] = load(k, null);
  return data;
}

// Replaces all saved data with `data` without notifying listeners
// (used when progress is downloaded from the cloud).
export function replaceAll(data) {
  quiet++;
  try {
    for (const k of ownKeys()) localStorage.removeItem(PREFIX + k);
    for (const [k, v] of Object.entries(data || {})) localStorage.setItem(PREFIX + k, JSON.stringify(v));
  } finally {
    quiet--;
  }
}

export function exportAll() {
  return JSON.stringify({ app: 'hablemos', version: DATA_VERSION, exported: new Date().toISOString(), data: snapshot() }, null, 2);
}

export function importAll(json) {
  const parsed = JSON.parse(json);
  if (!parsed || parsed.app !== 'hablemos' || typeof parsed.data !== 'object') {
    throw new Error('This file is not a backup from this app.');
  }
  replaceAll(parsed.data);
  changed();
}

export function clearAll() {
  replaceAll({});
  changed();
}
