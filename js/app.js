import { initAccentBars } from './ui/accent-bar.js';
import { h } from './ui/dom.js';
import { initTheme } from './ui/theme.js';
import { setPreferredVoice } from './ui/speech.js';
import { getSettings } from './store.js';

// Each feature module exports mount(container, params) and may return a cleanup function.
const ROUTES = {
  '': () => import('./features/dashboard.js'),
  flashcards: () => import('./features/flashcards.js'),
  verbs: () => import('./features/verbs.js'),
  vocab: () => import('./features/vocab.js'),
  reading: () => import('./features/reading.js'),
  calls: () => import('./features/calls.js'),
  dele: () => import('./features/dele.js'),
  settings: () => import('./features/settings.js'),
};

const app = document.getElementById('app');
let cleanup = null;
let renderId = 0;

function parseHash() {
  const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  return { name: parts[0] || '', params: parts.slice(1) };
}

async function render() {
  const id = ++renderId;
  const { name, params } = parseHash();
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;

  document.querySelectorAll('.nav a').forEach(a => {
    const active = a.dataset.route === name;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });

  const loader = ROUTES[name];
  if (!loader) {
    app.replaceChildren(h('div', { class: 'empty card' }, h('h2', {}, 'Página no encontrada'), h('a', { href: '#/' }, 'Go home')));
    return;
  }
  try {
    const mod = await loader();
    if (id !== renderId) return; // a newer navigation won
    app.replaceChildren();
    cleanup = mod.mount(app, params) || null;
    window.scrollTo(0, 0);
  } catch (e) {
    console.error(e);
    app.replaceChildren(h('div', { class: 'empty card' }, h('h2', {}, 'Something went wrong'), h('p', { class: 'muted' }, String(e.message || e))));
  }
}

// ---- Boot -----------------------------------------------------------------

initTheme();
initAccentBars(document.body);
setPreferredVoice(getSettings().voiceURI);
window.addEventListener('hashchange', render);
render();
