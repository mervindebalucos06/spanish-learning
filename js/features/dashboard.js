import { h } from '../ui/dom.js';
import * as store from '../store.js';
import { today, parseKey } from '../lib/dates.js';
import { computeStreak, reviewsSeries, tenseAccuracy, cardAccuracy, isActiveDay, ccSummary } from '../lib/stats.js';
import { buildDeckSession, boxCounts, deckOf, INTERVALS } from '../lib/leitner.js';
import { TENSES } from '../lib/conjugate.js';
import { CATEGORIES } from '../lib/listening.js';
import { ROLEPLAYS } from '../../data/roleplays.js';
import { deleSummary, RECENT, levelConfig } from '../lib/dele.js';
import { hasContent } from '../../data/dele/index.js';
import { loadCurriculum } from '../lib/content.js';
import * as C from '../lib/course.js';
import { wordOfDayCard } from './word.js';
import { roadmapCard } from './roadmap.js';
import { mistakesCard } from './mistakes.js';
import { installBanner } from '../ui/install.js';
import { inputCard, storiesCard } from './stories.js';
import { builtBanner, suggestCard } from './feedback.js';
import { pushPrompt } from '../ui/push.js';
import { challengeCard } from './challenge.js';
import { leaderboardCard } from './leaderboard.js';
import { inviteCard } from './invite.js';
import { FEATURES, featureTile } from '../ui/menu.js';

const fmtDay = key => parseKey(key).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
const initial = key => parseKey(key).toLocaleDateString('en-GB', { weekday: 'narrow' });

// Round the axis top up to a clean step (1, 2, 5 x 10^n) with ~4 ticks.
export function niceScale(max, ticks = 4) {
  if (max <= 0) return { top: ticks, step: 1 };
  const raw = max / ticks;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map(m => m * mag).find(s => s >= raw);
  return { top: Math.ceil(max / step) * step, step };
}

export function mount(root) {
  const d = today();
  const activity = store.getActivity();
  const cards = store.getCards();
  const settings = store.getSettings();
  const streak = computeStreak(activity, d);
  const activeToday = isActiveDay(activity[d]);
  const dueNow = buildDeckSession(cards, d, { newLimit: settings.newPerDay, newSeen: store.newCardsByDeck() }).length;
  const reviewedToday = activity[d]?.reviews || 0;
  const cardAcc = cardAccuracy(activity);
  const totals = Object.values(activity).reduce((t, x) => ({ quizzes: t.quizzes + (x.quizzes || 0), readings: t.readings + (x.readings || 0) }), { quizzes: 0, readings: 0 });

  // Detailed charts are folded away on phones (one tap opens them) and open on desktop.
  const details = h('details', { class: 'home-details' },
    h('summary', { class: 'home-details-summary' },
      h('span', {}, h('strong', {}, 'Detailed stats'), h('span', { class: 'small muted' }, 'Reviews per day, tenses, DELE, Call Center, Leitner boxes')),
      h('span', { class: 'home-details-chev', 'aria-hidden': 'true' }, '⌄')),
    reviewsChart(reviewsSeries(activity, d, 14), d),
    tenseCard(tenseAccuracy(activity)),
    deleCard(store.getSettings().deleLevel),
    callCenterCard(ccSummary(activity), store.getRecord('roleplay'), cards.filter(c => deckOf(c) === 'callcenter')),
    h('div', { class: 'card', style: 'margin-top:1rem' },
      h('h2', {}, 'Leitner boxes'),
      h('div', { class: 'boxes' }, boxCounts(cards).map((n, i) => h('div', { class: 'box' }, h('b', {}, n), h('span', {}, `Box ${i + 1} · ${INTERVALS[i]}d`)))),
      h('div', { class: 'stat-row', style: 'margin-top:.75rem' },
        stat(totals.quizzes, 'theme quizzes taken'),
        stat(totals.readings, 'passages read'))));
  if (window.matchMedia?.('(min-width: 900px)').matches) details.open = true;

  // First visit (nothing practised yet): a welcome that explains the site. It goes away after any practice.
  const isNew = !Object.keys(activity).length && !Object.keys(store.getCourse().lessons || {}).length;

  root.append(
    isNew ? welcomeHero() : h('div', { class: 'page-head home-head' },
      h('h1', {}, '¡Hola!'),
      h('p', {}, 'What would you like to practise today?')),

    isNew ? welcomeBenefits() : todayHero({ streak, activeToday, dueNow }),
    builtBanner(),

    sectionTitle('Today', 'New every day, the same for everyone'),
    challengeCard(),
    wordOfDayCard(d),

    sectionTitle('Explore', 'Tap a feature to open it'),
    featureGrid(),

    pushPrompt(),
    installBanner(),

    sectionTitle('Your learning', 'Your course, stories and progress'),
    courseCard(),
    storiesCard(),
    inputCard(),
    mistakesCard(),
    roadmapCard(),
    leaderboardCard(),
    inviteCard(),

    sectionTitle('Your stats', null),
    h('div', { class: 'stat-row four' },
      stat(dueNow, 'cards due now'),
      stat(reviewedToday, 'cards reviewed today'),
      stat(cardAcc.pct == null ? '—' : `${cardAcc.pct}%`, 'flashcard accuracy'),
      stat(cards.length, 'cards in your deck')),
    details,
    suggestCard(),
  );
}

