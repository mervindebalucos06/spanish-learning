// Phone notifications: turning them on and off on this device, the Settings card and the
// Progress-page prompt. The notifications themselves are sent by supabase/functions/send-push
// and shown by the service worker (tools/sw-template.js).

import { h, segmented } from './dom.js';
import * as cloud from '../cloud.js';
import * as store from '../store.js';
import { PUSH_PUBLIC_KEY } from '../config.js';
import { today } from '../lib/dates.js';
import { computeStreak, isActiveDay } from '../lib/stats.js';
import { buildDeckSession } from '../lib/leitner.js';
import { DEFAULT_PREFS, REMIND_TIMES, keyBytes, pushSupport, isIosUA, timeLabel, pushState } from '../lib/push.js';
import { isInstalled } from './install.js';

const PREFS = 'hablemos-push:prefs';      // this device only: never synced
const TOUCHED = 'hablemos-push:touched';  // last state sent, to avoid repeating it
const DISMISSED = 'hablemos-push:prompt-dismissed';

export const pushEnabled = () => Boolean(PUSH_PUBLIC_KEY && cloud.enabled);

export function support() {
  if (!pushEnabled()) return 'unsupported';
  return pushSupport({
    hasPush: 'PushManager' in window,
    hasSW: 'serviceWorker' in navigator,
    hasNotification: 'Notification' in window,
    permission: 'Notification' in window ? Notification.permission : 'default',
    ios: isIosUA(navigator.userAgent, navigator.maxTouchPoints > 1),
    standalone: isInstalled(),
    secure: window.isSecureContext,
  });
}

export function getPrefs() {
  try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(PREFS) || '{}') }; } catch { return { ...DEFAULT_PREFS }; }
}

async function currentSub() {
  if (support() !== 'ok') return null;
  const reg = await navigator.serviceWorker.ready;
  return reg.pushManager.getSubscription();
}

export async function isOn() {
  try { return Boolean(await currentSub()) && localStorage.getItem(PREFS) !== null; } catch { return false; }
}

function practiceState() {
  const activity = store.getActivity();
  const d = today();
  const active = Object.keys(activity).filter(k => isActiveDay(activity[k])).sort();
  const settings = store.getSettings();
  const due = buildDeckSession(store.getCards(), d, { newLimit: settings.newPerDay, newSeen: store.newCardsByDeck() }).length;
  return pushState({ lastActive: active[active.length - 1], streak: computeStreak(activity, d).current, due });
}

async function save(sub, prefs) {
  const sb = await cloud.supabase();
  const j = sub.toJSON();
  const { error } = await sb.rpc('save_push', {
    p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth,
    p_tz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
    p_remind: prefs.remind, p_remind_at: prefs.remindAt, p_built: prefs.built, p_news: prefs.news,
    ...practiceState(),
  });
  if (error) throw error;
  localStorage.setItem(PREFS, JSON.stringify(prefs));
}

// Asks for permission (must follow a tap), subscribes and saves. Returns '' or an error message.
export async function turnOn(prefs = getPrefs()) {
  const s = support();
  if (s === 'install-first') return 'On iPhone and iPad, first add Hablalia to your Home Screen (Share → Add to Home Screen), then open it from there.';
  if (s === 'blocked') return 'Notifications are blocked for this site. Allow them in your browser’s site settings, then try again.';
  if (s !== 'ok') return 'This browser can’t show notifications.';
  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return 'Notifications weren’t allowed.';
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(PUSH_PUBLIC_KEY) });
    await save(sub, prefs);
    return '';
  } catch (e) {
    console.error(e);
    return 'Couldn’t turn on notifications just now. Please try again later.';
  }
}

export async function updatePrefs(prefs) {
  const sub = await currentSub();
  if (sub) await save(sub, prefs);
  else localStorage.setItem(PREFS, JSON.stringify(prefs));
}

export async function turnOff() {
  try {
    const sub = await currentSub();
    if (sub) {
      const sb = await cloud.supabase();
      await sb.rpc('delete_push', { p_endpoint: sub.endpoint });
      await sub.unsubscribe();
    }
  } catch (e) { console.error(e); }
  localStorage.removeItem(PREFS);
}

// Keeps the server's copy of the streak current, so the reminder is skipped once the learner
// has practised today. Sent only when something changed.
export async function touch() {
  if (localStorage.getItem(PREFS) === null) return;
  try {
    const sub = await currentSub();
    if (!sub) return;
    const st = practiceState();
    const key = JSON.stringify([sub.endpoint.slice(-24), st, cloud.getState().user?.id || '']);
    if (localStorage.getItem(TOUCHED) === key) return;
    const sb = await cloud.supabase();
    const { error } = await sb.rpc('touch_push', { p_endpoint: sub.endpoint, ...st });
    if (!error) localStorage.setItem(TOUCHED, key);
  } catch { /* offline: try next time */ }
}

