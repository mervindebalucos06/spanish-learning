// Paid access: works out whether this learner is in their free trial, has paid, or needs
// to pay, and tells the rest of the site through the 'access-change' event.
//
// Signed-in learners: the server decides (supabase/payments.sql, my_access()); the answer
// is kept on this device so the site also works offline. Visitors without an account get a
// trial counted on this device; to pay, they sign in.
// If the payments setup hasn't been run in Supabase yet, nobody is locked out.

import * as cloud from './cloud.js';
import { PRICE_PHP, PRICE_USD, PAYPAL_EMAIL, TRIAL_DAYS } from './config.js';
import { accessStatus, isLocked as locked, inPhilippines, money } from './lib/access.js';

const CACHE = 'hablalia-access';          // not synced: belongs to this device and account
const LOCAL_TRIAL = 'hablalia-trial:start';
const REFRESH_MS = 10 * 60_000;

// The price to show this learner: pesos in the Philippines (or when PayPal is off), dollars elsewhere.
export const showUsd = () => {
  let tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch {}
  return Boolean(PAYPAL_EMAIL) && !inPhilippines(tz);
};
export const priceText = () => (showUsd() ? money(PRICE_USD, 'USD') : money(PRICE_PHP, 'PHP'));
export const paymentsOn = () => Boolean(cloud.enabled && PRICE_PHP > 0);

let state = { status: 'unknown', until: null, daysLeft: null, signedIn: false, toCheck: 0, setup: true };
let lastFetch = 0, fetchingFor = null;

export const getAccess = () => ({ ...state });
export const isLocked = (route, params = []) => paymentsOn() && locked(state.status, route, params);
// Trial ended and not paid: the free pages with a daily limit apply it (lib/access.js FREE_LIMITS).
export const isLimited = () => paymentsOn() && state.status === 'expired';

function set(next) {
  const changed = JSON.stringify(next) !== JSON.stringify(state);
  state = next;
  if (changed) window.dispatchEvent(new CustomEvent('access-change', { detail: getAccess() }));
}

function readCache(userId) {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE) || 'null');
    return c && c.userId === userId ? c : null;
  } catch { return null; }
}

function fromServer(row, userId) {
  return {
    ...accessStatus({ trialEnd: row.trialEnd, paidUntil: row.paidUntil, pendingSince: row.pendingSince, admin: row.admin }),
    signedIn: Boolean(userId), toCheck: row.toCheck || 0, setup: true,
  };
}

function localTrial() {
  let start = Number(localStorage.getItem(LOCAL_TRIAL));
  if (!start) { start = Date.now(); localStorage.setItem(LOCAL_TRIAL, String(start)); }
  return { ...accessStatus({ trialEnd: start + TRIAL_DAYS * 86_400_000 }), signedIn: false, toCheck: 0, setup: true };
}

export async function refreshAccess({ force = false } = {}) {
  if (!paymentsOn()) { set({ status: 'off', until: null, daysLeft: null, signedIn: false, toCheck: 0, setup: false }); return; }
  const s = cloud.getState();
  if (!s.ready) {
    // Until sign-in is known, use what this device remembers (no lock-out while loading).
    const c = readCache(localStorage.getItem('hablemos-sync:owner'));
    if (c) set(fromServer(c, c.userId));
    return;
  }
  if (!s.user) { set(localTrial()); return; }
  const cached = readCache(s.user.id);
  if (cached) set(fromServer(cached, s.user.id));
  if (!force && fetchingFor === s.user.id && Date.now() - lastFetch < REFRESH_MS) return;
  fetchingFor = s.user.id; lastFetch = Date.now();
  try {
    const sb = await cloud.supabase();
    const { data, error } = await sb.rpc('my_access');
    if (error) throw error;
    const r = Array.isArray(data) ? data[0] : data;
    if (!r) throw new Error('no access row');
    const row = { userId: s.user.id, trialEnd: r.trial_end, paidUntil: r.paid_until, pendingSince: r.pending_since, admin: r.is_admin, toCheck: r.to_check };
    localStorage.setItem(CACHE, JSON.stringify(row));
    set(fromServer(row, s.user.id));
  } catch (e) {
    // Offline: keep the remembered state. Setup not run yet (function missing): don't lock anyone.
    const missing = /my_access|function|schema cache|404/i.test(String(e?.message || e?.code || e));
    if (!cached) set({ status: missing ? 'off' : 'unknown', until: null, daysLeft: null, signedIn: true, toCheck: 0, setup: !missing });
  }
}

export function initAccess() {
  if (!paymentsOn()) { refreshAccess(); return; }
  refreshAccess();
  window.addEventListener('cloud-change', () => refreshAccess());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refreshAccess(); });
}
