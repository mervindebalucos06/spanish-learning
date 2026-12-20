// Stories (#/stories, #/stories/<level>, #/stories/<id>, #/stories/<id>/listen): comprehensible input.
// Short graded stories to read or listen to. Tap a word for its meaning and the sentence in English;
// press play to hear it read with the sentence highlighted. Listen mode hides the text and plays
// one story after another. Time spent here counts towards the daily input goal.
import { h, emptyState, segmented } from '../ui/dom.js';
import * as store from '../store.js';
import { speak, stopSpeaking, ttsSupported } from '../ui/speech.js';
import { inputTimer } from '../ui/input-timer.js';
import { today } from '../lib/dates.js';
import * as I from '../lib/input.js';
import { loadCurriculum } from '../lib/content.js';
import * as C from '../lib/course.js';
import { STORIES, STORY_LEVELS, findStory, storiesAt, isEssay, sentencesOf, minutesFor, wordMeaning, recommend, nextStory, WORD_RE } from '../lib/stories.js';

import { isLimited } from '../access.js';
import { storyIsFree, FREE_LIMITS } from '../lib/access.js';
import { upgradeCard, lockLabel } from '../ui/upgrade.js';

const RATES = { slow: 0.7, normal: 0.95 };
const doneIds = () => Object.keys(store.getRecord('stories'));
const readDoneIds = () => Object.keys(store.getRecord('reading'));

export function mount(root, params) {
  const story = params[0] && findStory(params[0]);
  if (story) return storyView(root, story, params[1] === 'listen');
  const level = STORY_LEVELS.find(l => l.toLowerCase() === (params[0] || '').toLowerCase()) || 'all';
  if (params[0] && level === 'all') {
    root.append(emptyState('Story not found', null, h('a', { class: 'btn', href: '#/stories' }, 'All stories')));
    return null;
  }
  return indexView(root, level);
}

// ---------------------------------------------------------------------------
// Index

function indexView(root, level) {
  const done = doneIds();
  const grid = h('div');
  let kind = 'all';
  const ofKind = s => kind === 'all' || (kind === 'essay') === isEssay(s);
  const draw = f => {
    level = f;
    const sections = STORY_LEVELS.filter(l => f === 'all' || l === f)
      .map(l => [l, storiesAt(l).filter(ofKind)]).filter(([, list]) => list.length)
      .map(([l, list]) => h('section', { style: 'margin-top:1.25rem' },
        h('h2', { class: 'small muted', style: 'text-transform:uppercase;letter-spacing:.08em' }, `Level ${l}`),
        h('div', { class: 'story-grid' }, list.map(s => storyTile(s, done.includes(s.id))))));
    grid.replaceChildren(...(sections.length ? sections
      : [h('p', { class: 'muted', style: 'margin-top:1.25rem' }, 'No essays at this level yet. Essays start at B1.')]));
  };
  draw(level);

  const recs = h('div', { class: 'card', style: 'margin-top:1rem' }, h('h2', {}, 'Just right for you'), h('p', { class: 'muted small' }, 'Loading…'));
  learnerLevel().then(lvl => recs.replaceChildren(...recommendations(lvl)));

  root.append(
    h('div', { class: 'page-head' },
      h('h1', {}, 'Stories'),
      h('p', {}, 'Short stories and essays you can understand. Reading and listening to lots of Spanish you mostly follow is how a language sinks in, so don’t worry about every word: tap one if you need it.')),
    inputCard(),
    recs,
    h('div', { class: 'card row spread', style: 'margin-top:1rem' },
      h('div', {},
        h('h2', { style: 'margin:0' }, '🎧 Listen mode'),
        h('div', { class: 'small muted' }, 'Stories read aloud one after another, text hidden. For the bus, the gym or cooking.')),
      h('button', { class: 'btn primary', type: 'button', onclick: () => startListening() }, 'Start listening')),
    h('div', { style: 'margin-top:1.25rem' },
      segmented('Type', [['all', 'All'], ['story', 'Stories'], ['essay', 'Essays']], kind, k => { kind = k; draw(level); })),
    h('div', { style: 'margin-top:.6rem' },
      segmented('Level', [['all', 'All'], ...STORY_LEVELS.map(l => [l, l])], level, f => {
        history.replaceState(null, '', f === 'all' ? '#/stories' : `#/stories/${f.toLowerCase()}`);
        draw(f);
      })),
    grid);

  // Live update of today's minutes when time is logged elsewhere on the page.
  return null;
}

