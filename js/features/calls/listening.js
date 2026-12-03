import { h, emptyState } from '../../ui/dom.js';

export function mount(body) {
  body.append(emptyState('Coming soon', 'This part of Call Center Spanish is still being built.'));
}