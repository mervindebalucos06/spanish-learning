import { h } from '../ui/dom.js';

export function mount(root) {
  root.append(h('div', { class: 'empty card' }, h('h2', {}, 'Coming soon'), h('p', { class: 'muted' }, 'This section is still being built.')));
}