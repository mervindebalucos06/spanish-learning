// The structured course, A1 → C2. Content lives in /content as JSON.
//   #/course                          levels overview
//   #/course/<level>                  units and lessons of a level
//   #/course/<level>/<lessonId>[/<section>]   a lesson
//   #/course/<level>/review/<unitId>  unit review test
//   #/course/<level>/test             level test

import { h, emptyState } from '../ui/dom.js';
import * as store from '../store.js';
import { loadCurriculum, loadContent } from '../lib/content.js';
import * as C from '../lib/course.js';
import { makeItem } from './course/items.js';
import { fromCourse } from '../lib/mistakes.js';
import { playButton, stopAll } from '../ui/play-button.js';
import { today } from '../lib/dates.js';
import { storiesForLesson } from '../lib/stories.js';
import { isLocked } from '../access.js';

const SECTIONS = [['goals', 'Goals'], ['vocab', 'Words'], ['grammar', 'Grammar'], ['text', 'Text'], ['practice', 'Practice'], ['task', 'Task'], ['quiz', 'Quiz']];

export function mount(root, params) {
  let alive = true;
  const body = h('div', {}, h('p', { class: 'muted' }, 'Loading…'));
  root.append(body);
  loadCurriculum()
    .then(cur => { if (alive) { body.replaceChildren(); return route(body, cur, params, () => alive); } })
    .catch(e => { if (alive) body.replaceChildren(emptyState('Could not load the course', String(e.message || e), h('a', { class: 'btn', href: '#/course' }, 'Try again'))); });
  return () => { alive = false; stopAll(); };
}

function route(root, cur, params, alive) {
  if (!params[0]) return renderIndex(root, cur);
  const level = C.levelOf(cur, params[0].toUpperCase());
  if (!level) return root.append(notFound());
  if (!params[1]) return renderLevel(root, cur, level);
  const p = store.getCourse();
  if (!C.isUnlocked(p, level.id)) return renderLevel(root, cur, level);
  if (params[1] === 'test') return renderLevelTest(root, cur, level, alive);
  if (params[1] === 'review') {
    const found = C.findUnit(cur, params[2] || '');
    return found && found.level === level ? renderReview(root, cur, found, alive) : root.append(notFound());
  }
  const found = C.findLesson(cur, params[1]);
  if (!found || found.level !== level) return root.append(notFound());
  return renderLesson(root, cur, found, params[2], alive);
}

// Like append, but skips false / null (from cond && node).
const put = (root, ...nodes) => root.append(...nodes.filter(Boolean));
const notFound = () => emptyState('Not found', 'That part of the course does not exist.', h('a', { class: 'btn', href: '#/course' }, 'Course overview'));
const levelHref = level => `#/course/${level.id.toLowerCase()}`;
const lessonHref = (level, lesson, section) => `${levelHref(level)}/${lesson.id}${section ? '/' + section : ''}`;
const back = (href, label) => h('a', { href, class: 'btn ghost small', style: 'margin-bottom:.5rem' }, '← ', label);
const bar = (done, total) => h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': total, 'aria-valuenow': done },
  h('div', { style: `width:${total ? (done / total) * 100 : 0}%` }));

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

function renderIndex(root, cur) {
  let p = store.getCourse();
  const next = C.nextLesson(cur, p);
  const placement = store.getRecord('dele-placement').level;
  const canApply = placement && C.LEVELS.indexOf(placement) > C.LEVELS.indexOf(C.highestUnlocked(p));

  put(root,
    h('div', { class: 'page-head' }, h('h1', {}, 'Course: A1 → C2'),
      h('p', {}, 'A step-by-step Spanish course following the CEFR levels. Each lesson has words, grammar, a text, practice, a task and a short quiz.'),
      h('div', { class: 'btn-row', style: 'justify-content:flex-start' },
        h('a', { class: 'btn', href: '#/roadmap', style: 'flex:none' }, '🗺️ Learning roadmap'),
        h('a', { class: 'btn', href: '#/mistakes', style: 'flex:none' }, '✗ My mistakes'))),
    next && h('div', { class: 'card hero', style: 'margin-bottom:1rem' },
      h('div', {},
        h('div', { class: 'hero-label' }, `Next up · ${next.level.id} · Unit ${next.unitIndex + 1}`),
        h('div', { style: 'font-size:1.35rem;font-weight:800;margin:.2rem 0', lang: 'es' }, next.lesson.title),
        h('div', { class: 'muted small' }, next.lesson.en)),
      h('a', { class: 'btn primary', href: lessonHref(next.level, next.lesson) }, 'Continue →')),
    h('div', { class: 'card row spread', style: 'margin-bottom:1rem;gap:.75rem' },
      h('div', {},
        h('strong', {}, canApply ? `Your placement quiz says ${placement}` : 'Already know some Spanish?'),
        h('div', { class: 'small muted' }, canApply
          ? `Unlock every level up to ${placement} and the verb tenses that go with them.`
          : 'Take the placement quiz, then come back here to skip ahead.')),
      canApply
        ? h('button', { class: 'btn primary', type: 'button', onclick: () => { store.saveCourse(C.unlockUpTo(p, placement)); root.replaceChildren(); renderIndex(root, cur); } }, `Unlock up to ${placement}`)
        : h('a', { class: 'btn', href: '#/dele/placement' }, 'Placement quiz')),
    h('div', { class: 'grid' }, cur.levels.map(level => levelCard(cur, p, level))));
}