function storyTile(s, done) {
  return h('a', { class: `story-tile${done ? ' done' : ''}`, href: `#/stories/${s.id}` },
    h('span', { class: 'story-pic', 'aria-hidden': 'true' }, s.pic),
    h('span', { class: 'story-meta' },
      h('strong', { lang: 'es' }, s.title),
      h('span', { class: 'small muted' }, s.en),
      h('span', { class: 'story-chips' },
        h('span', { class: 'chip' }, s.level),
        isEssay(s) && h('span', { class: 'chip' }, 'Essay'),
        h('span', { class: 'chip' }, `${minutesFor(s)} min`),
        done && h('span', { class: 'chip primary' }, '✓ Read'),
        isLimited() && !storyIsFree(s.level) && lockLabel())));
}

// The level you're working on in the course (falls back to A1). On the free plan, at most
// the highest free story level, so the picks and Listen mode open free stories.
async function learnerLevel() {
  let level;
  try {
    const cur = await loadCurriculum();
    const p = store.getCourse();
    level = C.nextLesson(cur, p)?.level.id || C.highestUnlocked(p);
  } catch { level = 'A1'; }
  return isLimited() && !storyIsFree(level) ? FREE_LIMITS.storyLevels.at(-1) : level;
}

// Progress-page card: stories picked for your level.
export function storiesCard() {
  const card = h('div', { class: 'card', style: 'margin-top:1rem' }, h('h2', {}, 'Just right for you'), h('p', { class: 'muted small' }, 'Loading…'));
  learnerLevel().then(lvl => card.replaceChildren(...recommendations(lvl),
    h('div', { class: 'btn-row', style: 'margin-top:.75rem' },
      h('a', { class: 'btn', href: '#/stories' }, 'All stories →'),
      h('button', { class: 'btn ghost', type: 'button', onclick: () => startListening() }, '🎧 Listen mode'))));
  return card;
}

function recommendations(level) {
  const picks = recommend(level, { done: doneIds(), readDone: readDoneIds() });
  return [
    h('div', { class: 'row spread' },
      h('h2', { style: 'margin:0' }, 'Just right for you'),
      h('span', { class: 'chip primary' }, `Your level: ${level}`)),
    h('p', { class: 'small muted', style: 'margin:.25rem 0 .75rem' }, 'Mostly at your level, with a small step up now and then: easy enough to follow, with a few new words.'),
    picks.length
      ? h('ul', { class: 'lesson-list' }, picks.map(x => h('li', {},
        h('a', { class: 'lesson-link', href: x.href },
          h('span', { class: 'lesson-dot', 'aria-hidden': 'true' }, x.pic),
          h('span', { class: 'list-main' }, h('span', { class: 'es', lang: 'es' }, x.title), h('span', { class: 'en' }, x.why)),
          h('span', { class: 'chip' }, x.level)))))
      : h('p', { class: 'small muted', style: 'margin:0' }, 'You’ve read everything at your level. ¡Enhorabuena! Try the next level up, or listen again.'),
  ];
}

async function startListening() {
  const level = await learnerLevel();
  const done = doneIds();
  const first = storiesAt(level).find(s => !done.includes(s.id)) || storiesAt(level)[0] || STORIES[0];
  location.hash = `#/stories/${first.id}/listen`;
}

// ---------------------------------------------------------------------------
// Daily input card (also on the Progress page)

