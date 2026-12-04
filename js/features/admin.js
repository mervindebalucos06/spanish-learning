import { h, segmented } from '../ui/dom.js';
import * as cloud from '../cloud.js';
import { avatar } from './account.js';
import { today, addDays, parseKey } from '../lib/dates.js';

const SORTS = {
  recent: ['Last active', (a, b) => (b.summary.lastActive || '').localeCompare(a.summary.lastActive || '')],
  streak: ['Streak', (a, b) => (b.summary.streak || 0) - (a.summary.streak || 0)],
  reviews: ['Cards reviewed', (a, b) => (b.summary.reviews || 0) - (a.summary.reviews || 0)],
  name: ['Name', (a, b) => (a.name || '').localeCompare(b.name || '')],
};

const fmtDate = key => (key ? parseKey(key).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const pctText = v => (v == null ? '—' : `${v}%`);

export function mount(root) {
  let learners = null, error = '', sort = 'recent', query = '';

  const render = () => {
    const s = cloud.getState();
    const head = h('div', { class: 'page-head' }, h('h1', {}, 'Learners'), h('p', {}, 'Everyone who has signed in and their progress.'));
    if (!cloud.enabled || (s.ready && !s.user)) {
      root.replaceChildren(head, h('div', { class: 'card' }, 'Sign in with an admin account to see this page. ', h('a', { href: '#/account' }, 'Go to Account')));
      return;
    }
    if (!s.ready) { root.replaceChildren(head, h('div', { class: 'card muted' }, 'Loading…')); return; }
    if (!s.isAdmin) { root.replaceChildren(head, h('div', { class: 'card' }, 'This page is only for administrators.')); return; }
    if (error) { root.replaceChildren(head, h('div', { class: 'card' }, h('p', {}, 'Could not load learners.'), h('p', { class: 'muted small' }, error))); return; }
    if (!learners) {
      root.replaceChildren(head, h('div', { class: 'card muted' }, 'Loading learners…'));
      cloud.listLearners().then(rows => { learners = rows; render(); }, e => { error = e.message || String(e); render(); });
      return;
    }
    root.replaceChildren(head, overview(learners), table());
  };

  const table = () => {
    const search = h('input', { type: 'search', placeholder: 'Search name or email…', value: query, 'aria-label': 'Search learners' });
    const body = h('tbody');
    const fill = () => {
      const q = query.trim().toLowerCase();
      const rows = learners
        .filter(l => !q || `${l.name} ${l.email}`.toLowerCase().includes(q))
        .sort(SORTS[sort][1]);
      body.replaceChildren(...(rows.length ? rows.map(row) : [h('tr', {}, h('td', { colspan: 8, class: 'muted' }, 'No learners match.'))]));
    };
    search.addEventListener('input', () => { query = search.value; fill(); });
    fill();

    const csvBtn = h('button', { type: 'button', class: 'btn small' }, 'Download CSV');
    csvBtn.addEventListener('click', () => downloadCsv(learners));

    return h('div', { class: 'card' },
      h('div', { class: 'admin-tools' }, search,
        h('div', { class: 'row' }, h('span', { class: 'muted small' }, 'Sort:'),
          segmented('Sort learners', Object.entries(SORTS).map(([k, [label]]) => [k, label]), sort, v => { sort = v; fill(); }),
          csvBtn)),
      h('div', { class: 'table-scroll' },
        h('table', { class: 'admin-table' },
          h('thead', {}, h('tr', {}, ['Learner', 'Last active', 'Streak', 'Cards reviewed', 'Card accuracy', 'Verb accuracy', 'DELE', 'Joined'].map(t => h('th', { scope: 'col' }, t)))),
          body)));
  };

  render();
  window.addEventListener('cloud-change', render);
  return () => window.removeEventListener('cloud-change', render);
}

function overview(learners) {
  const d = today();
  const weekAgo = addDays(d, -6);
  const activeToday = learners.filter(l => l.summary?.lastActive === d).length;
  const activeWeek = learners.filter(l => (l.summary?.lastActive || '') >= weekAgo).length;
  const reviews = learners.reduce((s, l) => s + (l.summary?.reviews || 0), 0);
  const stat = (v, label) => h('div', { class: 'stat' }, h('b', {}, v), h('span', {}, label));
  return h('div', { class: 'stat-row four', style: 'margin-bottom:1rem' },
    stat(learners.length, 'learners'),
    stat(activeToday, 'active today'),
    stat(activeWeek, 'active in the last 7 days'),
    stat(reviews.toLocaleString('en-GB'), 'cards reviewed in total'));
}

function row(l) {
  const s = l.summary || {};
  const mock = s.lastMock;
  return h('tr', {},
    h('td', {}, h('div', { class: 'learner' }, avatar({ name: l.name, email: l.email, avatar: l.avatar_url }, 34),
      h('div', { class: 'learner-text' }, h('div', { class: 'learner-name' }, l.name || '—'), h('div', { class: 'muted small' }, l.email)))),
    h('td', {}, fmtDate(s.lastActive)),
    h('td', {}, s.streak ? `${s.streak} 🔥` : '0'),
    h('td', {}, (s.reviews || 0).toLocaleString('en-GB')),
    h('td', {}, pctText(s.cardAccuracy)),
    h('td', {}, pctText(s.verbAccuracy)),
    h('td', {}, mock
      ? h('span', { class: `chip ${mock.pass ? 'primary' : ''}` }, `${mock.level} mock ${Math.round(mock.total)}/100`)
      : s.deleAttempts ? `${s.deleAttempts} tasks` : '—'),
    h('td', {}, fmtDate((l.created_at || '').slice(0, 10))));
}

function downloadCsv(learners) {
  const cols = ['name', 'email', 'lastActive', 'streak', 'bestStreak', 'activeDays', 'reviews', 'cardAccuracy', 'cards', 'mastered',
    'verbAnswers', 'verbAccuracy', 'quizzes', 'readings', 'deleLevel', 'deleAttempts', 'lastMockLevel', 'lastMockScore', 'joined'];
  const cell = v => {
    if (v == null) return '';
    let t = String(v);
    if (/^[=+\-@]/.test(t) && typeof v === 'string') t = "'" + t; // keep spreadsheets from running it as a formula
    return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const lines = [cols.join(',')];
  for (const l of learners) {
    const s = l.summary || {};
    lines.push([l.name, l.email, s.lastActive, s.streak, s.bestStreak, s.activeDays, s.reviews, s.cardAccuracy, s.cards, s.mastered,
      s.verbAnswers, s.verbAccuracy, s.quizzes, s.readings, s.deleLevel, s.deleAttempts, s.lastMock?.level, s.lastMock?.total,
      (l.created_at || '').slice(0, 10)].map(cell).join(','));
  }
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
  const a = h('a', { href: url, download: `learners-${today()}.csv` });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
