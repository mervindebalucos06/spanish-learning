// The Videos feed (#/videos): YouTube Shorts mixed with the site's own clips (a word, a tip or a quick quiz).
// Slides: { kind: 'video', video } | { kind: 'word', word } | { kind: 'tip', tip } | { kind: 'quiz', theme, q }

import { VIDEOS } from '../../data/videos.js';
import { TIPS } from '../../data/clips.js';
import { WORDS } from '../../data/word-of-day.js';
import { THEMES } from '../../data/themes.js';
import { shortGloss } from './quiz.js';

export const FILTERS = [['all', 'All'], ['videos', 'Videos'], ['clips', 'Words & tips']];

function shuffled(arr, rand) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// A "what does it mean?" question with three answers, from a vocabulary theme.
export function quizFrom(theme, word, rand = Math.random) {
  const [es, en] = word;
  const correct = shortGloss(en);
  const others = shuffled(theme.words.filter(w => w[0] !== es && shortGloss(w[1]) !== correct), rand).slice(0, 2).map(w => shortGloss(w[1]));
  return { kind: 'choice', prompt: es, answer: correct, options: shuffled([correct, ...others], rand) };
}

// The site's own clips, mixed: words, tips and quizzes in turn.
export function ownClips(rand = Math.random) {
  const words = shuffled(WORDS, rand).map(word => ({ kind: 'word', word }));
  const tips = shuffled(TIPS, rand).map(tip => ({ kind: 'tip', tip }));
  const quizzes = shuffled(THEMES.flatMap(theme => theme.words.map(w => [theme, w])), rand).slice(0, 40)
    .map(([theme, w]) => ({ kind: 'quiz', theme, q: quizFrom(theme, w, rand) }));
  const out = [];
  for (let i = 0; out.length < words.length + tips.length + quizzes.length; i++) {
    for (const list of [words, quizzes, tips]) if (list[i]) out.push(list[i]);
  }
  return out;
}

// The whole feed. Offline, the YouTube videos are left out.
export function buildFeed({ filter = 'all', online = true } = {}, rand = Math.random) {
  const videos = online && filter !== 'clips' ? shuffled(VIDEOS, rand).map(video => ({ kind: 'video', video })) : [];
  const own = filter !== 'videos' || !online ? ownClips(rand) : [];
  if (!videos.length) return own;
  if (!own.length) return videos;
  // One video, then one of our clips, then a video…; whatever is left goes at the end.
  const out = [];
  for (let i = 0; i < Math.max(videos.length, own.length); i++) {
    if (videos[i]) out.push(videos[i]);
    if (own[i]) out.push(own[i]);
  }
  return out;
}

export const embedUrl = id =>
  `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&playsinline=1&rel=0&loop=1&playlist=${encodeURIComponent(id)}`;
export const watchUrl = id => `https://www.youtube.com/shorts/${encodeURIComponent(id)}`;
