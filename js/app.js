import { initAccentBars } from './ui/accent-bar.js';
import { h } from './ui/dom.js';
import { initTheme } from './ui/theme.js';
import { setPreferredVoice } from './ui/speech.js';
import { getSettings } from './store.js';
import { initCloud, getState as cloudState, enabled as cloudEnabled } from './cloud.js';
import { registerOffline } from './ui/offline.js';
import { renderFooter } from './ui/support.js';
import { initInstall } from './ui/install.js';
import { pageFor } from './lib/feedback.js';
import { initPush } from './ui/push.js';
import { initAccess, isLocked } from './access.js';
import { renderAccessBar } from './ui/access-bar.js';
import { initInvites } from './features/invite.js';
import { initMenu, markActive } from './ui/menu.js';

// Each feature module exports mount(container, params) and may return a cleanup function.
const ROUTES = {
  '': () => import('./features/dashboard.js'),
  course: () => import('./features/course.js'),
  roadmap: () => import('./features/roadmap.js'),
  mistakes: () => import('./features/mistakes.js'),
  videos: () => import('./features/videos.js'),
  stories: () => import('./features/stories.js'),
  flashcards: () => import('./features/flashcards.js'),
  verbs: () => import('./features/verbs.js'),
  speak: () => import('./features/speak.js'),
  vocab: () => import('./features/vocab.js'),
  reading: () => import('./features/reading.js'),
  calls: () => import('./features/calls.js'),
  dele: () => import('./features/dele.js'),
  translate: () => import('./features/translate.js'),
  dictionary: () => import('./features/dictionary.js'),
  word: () => import('./features/word.js'),
  feedback: () => import('./features/feedback.js'),
  privacy: () => import('./features/privacy.js'),
  settings: () => import('./features/settings.js'),
  account: () => import('./features/account.js'),
  admin: () => import('./features/admin.js'),
  pay: () => import('./features/pay.js'),
  challenge: () => import('./features/challenge.js'),
  leaderboard: () => import('./features/leaderboard.js'),
  invite: () => import('./features/invite.js'),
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
  let { name, params } = parseHash();
  trackPage(name, params);
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;

  document.querySelectorAll('.nav a').forEach(a => {
    const active = a.dataset.route === name;
    a.classList.toggle('active', active);
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  markActive(name);

  renderAccessBar(document.getElementById('access-bar'));
  // After the free trial (and without a payment), most pages show the payment page instead.
  const lockedOut = isLocked(name, params);
  const loader = lockedOut ? ROUTES.pay : ROUTES[name];
  if (lockedOut) params = ['locked', name];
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

// The account button shows the signed-in learner's photo or initial.
function updateAccountButton() {
  const btn = document.getElementById('account-btn');
  if (!btn) return;
  btn.hidden = !cloudEnabled;
  const { user } = cloudState();
  btn.replaceChildren();
  if (user) {
    const initial = (user.name || user.email || '?').trim().charAt(0).toUpperCase();
    const fallback = h('span', { class: 'avatar' }, initial);
    if (user.avatar) {
      const img = h('img', { class: 'avatar', src: user.avatar, alt: '', referrerpolicy: 'no-referrer' });
      img.addEventListener('error', () => img.replaceWith(fallback));
      btn.append(img);
    } else btn.append(fallback);
    btn.setAttribute('aria-label', `Account: ${user.name}`);
  } else {
    btn.append(h('span', { 'aria-hidden': 'true' }, '👤'));
    btn.setAttribute('aria-label', 'Sign in');
  }
  btn.title = btn.getAttribute('aria-label');
}

initTheme();
initMenu();
initInstall();
initAccentBars(document.body);
setPreferredVoice(getSettings().voiceURI);
window.addEventListener('hashchange', render);
window.addEventListener('cloud-change', updateAccountButton);
updateAccountButton();
let lastStatus = false; // 'unknown' counts as unlocked
window.addEventListener('access-change', e => {
  renderAccessBar(document.getElementById('access-bar'));
  const locked = e.detail.status === 'expired';
  if (locked !== lastStatus) render(); // just locked or unlocked
  lastStatus = locked;
});
initInvites(); // before initCloud, which tidies the address bar
initAccess();
initCloud();
renderFooter(document.getElementById('site-footer'));
render();
registerOffline();
initPush();

// Anonymous page counts (Vercel Web Analytics; the script is in index.html). The site's
// pages live after the #, which the script ignores, so each page is reported here.
// The last page is remembered so a suggestion can say which page it came from.
function trackPage(name, params) {
  const page = pageFor(name, params);
  if (name !== 'feedback') try { sessionStorage.setItem('hablemos-last-page', page.path); } catch {}
  if (typeof window.va === 'function') window.va('pageview', page);
}
