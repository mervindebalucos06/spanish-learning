import { h, segmented } from '../../ui/dom.js';
import * as store from '../../store.js';
import { STAGES, ALL_PHRASES } from '../../../data/callcenter-phrases.js';
import { bestOf, compareSpeech, PASS } from '../../lib/speaking.js';
import { recognitionSupported, listenOnce, stopSpeaking } from '../../ui/speech.js';
import { playButton, stopAll } from '../../ui/play-button.js';

export function mount(body) {
  const s = store.getSettings();
  let stage = s.ccSpeakStage || 'all';
  let mode = s.ccSpeakMode || 'read';
  let phrase = null;
  let handle = null; // active recognition
  let disposed = false;
  const session = { n: 0, sum: 0 };
  const canListen = recognitionSupported();

  const pool = () => (stage === 'all' ? ALL_PHRASES : ALL_PHRASES.filter(p => p.stage === stage));
  const pickNext = () => {
    const list = pool().filter(p => p !== phrase);
    phrase = list[Math.floor(Math.random() * list.length)] || pool()[0];
  };

  const stageSelect = h('select', { 'aria-label': 'Call stage', onchange: e => {
    stage = e.target.value; store.updateSettings({ ccSpeakStage: stage }); pickNext(); draw();
  } }, h('option', { value: 'all' }, 'All stages'), STAGES.map(st => h('option', { value: st.id }, st.name)));
  stageSelect.value = stage;

  const stats = h('span', { class: 'small muted' });
  const card = h('div');

  body.append(
    h('p', { class: 'muted' }, canListen
      ? 'Say a call-center phrase out loud. Speech recognition writes down what it heard and compares it word by word.'
      : 'Practise saying call-center phrases. Speech recognition needs Chrome or Edge, so here you type what you would say instead.'),
    h('div', { class: 'row spread', style: 'margin-bottom:.75rem; gap:.5rem' },
      segmented('Prompt', [['read', 'Read aloud'], ['translate', 'From English']], mode,
        v => { mode = v; store.updateSettings({ ccSpeakMode: v }); draw(); }),
      stageSelect),
    card,
    h('div', { class: 'row spread', style: 'margin-top:.75rem' }, stats,
      h('span', { class: 'small muted' }, canListen ? 'Your browser sends the audio to its speech service (Google or Microsoft) to transcribe it.' : '')));

  function updateStats() {
    stats.textContent = session.n ? `This session: ${session.n} attempt${session.n > 1 ? 's' : ''}, average ${Math.round(session.sum / session.n)}%` : '';
  }

  function draw() {
    stopListening();
    stopAll();
    const result = h('div', { class: 'stack', 'aria-live': 'polite' });
    const es = h('div', { class: 'prompt phrase-prompt', lang: 'es', hidden: mode === 'translate' }, phrase.es);
    const en = h('div', { class: mode === 'translate' ? 'prompt phrase-prompt' : 'example' }, phrase.en);
    const model = playButton(phrase.es, { label: 'Play model' });
    model.hidden = mode === 'translate';

    const done = r => {
      session.n++; session.sum += r.score; updateStats();
      store.logSpeak(r.score);
      es.hidden = false; model.hidden = false;
      const pass = r.score >= PASS;
      result.replaceChildren(h('div', { class: `feedback fb-${pass ? 'correct' : r.score >= 60 ? 'almost' : 'wrong'}` },
        h('div', { class: 'fb-title' }, h('span', { class: 'fb-icon', 'aria-hidden': 'true' }, pass ? '✓' : r.score >= 60 ? '~' : '✗'),
          `${r.score}% match`, pass ? ' – ¡Muy bien!' : ''),
        h('p', { class: 'fb-note' }, canListen ? 'Heard: ' : 'You wrote: ', h('em', { lang: 'es' }, `“${r.heard}”`)),
        h('p', { class: 'speech-diff', lang: 'es' }, r.tokens.map(t => [h('span', { class: t.ok ? 'w-ok' : 'w-miss' }, t.text), ' '])),
        r.missed.length > 0 && h('p', { class: 'fb-note small' }, 'Missed or unclear: ', h('strong', { lang: 'es' }, r.missed.join(' ')))));
      result.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };

    let action;
    if (canListen) {
      const btn = h('button', { class: 'btn primary mic-btn', type: 'button' }, '🎤 Speak');
      const status = h('div', { class: 'small muted', role: 'status' });
      btn.addEventListener('click', async () => {
        if (handle) { handle.stop(); return; }
        stopSpeaking();
        result.replaceChildren();
        btn.classList.add('listening');
        btn.textContent = '■ Stop';
        status.textContent = 'Listening… speak now.';
        try {
          const { transcripts } = await listenOnce({ lang: 'es-MX', onStart: hd => { handle = hd; } });
          if (disposed) return;
          status.textContent = '';
          done(bestOf(phrase.es, transcripts));
        } catch (err) {
          if (disposed) return;
          status.textContent = err.message;
        } finally {
          handle = null;
          if (!disposed) { btn.classList.remove('listening'); btn.textContent = '🎤 Try again'; }
        }
      });
      action = h('div', { class: 'stack', style: 'align-items:center' }, btn, status);
    } else {
      const input = h('textarea', { rows: 2, lang: 'es', class: 'answer-input', spellcheck: 'false', placeholder: 'Escriba lo que diría…', 'aria-label': 'What you would say' });
      const check = () => {
        if (!input.value.trim()) { input.focus(); return; }
        done({ ...compareSpeech(phrase.es, input.value), heard: input.value.trim() });
      };
      input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); check(); } });
      action = h('div', { class: 'stack' }, input, h('button', { class: 'btn primary block', type: 'button', onclick: check }, 'Check'));
    }

    card.replaceChildren(
      h('div', { class: 'card flashcard' },
        h('div', { class: 'hint' }, STAGES.find(st => st.id === phrase.stage).name),
        mode === 'translate' ? [en, es] : [es, en],
        model,
        action),
      h('div', { style: 'margin-top:1rem' }, result),
      h('button', { class: 'btn block', type: 'button', style: 'margin-top:.75rem', onclick: () => { pickNext(); draw(); } }, 'Next phrase →'));
  }

  function stopListening() {
    if (handle) { handle.stop(); handle = null; }
  }

  pickNext();
  draw();
  return () => { disposed = true; stopListening(); };
}