function levelCard(cur, p, level) {
  const s = C.levelStats(cur, p, level.id);
  const unlocked = C.isUnlocked(p, level.id);
  const needsPay = isLocked('course', [level.id]);
  return h('a', { class: `card level-card${unlocked ? '' : ' locked'}`, href: levelHref(level) },
    h('div', { class: 'row spread' },
      h('span', { class: 'level-badge' }, level.id),
      needsPay ? h('span', { class: 'chip' }, '🔒 Paid')
        : !unlocked ? h('span', { class: 'chip' }, '🔒 Locked')
        : C.testPassed(p, level.id) ? h('span', { class: 'chip primary' }, '✓ Passed')
          : level.status === 'outline' ? h('span', { class: 'chip' }, 'Coming soon')
          : level.status === 'partial' ? h('span', { class: 'chip' }, 'New lessons') : null),
    h('div', { class: 'theme-name', lang: 'es', style: 'margin-top:.5rem' }, level.name),
    h('p', { class: 'small muted', style: 'margin:.25rem 0 .75rem' }, level.summary),
    level.status === 'partial'
      ? h('div', { class: 'small muted' }, `${readyUnits(level)} of ${s.units} units ready · ${s.done} lessons done`)
      : level.status === 'full'
      ? [bar(s.done, s.total), h('div', { class: 'small muted', style: 'margin-top:.35rem' }, `${s.done} / ${s.total} lessons`, s.avg != null ? ` · quiz average ${s.avg}%` : '')]
      : h('div', { class: 'small muted' }, `${s.units} units · ${s.total} lessons planned`));
}

const readyUnits = level => level.units.filter(u => C.unitReady(level, u)).length;

// ---------------------------------------------------------------------------
// Level page
// ---------------------------------------------------------------------------

