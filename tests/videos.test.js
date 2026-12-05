import { group, test, eq, ok } from './harness.js';
import { VIDEOS, VIDEO_TOPICS } from '../data/videos.js';
import { TIPS } from '../data/clips.js';
import { THEMES } from '../data/themes.js';
import { buildFeed, ownClips, quizFrom, embedUrl, watchUrl } from '../js/lib/feed.js';
import * as C from '../js/lib/course.js';
import { loadCurriculum } from '../js/lib/content.js';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

group('videos feed', () => {
  test('every video has a valid id, a label, a channel, a topic and a level', () => {
    for (const v of VIDEOS) {
      ok(/^[\w-]{11}$/.test(v.id), `${v.id}: YouTube id`);
      ok(v.title && v.by, `${v.id}: title and channel`);
      ok(VIDEO_TOPICS[v.topic], `${v.id}: topic ${v.topic}`);
      ok(LEVELS.includes(v.level), `${v.id}: level`);
    }
    eq(new Set(VIDEOS.map(v => v.id)).size, VIDEOS.length, 'no video twice');
  });

  test('every tip has examples with English and links to a real lesson', async () => {
    const cur = await loadCurriculum();
    for (const t of TIPS) {
      ok(t.title && t.en && LEVELS.includes(t.level) && t.topic, `${t.title}: fields`);
      ok(t.examples.length >= 2, `${t.title}: examples`);
      for (const e of t.examples) ok(e.length === 2 && e[0] && e[1], `${t.title}: ${e[0]} has English`);
      if (t.lesson) ok(C.findLesson(cur, t.lesson), `${t.title}: lesson ${t.lesson}`);
    }
  });

  test('quizzes have three different answers, one of them right', () => {
    for (const theme of THEMES) for (const w of theme.words) {
      const q = quizFrom(theme, w);
      eq(q.options.length, 3, `${w[0]}`);
      eq(new Set(q.options).size, 3, `${w[0]}: different answers`);
      ok(q.options.includes(q.answer), `${w[0]}: the right answer is there`);
    }
  });

  test('the feed mixes videos with our clips, and has every video once', () => {
    const feed = buildFeed();
    eq(feed[0].kind, 'video');
    ok(feed[1].kind !== 'video', 'a clip after the first video');
    eq(feed.filter(s => s.kind === 'video').length, VIDEOS.length);
    eq(feed.length, VIDEOS.length + ownClips().length);
  });

  test('filters, and offline leaves the videos out', () => {
    ok(buildFeed({ filter: 'videos' }).every(s => s.kind === 'video'));
    ok(buildFeed({ filter: 'clips' }).every(s => s.kind !== 'video'));
    const off = buildFeed({ online: false });
    ok(off.length > 0 && off.every(s => s.kind !== 'video'));
    ok(buildFeed({ filter: 'videos', online: false }).length > 0, 'offline "Videos" still shows our clips');
  });

  test('videos play through YouTube’s privacy-enhanced player and link back to YouTube', () => {
    ok(embedUrl('K9X284fGfdM').startsWith('https://www.youtube-nocookie.com/embed/K9X284fGfdM?'));
    eq(watchUrl('K9X284fGfdM'), 'https://www.youtube.com/shorts/K9X284fGfdM');
  });
});
