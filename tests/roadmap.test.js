import { group, test, eq, ok } from './harness.js';
import * as C from '../js/lib/course.js';
import { loadCurriculum } from '../js/lib/content.js';
import { ROADMAP, SECTIONS, topicsOf, topicStatus, levelProgress, topicLesson } from '../js/lib/roadmap.js';
import { TENSES } from '../js/lib/conjugate.js';
import { THEMES } from '../data/themes.js';
import { READINGS } from '../data/readings.js';
import { currentLevel } from '../js/features/roadmap.js';

const progressWith = (ids, unlocked = ['A1']) => {
  const p = C.emptyProgress();
  for (const id of ids) p.lessons[id] = { best: 5 };
  p.unlocked = unlocked;
  return p;
};

group('roadmap', () => {
  test('one roadmap per level, in order, each with goals and topics', () => {
    eq(ROADMAP.map(r => r.level).join(), C.LEVELS.join());
    for (const r of ROADMAP) {
      ok(r.name && r.goal, `${r.level}: name and goal`);
      ok(r.canDo.length >= 4, `${r.level}: can-do list`);
      for (const [id] of SECTIONS) ok(r[id].length >= 3, `${r.level}: ${id} has topics`);
      for (const t of topicsOf(r)) ok(t.t && t.l.length > 0, `${r.level}: ${t.t} names its lessons`);
    }
  });

  test('topics point at lessons of their own level, and links at real pages', async () => {
    const cur = await loadCurriculum();
    for (const r of ROADMAP) {
      for (const t of topicsOf(r)) for (const id of t.l) {
        const found = C.findLesson(cur, id);
        ok(found, `${r.level}: lesson ${id} exists`);
        eq(found?.level.id, r.level, `${id} is in ${r.level}`);
      }
      for (const id of r.tenses) ok(TENSES.some(t => t.id === id), `${r.level}: tense ${id}`);
      for (const id of r.themes) ok(THEMES.some(t => t.id === id && t.level === r.level), `${r.level}: theme ${id}`);
      for (const id of r.readings) ok(READINGS.some(x => x.id === id), `${r.level}: reading ${id}`);
    }
  });

  test('every written lesson is on the roadmap', async () => {
    const cur = await loadCurriculum();
    const covered = new Set(ROADMAP.flatMap(r => topicsOf(r).flatMap(t => t.l)));
    const missing = C.allLessons(cur).filter(x => x.level.status === 'full' && !covered.has(x.lesson.id)).map(x => x.lesson.id);
    eq(missing.join(', '), '', 'lessons with no roadmap topic');
  });

  test('topics tick off as their lessons are done', async () => {
    const cur = await loadCurriculum();
    const topic = { t: 'x', l: ['a1-u07-l1', 'a1-u07-l2'] };
    eq(topicStatus(cur, progressWith([]), topic), 'todo');
    eq(topicStatus(cur, progressWith(['a1-u07-l1']), topic), 'started');
    eq(topicStatus(cur, progressWith(['a1-u07-l1', 'a1-u07-l2']), topic), 'done');
    eq(topicLesson(cur, progressWith(['a1-u07-l1']), topic).lesson.id, 'a1-u07-l2', 'links to the lesson still to do');
    eq(topicStatus(cur, progressWith([]), { t: 'c', l: ['c2-u10-l1'] }), 'soon', 'units not written yet are coming soon');
    eq(topicStatus(cur, progressWith([]), { t: 'c', l: ['c2-u01-l1'] }), 'todo', 'written units of a partial level can be studied');
    eq(topicStatus(cur, progressWith([]), { t: 'c', l: ['c1-u10-l1'] }), 'todo', 'C1 lessons can be studied');
  });

  test('level progress counts only topics that can be studied', async () => {
    const cur = await loadCurriculum();
    const a1 = ROADMAP[0];
    const all = topicsOf(a1).flatMap(t => t.l);
    eq(levelProgress(cur, progressWith([]), a1).done, 0);
    const full = levelProgress(cur, progressWith(all), a1);
    eq(full.done, full.total);
    ok(levelProgress(cur, progressWith([]), ROADMAP[5]).total > 0, 'C2 topics with written lessons count');
  });

  test('opens at the level you are working on', async () => {
    const cur = await loadCurriculum();
    eq(currentLevel(cur, progressWith([])), 'A1');
    const a1 = C.levelOf(cur, 'A1').units.flatMap(u => u.lessons.map(l => l.id));
    eq(currentLevel(cur, progressWith(a1, ['A1', 'A2'])), 'A2');
  });
});