function renderLevel(root, cur, level) {
  const p = store.getCourse();
  const unlocked = C.isUnlocked(p, level.id);
  const s = C.levelStats(cur, p, level.id);
  const prev = cur.levels[cur.levels.indexOf(level) - 1];
  const testBest = p.tests[level.id]?.best;
  const nextId = C.nextLevel(level.id);

  put(root,
    back('#/course', 'All levels'),
    h('div', { class: 'page-head' },
      h('h1', {}, `${level.id} · `, h('span', { lang: 'es' }, level.name)),
      h('p', {}, level.summary),
      h('p', { class: 'small muted' }, h('strong', {}, 'Grammar: '), level.grammar)),
    h('div', { class: 'row', style: 'margin-bottom:1rem' },
      h('a', { class: 'btn', href: `#/roadmap/${level.id.toLowerCase()}` }, `🗺️ ${level.id} roadmap`),
      h('a', { class: 'btn', href: `#/dele/${level.id}` }, `Prepare for DELE ${level.id} →`)),
    !unlocked && h('div', { class: 'card notice' },
      h('strong', {}, '🔒 This level is locked'),
      h('p', { class: 'small muted', style: 'margin:.35rem 0 .6rem' },
        `Pass the ${prev.id} level test to unlock it, or take the placement quiz to skip ahead. You can still look at what it covers.`),
      h('div', { class: 'btn-row' },
        h('a', { class: 'btn', href: levelHref(prev) }, `Go to ${prev.id}`),
        h('a', { class: 'btn', href: '#/dele/placement' }, 'Placement quiz'))),
    level.status === 'outline' && h('div', { class: 'card notice' },
      h('strong', {}, 'Coming soon'),
      h('p', { class: 'small muted', style: 'margin:.35rem 0 0' }, 'This level is planned but its lessons are not written yet. Here is what it will cover.')),
    level.status === 'partial' && h('div', { class: 'card notice' },
      h('strong', {}, `Being written: ${readyUnits(level)} of ${level.units.length} units ready`),
      h('p', { class: 'small muted', style: 'margin:.35rem 0 0' }, 'The units with lessons you can open are ready to study, with their unit reviews. The rest are on the way; the level test opens once the whole level is written.')),
    level.status === 'full' && h('div', { class: 'card', style: 'margin-bottom:1rem' },
      h('div', { class: 'row spread' },
        h('div', {}, h('strong', {}, `${s.done} / ${s.total} lessons done`),
          h('div', { class: 'small muted' }, `${s.reviewsPassed} / ${s.units} unit reviews passed`, s.avg != null ? ` · quiz average ${s.avg}%` : '')),
        unlocked && (C.canTakeLevelTest(cur, p, level.id)
          ? h('a', { class: `btn ${C.testPassed(p, level.id) ? '' : 'primary'}`, href: `${levelHref(level)}/test` },
            C.testPassed(p, level.id) ? `Level test · best ${testBest}%` : `Take the ${level.id} level test`)
          : h('span', { class: 'chip', title: 'Pass every unit review first' }, `🔒 Level test`))),
      h('div', { style: 'margin-top:.6rem' }, bar(s.done, s.total)),
      h('p', { class: 'small muted', style: 'margin:.6rem 0 0' },
        `Pass each unit review (${C.TEST_PASS}%) to open the level test. Scoring ${C.TEST_PASS}% on it`,
        nextId ? ` unlocks ${nextId}.` : ' completes the course.')),
    h('div', { class: 'stack' }, level.units.map((unit, i) => unitCard(level, unit, i, p, unlocked))));
}

function unitCard(level, unit, i, p, unlocked) {
  const open = C.unitReady(level, unit) && unlocked;
  const review = p.reviews[unit.id]?.best;
  return h('section', { class: 'card' },
    h('div', { class: 'row spread' },
      h('div', {},
        h('div', { class: 'small muted', style: 'font-weight:700;text-transform:uppercase;letter-spacing:.06em' }, `Unit ${i + 1}`),
        h('h2', { style: 'margin:.1rem 0', lang: 'es' }, unit.title),
        h('div', { class: 'small muted' }, unit.summary)),
      open && h('a', { class: 'btn small', href: `${levelHref(level)}/review/${unit.id}` },
        review != null ? `Review · best ${review}%${C.reviewPassed(p, unit.id) ? ' ✓' : ''}` : 'Unit review')),
    h('ol', { class: 'lesson-list' }, unit.lessons.map(lesson => {
      const best = p.lessons[lesson.id]?.best;
      const done = C.lessonDone(p, lesson.id);
      const inner = [
        h('span', { class: `lesson-dot${done ? ' done' : ''}`, 'aria-hidden': 'true' }, done ? '✓' : ''),
        h('span', { class: 'list-main' }, h('span', { class: 'es', lang: 'es' }, lesson.title), h('span', { class: 'en' }, lesson.en)),
        best != null ? h('span', { class: `chip${done ? ' primary' : ''}` }, `${best}/${C.QUIZ_LENGTH}`) : null,
      ];
      return h('li', {}, open
        ? h('a', { class: 'lesson-link', href: lessonHref(level, lesson), 'aria-label': `${lesson.title}${done ? ' (done)' : ''}` }, inner)
        : h('div', { class: 'lesson-link disabled' }, inner));
    })));
}

// ---------------------------------------------------------------------------
// Lesson
// ---------------------------------------------------------------------------

