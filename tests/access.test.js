import { group, test, eq, ok } from './harness.js';
import { accessStatus, isLocked, checkReference, cleanReference, checkPaypalId, cleanPaypalId, inPhilippines, money, FREE_ROUTES, FREE_LIMITS, cardsLeft, storyIsFree } from '../js/lib/access.js';
import { PRICE_PHP, PRICE_USD, PAYPAL_EMAIL, PAID_DAYS, TRIAL_DAYS } from '../js/config.js';

const isNode = typeof process !== 'undefined' && !!process.versions?.node;
const DAY = 86_400_000;
const now = Date.parse('2026-12-07T10:00:00Z');

group('paid access', () => {
  test('trial, paid, waiting and ended', () => {
    eq(accessStatus({ now, trialEnd: now + 3 * DAY }).status, 'trial');
    eq(accessStatus({ now, trialEnd: now + 3 * DAY }).daysLeft, 3);
    eq(accessStatus({ now, trialEnd: now + 2.5 * DAY }).daysLeft, 3, 'part of a day counts as a day');
    eq(accessStatus({ now, trialEnd: now - DAY }).status, 'expired');
    eq(accessStatus({ now, trialEnd: now - DAY, paidUntil: now + 10 * DAY }).status, 'paid');
    eq(accessStatus({ now, trialEnd: now - DAY, paidUntil: now - 1 }).status, 'expired');
    eq(accessStatus({ now, trialEnd: now - DAY, pendingSince: now - DAY }).status, 'pending');
    eq(accessStatus({ now, trialEnd: now - DAY, pendingSince: now - 3 * DAY }).status, 'expired', 'waiting lasts 2 days');
    eq(accessStatus({ now, trialEnd: now - DAY, admin: true }).status, 'admin');
    eq(accessStatus({ now: new Date(now).toISOString(), trialEnd: new Date(now + DAY).toISOString() }).status, 'trial');
  });
  test('only an ended trial locks pages, and never the pages needed to pay', () => {
    ok(isLocked('expired', 'vocab'), 'theme quizzes need payment');
    ok(isLocked('expired', 'reading'));
    ok(isLocked('expired', 'calls'));
    ok(isLocked('expired', 'dele'), 'DELE practice needs payment');
    ok(isLocked('expired', 'dele', ['B1', 'mock']));
    ok(!isLocked('expired', 'dele', ['placement']), 'the placement quiz stays free');
    for (const r of ['', 'videos', 'roadmap', 'translate', 'flashcards', 'stories', 'verbs', 'mistakes', 'challenge', 'leaderboard', 'invite']) ok(!isLocked('expired', r), `${r || 'progress'} stays free`);
    ok(!isLocked('expired', 'word'), 'Word of the Day stays free');
    ok(!isLocked('expired', 'course', []), 'course overview stays free');
    ok(!isLocked('expired', 'course', ['a1']), 'A1 stays free');
    ok(!isLocked('expired', 'course', ['a1', 'a1-u01-l1', 'quiz']), 'A1 lessons stay free');
    ok(!isLocked('expired', 'course', ['a2']), 'A2 stays free');
    ok(!isLocked('expired', 'course', ['A2', 'a2-u01-l1']), 'A2 lessons stay free');
    ok(isLocked('expired', 'course', ['b1']), 'B1 needs payment');
    ok(isLocked('expired', 'course', ['b1', 'b1-u01-l1']), 'B1 lessons need payment');
    for (const r of ['pay', 'account', 'privacy', 'feedback', 'settings']) ok(!isLocked('expired', r), r);
    for (const s of ['trial', 'paid', 'pending', 'admin', 'unknown', 'off']) ok(!isLocked(s, 'vocab'), s);
    ok(FREE_ROUTES.includes('pay'));
  });
  test('free plan limits', () => {
    eq(cardsLeft(0), FREE_LIMITS.cardsPerDay);
    eq(cardsLeft(undefined), FREE_LIMITS.cardsPerDay);
    eq(cardsLeft(FREE_LIMITS.cardsPerDay - 5), 5);
    eq(cardsLeft(999), 0);
    ok(storyIsFree('A1') && storyIsFree('a2'));
    ok(!storyIsFree('B1') && !storyIsFree('C2') && !storyIsFree(undefined));
    ok(FREE_LIMITS.tenses.includes('present'));
    ok(FREE_LIMITS.mistakeSetsPerDay >= 1);
  });
  test('GCash reference numbers', () => {
    eq(cleanReference('Ref No. 1234 567 890123'), '1234567890123');
    eq(checkReference('1234 567 890123'), '');
    ok(checkReference('') !== '');
    ok(checkReference('12345') !== '');
    ok(checkReference('abc') !== '');
  });
  test('PayPal transaction IDs', () => {
    eq(cleanPaypalId(' 8mc5-8520 9k74 6392h '), '8MC585209K746392H');
    eq(checkPaypalId('8MC585209K746392H'), '');
    ok(checkPaypalId('') !== '');
    ok(checkPaypalId('12345') !== '');
  });
  test('GCash first in the Philippines, PayPal elsewhere; prices shown in their currency', () => {
    ok(inPhilippines('Asia/Manila'));
    ok(!inPhilippines('Europe/Madrid'));
    eq(money(99, 'PHP'), '₱99');
    eq(money(4.99, 'USD'), 'US$4.99');
    eq(money('4.99', 'USD'), 'US$4.99');
  });
  test('the PayPal price matches the server setup', async () => {
    if (!PAYPAL_EMAIL || typeof process === 'undefined') return;
    const { readFile } = await import('node:fs/promises');
    const sql = await readFile(new URL('../supabase/paypal.sql', import.meta.url), 'utf8');
    ok(sql.includes(`values (auth.uid(), ref, ${PRICE_USD}, `), 'PRICE_USD differs from paypal.sql');
    ok(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(PAYPAL_EMAIL), 'PAYPAL_EMAIL is not an email address');
  });
  test('price settings are sensible', () => {
    ok(PRICE_PHP >= 0 && PAID_DAYS > 0 && TRIAL_DAYS > 0);
  });
  test('the server setup matches the trial length and keeps payments private', async () => {
    if (!isNode) return;
    const { readFile } = await import('node:fs/promises');
    const sql = await readFile(new URL('../supabase/payments.sql', import.meta.url), 'utf8');
    ok(sql.includes(`interval '${TRIAL_DAYS} days'`), 'TRIAL_DAYS must match payments.sql');
    ok(sql.includes(`default ${PAID_DAYS}`) && sql.includes(`, ${PAID_DAYS});`), 'PAID_DAYS must match payments.sql');
    ok(sql.includes("if not public.is_admin() then raise exception 'admins only'"), 'only admins approve');
    ok(!/grant (insert|update|delete)[^;]*payments/.test(sql), 'learners change payments only through the functions');
    ok(!/to anon/.test(sql.replace(/from public, anon/g, '')), 'nothing is open to visitors without an account');
    ok(/reference\s+text not null unique/.test(sql), 'a receipt can be used once');
  });
  test('the payment page is named on the privacy page', async () => {
    if (!isNode) return;
    const { readFile } = await import('node:fs/promises');
    const page = await readFile(new URL('../js/features/privacy.js', import.meta.url), 'utf8');
    ok(page.includes('GCash reference number'));
  });
});
