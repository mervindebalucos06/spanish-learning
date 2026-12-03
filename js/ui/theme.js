import { getSettings, updateSettings } from '../store.js';

const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

function effectiveTheme() {
  const t = getSettings().theme;
  return t === 'auto' ? (prefersDark.matches ? 'dark' : 'light') : t;
}

function updateButton() {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const dark = effectiveTheme() === 'dark';
  btn.textContent = dark ? '☀' : '☾';
  btn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  btn.title = btn.getAttribute('aria-label');
}

export function applyTheme(theme) {
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
  updateButton();
}

export function initTheme() {
  applyTheme(getSettings().theme);
  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const next = effectiveTheme() === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: next });
    applyTheme(next);
  });
  prefersDark.addEventListener('change', updateButton);
}
