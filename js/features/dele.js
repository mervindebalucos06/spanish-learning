// "DELE Prep" section. Routes:
//   #/dele                      overview (target level)
//   #/dele/<level>              overview for a level
//   #/dele/placement            placement quiz
//   #/dele/<level>/<testId>     practice one test
//   #/dele/<level>/mock         mock exam
import { h } from '../ui/dom.js';
import { DELE_LEVELS } from '../../data/dele-config.js';

export function mount(root, params) {
  const body = h('div');
  root.append(
    h('div', { class: 'page-head' },
      h('h1', {}, 'DELE Prep'),
      h('p', {}, 'Practise for the Instituto Cervantes Diplomas de Español como Lengua Extranjera.')),
    body);

  let view, args;
  if (params[0] === 'placement') { view = () => import('./dele/placement.js'); args = []; }
  else if (DELE_LEVELS.includes(params[0]) && params[1] === 'mock') { view = () => import('./dele/mock.js'); args = [params[0]]; }
  else if (DELE_LEVELS.includes(params[0]) && params[1]) { view = () => import('./dele/practice.js'); args = [params[0], params[1], params[2]]; }
  else { view = () => import('./dele/overview.js'); args = [DELE_LEVELS.includes(params[0]) ? params[0] : null]; }

  let disposed = false, inner = null;
  view().then(m => { if (!disposed) inner = m.mount(body, ...args) || null; });
  return () => { disposed = true; inner?.(); };
}