export function inputCard() {
  const card = h('div', { class: 'card input-card', style: 'margin-top:1rem' });
  const draw = () => {
    const log = store.getInput();
    const d = today();
    const goal = store.getSettings().inputGoal || I.DEFAULT_GOAL;
    const mins = I.dayMinutes(log, d);
    const streak = I.goalStreak(log, d, goal);
    const total = I.totalSeconds(log);
    const ms = I.milestone(total);
    const kinds = I.totalsByKind(log);
    const pct = Math.min(100, Math.round((mins / goal) * 100));
    const goalSel = h('select', { 'aria-label': 'Daily goal in minutes', onchange: e => { store.updateSettings({ inputGoal: Number(e.target.value) }); draw(); } },
      I.GOALS.map(g => h('option', { value: g, selected: g === goal }, `${g} min a day`)));
    card.replaceChildren(
      h('div', { class: 'row spread' },
        h('h2', { style: 'margin:0' }, 'Spanish heard and read'),
        goalSel),
      h('div', { class: 'input-today' },
        h('div', { class: 'input-big' }, mins, h('span', {}, ` / ${goal} min today`)),
        h('div', { class: 'small muted' }, mins >= goal ? '✓ Goal reached. ¡Muy bien!' : `${goal - mins} min to go`)),
      h('div', { class: 'progress', role: 'progressbar', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Today’s goal' }, h('div', { style: `width:${pct}%` })),
      h('div', { class: 'stat-row', style: 'margin-top:.9rem' },
        statBox(streak.current, streak.current === 1 ? 'day in a row' : 'days in a row'),
        statBox(I.fmtHours(total), 'in total'),
        statBox(ms.next ? `${ms.next} h` : '🏆', ms.next ? 'next milestone' : 'all milestones')),
      ms.next && h('div', { class: 'small muted', style: 'margin-top:.6rem' },
        `${ms.pct}% of the way from ${ms.prev} h to ${ms.next} h. `,
        I.KINDS.map(([k, label, icon]) => `${icon} ${label} ${I.fmtHours(kinds[k])}`).join(' · ')),
      week(log, d, goal));
  };
  draw();
  const onTime = () => { if (card.isConnected) draw(); else window.removeEventListener('input-time', onTime); };
  window.addEventListener('input-time', onTime);
  return card;
}

function week(log, d, goal) {
  const days = I.series(log, d, 7);
  const top = Math.max(goal, ...days.map(x => x.minutes));
  return h('div', { class: 'input-week', 'aria-label': 'Minutes per day, last 7 days' },
    days.map(x => h('div', { class: `input-day${x.minutes >= goal ? ' met' : ''}`, title: `${x.date}: ${x.minutes} min` },
      h('div', { class: 'input-bar' }, h('div', { style: `height:${Math.round((x.minutes / top) * 100)}%` })),
      h('span', {}, new Date(x.date + 'T12:00').toLocaleDateString('en-GB', { weekday: 'narrow' })))));
}

const statBox = (value, label) => h('div', { class: 'stat' }, h('b', {}, value), h('span', {}, label));

// ---------------------------------------------------------------------------
// One story

function storyView(root, s, listenMode) {
  if (isLimited() && !storyIsFree(s.level)) {
    root.append(
      h('a', { class: 'btn ghost small', href: '#/stories', style: 'margin-bottom:.5rem' }, '← All stories'),
      upgradeCard(`“${s.title}” is a ${s.level} story`,
        `Stories at ${FREE_LIMITS.storyLevels.join(' and ')} are free for everyone. Unlock every level, A1 to C2.`));
    return null;
  }
  const settings = store.getSettings();
  const lines = sentencesOf(s);
  let rate = settings.storyRate === 'slow' ? 'slow' : 'normal';
  let hidden = listenMode;
  let showEn = false;
  let playing = false;
  let at = 0;
  let token = 0;
  let selected = null;
  let leaveTimer = null;
  const canSpeak = ttsSupported();

  const readTimer = inputTimer('read');
  const listenTimer = inputTimer('listen', { idle: Infinity });
  readTimer.start();

  // ---- text
  const sentenceEls = [];
  const text = h('div', { class: 'passage story-text', lang: 'es' },
    s.paras.map((para, pi) => h('div', { class: 'story-para' },
      s.pics?.[pi] && h('span', { class: 'story-para-pic', 'aria-hidden': 'true' }, s.pics[pi]),
      h('p', {}, para.map(([es, en]) => {
        const i = sentenceEls.length;
        const parts = [];
        let last = 0;
        for (const m of es.matchAll(WORD_RE)) {
          if (m.index > last) parts.push(es.slice(last, m.index));
          parts.push(h('span', { class: 'w', tabindex: '0', role: 'button', dataset: { s: i } }, m[0]));
          last = m.index + m[0].length;
        }
        parts.push(es.slice(last));
        const el = h('span', { class: 'st-s', dataset: { i } }, parts, h('span', { class: 'st-en', lang: 'en' }, en));
        sentenceEls.push(el);
        return [el, ' '];
      })))));

  // ---- word panel
  const pWord = h('div', { class: 'wp-word', lang: 'es' });
  const pTr = h('div', { class: 'wp-tr' });
  const pSentence = h('div', { class: 'small muted', style: 'margin-top:.2rem' });
  const pAdd = h('button', { class: 'btn small', type: 'button' }, '+ Flashcard');
  const pHear = h('button', { class: 'btn small', type: 'button' }, '🔊');
  const panel = h('div', { class: 'word-panel', hidden: true, role: 'dialog', 'aria-label': 'Word meaning', 'aria-live': 'polite' },
    h('div', { class: 'wp-main' }, pWord, pTr, pSentence),
    h('div', { class: 'wp-actions' }, pHear, pAdd),
    h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close', onclick: () => closePanel() }, '✕'));
  const closePanel = () => { panel.hidden = true; selected?.classList.remove('selected'); selected = null; };
  const openWord = span => {
    selected?.classList.remove('selected');
    selected = span;
    span.classList.add('selected');
    const word = span.textContent;
    const [es, en] = lines[Number(span.dataset.s)];
    const tr = wordMeaning(s, word);
    pWord.textContent = word;
    pTr.textContent = tr ?? 'See the sentence below.';
    pSentence.textContent = `“${en}”`;
    pHear.onclick = () => { stop(); speak(es, { rate: RATES[rate] }); };
    pHear.setAttribute('aria-label', 'Hear the sentence');
    const key = word.toLowerCase();
    const exists = store.getCards().some(c => c.es.toLowerCase() === key);
    pAdd.disabled = !tr || exists;
    pAdd.textContent = exists ? '✓ In cards' : '+ Flashcard';
    pAdd.onclick = () => { store.addCardsIfMissing([{ es: key, en: tr, example: es, tag: 'stories', deck: 'general' }]); pAdd.disabled = true; pAdd.textContent = '✓ Added'; };
    panel.hidden = false;
  };
  text.addEventListener('click', e => {
    const sEl = e.target.closest('.st-s');
    if (hidden && sEl && !sEl.classList.contains('revealed')) { sEl.classList.add('revealed'); return; }
    const w = e.target.closest('.w');
    if (w) openWord(w);
  });
  text.addEventListener('keydown', e => {
    const w = e.target.closest('.w');
    if (w && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openWord(w); }
  });

  // ---- player
  const playBtn = h('button', { class: 'btn primary', type: 'button', disabled: !canSpeak }, '▶ Play');
  const prevBtn = h('button', { class: 'btn', type: 'button', 'aria-label': 'Previous sentence', disabled: !canSpeak }, '⏮');
  const nextBtn = h('button', { class: 'btn', type: 'button', 'aria-label': 'Next sentence', disabled: !canSpeak }, '⏭');
  const pos = h('span', { class: 'small muted story-pos', 'aria-live': 'off' });
  const textBtn = h('button', { class: 'chip-toggle', type: 'button', 'aria-pressed': String(!hidden) });
  const enBtn = h('button', { class: 'chip-toggle', type: 'button', 'aria-pressed': 'false' }, 'English');
  const speed = segmented('Speed', [['slow', 'Slow'], ['normal', 'Normal']], rate, v => {
    rate = v;
    store.updateSettings({ storyRate: v });
    if (playing) { pause(); play(); }
  });

  const setPos = () => { pos.textContent = `${Math.min(at + 1, lines.length)} / ${lines.length}`; };
  const highlight = i => {
    sentenceEls.forEach((el, k) => el.classList.toggle('current', k === i));
    const el = sentenceEls[i];
    if (el && playing) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };
  const setHidden = v => {
    hidden = v;
    text.classList.toggle('hidden-text', hidden);
    if (!hidden) sentenceEls.forEach(el => el.classList.remove('revealed'));
    textBtn.setAttribute('aria-pressed', String(!hidden));
    textBtn.textContent = hidden ? 'Show text' : 'Hide text';
  };
  textBtn.addEventListener('click', () => setHidden(!hidden));
  enBtn.addEventListener('click', () => {
    showEn = !showEn;
    text.classList.toggle('show-en', showEn);
    enBtn.setAttribute('aria-pressed', String(showEn));
  });
  setHidden(hidden);

  const setPlaying = v => {
    playing = v;
    playBtn.textContent = v ? '⏸ Pause' : at > 0 && at < lines.length ? '▶ Resume' : '▶ Play';
    if (v) { readTimer.pause(); listenTimer.start(); } else { listenTimer.pause(); readTimer.start(); }
  };
  async function play() {
    if (!canSpeak) return;
    if (at >= lines.length) at = 0;
    const mine = ++token;
    setPlaying(true);
    while (at < lines.length) {
      setPos();
      highlight(at);
      const ok = await speak(lines[at][0], { rate: RATES[rate] });
      if (mine !== token) return;
      if (!ok) { setPlaying(false); return; } // speech failed or was blocked: wait for a tap
      at++;
      if (at < lines.length) await new Promise(r => setTimeout(r, 350));
      if (mine !== token) return;
    }
    setPlaying(false);
    highlight(-1);
    setPos();
    finished(true);
  }
  function pause() { token++; stopSpeaking(); setPlaying(false); }
  const stop = () => { if (playing) pause(); };
  const jump = d => {
    const was = playing;
    pause();
    at = Math.max(0, Math.min(lines.length - 1, at + d));
    setPos(); highlight(at);
    if (was) play();
  };
  playBtn.addEventListener('click', () => (playing ? pause() : play()));
  prevBtn.addEventListener('click', () => jump(-1));
  nextBtn.addEventListener('click', () => jump(1));
  setPos();

  // ---- end of the story
  const endBox = h('div');
  const markRead = score => {
    const rec = store.getRecord('stories');
    const first = !rec[s.id];
    const prev = rec[s.id] || {};
    store.setRecord('stories', { ...rec, [s.id]: { date: today(), score: score ?? prev.score ?? null } });
    if (first) store.logEvent('stories');
    readBtn.disabled = true;
    readBtn.textContent = '✓ Read';
  };
  const readBtn = h('button', { class: 'btn', type: 'button', onclick: () => finished(false) }, store.getRecord('stories')[s.id] ? '✓ Read' : '✓ I’ve finished');
  if (store.getRecord('stories')[s.id]) readBtn.disabled = true;
  const next = nextStory(s.id, doneIds().filter(x => x !== s.id));

  function finished(byAudio) {
    markRead();
    if (listenMode && byAudio && next) {
      let n = 6;
      const label = h('span', {});
      const cancel = h('button', { class: 'btn small', type: 'button' }, 'Stay here');
      const box = h('div', { class: 'feedback fb-correct listen-next', role: 'status' }, label, ' ', cancel);
      const tick = () => {
        label.textContent = `Next story: “${next.title}” in ${n}…`;
        if (n-- <= 0) { location.hash = `#/stories/${next.id}/listen`; return; }
        leaveTimer = setTimeout(tick, 1000);
      };
      cancel.addEventListener('click', () => { clearTimeout(leaveTimer); box.remove(); });
      endBox.replaceChildren(box);
      tick();
    }
  }

  const checkCard = s.check?.length > 0 && checkQuestions(s, score => markRead(score));

  const onKey = e => {
    if (e.key === 'Escape') closePanel();
    if (e.target.closest?.('input, textarea, select, button, a, [role="button"]')) return;
    if (e.key === ' ' || e.key === 'k') { e.preventDefault(); playBtn.click(); }
  };
  document.addEventListener('keydown', onKey);

  root.append(...[
    h('a', { href: '#/stories', class: 'btn ghost small', style: 'margin-bottom:.5rem' }, '← All stories'),
    h('div', { class: 'page-head story-head' },
      h('span', { class: 'story-pic big', 'aria-hidden': 'true' }, s.pic),
      h('div', {},
        h('h1', { lang: 'es', style: 'margin-bottom:.2rem' }, s.title),
        h('p', { style: 'margin:0' }, h('span', { class: 'chip primary' }, s.level), ' ', isEssay(s) && h('span', { class: 'chip' }, 'Essay'), ' ', h('span', { class: 'chip' }, `${minutesFor(s)} min`), ' ', h('span', { class: 'muted' }, s.en)))),
    listenMode && h('p', { class: 'small muted' }, '🎧 Listen mode: the text is hidden. Tap a line to peek, or “Show text”. The next story starts by itself.'),
    h('div', { class: 'story-player' },
      h('div', { class: 'btn-row' }, prevBtn, playBtn, nextBtn, pos),
      h('div', { class: 'btn-row' }, speed, textBtn, enBtn)),
    !canSpeak && h('p', { class: 'small muted' }, 'This browser can’t read aloud, so the play button is off. You can still read the story.'),
    h('p', { class: 'small muted' }, 'Tap any word for its meaning and the sentence in English.'),
    h('div', { class: 'card' }, text),
    endBox,
    checkCard,
    h('div', { class: 'btn-row', style: 'margin-top:1rem' },
      readBtn,
      next && h('a', { class: 'btn primary', href: `#/stories/${next.id}${listenMode ? '/listen' : ''}` }, `Next: ${next.title} →`),
      !listenMode && h('a', { class: 'btn', href: `#/stories/${s.id}/listen` }, '🎧 Listen mode')),
    panel].filter(Boolean));

  if (listenMode && canSpeak) setTimeout(() => { if (root.isConnected && !playing) play(); }, 400);

  return () => {
    token++;
    clearTimeout(leaveTimer);
    stopSpeaking();
    readTimer.pause();
    listenTimer.pause();
    document.removeEventListener('keydown', onKey);
  };
}

// "Did you get it?": optional, instant feedback, no pressure.
function checkQuestions(s, onDone) {
  const answered = new Array(s.check.length).fill(null);
  const result = h('p', { class: 'small', role: 'status', style: 'margin:.75rem 0 0' });
  const blocks = s.check.map((q, qi) => {
    const buttons = q.options.map((opt, oi) => h('button', { class: 'btn option', type: 'button', lang: 'es' }, opt));
    buttons.forEach((b, oi) => b.addEventListener('click', () => {
      if (answered[qi] !== null) return;
      answered[qi] = oi === q.answer;
      buttons.forEach((x, k) => { x.disabled = true; if (k === q.answer) x.classList.add('ok'); });
      if (oi !== q.answer) b.classList.add('bad');
      if (!answered.includes(null)) {
        const score = answered.filter(Boolean).length;
        result.textContent = score === s.check.length ? `${score} / ${score}. ¡Lo entendiste todo!` : `${score} / ${s.check.length}. Listening again or turning on English can help.`;
        onDone(score);
      }
    }));
    return h('fieldset', { class: 'question' }, h('legend', { lang: 'es' }, `${qi + 1}. ${q.q}`), h('div', { class: 'options' }, buttons));
  });
  return h('div', { class: 'card stack', style: 'margin-top:1rem' },
    h('h2', {}, '¿Lo entendiste?'),
    h('p', { class: 'small muted', style: 'margin:0' }, 'Optional: three quick questions to check you followed the story.'),
    ...blocks,
    result);
}
