import { h, emptyState } from '../../ui/dom.js';

export function mount(body, level) {
  body.append(emptyState('Coming soon', 'Practice for this test is being built.', h('a', { class: 'btn', href: `#/dele/${level}` }, 'Back to the overview')));
}
