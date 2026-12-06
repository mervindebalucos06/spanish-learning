// "Support Hablario" donation links (Ko-fi and GCash). Each is hidden until set in js/config.js.
import { h } from './dom.js';
import { DONATE_URL, GCASH_QR } from '../config.js';

const kofiEnabled = () => /^https:\/\//.test(DONATE_URL);
const gcashEnabled = () => !!GCASH_QR;
export const donationsEnabled = () => kofiEnabled() || gcashEnabled();

export function supportLink({ cls = 'btn', label = '♥ Support Hablario' } = {}) {
  if (!kofiEnabled()) return null;
  return h('a', { class: cls, href: DONATE_URL, target: '_blank', rel: 'noopener noreferrer' }, label);
}

// Shows the GCash QR in a pop-up, with a way to save it (a phone can't scan its own screen).
export function openGcash() {
  const close = h('button', { type: 'button', class: 'btn' }, 'Close');
  const dlg = h('dialog', { class: 'gcash-dialog', 'aria-labelledby': 'gcash-title' },
    h('h2', { id: 'gcash-title' }, 'Donate via GCash'),
    h('img', { src: GCASH_QR, alt: 'GCash QR code for donations to Hablario', class: 'gcash-qr' }),
    h('ol', { class: 'small' },
      h('li', {}, 'Open your GCash app and tap ', h('strong', {}, 'QR'), '.'),
      h('li', {}, 'Scan this code. On this same phone, save the picture first, then choose ', h('strong', {}, 'Upload QR'), '.'),
      h('li', {}, 'Enter any amount you like. Salamat!')),
    h('div', { class: 'row' },
      h('a', { class: 'btn primary', href: GCASH_QR, download: 'hablario-gcash-qr.jpeg' }, 'Save picture'),
      close));
  close.addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // click outside closes
  dlg.addEventListener('close', () => dlg.remove());
  document.body.append(dlg);
  dlg.showModal();
}

export function gcashButton({ cls = 'btn', label = 'Donate via GCash' } = {}) {
  if (!gcashEnabled()) return null;
  const b = h('button', { type: 'button', class: cls }, label);
  b.addEventListener('click', openGcash);
  return b;
}

// A small card for the Progress and Settings pages.
export function supportCard() {
  if (!donationsEnabled()) return null;
  return h('section', { class: 'card support-card', style: 'margin-top:1rem' },
    h('div', {},
      h('h2', {}, 'Enjoying Hablario?'),
      h('p', { class: 'muted small', style: 'margin:0' },
        'Hablario is free, with no ads. If it helps you, you can support it with a small donation. It keeps the site running and helps add new lessons.')),
    h('div', { class: 'row' }, supportLink({ cls: 'btn primary' }), gcashButton()));
}

export function renderFooter(el) {
  if (!el) return;
  const dot = () => h('span', { 'aria-hidden': 'true' }, '·');
  el.replaceChildren(
    h('a', { href: '#/feedback' }, '💬 Suggest a feature'), dot(),
    h('a', { href: '#/privacy' }, 'Privacy'),
    kofiEnabled() && dot(), supportLink({ cls: 'support-link' }),
    gcashEnabled() && dot(), gcashButton({ cls: 'support-link link-btn', label: 'GCash' }));
}
