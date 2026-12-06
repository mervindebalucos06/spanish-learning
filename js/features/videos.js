// Videos (#/videos): a full-screen feed you swipe up through, like TikTok.
// YouTube Shorts about Spanish (played in YouTube's own player) mixed with the site's own clips:
// a word with audio, a grammar or culture tip, or a quick "what does it mean?" quiz.
// Only the slide on screen has a player, so nothing plays in the background.
import { h } from '../ui/dom.js';
import * as store from '../store.js';
import { speak, stopSpeaking } from '../ui/speech.js';
import { buildFeed, embedUrl, watchUrl, FILTERS } from '../lib/feed.js';
import { VIDEO_TOPICS } from '../../data/videos.js';
import { fromTheme } from '../lib/mistakes.js';
import { inputTimer } from '../ui/input-timer.js';

export function mount(root, params) {
  const filter = FILTERS.some(f => f[0] === params[0]) ? params[0] : 'all';
  const online = navigator.onLine !== false;
  let sound = true;
  let started = false;
  let active = null;

  const feed = h('div', { class: 'feed', tabindex: '0', 'aria-label': 'Spanish videos. Scroll or swipe up for the next one.' });
  const slides = buildFeed({ filter, online });

  const soundBtn = h('button', { type: 'button', class: 'feed-btn', 'aria-pressed': 'true', title: 'Read our clips aloud' }, '🔊');
  soundBtn.addEventListener('click', () => {
    sound = !sound;
    soundBtn.textContent = sound ? '🔊' : '🔇';
    soundBtn.setAttribute('aria-pressed', String(sound));
    if (!sound) stopSpeaking(); else if (active) active.enter?.();
  });
  const top = h('div', { class: 'feed-top' },
    h('nav', { class: 'feed-filters', 'aria-label': 'Show' },
      FILTERS.map(([id, label]) => h('a', { href: `#/videos/${id}`, class: id === filter ? 'active' : '', 'aria-current': id === filter ? 'page' : null }, label))),
    soundBtn);

  const go = dir => {
    const i = Math.round(feed.scrollTop / feed.clientHeight) + dir;
    feed.scrollTo({ top: Math.max(0, i) * feed.clientHeight, behavior: 'smooth' });
  };
  const side = h('div', { class: 'feed-side' },
    h('button', { type: 'button', class: 'feed-btn', 'aria-label': 'Previous', onclick: () => go(-1) }, '▲'),
    h('button', { type: 'button', class: 'feed-btn', 'aria-label': 'Next', onclick: () => go(1) }, '▼'));

  const start = () => { started = true; go(1); };
  const items = [introSlide(start, online, filter), ...slides.map(s => makeSlide(s, () => sound && started)), endSlide()];
  feed.append(...items.map(x => x.el));
  root.append(h('div', { class: 'feed-wrap' }, feed, top, side));

  const observer = new IntersectionObserver(entries => {
    for (const e of entries) {
      const item = items.find(x => x.el === e.target);
      if (!item) continue;
      if (e.isIntersecting && e.intersectionRatio >= 0.6) {
        if (active && active !== item) active.leave?.();
        active = item;
        if (item !== items[0]) started = true;
        item.enter?.();
      } else if (active === item && e.intersectionRatio < 0.4) {
        item.leave?.();
        active = null;
      }
    }
  }, { root: feed, threshold: [0, 0.4, 0.6, 1] });
  items.forEach(x => observer.observe(x.el));

  const onKey = e => {
    if (e.target.closest?.('input, textarea, select')) return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); go(-1); }
  };
  document.addEventListener('keydown', onKey);
  // Time in the feed counts as watching; a looping video with no swipes for 4 minutes stops counting.
  const timer = inputTimer('watch', { idle: 240 });
  timer.start();
  document.body.classList.add('feed-open');
  feed.focus({ preventScroll: true });

  return () => {
    observer.disconnect();
    active?.leave?.();
    stopSpeaking();
    document.removeEventListener('keydown', onKey);
    document.body.classList.remove('feed-open');
    timer.pause();
  };
}

// ---------------------------------------------------------------------------

function introSlide(start, online, filter) {
  return {
    el: h('section', { class: 'feed-slide feed-card' },
      h('div', { class: 'feed-body' },
        h('div', { class: 'feed-emoji', 'aria-hidden': 'true' }, '▶'),
        h('h1', {}, 'Spanish videos'),
        h('p', {}, filter === 'clips' ? 'Words, tips and quick quizzes, one screen at a time.' : 'Short videos by Spanish teachers and native speakers, mixed with words, tips and quick quizzes.'),
        !online && h('p', { class: 'feed-note' }, 'You are offline, so only our own clips are shown. Videos come back when you are online.'),
        h('button', { type: 'button', class: 'btn primary', onclick: start }, 'Start ▶'),
        h('p', { class: 'feed-hint' }, 'Swipe up, scroll, or use the ▼ button and arrow keys.'))),
  };
}

function endSlide() {
  return {
    el: h('section', { class: 'feed-slide feed-card' },
      h('div', { class: 'feed-body' },
        h('div', { class: 'feed-emoji', 'aria-hidden': 'true' }, '🎉'),
        h('h2', {}, 'You’ve seen them all!'),
        h('p', {}, 'Shuffle the feed for a new order, or practise what you learned.'),
        h('div', { class: 'feed-actions' },
          h('button', { type: 'button', class: 'btn primary', onclick: () => location.reload() }, 'Shuffle again'),
          h('a', { class: 'btn', href: '#/mistakes' }, 'My mistakes')))),
  };
}

