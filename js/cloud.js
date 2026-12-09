// Google sign-in and cloud sync of progress through Supabase.
//
// Each learner has one row in the `progress` table holding all their saved data
// plus a small summary for the admin page. Saving anything in the app uploads
// the row a moment later; signing in downloads it.
//
// Which signed-in user the data in this browser belongs to is remembered under
// keys outside the app's own prefix, so they are never part of the synced data.

import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { snapshot, replaceAll, onChange } from './lib/storage.js';
import { buildSummary, hasProgress } from './lib/summary.js';
import { today } from './lib/dates.js';

export const enabled = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

const OWNER = 'hablemos-sync:owner';    // user id the local data belongs to
const SYNCED = 'hablemos-sync:synced';  // server updated_at of the last upload/download
const DIRTY = 'hablemos-sync:dirty';    // local changes not uploaded yet
const PUSH_DELAY = 1500;

const state = { ready: !enabled, user: null, isAdmin: false, status: 'idle', error: '' };
let client = null;
let pushTimer = null;
let pushing = null;

export function getState() { return { ...state }; }

function set(patch) {
  Object.assign(state, patch);
  window.dispatchEvent(new CustomEvent('cloud-change', { detail: getState() }));
}

async function getClient() {
  if (!client) {
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
    });
  }
  return client;
}

export async function supabase() {
  if (!enabled) throw new Error('Accounts are not set up.');
  return getClient();
}

// ---- Startup ------------------------------------------------------------------

export async function initCloud() {
  if (!enabled) return;
  try {
    const sb = await getClient();
    const { data: { session } } = await sb.auth.getSession();
    // After the Google redirect the URL carries ?code=…; tidy it away.
    if (new URL(location.href).searchParams.has('code')) {
      history.replaceState(null, '', location.pathname + location.hash);
    }
    sb.auth.onAuthStateChange((event, s) => {
      // Run outside the callback: Supabase calls made inside it can deadlock.
      setTimeout(() => {
        if (event === 'SIGNED_OUT') set({ user: null, isAdmin: false, status: 'idle' });
        else if (event === 'SIGNED_IN' && s?.user && s.user.id !== state.user?.id) signedIn(s.user);
      }, 0);
    });
    onChange(() => {
      if (!state.user) return;
      localStorage.setItem(DIRTY, '1');
      schedulePush();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden' && localStorage.getItem(DIRTY)) push();
    });
    // Practice done offline is saved to the account when the connection comes back.
    window.addEventListener('online', () => {
      if (!state.user) return;
      if (localStorage.getItem(DIRTY)) { push(); return; }
      // Opened offline: the account couldn't be checked, so check it now.
      if (state.status === 'error') sb.auth.getSession().then(({ data }) => { if (data.session?.user) signedIn(data.session.user); });
    });
    if (session?.user) await signedIn(session.user);
  } catch (e) {
    console.error(e);
    set({ status: 'error', error: 'Could not reach the sign-in service.' });
  } finally {
    set({ ready: true });
  }
}

async function signedIn(user) {
  set({ user: profile(user), status: 'syncing', error: '' });
  try {
    const sb = await getClient();
    const [{ data: row, error }, { data: admin }] = await Promise.all([
      sb.from('progress').select('data, updated_at').eq('user_id', user.id).maybeSingle(),
      sb.from('admins').select('user_id').eq('user_id', user.id).maybeSingle(),
    ]);
    if (error) throw error;
    set({ isAdmin: Boolean(admin) });
    await reconcile(user.id, row);
  } catch (e) {
    console.error(e);
    set({ status: 'error', error: 'Could not load your saved progress. Changes are kept on this device for now.' });
  }
}

function profile(user) {
  const m = user.user_metadata || {};
  return { id: user.id, email: user.email, name: m.full_name || m.name || user.email, avatar: m.avatar_url || m.picture || '' };
}

