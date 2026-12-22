// Paid access: which state a learner is in. No network or browser here.

const DAY = 86_400_000;

// Pages that stay open when the trial or payment has run out: the daily habit is free,
// going deeper is paid. The A1 and A2 parts of the course (and the course overview) and the DELE
// placement quiz stay free too: see isFreePage. Some free pages have a daily limit: FREE_LIMITS.
export const FREE_ROUTES = ['pay', 'account', 'privacy', 'feedback', 'settings', 'admin', 'word',
  '', 'videos', 'roadmap', 'translate', 'flashcards', 'stories', 'verbs', 'mistakes',
  'challenge', 'leaderboard', 'invite', 'speak', 'dictionary'];
export const FREE_LEVELS = ['A1', 'A2'];
export const isFreeLevel = level => FREE_LEVELS.includes(String(level || '').toUpperCase());

// What free learners (trial ended, not paid) get on the pages with a limit.
export const FREE_LIMITS = {
  cardsPerDay: 20,            // flashcard reviews a day
  mistakeSetsPerDay: 1,       // My mistakes practice sets a day
  storyLevels: ['A1', 'A2'],  // stories at these levels
  tenses: ['present'],        // verb drill tenses
};

export function isFreePage(route, params = []) {
  if (FREE_ROUTES.includes(route)) return true;
  if (route === 'course') return !params[0] || isFreeLevel(params[0]);
  if (route === 'dele') return params[0] === 'placement';
  return false;
}

// Free learners' flashcard reviews left today, and whether a story level is free.
export const cardsLeft = reviewedToday => Math.max(0, FREE_LIMITS.cardsPerDay - (reviewedToday || 0));
export const storyIsFree = level => FREE_LIMITS.storyLevels.includes(String(level || '').toUpperCase());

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

// PayPal transaction IDs are letters and digits (17 on PayPal receipts), e.g. 8MC585209K746392H.
export const cleanPaypalId = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
export function checkPaypalId(s) {
  const r = cleanPaypalId(s);
  if (!r) return 'Type the transaction ID from your PayPal receipt.';
  if (r.length < 12 || r.length > 20) return 'That transaction ID doesn’t look right. It’s the 17 letters and numbers on your PayPal receipt.';
  return '';
}
// Learners whose device clock is set to the Philippines see GCash first; everyone else sees PayPal.
export const inPhilippines = timeZone => timeZone === 'Asia/Manila';
export const money = (amount, currency) => (currency === 'USD' ? `US$${Number(amount).toFixed(2)}` : `₱${Number(amount)}`);

export const fmtDay = ms => new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
export const daysText = n => `${n} day${n === 1 ? '' : 's'}`;
