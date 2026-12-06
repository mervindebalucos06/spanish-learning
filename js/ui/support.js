// The site footer.
import { h } from './dom.js';

export function renderFooter(el) {
  if (!el) return;
  const dot = () => h('span', { 'aria-hidden': 'true' }, '·');
  el.replaceChildren(
    h('a', { href: '#/feedback' }, '💬 Suggest a feature'), dot(),
    h('a', { href: '#/privacy' }, 'Privacy'));
}