function sectionTitle(title, sub) {
  return h('div', { class: 'home-section' }, h('h2', {}, title), sub && h('p', { class: 'small muted' }, sub));
}

// Shown instead of the streak card to someone who hasn't practised yet.
function welcomeHero() {
  const start = h('a', { class: 'btn primary', href: '#/course/a1' }, 'Start lesson 1 free →');
  loadCurriculum().then(cur => {
    const n = C.nextLesson(cur, store.getCourse());
    if (n) start.href = `#/course/${n.level.id.toLowerCase()}/${n.lesson.id}`;
  }, () => {});
  return h('section', { class: 'card welcome', 'aria-labelledby': 'welcome-title' },
    h('p', { class: 'welcome-eyebrow' }, 'Spanish course for English speakers'),
    h('h1', { id: 'welcome-title' }, 'Learn Spanish step by step, from your first ¡Hola! to real conversations'),
    h('p', { class: 'welcome-sub' }, '120 short lessons take you from complete beginner to upper-intermediate (B2). ',
      'Each one teaches a few new words and one grammar point, reads a dialogue aloud and checks what you learned.'),
    h('div', { class: 'welcome-actions' },
      start,
      h('a', { class: 'btn', href: '#/dele/placement' }, 'Know some Spanish? Find your level')),
    h('p', { class: 'small muted welcome-note' }, 'No sign-up needed. Everything is open for 7 days, and the beginner (A1) course stays free.'));
}

const WELCOME_POINTS = [
  { icon: '✦', name: 'Course', title: 'Always know what to learn next', href: '#/roadmap',
    text: 'Lessons follow the Instituto Cervantes curriculum, level by level. Score 70% on a level test and the next level opens.' },
  { icon: '❝', name: 'Stories', title: 'Read and hear Spanish you can follow', href: '#/stories',
    text: '26 short stories, read aloud, with the English under every sentence. Tap any word to see what it means.' },
  { icon: '▤', name: 'Flashcards', title: 'Keep the words you learn', href: '#/flashcards',
    text: 'Each lesson’s words go into your flashcards, which come back just before you’d forget them. Wrong answers wait in My mistakes until you get them right twice.' },
  { icon: '⇩', name: 'Works offline', title: 'Practise on the train or a plane', href: '#/settings',
    text: 'Open the site once and it keeps working without internet. Add it to your home screen and it opens like an app.' },
];

function welcomeBenefits() {
  return h('div', { class: 'welcome-points' },
    WELCOME_POINTS.map(p => h('a', { class: 'card welcome-point', href: p.href },
      h('p', { class: 'welcome-eyebrow' }, h('span', { 'aria-hidden': 'true' }, p.icon + ' '), p.name),
      h('h2', {}, p.title),
      h('p', { class: 'small muted' }, p.text))),
    h('p', { class: 'small muted welcome-dele' }, 'Taking the DELE exam? ',
      h('a', { href: '#/dele' }, 'Practice tests and timed mock exams for every level, A1 to C2 →')));
}