async function renderLesson(root, cur, found, sectionId, alive) {
  const { level, unit, unitIndex, lesson: meta, lessonIndex } = found;
  const lesson = await loadContent(C.contentPath(meta.id));
  if (!alive()) return;
  const section = SECTIONS.find(s => s[0] === sectionId)?.[0] || 'goals';
  const idx = SECTIONS.findIndex(s => s[0] === section);
  const p = store.getCourse();
  const done = C.lessonDone(p, meta.id);

  put(root,
    back(levelHref(level), `${level.id} · Unit ${unitIndex + 1}`),
    h('div', { class: 'page-head', style: 'margin-bottom:1rem' },
      h('div', { class: 'small muted', style: 'font-weight:700' }, `${level.id} · Unit ${unitIndex + 1} · Lesson ${lessonIndex + 1}`, done ? ' · ✓ done' : ''),
      h('h1', { lang: 'es', style: 'margin:.15rem 0' }, lesson.title),
      h('p', {}, meta.en)),
    h('nav', { class: 'tabs scroll-tabs lesson-steps', 'aria-label': 'Lesson sections' },
      SECTIONS.map(([id, label], i) => h('a', {
        href: lessonHref(level, meta, id), class: id === section ? 'active' : '', 'aria-current': id === section ? 'step' : null,
      }, `${i + 1}. ${label}`))),
    sectionView(section, lesson, { level, unit, meta, cur }),
    section === 'text' && storyLink(meta.id),
    h('div', { class: 'row spread', style: 'margin-top:1.25rem' },
      idx > 0 ? h('a', { class: 'btn', href: lessonHref(level, meta, SECTIONS[idx - 1][0]) }, `← ${SECTIONS[idx - 1][1]}`) : h('span'),
      idx < SECTIONS.length - 1 ? h('a', { class: 'btn primary', href: lessonHref(level, meta, SECTIONS[idx + 1][0]) }, `${SECTIONS[idx + 1][1]} →`) : h('span')));
}

function sectionView(section, lesson, ctx) {
  switch (section) {
    case 'vocab': return vocabView(lesson);
    case 'grammar': return grammarView(lesson.grammar);
    case 'text': return textView(lesson.text);
    case 'practice': return practiceView(lesson, ctx);
    case 'task': return taskView(lesson.task);
    case 'quiz': return quizView(lesson, ctx);
    default: return goalsView(lesson);
  }
}

function goalsView(lesson) {
  return h('div', { class: 'card' },
    h('h2', {}, 'In this lesson'),
    h('ul', { class: 'goal-list' }, lesson.goals.map(g => h('li', {}, g))),
    lesson.intro && h('p', { class: 'muted' }, lesson.intro),
    h('p', { class: 'small muted', style: 'margin-bottom:0' },
      `Finish with the quiz: ${C.LESSON_PASS} of ${C.QUIZ_LENGTH} completes the lesson and adds its words to your Course flashcards.`));
}

function vocabView(lesson) {
  return h('div', { class: 'card' },
    h('h2', {}, 'Words and phrases'),
    h('ul', { class: 'list' }, lesson.vocab.map(v => h('li', { class: 'list-item' },
      playButton(v.es, { label: `Listen: ${v.es}` }),
      h('div', { class: 'list-main' },
        h('div', { class: 'es', lang: 'es' }, v.es),
        h('div', { class: 'en' }, v.en),
        v.ex && h('div', { class: 'ex row', style: 'white-space:normal;gap:.4rem;margin-top:.2rem' },
          h('span', { lang: 'es' }, v.ex), playButton(v.ex, { label: 'Listen to the example' })))))));
}

const paragraphs = text => (Array.isArray(text) ? text : [text]).map(t => h('p', {}, t));

function grammarView(g) {
  return h('div', { class: 'card' },
    h('h2', {}, g.title),
    paragraphs(g.explanation),
    g.table && h('div', { class: 'table-wrap' }, h('table', { class: 'data-table grammar-table' },
      g.table.head && h('thead', {}, h('tr', {}, g.table.head.map(c => h('th', {}, c)))),
      h('tbody', {}, g.table.rows.map(r => h('tr', {}, r.map(c => h('td', { lang: 'es' }, c))))))),
    g.examples?.length > 0 && [h('h3', {}, 'Examples'),
      h('ul', { class: 'list' }, g.examples.map(e => h('li', { class: 'list-item' },
        playButton(e.es, { label: 'Listen' }),
        h('div', { class: 'list-main' }, h('div', { class: 'es', lang: 'es' }, e.es), h('div', { class: 'en' }, e.en)))))],
    g.note && h('p', { class: 'small muted notice' }, '💡 ', g.note));
}

