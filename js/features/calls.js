// "Call Center Spanish" section: tab shell. Each tab lives in js/features/calls/<tab>.js
import { h, segmented } from '../ui/dom.js';
import * as store from '../store.js';
import { getSpanishVoice, ttsSupported } from '../ui/speech.js';
import { stopAll } from '../ui/play-button.js';

export const TABS = [
  ['phrases', 'Phrases'],
  ['roleplay', 'Role-play'],
  ['listening', 'Listening'],
  ['spelling', 'Spelling'],
  ['speaking', 'Speaking'],
];

const LOADERS = {
  phrases: () => import('./calls/phrases.js'),
  roleplay: () => import('./calls/roleplay.js'),
  listening: () => import('./calls/listening.js'),
  spelling: () => import('./calls/spelling.js'),
  speaking: () => import('./calls/speaking.js'),
};

export function mount(root, params) {
  const tab = LOADERS[params[0]] ? params[0] : 'phrases';
  const body = h('div');
  const notice = h('div');
  let disposed = false;
  let inner = null;

  root.append(
    h('div', { class: 'page-head' },
      h('h1', {}, 'Call Center Spanish'),
      h('p', {}, 'Customer service and tech support in neutral Latin American Spanish, always with ', h('em', {}, 'usted'), '.')),
    h('div', { class: 'tabs scroll-tabs', role: 'tablist' }, TABS.map(([id, label]) =>
      h('button', {
        role: 'tab', 'aria-selected': String(id === tab), class: id === tab ? 'active' : '',
        onclick: () => (location.hash = '#/calls/' + id),
      }, label))),
    h('div', { class: 'option-row audio-row' },
      h('span', { class: 'small muted' }, 'Audio speed'),
      segmented('Audio speed', [['normal', 'Normal'], ['slow', 'Slow']], store.getSettings().ccRate || 'normal',
        v => store.updateSettings({ ccRate: v }))),
    notice,
    body);

  voiceNotice(notice);
  LOADERS[tab]().then(m => { if (!disposed) inner = m.mount(body, params.slice(1)) || null; });

  return () => { disposed = true; stopAll(); inner?.(); };
}

async function voiceNotice(el) {
  const voice = ttsSupported() ? await getSpanishVoice() : null;
  if (voice) {
    if (!/^es-(?!ES)/i.test(voice.lang)) {
      el.append(h('p', { class: 'small muted notice' }, `Using a ${voice.lang} voice (${voice.name}). `,
        h('a', { href: '#/settings' }, 'Choose a voice or see how to add a Latin American one'), '.'));
    }
    return;
  }
  el.append(h('div', { class: 'card notice warn', role: 'note' },
    h('strong', {}, 'No Spanish voice found, so audio buttons won’t play.'),
    h('ul', { class: 'small' },
      h('li', {}, 'Windows: Settings → Time & language → Speech → Add voices → Spanish (Mexico). Edge also has online voices built in.'),
      h('li', {}, 'Android: Settings → Text-to-speech → install Spanish (United States) or (Mexico).'),
      h('li', {}, 'iPhone/iPad: Settings → Accessibility → Spoken Content → Voices → Spanish.')),
    h('p', { class: 'small muted', style: 'margin:0' }, 'Everything else on these pages still works.')));
}