// The first thing on Home: your streak and the one or two things to do next.
function todayHero({ streak, activeToday, dueNow }) {
  const next = h('div', { class: 'today-next' }, h('div', { class: 'today-kicker' }, 'Your next lesson'), h('div', { class: 'today-title' }, 'Loading…'));
  const cta = h('a', { class: 'btn primary block', href: '#/course' }, 'Open the course →');
  loadCurriculum().then(cur => {
    const p = store.getCourse();
    const n = C.nextLesson(cur, p);
    if (!n) {
      next.replaceChildren(h('div', { class: 'today-kicker' }, 'Course'), h('div', { class: 'today-title' }, 'Every written lesson is done. ¡Enhorabuena!'));
      return;
    }
    next.replaceChildren(
      h('div', { class: 'today-kicker' }, `Your next lesson · ${n.level.id} · Unit ${n.unitIndex + 1} · Lesson ${n.lessonIndex + 1}`),
      h('div', { class: 'today-title', lang: 'es' }, n.lesson.title));
    cta.href = `#/course/${n.level.id.toLowerCase()}/${n.lesson.id}`;
    cta.textContent = Object.keys(p.lessons).length ? 'Continue lesson →' : 'Start the course →';
  }, () => {});

  const days = n => `${n} ${n === 1 ? 'day' : 'days'}`;
  return h('section', { class: 'card hero today-hero', 'aria-label': 'Today' },
    h('div', { class: 'today-chips' },
      h('span', { class: 'today-chip' }, `🔥 ${days(streak.current)} streak`),
      h('span', { class: 'today-chip soft' }, `Best: ${days(streak.best)}`)),
    h('p', { class: 'today-msg' }, activeToday
      ? '✓ You practised today. ¡Muy bien!'
      : streak.current > 0 ? 'Practise today to keep your streak going.' : 'Do any exercise today to start a streak.'),
    next,
    h('div', { class: 'today-actions' },
      cta,
      dueNow > 0
        ? h('a', { class: 'btn block today-secondary', href: '#/flashcards' }, `▤ Review ${dueNow} card${dueNow === 1 ? '' : 's'}`)
        : h('a', { class: 'btn block today-secondary', href: '#/verbs' }, '⟳ Practise verbs')));
}

// Feature tiles, most-used first. Phones show the first eight until "Show all" is tapped.
const HOME_ORDER = ['flashcards', 'verbs', 'stories', 'videos', 'reading', 'vocab', 'dele', 'calls',
  'course', 'roadmap', 'word', 'challenge', 'mistakes', 'translate/practice', 'translate', 'leaderboard'];
function featureGrid() {
  const list = HOME_ORDER.map(r => FEATURES.find(f => f.route === r)).filter(Boolean);
  const grid = h('div', { class: 'feature-grid home-features' }, list.map(f => featureTile(f)));
  const more = h('button', { type: 'button', class: 'btn block home-show-all', 'aria-expanded': 'false' }, `Show all ${list.length} features`);
  more.addEventListener('click', () => {
    const open = grid.classList.toggle('show-all');
    more.setAttribute('aria-expanded', String(open));
    more.textContent = open ? 'Show fewer' : `Show all ${list.length} features`;
  });
  return h('div', {}, grid, more);
}

// Course progress: filled in once the curriculum index has loaded.
function courseCard() {
  const card = h('div', { class: 'card', style: 'margin-top:1rem' }, h('h2', {}, 'Course'), h('p', { class: 'muted small' }, 'Loading…'));
  loadCurriculum().then(cur => card.replaceChildren(...courseSummary(cur, store.getCourse())), () => card.remove());
  return card;
}

