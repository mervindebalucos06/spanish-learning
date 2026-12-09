// A friendly note shown to free learners where a page has a daily limit or a paid part.
import { h } from './dom.js';
import { PAID_DAYS } from '../config.js';
import { priceText } from '../access.js';

export function upgradeCard(title, text) {
  return h('div', { class: 'card stack upgrade-card' },
    h('h2', { style: 'margin:0' }, title),
    text && h('p', { class: 'muted', style: 'margin:0' }, text),
    h('div', { class: 'btn-row' },
      h('a', { class: 'btn primary', href: '#/pay' }, `Unlock everything: ${priceText()} for ${PAID_DAYS} days`),
      h('a', { class: 'btn ghost', href: '#/invite' }, '🎁 Invite a friend for free days')));
}

// A small inline label, e.g. on a locked story tile.
export const lockLabel = () => h('span', { class: 'chip lock-chip', title: 'Part of the paid plan' }, '🔒 Paid');
