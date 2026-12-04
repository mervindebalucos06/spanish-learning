// "Support Hablemos" donation links. Nothing is shown until DONATE_URL is set in js/config.js.
import { h } from './dom.js';
import { DONATE_URL } from '../config.js';

export const donationsEnabled = () => /^https:\/\//.test(DONATE_URL);

export function supportLink({ cls = 'btn', label = '♥ Support Hablemos' } = {}) {
  if (!donationsEnabled()) return null;
  return h('a', { class: cls, href: DONATE_URL, target: '_blank', rel: 'noopener noreferrer' }, label);
}

// A small card for the Progress and Settings pages.
export function supportCard() {
  if (!donationsEnabled()) return null;
  return h('section', { class: 'card support-card', style: 'margin-top:1rem' },
    h('div', {},
      h('h2', {}, 'Enjoying Hablemos?'),
      h('p', { class: 'muted small', style: 'margin:0' },
        'Hablemos is free, with no ads. If it helps you, you can support it with a small donation. It keeps the site running and helps add new lessons.')),
    supportLink({ cls: 'btn primary' }));
}

export function renderFooter(el) {
  if (!el) return;
  el.replaceChildren(
    h('a', { href: '#/privacy' }, 'Privacy'),
    donationsEnabled() && h('span', { 'aria-hidden': 'true' }, '·'),
    supportLink({ cls: 'support-link' }));
}