export function courseSummary(cur, p) {
  const next = C.nextLesson(cur, p);
  const level = next ? next.level.id : C.highestUnlocked(p);
  const s = C.levelStats(cur, p, level);
  const avg = C.averageScore(p);
  return [
    h('div', { class: 'row spread' },
      h('h2', { style: 'margin:0' }, 'Course'),
      h('a', { class: 'btn ghost small', href: `#/course/${level.toLowerCase()}` }, `Level ${level} →`)),
    h('div', { class: 'stat-row', style: 'margin:.75rem 0' },
      stat(level, 'current level'),
      stat(`${s.done} / ${s.total}`, `${level} lessons done`),
      stat(`${s.reviewsPassed} / ${s.units}`, 'unit reviews passed'),
      stat(avg == null ? '—' : `${avg}%`, 'lesson quiz average')),
    next
      ? h('div', { class: 'row spread' },
        h('div', {}, h('div', { class: 'small muted' }, `Next: ${next.level.id} · Unit ${next.unitIndex + 1} · Lesson ${next.lessonIndex + 1}`),
          h('strong', { lang: 'es' }, next.lesson.title)),
        h('a', { class: 'btn primary', href: `#/course/${next.level.id.toLowerCase()}/${next.lesson.id}` }, Object.keys(p.lessons).length ? 'Continue' : 'Start the course'))
      : h('p', { class: 'small muted', style: 'margin:0' }, 'Every written lesson you can open is done. ', h('a', { href: '#/course' }, 'See the course'), '.'),
  ];
}

function stat(value, label) {
  return h('div', { class: 'stat' }, h('b', {}, value), h('span', {}, label));
}

// ---------------------------------------------------------------------------
// Column chart: cards reviewed per day (single series -> no legend; title names it)
// ---------------------------------------------------------------------------

function reviewsChart(series, d) {
  const max = Math.max(...series.map(s => s.reviews));
  const total = series.reduce((a, s) => a + s.reviews, 0);
  const { top, step } = niceScale(max);
  const ticks = [];
  if (total > 0) for (let v = 0; v <= top; v += step) ticks.push(v);
  else ticks.push(0); // no data: don't invent a scale

  const tip = h('div', { class: 'chart-tip', role: 'tooltip', hidden: true });
  const plot = h('div', { class: 'col-plot' },
    ticks.map(v => h('div', { class: 'gridline', style: `bottom:${(v / top) * 100}%` })),
    h('div', { class: 'col-bands' }, series.map(s => {
      const pct = (s.reviews / top) * 100;
      const isToday = s.date === d;
      const label = `${fmtDay(s.date)}: ${s.reviews} card${s.reviews === 1 ? '' : 's'} reviewed`;
      const band = h('div', { class: 'col-band', tabindex: '0', 'aria-label': label, dataset: { date: s.date } },
        s.reviews > 0 && h('div', { class: 'col', style: `height:${pct}%` },
          isToday && h('span', { class: 'col-value' }, s.reviews)));
      const showTip = () => {
        tip.textContent = label;
        tip.hidden = false;
        const pr = plot.getBoundingClientRect(), br = band.getBoundingClientRect();
        const x = br.left - pr.left + br.width / 2;
        tip.style.left = `${Math.max(60, Math.min(pr.width - 60, x))}px`;
        tip.style.bottom = `calc(${Math.min(pct, 100)}% + 24px)`; // clears the value label on the cap
        band.classList.add('hover');
      };
      const hideTip = () => { tip.hidden = true; band.classList.remove('hover'); };
      band.addEventListener('pointerenter', showTip);
      band.addEventListener('pointerleave', hideTip);
      band.addEventListener('focus', showTip);
      band.addEventListener('blur', hideTip);
      return band;
    })),
    tip,
    total === 0 && h('div', { class: 'chart-empty muted small' }, 'No reviews yet. Your daily reviews will show up here.'));

  const yAxis = h('div', { class: 'y-axis', 'aria-hidden': 'true' },
    ticks.map(v => h('span', { style: `bottom:${(v / top) * 100}%` }, v)));
  const xAxis = h('div', { class: 'x-axis', 'aria-hidden': 'true' },
    series.map(s => h('span', { class: s.date === d ? 'today' : '' }, initial(s.date))));

  const table = h('details', { class: 'table-view' },
    h('summary', {}, 'Show as table'),
    h('table', { class: 'data-table' },
      h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Day'), h('th', { scope: 'col' }, 'Cards reviewed'))),
      h('tbody', {}, [...series].reverse().map(s => h('tr', {}, h('td', {}, fmtDay(s.date)), h('td', {}, s.reviews))))));

  return h('section', { class: 'card', style: 'margin-top:1rem', 'aria-labelledby': 'rev-title' },
    h('h2', { id: 'rev-title', style: 'margin-bottom:.15rem' }, 'Cards reviewed per day'),
    h('p', { class: 'muted small' }, `Last 14 days, ending today · ${total} total`),
    h('div', { class: 'col-chart', role: 'group', 'aria-label': 'Cards reviewed per day, last 14 days' },
      yAxis, plot, h('div'), xAxis),
    table);
}

