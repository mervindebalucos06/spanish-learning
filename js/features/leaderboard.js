// Weekly leaderboard (#/leaderboard): learners who join are ranked by this week's points
// (js/lib/points.js) under a name they choose. Free for everyone; needs an account.
// The choice to join and the name are saved in the record 'leaderboard' = { joined, name }.
import { h, segmented } from '../ui/dom.js';
import * as store from '../store.js';
import * as cloud from '../cloud.js';
import { today, addDays } from '../lib/dates.js';
import { weekStart, weekPoints, cleanName } from '../lib/points.js';

const RECORD = 'leaderboard';
const settings = () => store.getRecord(RECORD);
const myPoints = week => weekPoints({ activity: store.getActivity(), input: store.getInput(), challenge: store.getRecord('challenge') }, week);
const fmtWeek = start => new Date(start + 'T12:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

// Posts this week's points if the learner has joined (quietly; used by the page and the Progress card).
export async function syncLeaderboard() {
  const s = settings();
  if (!s.joined || !cloud.enabled || !cloud.getState().user) return false;
  const week = weekStart(today());
  try { await cloud.postWeekPoints(week, myPoints(week), s.name); return true; } catch { return false; }
}

export function mount(root) {
  const body = h('div');
  root.append(
    h('div', { class: 'page-head' },
      h('h1', {}, '🏆 Weekly leaderboard'),
      h('p', {}, 'Practise this week to climb the board. It starts again every Monday, so everyone has a chance.')),
    body);
  let week = weekStart(today());
  let alive = true;

  const draw = async () => {
    if (!alive) return;
    const s = cloud.getState();
    if (!cloud.enabled) { body.replaceChildren(h('div', { class: 'card' }, h('p', {}, 'The leaderboard needs accounts, which aren’t set up on this site.'))); return; }
    if (!s.ready) { body.replaceChildren(h('p', { class: 'muted' }, 'Loading…')); return; }
    if (!s.user) {
      body.replaceChildren(pointsCard(week), h('div', { class: 'card stack', style: 'margin-top:1rem' },
        h('h2', { style: 'margin:0' }, 'Sign in to join'),
        h('p', { class: 'muted', style: 'margin:0' }, 'The leaderboard is for learners with an account (free). You choose the name it shows.'),
        h('div', {}, h('button', { class: 'btn primary', type: 'button', onclick: () => cloud.signInWithGoogle() }, 'Sign in with Google'))));
      return;
    }
    const me = settings();
    const board = h('div', { class: 'card', style: 'margin-top:1rem' }, h('p', { class: 'muted' }, 'Loading the board…'));
    body.replaceChildren(pointsCard(week), me.joined ? joinedCard(me) : joinCard(s.user), weekPicker(), board);
    if (me.joined) await syncLeaderboard();
    try {
      const rows = await cloud.weekLeaderboard(week);
      if (alive) board.replaceChildren(...boardRows(rows, s.isAdmin));
    } catch (e) {
      const missing = /week_leaderboard|function|schema cache|404/i.test(String(e?.message || e?.code || e));
      board.replaceChildren(h('p', { class: 'muted' }, missing ? 'The leaderboard isn’t switched on yet. (Admin: run supabase/leaderboard.sql in Supabase.)' : 'Couldn’t load the board. Check your connection and try again.'));
    }
  };

  const weekPicker = () => {
    const now = weekStart(today());
    return h('div', { style: 'margin-top:1rem' }, segmented('Week', [[now, 'This week'], [addDays(now, -7), 'Last week']], week, v => { week = v; draw(); }));
  };

  const joinCard = user => {
    const input = h('input', { type: 'text', maxlength: 30, value: cleanName((user.name || '').split(' ')[0]), 'aria-label': 'Name on the leaderboard', placeholder: 'Your name or a nickname' });
    const err = h('p', { class: 'small', style: 'color:var(--bad);margin:0', 'aria-live': 'polite' });
    return h('div', { class: 'card stack', style: 'margin-top:1rem' },
      h('h2', { style: 'margin:0' }, 'Join the leaderboard'),
      h('p', { class: 'small muted', style: 'margin:0' }, 'Only this name and your weekly points are shown to other learners. You can leave any time.'),
      h('div', { class: 'row' }, input,
        h('button', { class: 'btn primary', type: 'button', onclick: () => {
          const name = cleanName(input.value);
          if (!name) { err.textContent = 'Pick a name (letters and numbers).'; return; }
          store.setRecord(RECORD, { joined: true, name });
          draw();
        } }, 'Join')),
      err);
  };

  const joinedCard = me => h('div', { class: 'card row spread', style: 'margin-top:1rem' },
    h('div', {}, h('div', { class: 'small muted' }, 'You’re on the board as'), h('strong', {}, me.name)),
    h('div', { class: 'btn-row' },
      h('button', { class: 'btn ghost small', type: 'button', onclick: () => {
        const name = cleanName(prompt('Name on the leaderboard:', me.name) || '');
        if (name) { store.setRecord(RECORD, { joined: true, name }); draw(); }
      } }, 'Change name'),
      h('button', { class: 'btn ghost small', type: 'button', onclick: async () => {
        if (!confirm('Leave the leaderboard? Your name and points are removed from every week.')) return;
        try { await cloud.leaveLeaderboard(); } catch {}
        store.setRecord(RECORD, { joined: false, name: me.name });
        draw();
      } }, 'Leave')));

  const boardRows = (rows, isAdmin) => {
    if (!rows.length) return [h('p', { class: 'muted', style: 'margin:0' }, 'Nobody on the board yet this week. Be the first!')];
    return [h('ol', { class: 'leaderboard' }, rows.map(r => h('li', { class: `leader-row${r.is_me ? ' me' : ''}` },
      h('span', { class: 'leader-place' }, r.place <= 3 ? ['🥇', '🥈', '🥉'][r.place - 1] : r.place),
      h('span', { class: 'leader-name' }, r.name, r.is_me ? ' (you)' : ''),
      h('b', { class: 'leader-points' }, `${r.points} pts`),
      isAdmin && r.user_id && !r.is_me && h('button', { class: 'btn ghost small', type: 'button', title: 'Remove from the leaderboard', onclick: async () => {
        if (confirm(`Remove “${r.name}” from the leaderboard?`)) { await cloud.removeFromLeaderboard(r.user_id); draw(); }
      } }, '✕'))))];
  };

  const onCloud = () => draw();
  window.addEventListener('cloud-change', onCloud);
  draw();
  return () => { alive = false; window.removeEventListener('cloud-change', onCloud); };
}

function pointsCard(week) {
  const pts = myPoints(week);
  return h('div', { class: 'card hero' },
    h('div', {},
      h('div', { class: 'hero-label' }, `Your points · week of ${fmtWeek(week)}`),
      h('div', { class: 'hero-value' }, pts, h('span', { class: 'hero-unit' }, ' pts'))),
    h('div', { class: 'hero-side small' },
      h('p', { style: 'margin:0 0 .3rem' }, 'How to earn points:'),
      h('div', { class: 'muted' }, '1 per minute of stories or videos · 1 per flashcard or verb answer · 10 per lesson · 3 per quiz, reading or story · 2 per daily challenge answer right')));
}

// Progress-page card.
export function leaderboardCard() {
  const week = weekStart(today());
  const joined = settings().joined;
  if (joined) syncLeaderboard();
  return h('div', { class: 'card row spread', style: 'margin-top:1rem' },
    h('div', {},
      h('h2', { style: 'margin:0' }, '🏆 Weekly leaderboard'),
      h('div', { class: 'small muted' }, `${myPoints(week)} points this week. ${joined ? 'See where you rank.' : 'Join to see how you compare.'}`)),
    h('a', { class: `btn${joined ? '' : ' primary'}`, href: '#/leaderboard' }, joined ? 'See the board' : 'Join →'));
}
