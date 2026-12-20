import { group, test, eq, ok } from './harness.js';
import { STORIES, STORY_LEVELS } from '../data/stories.js';
import { STORY_WORDS } from '../data/story-words.js';
import * as S from '../js/lib/stories.js';
import * as I from '../js/lib/input.js';
import * as C from '../js/lib/course.js';
import { loadCurriculum } from '../js/lib/content.js';

group('stories: content', () => {
  test('stories at every level, more at the bottom', () => {
    const n = l => STORIES.filter(s => s.level === l).length;
    for (const l of STORY_LEVELS) ok(n(l) >= 2, `${l}: ${n(l)}`);
    ok(n('A1') >= 6 && n('A2') >= 6, 'six or more at A1 and A2');
  });
  test('unique ids that are safe in a link', () => {
    eq(new Set(STORIES.map(s => s.id)).size, STORIES.length);
    for (const s of STORIES) ok(/^[a-z0-9-]+$/.test(s.id), s.id);
  });
  for (const s of STORIES) {
    test(`${s.id}: fields, sentences with English, questions`, () => {
      ok(s.title && s.en && s.pic && STORY_LEVELS.includes(s.level), 'fields');
      ok(s.paras.length >= 3, 'paragraphs');
      if (s.pics) eq(s.pics.length, s.paras.length, 'one picture per paragraph');
      for (const [es, en] of S.sentencesOf(s)) ok(es.trim() && en.trim() && es !== en, `“${es}” has English`);
      eq(s.check.length, 3, 'three questions');
      for (const q of s.check) {
        eq(q.options.length, 3, q.q);
        eq(new Set(q.options).size, 3, q.q);
        ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 3, q.q);
      }
    });
    test(`${s.id}: length fits its level`, () => {
      const n = S.wordCount(s);
      const range = S.isEssay(s)
        ? { A2: [100, 300], B1: [150, 400], B2: [180, 520], C1: [220, 560], C2: [240, 600] }
        : { A1: [60, 160], A2: [100, 230], B1: [120, 300], B2: [180, 360], C1: [220, 420], C2: [240, 440] };
      ok(range[s.level], `${s.level} has a length range`);
      const [min, max] = range[s.level];
      ok(n >= min && n <= max, `${n} words`);
    });
  }
  test('A1 and A2: every word has a meaning when tapped', () => {
    const missing = [];
    for (const s of STORIES.filter(x => ['A1', 'A2'].includes(x.level))) {
      for (const [es] of S.sentencesOf(s)) for (const w of S.wordsIn(es)) if (!S.wordMeaning(s, w)) missing.push(`${s.id}: ${w}`);
    }
    eq([...new Set(missing)], []);
  });
  test('the story word list has lowercase keys and no unused words', () => {
    const used = new Set(STORIES.flatMap(s => S.sentencesOf(s).flatMap(([es]) => S.wordsIn(es).map(w => w.toLowerCase()))));
    eq(Object.keys(STORY_WORDS).filter(k => k !== k.toLowerCase() || !used.has(k)), []);
  });
  test('every story links to real course lessons at its own level', async () => {
    const cur = await loadCurriculum();
    for (const s of STORIES) {
      ok(s.lessons.length >= 1, s.id);
      for (const id of s.lessons) {
        const f = C.findLesson(cur, id);
        ok(f, `${s.id}: ${id}`);
        eq(f.level.id, s.level, `${s.id}: ${id} level`);
      }
    }
  });
  test('essays: at least six at every level from A2 to C2; stories have no kind', () => {
    const essays = STORIES.filter(S.isEssay);
    for (const l of ['A2', 'B1', 'B2', 'C1', 'C2']) ok(essays.filter(s => s.level === l).length >= 6, l);
    ok(STORIES.filter(s => !S.isEssay(s)).every(s => s.kind === undefined), 'stories have no kind');
    eq(S.nextStory('aprender-un-idioma-de-adulto').id, 'amigas-a-distancia');
  });
  test('answers are not always in the same position', () => {
    ok(new Set(STORIES.flatMap(s => s.check.map(q => q.answer))).size === 3);
  });
});