// Decide whether this browser's data or the account's data wins.
async function reconcile(userId, row) {
  const owner = localStorage.getItem(OWNER);
  const local = snapshot();

  if (owner === userId) {
    const remoteNewer = row && Date.parse(row.updated_at) > Date.parse(localStorage.getItem(SYNCED) || 0);
    if (localStorage.getItem(DIRTY) || !remoteNewer) return push();
    return adopt(userId, row);
  }

  if (!row) {
    // A new account. Data left by a different account is not carried over.
    if (owner) replaceAll({});
    localStorage.setItem(OWNER, userId);
    return push({ reload: Boolean(owner) });
  }

  // The account already has progress.
  if (!owner && hasProgress(local) && hasProgress(row.data || {})) {
    const keepDevice = confirm(
      'This device has progress from before you signed in, and your account has saved progress too.\n\n' +
      'OK: keep this device\'s progress (it replaces the account\'s).\n' +
      'Cancel: use the progress saved in your account.');
    if (keepDevice) {
      localStorage.setItem(OWNER, userId);
      return push();
    }
  } else if (!owner && hasProgress(local) && !hasProgress(row.data || {})) {
    localStorage.setItem(OWNER, userId);
    return push();
  }
  return adopt(userId, row);
}

function adopt(userId, row) {
  replaceAll(row.data || {});
  localStorage.setItem(OWNER, userId);
  localStorage.setItem(SYNCED, row.updated_at);
  localStorage.removeItem(DIRTY);
  location.reload();
}

// ---- Uploading ----------------------------------------------------------------

function schedulePush() {
  clearTimeout(pushTimer);
  pushTimer = setTimeout(push, PUSH_DELAY);
}

export async function push({ reload = false } = {}) {
  clearTimeout(pushTimer);
  if (!state.user) return;
  if (pushing) { await pushing; if (!localStorage.getItem(DIRTY)) return; }
  const user = state.user;
  pushing = (async () => {
    set({ status: 'syncing' });
    localStorage.removeItem(DIRTY);
    try {
      const sb = await getClient();
      const data = snapshot();
      const { data: row, error } = await sb.from('progress').upsert({
        user_id: user.id, email: user.email, name: user.name, avatar_url: user.avatar,
        data, summary: buildSummary(data, today()), updated_at: new Date().toISOString(),
      }).select('updated_at').single();
      if (error) throw error;
      localStorage.setItem(OWNER, user.id);
      localStorage.setItem(SYNCED, row.updated_at);
      set({ status: 'synced', error: '' });
      if (reload) location.reload();
    } catch (e) {
      console.error(e);
      localStorage.setItem(DIRTY, '1');
      set({ status: 'error', error: 'Could not save to your account. It will retry when you practise again.' });
    }
  })();
  try { await pushing; } finally { pushing = null; }
}

// ---- Sign in / out --------------------------------------------------------------

export async function signInWithGoogle() {
  const sb = await supabase();
  const { error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: location.origin + location.pathname },
  });
  if (error) throw error;
}

// Uploads anything pending, signs out and clears this browser's copy
// (the progress stays in the account).
export async function signOut() {
  const sb = await supabase();
  if (localStorage.getItem(DIRTY)) await push();
  await sb.auth.signOut();
  replaceAll({});
  for (const k of [OWNER, SYNCED, DIRTY]) localStorage.removeItem(k);
  location.hash = '#/';
  location.reload();
}

// Deletes the account's saved progress from the cloud and signs out.
export async function deleteCloudData() {
  const sb = await supabase();
  const { error } = await sb.from('progress').delete().eq('user_id', state.user.id);
  if (error) throw error;
  localStorage.removeItem(DIRTY);
  state.user = null; // stop further uploads
  await sb.auth.signOut();
  for (const k of [OWNER, SYNCED, DIRTY]) localStorage.removeItem(k);
  location.hash = '#/';
  location.reload();
}

// ---- Admin --------------------------------------------------------------------

export async function listLearners() {
  const sb = await supabase();
  const { data, error } = await sb.from('progress')
    .select('user_id, email, name, avatar_url, summary, created_at, updated_at')
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data;
}

// ---- Feature suggestions (supabase/feedback.sql) ------------------------------

export async function sendFeedback({ kind, message, name = '', email = '', page = '' }) {
  const sb = await supabase();
  const row = { kind, message: message.trim(), page: page.slice(0, 200) };
  if (state.user) {
    row.user_id = state.user.id;
    row.name = (state.user.name || '').slice(0, 80);
    row.email = (state.user.email || '').slice(0, 200);
  } else {
    if (name.trim()) row.name = name.trim().slice(0, 80);
    if (email.trim()) row.email = email.trim().slice(0, 200);
  }
  const { error } = await sb.from('feedback').insert(row);
  if (error) throw error;
}