// ---------------------------------------------------------------------------
// Accuracy per tense: one bar per tense, values printed as text (no hover needed)
// ---------------------------------------------------------------------------

// One labelled bar row (same pattern as the tense rows)
function barRow(name, pct, detail, emptyText) {
  const has = pct != null;
  return h('li', { class: 'tense-row' },
    h('div', { class: 'tr-name' }, name),
    h('div', { class: 'tr-track', role: 'img', 'aria-label': has ? `${name}: ${pct}%` : `${name}: ${emptyText}` },
      has && h('div', { class: 'tr-fill', style: `width:${pct}%` })),
    h('div', { class: 'tr-pct' }, has ? `${pct}%` : '—'),
    h('div', { class: 'tr-detail muted small' }, has ? detail : emptyText));
}

// "reading + writing" for a group of the level's exam
function groupTests(level, groupId) {
  const cfg = levelConfig(level);
  const g = cfg.groups.find(x => x.id === groupId);
  return g ? g.tests.map(id => cfg.tests.find(t => t.id === id).skill).join(' + ') : '';
}

function deleCard(level) {
  const s = deleSummary(level, store.getDeleAttempts(), store.getDeleMocks());
  const ready = hasContent(level);
  const any = s.tests.some(t => t.n) || s.mock;
  const weak = s.tests.find(t => t.id === s.weakest);
  const head = h('div', { class: 'row spread' },
    h('h2', { id: 'dele-title', style: 'margin:0' }, `✪ DELE ${level}`),
    h('a', { class: 'btn small', href: `#/dele/${level}` }, 'Practise'));
  if (!any) {
    return h('section', { class: 'card', style: 'margin-top:1rem', 'aria-labelledby': 'dele-title' }, head,
      h('p', { class: 'muted', style: 'margin:.75rem 0 0' }, ready
        ? `No DELE ${level} practice yet. Try one test, or the placement quiz to check your target level.`
        : `Practice content for DELE ${level} isn't available yet. A2, B1 and B2 have full practice tests.`),
      h('div', { class: 'btn-row', style: 'margin-top:.75rem' },
        h('a', { class: 'btn small', href: '#/dele/placement' }, 'Placement quiz'),
        ready && h('a', { class: 'btn small', href: `#/dele/${level}/reading` }, 'Reading practice')));
  }
  const m = s.mock;
  return h('section', { class: 'card', style: 'margin-top:1rem', 'aria-labelledby': 'dele-title' }, head,
    weak && h('div', { class: 'dele-weakest', role: 'note' },
      h('div', {}, h('strong', {}, 'Weakest: '), `${weak.name} (${weak.pct}%)`),
      h('a', { class: 'btn small primary', href: `#/dele/${level}/${weak.id}` }, `Practise ${weak.name.split(' ')[0].toLowerCase()}`)),
    h('h3', { style: 'margin:1rem 0 .5rem' }, `Scores by test · average of the last ${RECENT} attempts`),
    h('ul', { class: 'tense-rows dele-rows' }, s.tests.map(t => {
      const row = barRow(t.id === s.weakest ? `${t.name} · Weakest` : t.name, t.pct,
        `${t.n} attempt${t.n === 1 ? '' : 's'}${t.selfRated ? ' · self-rated' : ''}`, 'Not practised yet');
      if (t.id === s.weakest) row.classList.add('is-weakest');
      return row;
    })),
    h('h3', { style: 'margin:1.25rem 0 .5rem' }, 'Latest mock exam'),
    m
      ? h('div', {},
        h('p', { style: 'margin:0 0 .5rem' }, h('strong', {}, `${m.total} / 100`), ` on ${fmtDay(m.date)} · `,
          m.pass ? '✓ pass' : '✗ not a pass yet'),
        h('ul', { class: 'tense-rows' }, m.groups.map((g, i) => barRow(`Group ${i + 1} (${groupTests(level, g.id)})`, Math.round((g.score / g.max) * 100),
          `${g.score} / ${g.max} · ${g.pass ? `✓ reached ${g.min}` : `✗ needs ${g.min}`}`, ''))))
      : h('p', { class: 'muted small', style: 'margin:0' }, ready ? 'No mock exam yet. ' : 'Mock exams need practice content for all four tests. ',
        ready && h('a', { href: `#/dele/${level}/mock` }, 'Take a mock exam')));
}

