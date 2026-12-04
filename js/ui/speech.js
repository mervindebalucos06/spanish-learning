// Browser speech: text-to-speech (speechSynthesis) and speech recognition.
// Everything is looked up lazily so it can be feature-detected (and mocked in tests).

// Preferred voices: Latin American first, Spain last.
const LANG_ORDER = ['es-MX', 'es-US', 'es-419', 'es-CO', 'es-AR', 'es-CL', 'es-PE', 'es-VE', 'es-UY', 'es-EC', 'es-GT', 'es-CR', 'es-PR', 'es-DO'];

export function ttsSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function rankVoice(v) {
  const lang = (v.lang || '').replace('_', '-');
  if (!/^es\b/i.test(lang)) return -1;
  const i = LANG_ORDER.findIndex(l => l.toLowerCase() === lang.toLowerCase());
  let score = i >= 0 ? 100 - i : /^es-ES$/i.test(lang) ? 10 : 50;
  if (/natural|online|google|neural/i.test(v.name || '')) score += 0.5; // nicer-sounding voices
  return score;
}

export function pickVoice(voices) {
  return [...voices].filter(v => rankVoice(v) >= 0).sort((a, b) => rankVoice(b) - rankVoice(a))[0] || null;
}

export const ACCENTS = {
  'es-MX': 'Mexico', 'es-ES': 'Spain', 'es-AR': 'Argentina', 'es-CO': 'Colombia',
  'es-CL': 'Chile', 'es-PE': 'Peru', 'es-US': 'United States', 'es-CU': 'Cuba', 'es-VE': 'Venezuela',
};
const norm = l => (l || '').replace('_', '-').toLowerCase();

/**
 * Voice for a given accent (e.g. 'es-AR'). `n` picks a different voice of the same accent when
 * there are several, so two speakers in a dialogue sound different.
 * Returns { voice, exact } where exact=false means the accent wasn't installed and we fell back.
 */
export function pickAccentVoice(voices, lang, n = 0) {
  const ranked = v => (/natural|online|neural|google/i.test(v.name || '') ? 1 : 0);
  const pref = n === 0 && preferredURI && voices.find(v => v.voiceURI === preferredURI && norm(v.lang) === norm(lang));
  if (pref) return { voice: pref, exact: true };
  const same = [...voices].filter(v => norm(v.lang) === norm(lang)).sort((a, b) => ranked(b) - ranked(a));
  if (same.length) return { voice: same[n % same.length], exact: true };
  const anySpanish = spanishVoices(voices);
  const p = preferredURI && anySpanish.findIndex(v => v.voiceURI === preferredURI);
  if (p > 0) anySpanish.unshift(...anySpanish.splice(p, 1)); // your chosen voice stands in first
  return { voice: anySpanish.length ? anySpanish[n % anySpanish.length] : null, exact: false };
}

let lastVoices = [];
export async function getVoices() {
  if (!ttsSupported()) return [];
  lastVoices = await voicesReady();
  return lastVoices;
}

/**
 * Speak with a chosen accent. Resolves { ok, voice, exact }.
 */
export async function speakAs(text, { lang = 'es-MX', n = 0, rate = 0.95 } = {}) {
  if (!ttsSupported()) return { ok: false, voice: null, exact: false };
  const token = ++speakingToken;
  const { voice, exact } = pickAccentVoice(usableVoices(await getVoices()), lang, n);
  if (!voice || token !== speakingToken) return { ok: false, voice, exact };
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new window.SpeechSynthesisUtterance(text);
  u.voice = voice; u.lang = voice.lang; u.rate = rate;
  const ok = await new Promise(resolve => { u.onend = () => resolve(true); u.onerror = () => resolve(false); synth.speak(u); });
  return { ok: ok && token === speakingToken, voice, exact };
}

// The voice chosen in Settings (voiceURI), or '' for automatic.
let preferredURI = '';
export function setPreferredVoice(uri) { preferredURI = uri || ''; }
export const isLatinAmerican = v => /^es[-_](?!ES)/i.test(v?.lang || '');

/** Spanish voices, best first. */
export const spanishVoices = voices => [...voices].filter(v => rankVoice(v) >= 0).sort((a, b) => rankVoice(b) - rankVoice(a));

