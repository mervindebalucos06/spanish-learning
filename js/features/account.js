import { h } from '../ui/dom.js';
import * as cloud from '../cloud.js';

const STATUS = {
  idle: '',
  syncing: 'Saving…',
  synced: '✓ Progress saved to your account',
  error: '',
};

export function mount(root) {
  const render = () => root.replaceChildren(view(cloud.getState()));
  render();
  window.addEventListener('cloud-change', render);
  return () => window.removeEventListener('cloud-change', render);
}

function view(s) {
  const head = h('div', { class: 'page-head' }, h('h1', {}, 'Account'),
    h('p', {}, 'Sign in to keep your progress safe and use it on any device.'));

  if (!cloud.enabled) {
    return h('div', {}, head, h('div', { class: 'card' },
      h('h3', {}, 'Accounts aren’t switched on yet'),
      h('p', { class: 'muted', style: 'margin:0' }, 'Your progress is saved in this browser. Sign-in will appear here once the site owner connects it.')));
  }
  if (!s.ready) return h('div', {}, head, h('div', { class: 'card muted' }, 'Loading…'));

  return h('div', {}, head, s.user ? signedInView(s) : signedOutView(s));
}

function signedOutView(s) {
  const btn = h('button', { type: 'button', class: 'btn primary google-btn' }, googleIcon(), 'Continue with Google');
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try { await cloud.signInWithGoogle(); } catch (e) { btn.disabled = false; alert('Sign-in failed: ' + (e.message || e)); }
  });
  return h('div', { class: 'card account-card' },
    h('div', { class: 'account-badge', 'aria-hidden': 'true' }, '☁'),
    h('h2', {}, 'Save your progress'),
    h('ul', { class: 'account-perks' },
      h('li', {}, 'Your cards, streak, verb scores and DELE results are saved to your account.'),
      h('li', {}, 'Sign in on another phone or computer and carry on where you left off.'),
      h('li', {}, 'You can still practise without signing in.')),
    btn,
    s.error && h('p', { class: 'account-error' }, s.error),
    h('p', { class: 'muted small', style: 'margin:1rem 0 0' },
      'We store your name, email, profile photo and practice progress. ', h('a', { href: '#/privacy' }, 'Privacy'), '.'));
}

function signedInView(s) {
  const u = s.user;
  const syncBtn = h('button', { type: 'button', class: 'btn' }, 'Save now');
  syncBtn.addEventListener('click', () => cloud.push());
  const outBtn = h('button', { type: 'button', class: 'btn' }, 'Sign out');
  outBtn.addEventListener('click', async () => { outBtn.disabled = true; await cloud.signOut(); });
  const delBtn = h('button', { type: 'button', class: 'btn ghost danger' }, 'Delete my saved progress');
  delBtn.addEventListener('click', async () => {
    if (!confirm('Delete the progress saved in your account? This can’t be undone. The copy on this device is kept.')) return;
    try { await cloud.deleteCloudData(); } catch (e) { alert('Could not delete: ' + (e.message || e)); }
  });

  return h('div', { class: 'stack' },
    h('div', { class: 'card account-card' },
      h('div', { class: 'account-who' },
        avatar(u, 64),
        h('div', {}, h('div', { class: 'account-name' }, u.name), h('div', { class: 'muted' }, u.email))),
      h('p', { class: `sync-status ${s.status}`, role: 'status' }, s.status === 'error' ? s.error : STATUS[s.status]),
      h('div', { class: 'row' }, syncBtn, outBtn),
      h('p', { class: 'muted small', style: 'margin:1rem 0 0' },
        'Signing out removes your progress from this browser; it stays in your account.')),
    s.isAdmin && h('a', { class: 'card theme-card', href: '#/admin' },
      h('span', { class: 'theme-icon', 'aria-hidden': 'true' }, '📊'),
      h('div', {}, h('div', { class: 'theme-name' }, 'Admin: learners’ progress'), h('div', { class: 'muted small' }, 'See everyone who has signed in.'))),
    h('div', { class: 'row' }, delBtn));
}

export function avatar(u, size = 40) {
  const initial = (u.name || u.email || '?').trim().charAt(0).toUpperCase();
  const fallback = h('span', { class: 'avatar', style: `width:${size}px;height:${size}px;font-size:${size * 0.42}px` }, initial);
  if (!u.avatar) return fallback;
  const img = h('img', { class: 'avatar', src: u.avatar, alt: '', width: size, height: size, referrerpolicy: 'no-referrer' });
  img.addEventListener('error', () => img.replaceWith(fallback));
  return img;
}

function googleIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 48 48'); svg.setAttribute('width', '20'); svg.setAttribute('height', '20');
  svg.setAttribute('aria-hidden', 'true');
  const paths = [
    ['#FFC107', 'M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z'],
    ['#FF3D00', 'M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z'],
    ['#4CAF50', 'M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z'],
    ['#1976D2', 'M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z'],
  ];
  for (const [fill, d] of paths) {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('fill', fill); p.setAttribute('d', d);
    svg.append(p);
  }
  const wrap = h('span', { class: 'google-g' });
  wrap.append(svg);
  return wrap;
}