// Public list of built features (only the admin's own description of each).
export async function builtFeatures() {
  const sb = await supabase();
  const { data, error } = await sb.rpc('built_features');
  if (error) throw error;
  return data || [];
}

// The signed-in learner's own suggestions; for admins, everyone's.
export async function listFeedback({ all = false } = {}) {
  if (!state.user) return [];
  const sb = await supabase();
  let q = sb.from('feedback').select('*').order('created_at', { ascending: false }).limit(500);
  if (!all) q = q.eq('user_id', state.user.id);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}

export async function updateFeedback(id, patch) {
  const sb = await supabase();
  const { error } = await sb.from('feedback').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteFeedback(id) {
  const sb = await supabase();
  const { error } = await sb.from('feedback').delete().eq('id', id);
  if (error) throw error;
}

// ---- Reviews (supabase/reviews.sql) ---------------------------------------------

export async function sendReview({ rating, body, name = '', consent = false }) {
  const sb = await supabase();
  const row = { rating, body: body.trim(), consent, name: (name.trim() || 'Anonymous').slice(0, 40) };
  if (state.user) row.user_id = state.user.id;
  const { error } = await sb.from('reviews').insert(row);
  if (error) throw error;
}

export async function publicReviews() {
  const sb = await supabase();
  const { data, error } = await sb.rpc('public_reviews');
  if (error) throw error;
  return data || [];
}

export async function listReviews() {
  const sb = await supabase();
  const { data, error } = await sb.from('reviews').select('*').order('created_at', { ascending: false }).limit(500);
  if (error) throw error;
  return data || [];
}

export async function updateReview(id, patch) {
  const sb = await supabase();
  const { error } = await sb.from('reviews').update(patch).eq('id', id);
  if (error) throw error;
}

export async function deleteReview(id) {
  const sb = await supabase();
  const { error } = await sb.from('reviews').delete().eq('id', id);
  if (error) throw error;
}

// ---- Phone notifications sent by admins (supabase/functions/send-push) ----------------

export async function sendPush(body) {
  const sb = await supabase();
  const { data, error } = await sb.functions.invoke('send-push', { body });
  if (error) throw error;
  return data;
}

export async function pushCount() {
  const sb = await supabase();
  const { data, error } = await sb.rpc('push_count');
  if (error) throw error;
  return data;
}

// ---- Paid access (supabase/payments.sql) ------------------------------------------

async function rpc(name, args) {
  const sb = await supabase();
  const { data, error } = await sb.rpc(name, args);
  if (error) throw error;
  return data;
}
export const submitPayment = ({ reference, amount, sender }) => rpc('submit_payment', { p_reference: reference, p_amount: amount, p_sender: sender || '' });
export const submitPaypalPayment = ({ reference, sender }) => rpc('submit_paypal_payment', { p_reference: reference, p_sender: sender || '' });
export const adminPayments = () => rpc('admin_payments').then(d => d || []);
export const decidePayment = (id, approve, note = '') => rpc('decide_payment', { p_id: id, p_approve: approve, p_note: note || null });
export const giftDays = (userId, days) => rpc('gift_days', { p_user: userId, p_days: days });

export async function myPayments() {
  const sb = await supabase();
  const { data, error } = await sb.from('payments').select('*')
    .eq('user_id', state.user.id).order('created_at', { ascending: false }).limit(50);
  if (error) throw error;
  return data || [];
}

// ---- Weekly leaderboard (supabase/leaderboard.sql) ----------------------------------

export const postWeekPoints = (week, points, name) => rpc('post_week_points', { p_week: week, p_points: points, p_name: name });
export const weekLeaderboard = week => rpc('week_leaderboard', { p_week: week }).then(d => d || []);
export const leaveLeaderboard = () => rpc('leave_leaderboard');
export const removeFromLeaderboard = userId => rpc('remove_from_leaderboard', { p_user: userId });

// ---- Invite a friend (supabase/invites.sql) ------------------------------------------

export const myInvite = () => rpc('my_invite').then(d => (Array.isArray(d) ? d[0] : d) || null);
export const redeemInvite = code => rpc('redeem_invite', { p_code: code });