function callCenterCard(cc, best, ccCards) {
  const learned = ccCards.filter(c => c.box >= 3).length;
  const spell = cc.spell.pct;
  return h('section', { class: 'card', style: 'margin-top:1rem', 'aria-labelledby': 'cc-title' },
    h('div', { class: 'row spread' },
      h('h2', { id: 'cc-title', style: 'margin:0' }, '☎ Call Center Spanish'),
      h('a', { class: 'btn small', href: '#/calls' }, 'Practise')),
    h('div', { class: 'stat-row four', style: 'margin:1rem 0' },
      stat(cc.roleplay, 'role-play calls completed'),
      stat(spell == null ? '—' : `${spell}%`, `spelling accuracy${cc.spell.total ? ` (${cc.spell.total})` : ''}`),
      stat(cc.speak.n ? `${cc.speak.avg}%` : '—', `average speaking match${cc.speak.n ? ` (${cc.speak.n})` : ''}`),
      stat(`${learned}/${ccCards.length}`, 'call-center cards learned (box 3+)')),
    h('h3', { style: 'margin:.5rem 0' }, 'Role-play: best overall score'),
    h('ul', { class: 'tense-rows' }, ROLEPLAYS.map(r => {
      const b = best[r.id];
      return barRow(r.title, b ? b.overall : null, b ? `accuracy ${b.acc}% · politeness ${b.pol}%` : '', 'Not taken yet');
    })),
    h('h3', { style: 'margin:1.25rem 0 .5rem' }, 'Listening accuracy'),
    h('ul', { class: 'tense-rows' }, CATEGORIES.map(c => {
      const a = cc.listen[c.id];
      return barRow(c.name, a ? a.pct : null, a ? `${a.c + a.a} of ${a.total} right` : '', 'Not practised yet');
    })));
}

function tenseCard(acc) {
  const any = Object.keys(acc).length > 0;
  return h('section', { class: 'card', style: 'margin-top:1rem' },
    h('div', { class: 'row spread' },
      h('h2', { style: 'margin:0' }, 'Accuracy by tense'),
      h('a', { class: 'btn small', href: '#/verbs' }, 'Drill verbs')),
    h('p', { class: 'muted small', style: 'margin:.25rem 0 1rem' },
      any ? 'Share of verb-drill answers right (answers with only an accent slip count as right).' : 'Finish a verb drill to see your accuracy for each tense.'),
    h('ul', { class: 'tense-rows' }, TENSES.map(t => {
      const a = acc[t.id];
      return h('li', { class: 'tense-row' },
        h('div', { class: 'tr-name' }, t.name),
        h('div', { class: 'tr-track', role: 'img', 'aria-label': a ? `${t.name}: ${a.pct}% right` : `${t.name}: not practised yet` },
          a && h('div', { class: 'tr-fill', style: `width:${a.pct}%` })),
        h('div', { class: 'tr-pct' }, a ? `${a.pct}%` : '—'),
        h('div', { class: 'tr-detail muted small' }, a
          ? `${a.c} right · ${a.a} accent slip${a.a === 1 ? '' : 's'} · ${a.w} wrong`
          : 'Not practised yet'));
    })));
}
