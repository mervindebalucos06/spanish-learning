import { h, segmented } from '../ui/dom.js';
import { getSettings, updateSettings } from '../store.js';
import { exportAll, importAll, clearAll } from '../lib/storage.js';
import { applyTheme } from '../ui/theme.js';
import { today } from '../lib/dates.js';
import { offlineSupported, offlineStatus } from '../ui/offline.js';
import { supportCard } from '../ui/support.js';
import { installCard } from '../ui/install.js';
import { notificationsCard } from '../ui/push.js';
import { ttsSupported, voicesReady, spanishVoices, pickVoice, isLatinAmerican, setPreferredVoice, speak, ACCENTS } from '../ui/speech.js';

function offlineCard() {
  const line = h('p', { class: 'small', role: 'status', style: 'margin:0' }, 'Checking…');
  const card = h('section', { class: 'card stack', style: 'margin-top:1rem', 'aria-labelledby': 'offline-title' },
    h('h2', { id: 'offline-title' }, 'Offline use'),
    line,
    h('p', { class: 'muted small', style: 'margin:0' },
      'Once saved, the whole site opens and works without internet on this device: lessons, flashcards, verbs, themes, reading, calls, DELE practice and the offline dictionary. ',
      'Your progress is kept on the device and saved to your account when you are back online. ',
      'Online translation, signing in and speaking practice (which uses the browser’s online speech recognition) need internet. ',
      'Audio uses voices installed on the device; some "online" voices only work with internet.'));
  if (!offlineSupported()) {
    line.textContent = 'This browser can’t keep an offline copy of the site.';
    return card;
  }
  offlineStatus().then(st => {
    line.textContent = st.ready
      ? `✓ Ready: the site is saved on this device (${st.files} files) and works offline.`
      : 'Saving the site to this device… Keep this page open for a moment while online, then come back here to check.';
  });
  return card;
}

const region = v => (isLatinAmerican(v) ? (ACCENTS[v.lang.replace('_', '-')] || 'Latin America') : 'Spain');

function voiceCard(current) {
  const card = h('section', { class: 'card stack', style: 'margin-top:1rem', 'aria-labelledby': 'voice-title' },
    h('h2', { id: 'voice-title' }, 'Spanish voice'),
    h('p', { class: 'muted small', style: 'margin:0' }, 'Finding the voices on this device…'));
  if (!ttsSupported()) {
    card.lastChild.textContent = 'This browser has no speech engine, so audio can\'t play here.';
    return card;
  }
  voicesReady().then(all => {
    const voices = spanishVoices(all);
    const auto = pickVoice(all);
    const select = h('select', { id: 'voice', class: 'dele-select', style: 'max-width:100%' },
      h('option', { value: '' }, `Automatic${auto ? ` (${auto.name})` : ''}`),
      voices.map(v => h('option', { value: v.voiceURI, selected: v.voiceURI === current },
        `${v.name} · ${region(v)}${v.localService === false ? ' · online' : ''}`)));
    const note = h('p', { class: 'small muted', role: 'status', style: 'margin:0' });
    const test = h('button', { class: 'btn small', type: 'button', onclick: () => speak('Hola, buenas tardes. ¿En qué le puedo ayudar?') }, '▶ Test');
    select.addEventListener('change', () => {
      updateSettings({ voiceURI: select.value });
      setPreferredVoice(select.value);
      note.textContent = select.value ? 'Saved. This voice is used everywhere, except where a DELE recording needs another accent.' : 'Saved. The best Latin American voice is chosen automatically.';
    });
    const hasLatam = voices.some(isLatinAmerican);
    card.lastChild.replaceWith(
      voices.length
        ? h('div', { class: 'option-row' }, h('label', { class: 'option-label', for: 'voice' }, 'Voice'), h('div', { class: 'btn-row', style: 'align-items:center' }, select, test))
        : h('p', { class: 'small', style: 'margin:0' }, 'No Spanish voice is installed.'),
      note,
      h('details', { class: 'model-answer', open: !hasLatam },
        h('summary', {}, hasLatam ? 'How to get more voices' : 'No Latin American voice found: how to add one'),
        h('ul', { class: 'small', style: 'margin:.4rem 0 0;padding-left:1.1rem;line-height:1.5' },
          h('li', {}, h('strong', {}, 'Chrome: '), '"Google español de Estados Unidos" is a Latin American voice built into Chrome on computers. It needs an internet connection, so it may be missing while offline.'),
          h('li', {}, h('strong', {}, 'Windows: '), 'Settings → Time & language → Language & region → Add a language → Español (México), and tick "Text-to-speech". Restart the browser to see Microsoft Sabina or Raúl (Mexico).'),
          h('li', {}, h('strong', {}, 'Microsoft Edge '), 'has online voices for most Spanish-speaking countries, which suits the DELE listening tests best.'))));
  });
  return card;
}

