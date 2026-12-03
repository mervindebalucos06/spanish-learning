// Node test runner: `node tests/run.js` (or `npm test`).
// Provides an in-memory localStorage so the storage-backed modules can be tested.

class MemoryStorage {
  #m = new Map();
  get length() { return this.#m.size; }
  key(i) { return [...this.#m.keys()][i] ?? null; }
  getItem(k) { return this.#m.has(k) ? this.#m.get(k) : null; }
  setItem(k, v) { this.#m.set(k, String(v)); }
  removeItem(k) { this.#m.delete(k); }
  clear() { this.#m.clear(); }
}
globalThis.localStorage = new MemoryStorage();

const { runAll } = await import('./all.js');
const { fail } = await runAll();
process.exit(fail ? 1 : 0);
