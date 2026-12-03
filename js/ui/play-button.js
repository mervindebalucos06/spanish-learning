import { h } from './dom.js';
import { speak, stopSpeaking, ttsSupported } from './speech.js';
import { getSettings } from '../store.js';

export const RATES = { normal: 0.95, slow: 0.7 };

export function currentRate() {
  return RATES[getSettings().ccRate] ?? RATES.normal;
}

let activeBtn = null;

function setPlaying(btn, on) {
  btn.classList.toggle('playing', on);
  btn.textContent = on ? '■' : '▶';
  btn.setAttribute('aria-pressed', String(on));
}

/** Round ▶ button that reads `text` aloud; pressing it again stops. */
export function playButton(text, { label = 'Play audio', getText } = {}) {
  const btn = h('button', {
    type: 'button', class: 'play-btn', 'aria-label': label, title: label, 'aria-pressed': 'false',
    disabled: !ttsSupported(),
  }, '▶');
  btn.addEventListener('click', async () => {
    if (activeBtn === btn) { stopSpeaking(); setPlaying(btn, false); activeBtn = null; return; }
    if (activeBtn) setPlaying(activeBtn, false);
    activeBtn = btn;
    setPlaying(btn, true);
    await speak(getText ? getText() : text, { rate: currentRate() });
    if (activeBtn === btn) { setPlaying(btn, false); activeBtn = null; }
  });
  return btn;
}

export function stopAll() {
  stopSpeaking();
  if (activeBtn) setPlaying(activeBtn, false);
  activeBtn = null;
}
