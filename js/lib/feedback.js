// Feature suggestions: checks and helpers that don't need the network.

export const KINDS = [['idea', '💡 Idea'], ['problem', '🐞 Something’s wrong'], ['other', '💬 Other']];
export const STATUSES = [['new', 'New'], ['planned', 'Planned'], ['built', 'Built'], ['declined', 'Not now']];
export const MIN_LEN = 3;
export const MAX_LEN = 2000;
export const COOLDOWN_MS = 30_000;

// Returns an error message, or '' when the suggestion can be sent.
export function checkSuggestion({ message = '', email = '' } = {}) {
  const m = message.trim();
  if (m.length < MIN_LEN) return 'Please write a few words about your idea.';
  if (m.length > MAX_LEN) return `Please keep it under ${MAX_LEN} characters.`;
  if (email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return 'That email address doesn’t look right.';
  return '';
}

// A suggestion of the learner's own that was built and that they haven't been told about yet.
export function unseenBuilt(mine = [], seen = []) {
  return mine.filter(f => f.status === 'built' && !seen.includes(f.id))
    .sort((a, b) => String(b.built_at || '').localeCompare(String(a.built_at || '')));
}

// Only site-internal links (#/…) are shown as buttons.
export const safeLink = link => (typeof link === 'string' && /^#\/[\w\-/%]*$/.test(link) ? link : '');

// Page name for analytics: '#/stories/hola-soy-ana' → path '/stories/hola-soy-ana', route '/stories/[id]'.
export function pageFor(name = '', params = []) {
  const path = '/' + [name, ...params].filter(Boolean).map(encodeURIComponent).join('/');
  const route = name ? `/${name}${params.length ? '/[id]' : ''}` : '/';
  return { path, route };
}

// Mail fallback when the suggestions database can't be reached.
export function mailtoFor(to, { kind = 'idea', message = '' } = {}) {
  const subject = kind === 'problem' ? 'Hablemos: something’s wrong' : 'Hablemos: a suggestion';
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
}

// ---- Reviews -------------------------------------------------------------------

export function checkReview({ rating = 0, body = '' } = {}) {
  if (!(rating >= 1 && rating <= 5)) return 'Please choose from 1 to 5 stars.';
  const b = body.trim();
  if (b.length < 3) return 'Please write a few words.';
  if (b.length > 1000) return 'Please keep it under 1000 characters.';
  return '';
}

export function reviewStats(list = []) {
  const valid = list.filter(r => r.rating >= 1 && r.rating <= 5);
  const count = valid.length;
  const average = count ? valid.reduce((s, r) => s + r.rating, 0) / count : 0;
  return { count, average: Math.round(average * 10) / 10 };
}

export const starText = n => '★'.repeat(Math.max(0, Math.min(5, n))) + '☆'.repeat(5 - Math.max(0, Math.min(5, n)));
