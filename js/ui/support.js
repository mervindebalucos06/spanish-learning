// The site footer.
import { h } from './dom.js';

export function renderFooter(el) {
  if (!el) return;
  el.replaceChildren(
    h('a', { href: '#/privacy' }, 'Privacy'));
}
