import { h } from '../../ui/dom.js';

export const fmtClock = s => {
  const sec = Math.max(0, Math.round(s));
  const hh = Math.floor(sec / 3600), mm = Math.floor((sec % 3600) / 60), ss = sec % 60;
  return (hh ? `${hh}:${String(mm).padStart(2, '0')}` : String(mm)) + ':' + String(ss).padStart(2, '0');
};

/**
 * Countdown to an absolute deadline (ms timestamp), so it survives reloads and background tabs.
 * Pass `now` to inject a clock in tests. Returns { el, stop(), remaining() }.
 */
export function countdown(deadline, { label = 'Time left', onEnd, warnAt = 300, now = () => Date.now() } = {}) {
  const value = h('span', { class: 'timer-value' });
  const el = h('div', { class: 'timer', role: 'timer', 'aria-label': label }, h('span', { class: 'timer-label' }, label), value);
  let ended = false, id = null;
  const remaining = () => Math.max(0, (deadline - now()) / 1000);
  const tick = () => {
    const r = remaining();
    value.textContent = fmtClock(r);
    el.classList.toggle('warn', r <= warnAt && r > 0);
    el.classList.toggle('over', r <= 0);
    if (r <= 0 && !ended) {
      ended = true;
      value.textContent = '0:00';
      stop();
      onEnd?.();
    }
  };
  const stop = () => { if (id) clearInterval(id); id = null; };
  tick();
  if (!ended) id = setInterval(tick, 500);
  return { el, stop, remaining };
}

/** Counts up from now. Returns { el, stop(), seconds() } */
export function stopwatch({ label = 'Time', now = () => Date.now() } = {}) {
  const start = now();
  const value = h('span', { class: 'timer-value' }, '0:00');
  const el = h('div', { class: 'timer' }, h('span', { class: 'timer-label' }, label), value);
  const seconds = () => (now() - start) / 1000;
  const id = setInterval(() => { value.textContent = fmtClock(seconds()); }, 500);
  return { el, stop: () => clearInterval(id), seconds };
}
