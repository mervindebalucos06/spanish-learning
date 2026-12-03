import { h, segmented } from '../ui/dom.js';
import { getSettings, updateSettings } from '../store.js';
import { exportAll, importAll, clearAll } from '../lib/storage.js';
import { applyTheme } from '../ui/theme.js';
import { today } from '../lib/dates.js';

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
    const a = h('a', { href: URL.createObjectURL(blob), download: `hablemos-backup-${today()}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    status.textContent = 'Backup downloaded.';
  }

  root.append(
    h('div', { class: 'page-head' }, h('h1', {}, 'Settings'), h('p', {}, 'Everything is stored in this browser only.')),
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