export function mount(root) {
  const s = getSettings();
  const status = h('p', { class: 'small muted', role: 'status' });

  const newPerDay = h('input', {
    type: 'number', min: '0', max: '100', step: '5', value: String(s.newPerDay), style: 'width:6rem',
    'aria-label': 'New cards per day',
    onchange: e => {
      const n = Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0));
      e.target.value = n;
      updateSettings({ newPerDay: n });
    },
  });

  const fileInput = h('input', {
    type: 'file', accept: 'application/json,.json', class: 'sr-only', id: 'import-file',
    onchange: async e => {
      const file = e.target.files[0];
      if (!file) return;
      if (!confirm('Importing replaces ALL current progress and cards with the backup. Continue?')) return;
      try {
        importAll(await file.text());
        applyTheme(getSettings().theme);
        status.textContent = 'Backup imported.';
      } catch (err) {
        status.textContent = 'Import failed: ' + err.message;
      }
      e.target.value = '';
    },
  });

  function download() {
    const blob = new Blob([exportAll()], { type: 'application/json' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `hablario-backup-${today()}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    status.textContent = 'Backup downloaded.';
  }

  root.append(
    h('div', { class: 'page-head' }, h('h1', {}, 'Settings'), h('p', {}, 'Saved in this browser, and in your account if you sign in.')),
    h('div', { class: 'card stack' },
      h('div', { class: 'option-row' }, h('span', { class: 'option-label' }, 'Theme'),
        segmented('Theme', [['auto', 'System'], ['light', 'Light'], ['dark', 'Dark']], s.theme, v => {
          updateSettings({ theme: v });
          applyTheme(v);
        })),
      h('div', { class: 'option-row' },
        h('label', { class: 'option-label', for: 'npd' }, 'New flashcards per day'),
        Object.assign(newPerDay, { id: 'npd' })),
    ),
    voiceCard(s.voiceURI),
    installCard(),
    notificationsCard(),
    offlineCard(),
    supportCard(),
    h('div', { class: 'card stack', style: 'margin-top:1rem' },
      h('h2', {}, 'Backup'),
      h('p', { class: 'muted small' }, 'Move your progress to another device, or keep a safe copy. Clearing browser data deletes everything.'),
      h('div', { class: 'btn-row' },
        h('button', { type: 'button', class: 'btn', onclick: download }, 'Export backup'),
        h('label', { class: 'btn', for: 'import-file' }, 'Import backup'),
        fileInput),
      h('hr', { style: 'border:none;border-top:1px solid var(--border)' }),
      h('button', {
        type: 'button', class: 'btn bad',
        onclick: () => {
          if (!confirm('Delete all cards, progress and settings? This cannot be undone.')) return;
          clearAll();
          applyTheme('auto');
          status.textContent = 'All data deleted. The starter deck will be reloaded.';
        },
      }, 'Reset everything'),
      status),
  );
}