// Offline, voices that stream from the internet can't speak, so keep the ones on the device.
export function usableVoices(voices, online = typeof navigator === 'undefined' || navigator.onLine !== false) {
  if (online) return voices;
  const local = voices.filter(v => v.localService !== false);
  return local.some(v => rankVoice(v) >= 0) ? local : voices;
}

function choose(all) {
  const voices = usableVoices(all);
  const pref = preferredURI && voices.find(v => v.voiceURI === preferredURI && rankVoice(v) >= 0);
  return pref || pickVoice(voices);
}

// Chrome loads voices in stages: local (Microsoft) voices first, Google's online voices a moment
// later. So unless a Latin American voice is already listed, wait for the list to settle once.
let settled = false;
export function voicesReady(timeout = 2500) {
  if (!ttsSupported()) return Promise.resolve([]);
  const synth = window.speechSynthesis;
  const list = synth.getVoices();
  if (settled || list.some(isLatinAmerican)) { settled = true; return Promise.resolve(list); }
  return new Promise(resolve => {
    let quiet = null;
    const finish = () => {
      clearTimeout(t); clearTimeout(quiet);
      synth.removeEventListener?.('voiceschanged', changed);
      settled = true;
      resolve(synth.getVoices());
    };
    // Each change may be followed by another; finish when a Latin American voice appears or things go quiet.
    const changed = () => {
      clearTimeout(quiet);
      if (synth.getVoices().some(isLatinAmerican)) finish();
      else quiet = setTimeout(finish, 400);
    };
    const t = setTimeout(finish, timeout);
    synth.addEventListener?.('voiceschanged', changed);
  });
}

export async function getSpanishVoice(timeout) {
  if (!ttsSupported()) return null;
  return choose(await voicesReady(timeout));
}

let speakingToken = 0;

/**
 * Speak Spanish text. Resolves when finished (or immediately if unsupported).
 * @param {string} text
 * @param {{rate?: number}} [opts]
 */
export async function speak(text, { rate = 0.95 } = {}) {
  if (!ttsSupported()) return false;
  const token = ++speakingToken;
  const voice = await getSpanishVoice();
  if (!voice || token !== speakingToken) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new window.SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = rate;
  return new Promise(resolve => {
    u.onend = () => resolve(true);
    u.onerror = () => resolve(false);
    synth.speak(u);
  });
}

export function stopSpeaking() {
  speakingToken++;
  if (ttsSupported()) window.speechSynthesis.cancel();
}

// ---- Speech recognition -----------------------------------------------------

function Recognition() {
  return typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function recognitionSupported() {
  return !!Recognition();
}

const ERRORS = {
  'not-allowed': 'Microphone access was blocked. Allow the microphone for this site in your browser settings.',
  'service-not-allowed': 'Speech recognition is not available in this browser.',
  'no-speech': "I didn't hear anything. Try again and speak after pressing the button.",
  'audio-capture': 'No microphone was found.',
  network: 'Speech recognition needs an internet connection.',
  aborted: 'Stopped.',
};

/**
 * Listen for one utterance. Resolves {transcripts: string[]} or rejects with a friendly Error.
 * Returns a handle with stop() via the `onStart` callback.
 */
export function listenOnce({ lang = 'es-MX', onStart } = {}) {
  const R = Recognition();
  if (!R) return Promise.reject(new Error('Speech recognition is not supported in this browser.'));
  return new Promise((resolve, reject) => {
    const rec = new R();
    rec.lang = lang;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.continuous = false;
    let settled = false;
    rec.onresult = e => {
      settled = true;
      const res = e.results[0];
      const transcripts = [];
      for (let i = 0; i < res.length; i++) transcripts.push(res[i].transcript);
      resolve({ transcripts });
    };
    rec.onerror = e => { if (!settled) { settled = true; reject(new Error(ERRORS[e.error] || `Speech recognition error: ${e.error}`)); } };
    rec.onend = () => { if (!settled) { settled = true; reject(new Error(ERRORS['no-speech'])); } };
    rec.start();
    onStart?.({ stop: () => rec.stop() });
  });
}