export function initPush() {
  if (!pushEnabled()) return;
  setTimeout(touch, 5000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') touch(); });
  // Opening a notification while the site is already open.
  navigator.serviceWorker?.addEventListener('message', e => {
    if (e.data?.type === 'open' && typeof e.data.url === 'string') location.href = e.data.url;
  });
}

// ---- Settings card --------------------------------------------------------------------

export function notificationsCard() {
  if (!pushEnabled()) return null;
  const card = h('section', { class: 'card stack', style: 'margin-top:1rem', 'aria-labelledby': 'push-title' });
  const note = h('p', { class: 'small', role: 'status' });
  const render = async () => {
    const on = await isOn();
    const s = support();
    const prefs = getPrefs();
    const head = [h('h2', { id: 'push-title' }, '🔔 Notifications'),
      h('p', { class: 'muted small' }, 'A daily reminder to practise, a note when your suggestion is built, and news about Hablalia. On this device only.')];
    if (!on) {
      const btn = h('button', { type: 'button', class: 'btn primary' }, 'Turn on notifications');
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        const err = await turnOn(prefs);
        note.textContent = err;
        note.className = err ? 'small fb-error' : 'small';
        render();
      });
      card.replaceChildren(...head,
        s === 'install-first' ? h('p', { class: 'small' }, 'On iPhone and iPad, notifications work once Hablalia is on your Home Screen: tap Share ', h('span', { 'aria-hidden': 'true' }, '⎋'), ' → “Add to Home Screen”, open Hablalia from there, and come back to this page.')
          : s === 'blocked' ? h('p', { class: 'small' }, 'Notifications are blocked for this site. Allow them in your browser’s site settings (the icon left of the address), then reload.')
          : s === 'unsupported' ? h('p', { class: 'small muted' }, 'This browser can’t show notifications.')
          : h('div', {}, btn),
        note);
      return;
    }
    const change = async patch => {
      Object.assign(prefs, patch);
      try { await updatePrefs(prefs); note.className = 'small muted'; note.textContent = 'Saved ✓'; }
      catch { note.className = 'small fb-error'; note.textContent = 'Couldn’t save just now.'; }
    };
    const time = h('select', { 'aria-label': 'Reminder time', disabled: !prefs.remind },
      REMIND_TIMES.map(t => h('option', { value: t, selected: t === prefs.remindAt }, timeLabel(t))));
    time.addEventListener('change', () => change({ remindAt: time.value }));
    const toggle = (label, key, after) => h('label', { class: 'option-row' }, h('span', { class: 'option-label' }, label),
      h('input', { type: 'checkbox', checked: prefs[key], onchange: e => { change({ [key]: e.target.checked }); after?.(e.target.checked); } }));
    const off = h('button', { type: 'button', class: 'btn' }, 'Turn off on this device');
    off.addEventListener('click', async () => { off.disabled = true; await turnOff(); note.textContent = 'Notifications are off.'; render(); });
    card.replaceChildren(...head,
      toggle('Daily practice reminder', 'remind', v => { time.disabled = !v; }),
      h('div', { class: 'option-row' }, h('span', { class: 'option-label' }, 'Remind me at'), time),
      h('p', { class: 'muted small', style: 'margin:0' }, 'Skipped on days you’ve already practised.'),
      toggle('When my suggestion is built', 'built'),
      toggle('News about Hablalia', 'news'),
      h('div', {}, off),
      note);
  };
  render();
  return card;
}

// ---- Prompt on the Progress page ---------------------------------------------------------

export function pushPrompt() {
  const slot = h('div');
  if (!pushEnabled() || localStorage.getItem(DISMISSED)) return slot;
  const s = support();
  if (s === 'unsupported' || s === 'blocked') return slot;
  isOn().then(on => {
    if (on || !slot.isConnected) return;
    const note = h('p', { class: 'small', role: 'status' });
    const dismiss = () => { localStorage.setItem(DISMISSED, '1'); slot.replaceChildren(); };
    const btn = h('button', { type: 'button', class: 'btn primary' }, 'Remind me daily');
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      const err = await turnOn();
      if (err) { note.className = 'small fb-error'; note.textContent = err; btn.disabled = false; return; }
      slot.replaceChildren(h('div', { class: 'card', style: 'margin-top:1rem' },
        h('p', { style: 'margin:0' }, `🔔 Done! You’ll get a reminder at ${timeLabel(getPrefs().remindAt)} on days you haven’t practised. Change it in `, h('a', { href: '#/settings' }, 'Settings'), '.')));
    });
    slot.replaceChildren(h('div', { class: 'card stack push-prompt', style: 'margin-top:1rem' },
      h('h2', {}, '🔔 Never lose your streak'),
      h('p', { class: 'muted', style: 'margin:0' }, s === 'install-first'
        ? 'Add Hablalia to your Home Screen (Share → Add to Home Screen), open it from there, and you can get a daily reminder to practise.'
        : 'Get one short reminder a day on this device, only on days you haven’t practised yet.'),
      h('div', { class: 'row wrap' }, s === 'ok' && btn, h('button', { type: 'button', class: 'btn', onclick: dismiss }, 'No thanks')),
      note));
  });
  return slot;
}
