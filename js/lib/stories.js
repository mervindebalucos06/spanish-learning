// Graded stories (data/stories.js): word meanings, links to the course, and picks "just above your level".
import { STORIES, STORY_LEVELS } from '../../data/stories.js';
import { STORY_WORDS } from '../../data/story-words.js';
import { COMMON } from '../../data/common-words.js';
import { READINGS } from '../../data/readings.js';
import { lookup } from './dictionary.js';

export { STORIES, STORY_LEVELS };
export const WORD_RE = /[\p{L}]+/gu;

export const findStory = id => STORIES.find(s => s.id === id) || null;
export const storiesAt = level => STORIES.filter(s => s.level === level);
export const isEssay = s => s.kind === 'essay';
export const sentencesOf = s => s.paras.flat();
export const wordsIn = text => text.match(WORD_RE) || [];
export const wordCount = s => sentencesOf(s).reduce((n, [es]) => n + wordsIn(es).length, 0);
// Reading time at a learner's pace: slower at the lower levels.
const WPM = { A1: 50, A2: 70, B1: 90, B2: 110, C1: 130, C2: 140 };
export const minutesFor = s => Math.max(1, Math.round(wordCount(s) / (WPM[s.level] || 90)));

const bare = es => es.toLowerCase().replace(/^(el|la|los|las|un|una|unos|unas) /, '');

// What a word means: the story's own gloss, then the story word list, the common words, the site's dictionary.
export function wordMeaning(story, word) {
  const w = word.toLowerCase();
  const own = story?.gloss?.[w] ?? STORY_WORDS[w] ?? COMMON[w];
  if (own) return own;
  const found = lookup(w).whole;
  if (!found) return null;
  const entry = found.entries.find(e => bare(e.es) === w);
  if (entry) return entry.en;
  const f = found.forms[0];
  if (f) return `${f.en} (${f.inf}) · ${f.tense.toLowerCase()}, ${f.person}`;
  return null;
}

// Stories that use a lesson's words: those listing the lesson first, then others from its unit.
export function storiesForLesson(lessonId) {
  const unit = lessonId.slice(0, 6);
  const exact = STORIES.filter(s => s.lessons.includes(lessonId));
  const near = STORIES.filter(s => !exact.includes(s) && s.lessons.some(l => l.startsWith(unit)));
  return [...exact, ...near];
}

const nextLevelOf = level => STORY_LEVELS[STORY_LEVELS.indexOf(level) + 1] || null;
const readingLevel = r => r.level.replace('+', '');

/**
 * Picks to read next, "just above your level" (i+1): unread stories at your level first,
 * then one from the level above for a stretch, then the reading passages at your level.
 * done: ids of stories read; readDone: ids of reading passages done.
 */
export function recommend(level, { done = [], readDone = [] } = {}, n = 3) {
  const lvl = STORY_LEVELS.includes(level) ? level : 'A1';
  const up = nextLevelOf(lvl);
  const story = (s, why) => ({ kind: 'story', id: s.id, title: s.title, en: s.en, pic: s.pic, level: s.level, href: `#/stories/${s.id}`, why });
  const here = storiesAt(lvl).filter(s => !done.includes(s.id)).map(s => story(s, 'At your level'));
  const stretch = up ? storiesAt(up).filter(s => !done.includes(s.id)).map(s => story(s, 'A small step up')) : [];
  const passages = READINGS.filter(r => readingLevel(r) === lvl && !readDone.includes(r.id))
    .map(r => ({ kind: 'reading', id: r.id, title: r.title, pic: '¶', level: r.level, href: `#/reading/${r.id}`, why: 'Reading passage' }));
  // Two at your level, then a stretch, then the rest.
  const out = [...here.slice(0, 2), ...stretch.slice(0, 1), ...here.slice(2), ...passages, ...stretch.slice(1)];
  return out.slice(0, n);
}

// The story to listen to after this one: the next unread at the same level, else the next in the list.
export function nextStory(id, done = []) {
  const s = findStory(id);
  if (!s) return null;
  const i = STORIES.indexOf(s);
  const after = [...STORIES.slice(i + 1), ...STORIES.slice(0, i)];
  return after.find(x => x.level === s.level && isEssay(x) === isEssay(s) && !done.includes(x.id))
    || after.find(x => x.level === s.level && !done.includes(x.id)) || STORIES[i + 1] || null;
}
