import { group, test, eq, ok } from './harness.js';
import { getSpanishVoice, setPreferredVoice, pickAccentVoice, spanishVoices, isLatinAmerican } from '../js/ui/speech.js';

const v = (lang, name, uri = name) => ({ lang, name, voiceURI: uri });
const HELENA = v('es-ES', 'Microsoft Helena - Spanish (Spain)');
const GOOGLE_US = v('es-US', 'Google español de Estados Unidos');
const GOOGLE_ES = v('es-ES', 'Google español');

// Chrome on Windows: local voices first, Google's online voices after a 'voiceschanged' event.
function fakeChrome() {
  let list = [v('en-US', 'Microsoft David'), HELENA];
  const listeners = new Set();
  const synth = {
    getVoices: () => list,
    addEventListener: (e, f) => listeners.add(f),
    removeEventListener: (e, f) => listeners.delete(f),
    cancel() {}, speak() {},
  };
  setTimeout(() => { list = [...list, GOOGLE_ES, GOOGLE_US]; listeners.forEach(f => f()); }, 60);
  return { speechSynthesis: synth, SpeechSynthesisUtterance: class {} };
}

group('Voice choice', () => {
  test('waits for Chrome\'s online voices instead of settling for Spain', async () => {
    if (typeof document !== 'undefined') return; // needs a fake window: Node only
    const hadWindow = 'window' in globalThis, old = globalThis.window;
    globalThis.window = fakeChrome();
    try {
      const first = await getSpanishVoice();
      eq(first.name, GOOGLE_US.name);
      setPreferredVoice(HELENA.voiceURI);
      eq((await getSpanishVoice()).name, HELENA.name, 'chosen voice wins');
      setPreferredVoice('missing-voice');
      eq((await getSpanishVoice()).name, GOOGLE_US.name, 'a chosen voice that is gone falls back to automatic');
    } finally {
      setPreferredVoice('');
      if (hadWindow) globalThis.window = old; else delete globalThis.window;
    }
  });
  test('accent voices: exact accent first, chosen voice is the first stand-in', () => {
    const voices = [HELENA, GOOGLE_US, GOOGLE_ES];
    eq(pickAccentVoice(voices, 'es-ES').voice.name, GOOGLE_ES.name);
    eq(pickAccentVoice(voices, 'es-AR'), { voice: GOOGLE_US, exact: false });
    setPreferredVoice(HELENA.voiceURI);
    try {
      eq(pickAccentVoice(voices, 'es-AR'), { voice: HELENA, exact: false });
      eq(pickAccentVoice(voices, 'es-ES').voice, HELENA, 'chosen voice used when it has the accent');
      eq(pickAccentVoice(voices, 'es-US').voice, GOOGLE_US, 'but not for another accent');
    } finally { setPreferredVoice(''); }
  });
  test('helpers', () => {
    eq(spanishVoices([v('en-US', 'x'), HELENA, GOOGLE_US]).map(x => x.lang), ['es-US', 'es-ES']);
    ok(isLatinAmerican(GOOGLE_US) && isLatinAmerican(v('es_MX', 'a')) && !isLatinAmerican(HELENA) && !isLatinAmerican(null));
  });
});
