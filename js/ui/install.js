// "Install the app": add the site to the home screen (manifest.webmanifest + sw.js make it installable).
// Chrome, Edge and Android offer a prompt we can trigger from a button; iPhone and iPad need Share → Add to Home Screen.
import { h } from './dom.js';

let deferred = null;
const listeners = new Set();
const notify = () => listeners.forEach(fn => fn());
const watch = (el, fn) => listeners.add(function run() { if (el.isConnected) fn(); else listeners.delete(run); });

// Call once at start-up: the browser's install offer arrives early and must be kept for later.
export function initInstall() {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; notify(); });
  window.addEventListener('appinstalled', () => { deferred = null; notify(); });
}

export const isInstalled = () => window.matchMedia?.('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function installCard() {
  const card = h('section', { class: 'card stack', style: 'margin-top:1rem', 'aria-labelledby': 'install-title' });
  const draw = () => {
    const head = h('h2', { id: 'install-title' }, '📲 Install the app');
    const about = h('p', { class: 'muted small', style: 'margin:0' },
      'Put Hablalia on your home screen or desktop. It opens full-screen like a normal app, works offline, and keeps all your progress.');
    let action;
    if (isInstalled()) {
      action = h('p', { class: 'small', style: 'margin:0' }, '✓ You are using the installed app.');
    } else if (deferred) {
      action = h('div', {}, h('button', {
        class: 'btn primary', type: 'button',
        onclick: async () => {
          const e = deferred;
          deferred = null;
          e.prompt();
          await e.userChoice.catch(() => null);
          draw();
        },
      }, 'Install Hablalia'));
    } else if (isIOS()) {
      action = h('ol', { class: 'small', style: 'margin:0;padding-left:1.2rem' },
        h('li', {}, 'Open this site in Safari.'),
        h('li', {}, 'Tap the Share button (the square with an arrow pointing up).'),
        h('li', {}, 'Scroll down and tap “Add to Home Screen”, then “Add”.'));
    } else {
      action = h('ol', { class: 'small', style: 'margin:0;padding-left:1.2rem' },
        h('li', {}, 'Android (Chrome): tap the ⋮ menu at the top right, then “Install app” or “Add to Home screen”.'),
        h('li', {}, 'Computer (Chrome or Edge): click the install icon at the right end of the address bar, or ⋮ menu → “Install Hablalia”.'));
    }
    card.replaceChildren(head, about, action);
  };
  draw();
  watch(card, draw);
  return card;
}

// Progress-page banner: only shown while the browser is offering to install.
export function installBanner() {
  const box = h('div');
  const draw = () => box.replaceChildren(...(deferred && !isInstalled() ? [h('div', { class: 'card row spread', style: 'margin-top:1rem' },
    h('div', {}, h('strong', {}, '📲 Install Hablalia'), h('div', { class: 'small muted' }, 'Open it from your home screen like an app. Works offline.')),
    h('button', { class: 'btn primary', type: 'button', onclick: async () => { const e = deferred; deferred = null; e.prompt(); await e.userChoice.catch(() => null); notify(); } }, 'Install'))] : []));
  draw();
  watch(box, draw);
  return box;
}