function makeSlide(s, canSpeak) {
  if (s.kind === 'video') return videoSlide(s.video);
  if (s.kind === 'word') return wordSlide(s.word, canSpeak);
  if (s.kind === 'tip') return tipSlide(s.tip, canSpeak);
  return quizSlide(s.theme, s.q, canSpeak);
}

// Reads lines one after another, stopping if the slide is left.
function reader(lines, canSpeak) {
  let token = 0;
  return {
    async enter() {
      const mine = ++token;
      if (!canSpeak()) return;
      for (const line of lines) {
        if (mine !== token) return;
        await speak(line);
      }
    },
    leave() { token++; stopSpeaking(); },
  };
}

const chip = text => h('span', { class: 'feed-chip' }, text);
const listen = text => h('button', { type: 'button', class: 'btn small', onclick: () => speak(text) }, '🔊 Listen');

function videoSlide(v) {
  const frame = h('div', { class: 'feed-frame' });
  const placeholder = () => h('div', { class: 'feed-loading' }, h('span', {}, '▶'), h('span', {}, v.title));
  frame.append(placeholder());
  const el = h('section', { class: 'feed-slide feed-video' },
    frame,
    h('div', { class: 'feed-info' },
      h('div', { class: 'feed-chips' }, chip(VIDEO_TOPICS[v.topic] || v.topic), chip(v.level)),
      h('strong', {}, v.title),
      h('a', { href: watchUrl(v.id), target: '_blank', rel: 'noopener' }, `${v.by} · YouTube ↗`)));
  return {
    el,
    enter() {
      if (frame.querySelector('iframe')) return;
      frame.replaceChildren(h('iframe', {
        src: embedUrl(v.id), title: `${v.title} by ${v.by}`, loading: 'eager',
        allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen', allowfullscreen: true,
        referrerpolicy: 'strict-origin-when-cross-origin',
      }));
    },
    // Removing the player is what stops it.
    leave() { frame.replaceChildren(placeholder()); },
  };
}

function wordSlide(w, canSpeak) {
  const [ex, exEn] = w.examples[0] || [];
  const add = h('button', { type: 'button', class: 'btn small' }, '+ Flashcards');
  const have = () => store.getCards().some(c => c.es.toLowerCase() === w.es.toLowerCase());
  const mark = () => { add.disabled = true; add.textContent = '✓ In your cards'; };
  if (have()) mark();
  add.addEventListener('click', () => { store.addCardsIfMissing([{ es: w.es, en: w.en, example: ex || '', tag: 'videos', deck: 'general' }]); mark(); });
  return {
    el: h('section', { class: 'feed-slide feed-card word' },
      h('div', { class: 'feed-body' },
        h('div', { class: 'feed-chips' }, chip('Word'), chip(w.level)),
        h('div', { class: 'feed-big', lang: 'es' }, w.es),
        h('div', { class: 'feed-syl', lang: 'es' }, w.syl),
        h('div', { class: 'feed-en' }, w.en),
        ex && h('div', { class: 'feed-example' }, h('div', { lang: 'es' }, ex), h('div', { class: 'feed-muted' }, exEn)),
        w.tip && h('p', { class: 'feed-muted small' }, '💡 ', w.tip),
        h('div', { class: 'feed-actions' }, listen(ex ? `${w.es}. ${ex}` : w.es), add, h('a', { class: 'btn small', href: '#/word' }, 'Word of the Day')))),
    ...reader([w.es, ex].filter(Boolean), canSpeak),
  };
}

function tipSlide(t, canSpeak) {
  const lessonHref = t.lesson ? `#/course/${t.lesson.slice(0, 2)}/${t.lesson}` : null;
  return {
    el: h('section', { class: 'feed-slide feed-card tip' },
      h('div', { class: 'feed-body' },
        h('div', { class: 'feed-chips' }, chip(t.topic), chip(t.level)),
        h('h2', { class: 'feed-title', lang: 'es' }, t.title),
        h('p', { class: 'feed-en' }, t.en),
        h('ul', { class: 'feed-examples' }, t.examples.map(([es, en]) => h('li', {}, h('div', { lang: 'es' }, es), h('div', { class: 'feed-muted' }, en)))),
        h('div', { class: 'feed-actions' },
          listen(t.examples.map(e => e[0]).join(' ')),
          lessonHref && h('a', { class: 'btn small', href: lessonHref }, 'Go to the lesson →')))),
    ...reader(t.examples.map(e => e[0]), canSpeak),
  };
}

function quizSlide(theme, q, canSpeak) {
  const result = h('p', { class: 'feed-result', role: 'status' });
  let answered = false;
  const buttons = q.options.map(opt => h('button', { type: 'button', class: 'btn feed-option' }, opt));
  buttons.forEach((b, k) => b.addEventListener('click', () => {
    if (answered) return;
    answered = true;
    const right = q.options[k] === q.answer;
    buttons.forEach((x, j) => { x.disabled = true; if (q.options[j] === q.answer) x.classList.add('ok'); });
    if (!right) b.classList.add('bad');
    result.textContent = right ? '✓ ¡Correcto!' : `✗ It means “${q.answer}”. Saved to My mistakes.`;
    store.logResults([[fromTheme(theme, q), right]]);
  }));
  return {
    el: h('section', { class: 'feed-slide feed-card quiz' },
      h('div', { class: 'feed-body' },
        h('div', { class: 'feed-chips' }, chip('Quick quiz'), chip(theme.level), chip(`${theme.icon} ${theme.name}`)),
        h('p', { class: 'feed-muted' }, '¿Qué significa…?'),
        h('div', { class: 'feed-big', lang: 'es' }, q.prompt),
        h('div', { class: 'feed-options' }, buttons),
        result)),
    ...reader([q.prompt], canSpeak),
  };
}