function textView(t) {
  const spoken = t.lines ? t.lines.map(l => l.es).join(' ') : (Array.isArray(t.body) ? t.body.join(' ') : t.body);
  return h('div', { class: 'card' },
    h('div', { class: 'row spread' }, h('h2', { lang: 'es', style: 'margin:0' }, t.title),
      h('span', { class: 'row', style: 'gap:.4rem' }, h('span', { class: 'small muted' }, 'Listen'), playButton(spoken, { label: 'Listen to the text' }))),
    t.kind && h('p', { class: 'small muted' }, t.kind === 'dialogue' ? 'Dialogue' : t.kind === 'reading' ? 'Reading' : t.kind),
    h('div', { class: 'passage', lang: 'es' }, t.lines
      ? h('dl', { class: 'dialogue' }, t.lines.map(l => [h('dt', {}, l.who), h('dd', {}, l.es)]))
      : paragraphs(t.body)),
    t.en && h('details', { style: 'margin-top:.75rem' }, h('summary', {}, 'Show the English translation'),
      h('div', { class: 'muted' }, paragraphs(t.en))));
}

// Grades and marks every question, and keeps the ones answered wrong in My mistakes.
function gradeAll(items, made, from, href) {
  const results = made.map((m, i) => { const r = C.grade(items[i], m.response()); m.mark(r); return r; });
  store.logResults(made.flatMap((m, i) => (m.answered() ? [[fromCourse(items[i], from, href), C.countsAsRight(results[i])]] : [])));
  return results;
}

function itemList(items) {
  const made = items.map((item, i) => makeItem(item, i + 1));
  return { made, el: h('ol', { class: 'dele-items' }, made.map(m => m.el)) };
}

function practiceView(lesson, { level, meta }) {
  const wrap = h('div');
  const draw = () => {
    const { made, el } = itemList(lesson.exercises);
    const result = h('p', { class: 'small', role: 'status', style: 'margin:0' });
    const check = h('button', { class: 'btn primary', type: 'button' }, 'Check answers');
    const again = h('button', { class: 'btn', type: 'button', hidden: true, onclick: draw }, 'Try again');
    check.addEventListener('click', () => {
      const results = gradeAll(lesson.exercises, made, `${meta.title} · practice`, lessonHref(level, meta, 'practice'));
      const s = C.score(results);
      result.textContent = `${s.right} / ${s.total} right.`;
      check.hidden = true;
      again.hidden = false;
    });
    wrap.replaceChildren(h('div', { class: 'card' },
      h('h2', {}, 'Practice'),
      h('p', { class: 'small muted' }, 'Answer them all, then check. Accents are optional here.'),
      el,
      h('div', { class: 'row', style: 'margin-top:1rem' }, check, again, result)));
  };
  draw();
  return wrap;
}

function taskView(task) {
  const speaking = task.kind === 'speaking';
  const text = h('textarea', { rows: 6, lang: 'es', placeholder: speaking ? 'Optional: jot down notes before you speak.' : 'Escribe aquí…', class: 'task-text' });
  const words = h('span', { class: 'small muted' });
  const count = () => { const n = text.value.trim().split(/\s+/).filter(Boolean).length; words.textContent = `${n} word${n === 1 ? '' : 's'}`; };
  text.addEventListener('input', count);
  count();
  return h('div', { class: 'card stack' },
    h('div', {}, h('span', { class: 'chip primary' }, speaking ? '🗣 Speaking' : '✍ Writing')),
    h('p', { class: 'writing-prompt', style: 'margin:0' }, task.prompt),
    speaking && h('p', { class: 'small muted', style: 'margin:0' }, 'Say it out loud. Recording yourself on your phone and listening back helps a lot.'),
    text, !speaking && words,
    h('div', {}, h('h3', {}, 'Check yourself'),
      h('ul', { class: 'checklist' }, task.checklist.map(c => h('li', {}, h('label', {}, h('input', { type: 'checkbox' }), ' ', c))))),
    task.model && h('details', {}, h('summary', {}, 'See a model answer'), h('div', { lang: 'es', class: 'dele-text', style: 'margin-top:.5rem' }, paragraphs(task.model))));
}