group('stories: helpers', () => {
  const s = S.findStory('hola-soy-ana');
  test('wordMeaning: own words, common words, dictionary forms, case-insensitive', () => {
    eq(S.wordMeaning(s, 'Guadalajara'), STORY_WORDS.guadalajara);
    ok(S.wordMeaning(s, 'Y'));
    ok(S.wordMeaning(s, 'vivo'));
    eq(S.wordMeaning(s, 'xyzzy'), null);
  });
  test('minutesFor is at least 1 and grows with length', () => {
    ok(S.minutesFor(s) >= 1);
    ok(S.minutesFor(S.findStory('el-traductor')) > S.minutesFor(s));
  });
  test('storiesForLesson: exact lesson first, then the same unit', () => {
    eq(S.storiesForLesson('a1-u04-l1')[0].id, 'donde-esta-misi');
    ok(S.storiesForLesson('a1-u04-l3').some(x => x.id === 'donde-esta-misi'), 'same unit');
    eq(S.storiesForLesson('a1-u03-l1'), []);
  });
  test('recommend: unread at your level, then a step up', () => {
    const r = S.recommend('A1', {}, 3);
    eq(r.map(x => x.level), ['A1', 'A1', 'A2']);
    const allA1 = S.storiesAt('A1').map(x => x.id);
    const r2 = S.recommend('A1', { done: allA1 }, 3);
    ok(r2.every(x => x.level !== 'A1' || x.kind === 'reading'), 'read stories are left out');
    ok(r2.some(x => x.kind === 'reading'), 'reading passages fill in');
    eq(S.recommend('C2', { done: S.STORIES.map(x => x.id), readDone: ['elogio-lentitud', 'la-nostalgia'] }), []);
    eq(S.recommend('nonsense').length, 3, 'unknown level falls back to A1');
  });
  test('nextStory: next unread at the same level', () => {
    eq(S.nextStory('hola-soy-ana').id, 'donde-esta-misi');
    eq(S.nextStory('hola-soy-ana', ['donde-esta-misi']).id, 'un-dia-de-carlos');
    eq(S.nextStory('nope'), null);
  });
});

group('input time', () => {
  test('addSeconds adds per kind and ignores junk', () => {
    let log = I.addSeconds({}, '2026-01-01', 'read', 90);
    log = I.addSeconds(log, '2026-01-01', 'listen', 30);
    eq(log['2026-01-01'], { read: 90, listen: 30, watch: 0 });
    eq(I.addSeconds(log, '2026-01-01', 'sleep', 10), log);
    eq(I.addSeconds(log, '2026-01-01', 'read', -5), log);
    eq(I.dayMinutes(log, '2026-01-01'), 2);
  });
  test('a day is capped at 8 hours', () => {
    const log = I.addSeconds({}, '2026-01-01', 'watch', 10 * 3600);
    eq(I.totalSeconds(log), 8 * 3600);
  });
  test('goalStreak counts days meeting the goal; today can still be pending', () => {
    let log = {};
    for (const d of ['2026-01-01', '2026-01-02', '2026-01-03']) log = I.addSeconds(log, d, 'read', 15 * 60);
    log = I.addSeconds(log, '2026-01-04', 'read', 5 * 60);
    eq(I.goalStreak(log, '2026-01-04', 15), { current: 3, best: 3 });
    eq(I.goalStreak(log, '2026-01-05', 15), { current: 0, best: 3 });
    eq(I.goalStreak(log, '2026-01-04', 5), { current: 4, best: 4 });
  });
  test('milestone: next target and progress', () => {
    eq(I.milestone(0), { hours: 0, prev: 0, next: 1, pct: 0 });
    const m = I.milestone(7.5 * 3600);
    eq([m.prev, m.next, m.pct], [5, 10, 50]);
    eq(I.milestone(2000 * 3600).next, null);
  });
  test('series and fmtHours', () => {
    const log = I.addSeconds({}, '2026-01-07', 'read', 600);
    const s = I.series(log, '2026-01-07', 7);
    eq(s.length, 7);
    eq(s[6], { date: '2026-01-07', minutes: 10 });
    eq(s[0].date, '2026-01-01');
    eq(I.fmtHours(59), '0 min');
    eq(I.fmtHours(3600 + 120), '1 h 2 min');
    eq(I.fmtHours(7200), '2 h');
  });
});
