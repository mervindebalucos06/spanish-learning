// Paid access: which state a learner is in. No network or browser here.

const DAY = 86_400_000;

// Pages that stay open when the trial or payment has run out. The A1 part of the course
// (and the course overview) stays free too: see isFreePage.
export const FREE_ROUTES = ['pay', 'account', 'privacy', 'feedback', 'settings', 'admin', 'word'];
export const FREE_LEVEL = 'A1';

export function isFreePage(route, params = []) {
  if (FREE_ROUTES.includes(route)) return true;
  if (route === 'course') return !params[0] || String(params[0]).toUpperCase() === FREE_LEVEL;
  return false;
}

// { status: 'admin' | 'paid' | 'pending' | 'trial' | 'expired', until: ms | null, daysLeft }
export function accessStatus({ now, trialEnd, paidUntil, pendingSince, admin } = {}) {
  const t = v => (v == null ? null : typeof v === 'number' ? v : Date.parse(v));
  const n = t(now) ?? Date.now();
  const paid = t(paidUntil), trial = t(trialEnd), pending = t(pendingSince);
  const left = until => Math.max(0, Math.ceil((until - n) / DAY));
  if (admin) return { status: 'admin', until: null, daysLeft: null };
  if (paid && paid > n) return { status: 'paid', until: paid, daysLeft: left(paid) };
  if (trial && trial > n) return { status: 'trial', until: trial, daysLeft: left(trial) };
  if (pending && pending + 2 * DAY > n) return { status: 'pending', until: pending + 2 * DAY, daysLeft: left(pending + 2 * DAY) };
  return { status: 'expired', until: null, daysLeft: 0 };
}

export const isLocked = (status, route, params = []) => status === 'expired' && !isFreePage(route, params);

// GCash reference numbers are digits (13 on most receipts), sometimes shown with spaces.
export const cleanReference = s => String(s || '').replace(/\D/g, '');
export function checkReference(s) {
  const r = cleanReference(s);
  if (!r) return 'Type the reference number from your GCash receipt.';
  if (r.length < 8 || r.length > 20) return 'That reference number doesn’t look right. It’s the long number on your GCash receipt (usually 13 digits).';
  return '';
}

export const fmtDay = ms => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const daysText = n => `${n} day${n === 1 ? '' : 's'}`;
