// Phone notifications: helpers that don't need the browser.

export const DEFAULT_PREFS = { remind: true, remindAt: '19:00', built: true, news: true };
export const REMIND_TIMES = ['07:00', '08:00', '09:00', '12:00', '13:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];

// VAPID public key (base64url) → bytes for pushManager.subscribe().
export function keyBytes(base64url) {
  const pad = '='.repeat((4 - (base64url.length % 4)) % 4);
  const b64 = (base64url + pad).replace(/-/g, '+').replace(/_/g, '/');
  const bin = typeof atob === 'function' ? atob(b64) : Buffer.from(b64, 'base64').toString('binary');
  return Uint8Array.from(bin, c => c.charCodeAt(0));
}

// What this device can do: 'ok', 'install-first' (iPhone/iPad not added to the Home Screen),
// 'blocked' (the learner said no before) or 'unsupported'.
export function pushSupport({ hasPush, hasSW, hasNotification, permission, ios, standalone, secure }) {
  if (ios && !standalone) return 'install-first';
  if (!secure || !hasPush || !hasSW || !hasNotification) return 'unsupported';
  if (permission === 'denied') return 'blocked';
  return 'ok';
}

export const isIosUA = (ua = '', touchMac = false) => /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchMac);

export const timeLabel = hhmm => {
  const [h, m] = hhmm.split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
};

// The streak state sent to the server so the reminder can mention it.
export function pushState({ lastActive, streak, due }) {
  return { p_last_active: lastActive || null, p_streak: Math.max(0, streak | 0), p_due: Math.max(0, due | 0) };
}
