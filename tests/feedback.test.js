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
