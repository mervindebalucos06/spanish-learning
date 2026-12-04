// Plays a DELE listening clip with the browser's voices: each speaker gets the accent the script
// asks for when the device has it, otherwise another Spanish voice (and we say so).
import { h } from '../../ui/dom.js';
import { ttsSupported, speakAs, stopSpeaking, getVoices, pickAccentVoice, ACCENTS } from '../../ui/speech.js';
import { parseClip, accentsOf } from '../../lib/dele-tasks.js';

const country = lang => ACCENTS[lang] || lang;
let active = null;

/** Stop whichever clip is playing. */
export function stopClips() { active = null; stopSpeaking(); }

/**
 * clip: { speakers, script }. maxPlays applies until reveal() (DELE plays each recording twice).
 * Returns { el, reveal(), stop() }.
 */
export function clipPlayer(clip, { label = 'Audio', maxPlays = 2, rate = 0.95 } = {}) {
  const lines = parseClip(clip);
  const many = Object.keys(clip.speakers).length > 1;
  const self = {};
  let plays = 0, revealed = false;
  const used = new Map(); // speaker -> { voice, exact }

  const btn = h('button', { class: 'btn small primary clip-btn', type: 'button', onclick: toggle });
  const status = h('span', { class: 'small muted clip-status' });
  const planned = h('div', { class: 'small muted' },
    'Accent: ', Object.entries(clip.speakers).map(([k, [lang]], i) => `${i ? ', ' : ''}${country(lang)}${many ? ` (${k})` : ''}`).join(''));
  const played = h('div', { class: 'small clip-played', hidden: true });
  const transcript = h('div', { class: 'dele-text small-text clip-transcript', lang: 'es', hidden: true },
    h('div', { class: 'small muted', style: 'margin-bottom:.3rem' }, 'Transcript'),
    lines.map(l => h('p', {}, many && h('b', {}, `${l.who}: `), l.text)));
  const readBtn = h('button', { class: 'btn small ghost', type: 'button', hidden: ttsSupported(),
    onclick: () => { transcript.hidden = false; readBtn.hidden = true; } }, 'Read the transcript instead');

  function draw(playing = false) {
    const left = maxPlays - plays;
    if (!ttsSupported()) { btn.disabled = true; btn.textContent = 'No speech on this device'; status.textContent = ''; return; }
    btn.disabled = !playing && !revealed && left <= 0;
    btn.textContent = playing ? '■ Stop' : plays && !revealed ? '▶ Play again' : `▶ ${label}`;
    status.textContent = revealed ? '' : playing ? 'Playing…' : left > 0 ? `${left} play${left > 1 ? 's' : ''} left` : 'No plays left';
  }

  function showVoices() {
    if (!used.size) return;
    played.hidden = false;
    played.replaceChildren(...[...used].map(([who, { voice, exact }], i) => h('div', { class: exact ? 'muted' : 'clip-fallback' },
      exact ? '' : '⚠ ',
      `${many ? `${who}: ` : ''}${exact ? 'played with' : `no ${country(clip.speakers[who][0])} voice on this device, used`} ${voice?.name || 'default voice'} (${voice?.lang || '?'})`)));
  }

  async function play() {
    active = self; plays++; draw(true);
    for (const line of lines) {
      if (active !== self) break;
      const r = await speakAs(line.text, { lang: line.lang, n: line.n, rate });
      if (r.voice && !used.has(line.who)) { used.set(line.who, { voice: r.voice, exact: r.exact }); showVoices(); }
      if (!r.ok) break;
      if (active === self) await new Promise(res => setTimeout(res, 250));
    }
    if (active === self) active = null;
    draw(false);
  }

  function toggle() {
    if (active === self) { stopClips(); draw(false); return; }
    play();
  }

  draw();
  self.el = h('div', { class: 'clip' },
    h('div', { class: 'clip-row' }, btn, status, readBtn), planned, played, transcript);
  self.reveal = () => { revealed = true; transcript.hidden = false; readBtn.hidden = true; draw(active === self); };
  self.stop = () => { if (active === self) stopClips(); };
  return self;
}

/** A note listing the accents a test uses and whether this device has them. */
export async function accentNotice(tasks) {
  const el = h('div', { class: 'card small accent-notice' });
  if (!ttsSupported()) {
    el.append('Your browser has no speech engine, so the recordings can\'t play. You can read each transcript instead; Microsoft Edge or Chrome on a computer usually work best.');
    return el;
  }
  const voices = await getVoices();
  const acc = accentsOf(tasks).map(lang => ({ lang, have: pickAccentVoice(voices, lang).exact }));
  const missing = acc.filter(a => !a.have);
  el.append(h('div', {}, h('strong', {}, 'Voices in this test: '),
    acc.map((a, i) => [i ? ', ' : '', `${country(a.lang)} ${a.have ? '✓' : '✗'}`]).flat()));
  if (missing.length) el.append(h('div', { class: 'muted', style: 'margin-top:.3rem' },
    `Missing accents (✗) play with another Spanish voice. Microsoft Edge offers online voices for many Spanish-speaking countries; on other systems you can add Spanish voices in the speech settings.`));
  return el;
}
