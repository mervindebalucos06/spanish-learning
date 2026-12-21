// Progress through the roadmap (data/roadmap.js), worked out from course progress.
import { ROADMAP, SECTIONS } from '../../data/roadmap.js';
import { lessonDone, findLesson, unitReady } from './course.js';

export { ROADMAP, SECTIONS };

export const roadmapFor = level => ROADMAP.find(r => r.level === level) || null;
export const topicsOf = r => SECTIONS.flatMap(([id]) => r[id]);

// 'soon' (lessons not written yet), 'done', 'started' or 'todo'.
export function topicStatus(cur, p, topic) {
  const lessons = topic.l.map(id => findLesson(cur, id));
  if (lessons.some(f => !f || !unitReady(f.level, f.unit))) return 'soon';
  const done = topic.l.filter(id => lessonDone(p, id)).length;
  return done === topic.l.length ? 'done' : done ? 'started' : 'todo';
}

// Topics done out of the topics that can be studied now.
export function levelProgress(cur, p, r) {
  const statuses = topicsOf(r).map(t => topicStatus(cur, p, t));
  const open = statuses.filter(s => s !== 'soon');
  return { done: open.filter(s => s === 'done').length, total: open.length, all: statuses.length };
}

// The first lesson of a topic not done yet (or its first lesson).
export function topicLesson(cur, p, topic) {
  const id = topic.l.find(x => !lessonDone(p, x)) || topic.l[0];
  return findLesson(cur, id);
}
