import { group, test, eq, ok } from './harness.js';
import { checkSuggestion, unseenBuilt, safeLink, pageFor, mailtoFor, MAX_LEN } from '../js/lib/feedback.js';

const isNode = typeof process !== 'undefined' && !!process.versions?.node;

group('suggestions and analytics', () => {
  test('a suggestion needs a few words, a sane length and a valid email if given', () => {
    eq(checkSuggestion({ message: 'ok' }) !== '', true);
    eq(checkSuggestion({ message: '  hi  ' }) !== '', true);
    eq(checkSuggestion({ message: 'More stories please' }), '');
    eq(checkSuggestion({ message: 'x'.repeat(MAX_LEN + 1) }) !== '', true);
    eq(checkSuggestion({ message: 'More stories', email: 'nope' }) !== '', true);
    eq(checkSuggestion({ message: 'More stories', email: 'a@b.co' }), '');
  });
  test('only built suggestions not yet seen are announced, newest first', () => {
    const mine = [
      { id: 'a', status: 'built', built_at: '2026-12-01' },
      { id: 'b', status: 'planned' },
      { id: 'c', status: 'built', built_at: '2026-12-05' },
      { id: 'd', status: 'built', built_at: '2026-12-04' },
    ];
    eq(unseenBuilt(mine, ['d']).map(f => f.id), ['c', 'a']);
    eq(unseenBuilt(mine, ['a', 'c', 'd']), []);
  });
  test('only links to pages of the site are shown', () => {
    eq(safeLink('#/stories'), '#/stories');
    eq(safeLink('#/stories/hola-soy-ana'), '#/stories/hola-soy-ana');
    eq(safeLink('javascript:alert(1)'), '');
    eq(safeLink('https://evil.example'), '');
    eq(safeLink('#/x" onclick="y'), '');
    eq(safeLink(null), '');
  });
  test('pages are reported to analytics by route', () => {
    eq(pageFor('', []), { path: '/', route: '/' });
    eq(pageFor('stories', []), { path: '/stories', route: '/stories' });
    eq(pageFor('stories', ['hola-soy-ana', 'listen']), { path: '/stories/hola-soy-ana/listen', route: '/stories/[id]' });
  });
  test('the email fallback carries the message', () => {
    const m = mailtoFor('me@x.com', { kind: 'idea', message: 'Más historias & audio' });
    ok(m.startsWith('mailto:me@x.com?subject='));
    ok(m.includes(encodeURIComponent('Más historias & audio')));
  });
  test('analytics never goes through the offline copy, and is named on the privacy page', async () => {
    if (!isNode) return;
    const { readFile } = await import('node:fs/promises');
    const sw = await readFile(new URL('../tools/sw-template.js', import.meta.url), 'utf8');
    ok(sw.includes("startsWith('/_vercel/')"), 'service worker must skip /_vercel/');
    const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
    ok(html.includes('/_vercel/insights/script.js') && html.includes('data-disable-auto-track'));
    const page = await readFile(new URL('../js/features/privacy.js', import.meta.url), 'utf8');
    ok(page.includes('Vercel Web Analytics') && page.includes('Suggest a feature'));
  });
  test('the suggestions database setup keeps messages private', async () => {
    if (!isNode) return;
    const { readFile } = await import('node:fs/promises');
    const sql = await readFile(new URL('../supabase/feedback.sql', import.meta.url), 'utf8');
    ok(sql.includes('enable row level security'));
    ok(/grant insert on public\.feedback to anon, authenticated/.test(sql));
    ok(!/grant select[^;]*to anon/.test(sql), 'anonymous visitors must not read suggestions');
    ok(/select id, reply, link, built_at from public\.feedback/.test(sql), 'public list shows only the admin note');
  });
});

import { checkReview, reviewStats, starText } from '../js/lib/feedback.js';
import { keyBytes, pushSupport, timeLabel, pushState, isIosUA } from '../js/lib/push.js';
import { PUSH_PUBLIC_KEY } from '../js/config.js';

group('reviews and phone notifications', () => {
  test('a review needs 1–5 stars and a few words', () => {
    ok(checkReview({ rating: 0, body: 'Great site' }) !== '');
    ok(checkReview({ rating: 6, body: 'Great site' }) !== '');
    ok(checkReview({ rating: 5, body: 'ok' }) !== '');
    eq(checkReview({ rating: 4, body: 'Great site' }), '');
  });
  test('the average rating and star text', () => {
    eq(reviewStats([]), { count: 0, average: 0 });
    eq(reviewStats([{ rating: 5 }, { rating: 4 }, { rating: 4 }]), { count: 3, average: 4.3 });
    eq(starText(3), '★★★☆☆');
    eq(starText(9), '★★★★★');
  });
  test('the reviews setup shows only approved reviews whose writer agreed', async () => {
    if (!isNode) return;
    const { readFile } = await import('node:fs/promises');
    const sql = await readFile(new URL('../supabase/reviews.sql', import.meta.url), 'utf8');
    ok(/where approved and consent/.test(sql));
    ok(/with check \(approved = false/.test(sql), 'visitors must not approve their own review');
    ok(!/grant select[^;]*to anon/.test(sql));
  });
  test('the push key is a valid P-256 public key', () => {
    if (!PUSH_PUBLIC_KEY) return;
    const bytes = keyBytes(PUSH_PUBLIC_KEY);
    eq(bytes.length, 65);
    eq(bytes[0], 4);
  });
  test('which devices can get notifications', () => {
    const base = { hasPush: true, hasSW: true, hasNotification: true, permission: 'default', ios: false, standalone: false, secure: true };
    eq(pushSupport(base), 'ok');
    eq(pushSupport({ ...base, ios: true }), 'install-first');
    eq(pushSupport({ ...base, ios: true, standalone: true }), 'ok');
    eq(pushSupport({ ...base, permission: 'denied' }), 'blocked');
    eq(pushSupport({ ...base, hasPush: false }), 'unsupported');
    ok(isIosUA('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'));
    ok(isIosUA('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', true));
    ok(!isIosUA('Mozilla/5.0 (Linux; Android 14)'));
  });
  test('reminder times and streak state', () => {
    eq(timeLabel('07:00'), '7:00 am');
    eq(timeLabel('12:00'), '12:00 pm');
    eq(timeLabel('19:30'), '7:30 pm');
    eq(timeLabel('00:15'), '12:15 am');
    eq(pushState({ lastActive: '2026-12-05', streak: 4, due: -2 }), { p_last_active: '2026-12-05', p_streak: 4, p_due: 0 });
    eq(pushState({}), { p_last_active: null, p_streak: 0, p_due: 0 });
  });
  test('the service worker shows notifications and opens only pages of the site', async () => {
    if (!isNode) return;
    const { readFile } = await import('node:fs/promises');
    const sw = await readFile(new URL('../tools/sw-template.js', import.meta.url), 'utf8');
    ok(sw.includes("addEventListener('push'") && sw.includes("addEventListener('notificationclick'"));
    ok(sw.includes("d.url.startsWith('#/')"));
  });
  test('no private push key or cron secret is in the site', async () => {
    if (!isNode) return;
    const { readFile } = await import('node:fs/promises');
    const { offlineFiles } = await import('../tools/build-offline.js');
    for (const f of await offlineFiles()) {
      if (!/\.(js|html)$/.test(f)) continue;
      const src = await readFile(new URL('../' + f, import.meta.url), 'utf8');
      ok(!/VAPID_PRIVATE_KEY\s*=|CRON_SECRET\s*=|service_role\s*[:=]\s*['"]ey/i.test(src), 'secret in ' + f);
    }
  });
});
