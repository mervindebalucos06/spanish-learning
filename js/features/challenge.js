// Daily challenge (#/challenge): 5 quick questions, the same for everyone today. Free for all.
// The score can be shared ("Hablalia #12 🇪🇸 4/5 🟩🟩🟥🟩🟩"), which brings new learners in.
import { h } from '../ui/dom.js';
import * as store from '../store.js';
import { today, addDays } from '../lib/dates.js';
import { buildChallenge, challengeNumber, challengeStreak, shareText, LENGTH } from '../lib/challenge.js';
import { playButton, stopAll } from '../ui/play-button.js';

const RECORD = 'challenge';
const siteUrl = () => location.origin + location.pathname + '#/challenge';

export function mount(root) {
  const d = today();
  const body = h('div');
  root.append(
    h('div', { class: 'page-head' },
      h('h1', {}, `Daily challenge #${challengeNumber(d)}`),
      h('p', {}, `${LENGTH} questions, the same for everyone today. One try a day: share your score and come back tomorrow for a new one.`)),
    body);
  const done = store.getRecord(RECORD)[d];
  if (done) result(body, d, done); else play(body, d);
  return () => stopAll();
}

function play(body, d) {
  const qs = buildChallenge(d);
  const answers = [];
  const show = () => {
    stopAll();
    if (answers.length === qs.length) {
      store.setRecord(RECORD, { ...store.getRecord(RECORD), [d]: answers });
      store.logEvent('challenges');
      result(body, d, answers);
      return;
    }
    const i = answers.length, q = qs[i];
    let chosen = false;
    const next = h('button', { class: 'btn primary block', type: 'button', hidden: true, onclick: show }, i + 1 === qs.length ? 'See my score →' : 'Next →');
    const buttons = q.options.map((o, k) => h('button', {
      class: 'btn block challenge-option', type: 'button', lang: q.kind === 'meaning' ? 'en' : 'es',
      onclick: () => {
        if (chosen) return;
        chosen = true;
        const right = k === q.answer;
        answers.push(right);
        buttons.forEach((b, j) => { b.disabled = true; if (j === q.answer) b.classList.add('ok'); else if (j === k) b.classList.add('bad'); });
        feedback.textContent = right ? '¡Correcto! 🎉' : `Not quite: “${q.options[q.answer]}”.`;
        feedback.className = `challenge-feedback ${right ? 'good' : 'wrong'}`;
        next.hidden = false;
        next.focus();
      },
    }, o));
    const feedback = h('p', { class: 'challenge-feedback', 'aria-live': 'polite' });
    body.replaceChildren(h('div', { class: 'card stack' },
      h('div', { class: 'session-head' },
        h('span', { class: 'small muted' }, `${i + 1} / ${qs.length}`),
        h('div', { class: 'progress', role: 'progressbar', 'aria-valuemin': 0, 'aria-valuemax': qs.length, 'aria-valuenow': i },
          h('div', { style: `width:${(i / qs.length) * 100}%` }))),
      h('div', { class: 'row spread' },
        h('h2', { style: 'margin:0', lang: q.kind === 'meaning' ? 'es' : 'en' }, q.prompt),
        q.kind === 'meaning' && playButton(q.es, { label: `Listen: ${q.es}` })),
      q.sub && h('div', { class: 'small muted' }, q.sub),
      h('div', { class: 'stack' }, buttons),
      feedback, next));
  };
  show();
}

function result(body, d, answers) {
  const right = answers.filter(Boolean).length;
  const streak = challengeStreak(store.getRecord(RECORD), d);
  const text = shareText(d, answers, streak, siteUrl());
  const status = h('p', { class: 'small muted', 'aria-live': 'polite', style: 'margin:0' });
  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ text }); return; }
      await navigator.clipboard.writeText(text);
      status.textContent = 'Copied! Paste it in a chat or post.';
    } catch (e) {
      if (e?.name !== 'AbortError') status.textContent = 'Couldn’t share. Copy the text above instead.';
    }
  };
  const msg = right === LENGTH ? '¡Perfecto! 🏆' : right >= 3 ? '¡Muy bien! 👏' : '¡Ánimo! Tomorrow is a new one 💪';
  body.replaceChildren(
    h('div', { class: 'card empty stack challenge-result' },
      h('h2', {}, `${right} / ${answers.length}`),
      h('div', { class: 'challenge-squares', 'aria-label': `${right} right out of ${answers.length}` }, answers.map(r => (r ? '🟩' : '🟥')).join('')),
      h('p', {}, msg),
      h('p', { class: 'small muted' }, streak > 1 ? `🔥 ${streak} days in a row` : 'Do it again tomorrow to start a streak.'),
      h('pre', { class: 'challenge-share' }, text),
      h('div', { class: 'btn-row', style: 'justify-content:center' },
        h('button', { class: 'btn primary', type: 'button', onclick: share }, '📤 Share my score'),
        h('a', { class: 'btn', href: '#/leaderboard' }, '🏆 Leaderboard')),
      status,
      h('p', { class: 'small muted' }, `Next challenge: tomorrow (#${challengeNumber(addDays(d, 1))}).`)));
}

// Progress-page card.
export function challengeCard() {
  const d = today();
  const done = store.getRecord(RECORD)[d];
  const streak = challengeStreak(store.getRecord(RECORD), d);
  return h('div', { class: 'card row spread challenge-card', style: 'margin-top:1rem' },
    h('div', {},
      h('h2', { style: 'margin:0' }, `🎯 Daily challenge #${challengeNumber(d)}`),
      h('div', { class: 'small muted' }, done
        ? `Today: ${done.filter(Boolean).length}/${done.length}${streak > 1 ? ` · 🔥 ${streak} days in a row` : ''}. New one tomorrow.`
        : `${LENGTH} quick questions, the same for everyone. Can you get them all?`)),
    h('a', { class: `btn${done ? '' : ' primary'}`, href: '#/challenge' }, done ? 'See score' : 'Play →'));
}