function quizView(lesson, { level, meta, cur }) {
  const wrap = h('div');
  const draw = () => {
    const { made, el } = itemList(lesson.quiz);
    const msg = h('p', { class: 'small muted', role: 'status', style: 'margin:0' });
    const submit = h('button', { class: 'btn primary', type: 'button' }, 'Submit quiz');
    const out = h('div');
    submit.addEventListener('click', () => {
      if (!made.every(m => m.answered()) && !confirm('Some questions are unanswered. Submit anyway?')) return;
      const results = gradeAll(lesson.quiz, made, `${meta.title} · quiz`, lessonHref(level, meta, 'quiz'));
      submit.hidden = true;
      out.replaceChildren(lessonResult(lesson, meta, level, cur, C.score(results), draw));
      out.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    wrap.replaceChildren(h('div', { class: 'card' },
      h('h2', {}, 'Lesson quiz'),
      h('p', { class: 'small muted' }, `${C.QUIZ_LENGTH} questions. Get ${C.LESSON_PASS} right to complete the lesson.`),
      el,
      h('div', { class: 'row', style: 'margin-top:1rem' }, submit, msg)), out);
  };
  draw();
  return wrap;
}

function lessonResult(lesson, meta, level, cur, s, retry) {
  const before = store.getCourse();
  const wasDone = C.lessonDone(before, meta.id);
  const p = store.saveCourse(C.recordLesson(before, meta.id, s.right, today()));
  store.logEvent('lessons');
  const passed = s.right >= C.LESSON_PASS;
  let added = 0;
  if (passed) {
    const tag = meta.id.slice(0, 6); // e.g. a1-u01
    added = store.addCardsIfMissing(lesson.vocab.map(v => ({ es: v.es, en: v.en, example: v.ex || '', tag, deck: 'course' })));
  }
  const all = C.allLessons(cur);
  const here = all.findIndex(x => x.lesson.id === meta.id);
  const unit = all[here].unit;
  const following = all[here + 1];
  const endOfUnit = !following || following.unit !== unit;
  const nextOpen = following && C.unitReady(following.level, following.unit) && C.isUnlocked(p, following.level.id);
  return h('div', { class: `card empty stack dele-result${passed ? ' good' : ''}`, style: 'margin-top:1rem' },
    h('h2', {}, `${s.right} / ${s.total}`),
    h('p', {}, passed ? (wasDone ? '¡Muy bien! Lesson still complete.' : '¡Muy bien! Lesson complete.') : `You need ${C.LESSON_PASS} to complete the lesson. Look back at the grammar and try again.`),
    passed && h('p', { class: 'small muted' }, added ? `Added ${added} word${added === 1 ? '' : 's'} to your Course flashcards.` : 'These words are already in your flashcards.'),
    h('div', { class: 'btn-row', style: 'justify-content:center' },
      h('button', { class: 'btn', type: 'button', onclick: retry }, 'Try again'),
      passed && nextOpen ? h('a', { class: 'btn primary', href: lessonHref(following.level, following.lesson) }, 'Next lesson →')
        : h('a', { class: `btn${passed ? ' primary' : ''}`, href: levelHref(level) }, `Back to ${level.id}`),
      passed && endOfUnit && h('a', { class: 'btn', href: `${levelHref(level)}/review/${unit.id}` }, 'Unit review')),
    passed && storyLink(meta.id));
}

// "Read a story that uses these words": comprehensible input for the lesson (data/stories.js).
function storyLink(lessonId) {
  const s = storiesForLesson(lessonId)[0];
  if (!s) return null;
  return h('a', { class: 'card story-tile', href: `#/stories/${s.id}`, style: 'margin-top:1rem;text-align:left' },
    h('span', { class: 'story-pic', 'aria-hidden': 'true' }, s.pic),
    h('span', { class: 'story-meta' },
      h('span', { class: 'small muted', style: 'font-weight:700' }, '📖 Read a story that uses these words'),
      h('strong', { lang: 'es' }, s.title),
      h('span', { class: 'small muted' }, `${s.en} · ${s.level} · read it or listen to it`)));
}

// ---------------------------------------------------------------------------
// Unit review and level test
// ---------------------------------------------------------------------------

async function loadLessons(metas) {
  return Promise.all(metas.map(m => loadContent(C.contentPath(m.id))));
}

async function renderReview(root, cur, { level, unit, unitIndex }, alive) {
  const lessons = await loadLessons(unit.lessons);
  if (!alive()) return;
  put(root,
    back(levelHref(level), level.id),
    h('div', { class: 'page-head' },
      h('h1', {}, `Unit ${unitIndex + 1} review`),
      h('p', { lang: 'es' }, unit.title, h('span', { class: 'muted' }, ` · ${C.REVIEW_LENGTH} questions from the unit's lessons. ${C.TEST_PASS}% to pass.`))));
  runTest(root, C.buildTest(lessons, C.REVIEW_LENGTH), `Unit ${unitIndex + 1} review (${level.id})`, (s) => {
    const p = store.saveCourse(C.recordReview(store.getCourse(), unit.id, s.pct, today()));
    const passed = s.pct >= C.TEST_PASS;
    const nextUnit = level.units[unitIndex + 1];
    return [
      h('p', {}, passed ? '¡Enhorabuena! Unit review passed.' : `You need ${C.TEST_PASS}% to pass. Revise the lessons and try again.`),
      h('div', { class: 'btn-row', style: 'justify-content:center' },
        passed && C.canTakeLevelTest(cur, p, level.id) ? h('a', { class: 'btn primary', href: `${levelHref(level)}/test` }, `Take the ${level.id} level test`)
          : passed && nextUnit ? h('a', { class: 'btn primary', href: lessonHref(level, nextUnit.lessons[0]) }, `Start unit ${unitIndex + 2} →`)
            : null,
        h('a', { class: 'btn', href: levelHref(level) }, `Back to ${level.id}`))];
  });
}

async function renderLevelTest(root, cur, level, alive) {
  const p = store.getCourse();
  root.append(back(levelHref(level), level.id), h('div', { class: 'page-head' },
    h('h1', {}, `${level.id} level test`),
    h('p', {}, `${C.LEVEL_TEST_LENGTH} questions from the whole level. ${C.TEST_PASS}% to pass${C.nextLevel(level.id) ? ` and unlock ${C.nextLevel(level.id)}` : ''}.`)));
  if (!C.canTakeLevelTest(cur, p, level.id)) {
    const left = level.units.filter(u => !C.reviewPassed(p, u.id));
    root.append(h('div', { class: 'card' },
      h('p', {}, level.status === 'full' ? 'Pass every unit review first. Still to go:' : 'This level is not written yet.'),
      h('ul', {}, left.map(u => h('li', { lang: 'es' }, `Unit ${level.units.indexOf(u) + 1}: ${u.title}`))),
      h('a', { class: 'btn', href: levelHref(level) }, `Back to ${level.id}`)));
    return;
  }
  const lessons = await loadLessons(level.units.flatMap(u => u.lessons));
  if (!alive()) return;
  runTest(root, C.buildTest(lessons, C.LEVEL_TEST_LENGTH), `${level.id} level test`, (s) => {
    const nextId = C.nextLevel(level.id);
    store.saveCourse(C.recordLevelTest(store.getCourse(), level.id, s.pct, today()));
    const passed = s.pct >= C.TEST_PASS;
    return [
      h('p', {}, passed ? (nextId ? `¡Enhorabuena! You passed ${level.id}. ${nextId} is now unlocked.` : '¡Enhorabuena! You have completed the course.')
        : `You need ${C.TEST_PASS}% to pass. Have another look at the units you found hardest.`),
      h('div', { class: 'btn-row', style: 'justify-content:center' },
        passed && nextId ? h('a', { class: 'btn primary', href: `#/course/${nextId.toLowerCase()}` }, `Go to ${nextId} →`) : null,
        h('a', { class: 'btn', href: `#/dele/${level.id}` }, `Try DELE ${level.id} practice`),
        h('a', { class: 'btn', href: levelHref(level) }, `Back to ${level.id}`))];
  });
}

// Shows all questions, grades them on submit, then shows the score and whatever onDone returns.
function runTest(root, items, from, onDone) {
  const wrap = h('div');
  root.append(wrap);
  const { made, el } = itemList(items);
  const submit = h('button', { class: 'btn primary', type: 'button' }, 'Submit');
  const out = h('div');
  submit.addEventListener('click', () => {
    if (!made.every(m => m.answered()) && !confirm('Some questions are unanswered. Submit anyway?')) return;
    const results = gradeAll(items, made, from, location.hash);
    submit.hidden = true;
    store.logEvent('lessons');
    const s = C.score(results);
    out.replaceChildren(h('div', { class: `card empty stack dele-result${s.pct >= C.TEST_PASS ? ' good' : ''}`, style: 'margin-top:1rem' },
      h('h2', {}, `${s.right} / ${s.total} · ${s.pct}%`), onDone(s),
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => location.reload() }, 'New set of questions')));
    out.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  wrap.append(h('div', { class: 'card' }, el, h('div', { style: 'margin-top:1rem' }, submit)), out);
}
