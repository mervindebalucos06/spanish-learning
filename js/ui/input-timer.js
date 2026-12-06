// Counts time spent taking in Spanish (see js/lib/input.js) while a page is open.
// Time counts only while the tab is visible and, unless `idle` is Infinity, while the learner
// has touched, scrolled or typed in the last `idle` seconds, so a page left open doesn't count.
import * as store from '../store.js';

const FLUSH_EVERY = 15; // seconds
const ACTIVITY = ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'];

export function inputTimer(kind, { idle = 90 } = {}) {
  let running = false;
  let pending = 0;
  let lastActive = Date.now();
  let timer = null;
  const mark = () => { lastActive = Date.now(); };

  const flush = () => {
    if (pending < 1) return;
    store.logInput(kind, pending);
    pending = 0;
    window.dispatchEvent(new CustomEvent('input-time'));
  };
  const tick = () => {
    const visible = typeof document === 'undefined' || document.visibilityState !== 'hidden';
    if (visible && Date.now() - lastActive < idle * 1000) pending++;
    if (pending >= FLUSH_EVERY) flush();
  };

  return {
    start() {
      if (running) return;
      running = true;
      mark();
      ACTIVITY.forEach(e => document.addEventListener(e, mark, { capture: true, passive: true }));
      timer = setInterval(tick, 1000);
    },
    pause() {
      if (!running) return;
      running = false;
      clearInterval(timer);
      ACTIVITY.forEach(e => document.removeEventListener(e, mark, { capture: true }));
      flush();
    },
    get running() { return running; },
  };
}
