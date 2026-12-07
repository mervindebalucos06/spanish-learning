import { group, test, eq, ok } from './harness.js';
import { buildChallenge, challengeNumber, challengeStreak, shareText, LENGTH, LAUNCH } from '../js/lib/challenge.js';
import { weekStart, weekPoints, dayPoints, cleanName, MAX_WEEK_POINTS } from '../js/lib/points.js';
import { addDays } from '../js/lib/dates.js';

const isNode = typeof process !== 'undefined' && !!process.versions?.node;

group('daily challenge', () => {
  test('the same questions for everyone on a date, different the next day', () => {
    const a = buildChallenge('2026-12-07'), b = buildChallenge('2026-12-07'), c = buildChallenge('2026-12-08');
    eq(a, b);
    ok(JSON.stringify(a) !== JSON.stringify(c));
    eq(a.length, LENGTH);
  });
  test('every question has 4 different options and one right answer, for a whole year', () => {
    for (let i = 0; i < 365; i++) {
      for (const q of buildChallenge(addDays(LAUNCH, i))) {
        eq(q.options.length, 4, q.prompt);
        eq(new Set(q.options).size, 4, `options differ: ${q.prompt}`);
        ok(q.answer >= 0 && q.answer < 4 && q.options[q.answer], q.prompt);
        ok(q.prompt && q.es, 'prompt and Spanish');
      }
    }
  });
  test('numbering, streak and share text', () => {
    eq(challengeNumber(LAUNCH), 1);
    eq(challengeNumber(addDays(LAUNCH, 9)), 10);
    const rec = { '2026-12-08': [true], '2026-12-09': [false], '2026-12-10': [true] };
    eq(challengeStreak(rec, '2026-12-10'), 3);
    eq(challengeStreak(rec, '2026-12-11'), 3, 'still alive before today’s');
    eq(challengeStreak(rec, '2026-12-12'), 0);
    const t = shareText('2026-12-08', [true, true, false, true, true], 3, 'https://x/#/challenge');
    ok(t.startsWith('Hablalia #2 🇪🇸 4/5'));
    ok(t.includes('🟩🟩🟥🟩🟩') && t.includes('3 days in a row') && t.endsWith('https://x/#/challenge'));
  });
});

group('leaderboard points', () => {
  test('weeks start on Monday', () => {
    eq(weekStart('2026-12-07'), '2026-12-07'); // a Monday
    eq(weekStart('2026-12-13'), '2026-12-07'); // Sunday
    eq(weekStart('2026-12-14'), '2026-12-14');
    eq(weekStart('2027-01-01'), '2026-12-28');
  });
  test('points from practice, only this week, with a cap', () => {
    eq(dayPoints({ reviews: 5, verbs: { present: { c: 2, a: 1, w: 1 } }, lessons: 1, quizzes: 1, stories: 1 }, { read: 125, watch: 60 }, [true, false, true]), 5 + 4 + 10 + 6 + 3 + 4);
    eq(dayPoints(), 0);
    const data = { activity: { '2026-12-06': { reviews: 50 }, '2026-12-08': { reviews: 7 } }, input: {}, challenge: {} };
    eq(weekPoints(data, '2026-12-07'), 7, 'Sunday before belongs to last week');
    eq(weekPoints({ activity: { '2026-12-08': { reviews: 99999 } } }, '2026-12-07'), MAX_WEEK_POINTS);
  });
  test('display names are tidied', () => {
    eq(cleanName('  Ana   María <script> '), 'Ana María script');
    eq(cleanName('x'.repeat(40)).length, 30);
    eq(cleanName('🙂'), '');
  });
  test('the server setup keeps names and invites safe', async () => {
    if (!isNode) return;
    const { readFile } = await import('node:fs/promises');
    const lb = await readFile(new URL('../supabase/leaderboard.sql', import.meta.url), 'utf8');
    ok(lb.includes(`least(coalesce(p_points, 0), ${MAX_WEEK_POINTS})`), 'MAX_WEEK_POINTS must match leaderboard.sql');
    ok(lb.includes('revoke all on public.leaderboard from anon, authenticated'), 'no direct table access');
    ok(/case when public\.is_admin\(\) then r\.user_id end/.test(lb), 'account ids only for admins');
    const inv = await readFile(new URL('../supabase/invites.sql', import.meta.url), 'utf8');
    ok(inv.includes('revoke execute on function public.add_free_days(uuid, int) from public, anon, authenticated'), 'learners can’t give themselves days');
    ok(inv.includes('invitee    uuid primary key'), 'an account uses one invite only');
    ok(inv.includes("raise exception 'That''s your own invite link"), 'no inviting yourself');
    ok(!/to anon/.test(inv) && !/to anon/.test(lb), 'nothing open to visitors without an account');
  });
});
