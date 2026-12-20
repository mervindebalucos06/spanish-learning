// Graded stories (#/stories): comprehensible input, read or listened to, A1 to C2.
// Each story:
//   id, level, title, en (the title in English), pic (an emoji)
//   lessons  course lessons whose words and grammar the story uses (the lesson pages link back to it)
//   pics     optional, one emoji per paragraph (A1 and A2) to help with meaning
//   gloss    meanings for words the site's dictionary doesn't know (enforced by tests)
//   paras    paragraphs, each a list of [Spanish sentence, English translation]
//   kind     optional: 'essay' for the essays (data/essays.js); stories leave it out
//   check    an optional "did you get it?": three questions with three options; answer is an index
// Words repeat on purpose: meeting the same words again in context is what makes input stick.

import { STORIES_A } from './stories-a.js';
import { STORIES_B } from './stories-b.js';
import { ESSAYS } from './essays.js';

export const STORY_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const STORIES = [...STORIES_A, ...STORIES_B, ...ESSAYS];
