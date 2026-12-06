// "Suggest a feature": anyone can send an idea; the public "You asked, I built it"
// list shows what has been built from suggestions; signed-in learners see what
// happened to theirs; admins manage everything here too.

import { h, segmented } from '../ui/dom.js';
import * as cloud from '../cloud.js';
import * as store from '../store.js';
import { CONTACT_EMAIL } from '../config.js';
import { KINDS, STATUSES, MAX_LEN, COOLDOWN_MS, checkSuggestion, unseenBuilt, safeLink, mailtoFor } from '../lib/feedback.js';
import { contactLink } from './privacy.js';

const LAST_SENT = 'hablemos-feedback:last'; // not synced: only throttles this browser
const fmtDate = s => (s ? new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const statusLabel = s => (STATUSES.find(([k]) => k === s) || [s, s])[1];

export function mount(root) {
  let built = null, mine = null, all = null, allError = '', filter = 'new';
  let alive = true;

  const render = () => {
    if (!alive) return;
    const s = cloud.getState();
    root.replaceChildren(...[
      h('div', { class: 'page-head' },
        h('h1', {}, 'Suggest a feature'),
        h('p', {}, 'What would make Hablemos better for you? Every message is read, and built ideas appear below.')),
      form(s),
      builtCard(),
      s.user && mineCard(),
      s.isAdmin && adminCard(),
    ].filter(Boolean));
  };

  // ---- The form -------------------------------------------------------------
  const form = s => {
    let kind = 'idea';
    const msg = h('textarea', { maxlength: MAX_LEN, rows: 5, placeholder: 'e.g. “Stories about football”, “a dark mode for the flashcards”, “the Play button doesn’t work on my phone”…', 'aria-label': 'Your suggestion' });
    const name = h('input', { type: 'text', maxlength: 80, autocomplete: 'name', 'data-accents': 'off' });
    const email = h('input', { type: 'email', maxlength: 200, autocomplete: 'email', inputmode: 'email', 'data-accents': 'off' });
    const trap = h('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', class: 'hp', 'aria-hidden': 'true', 'data-accents': 'off' });
    const count = h('span', { class: 'muted small' }, `0 / ${MAX_LEN}`);
    const note = h('p', { class: 'small', role: 'status', 'aria-live': 'polite' });
    const send = h('button', { type: 'submit', class: 'btn primary' }, 'Send');
    msg.addEventListener('input', () => { count.textContent = `${msg.value.length} / ${MAX_LEN}`; });

    const fail = text => { note.className = 'small fb-error'; note.replaceChildren(text); };
    const onSubmit = async e => {
      e.preventDefault();
      const err = checkSuggestion({ message: msg.value, email: email.value });
      if (err) { fail(err); msg.focus(); return; }
      if (trap.value) { done(); return; } // a bot filled the hidden field
      const last = Number(localStorage.getItem(LAST_SENT) || 0);
      if (Date.now() - last < COOLDOWN_MS) { fail('Thanks! Please wait a few seconds before sending another one.'); return; }
      send.disabled = true; send.textContent = 'Sending…';
      try {
        if (!cloud.enabled) throw new Error('no database');
        await cloud.sendFeedback({ kind, message: msg.value, name: name.value, email: email.value, page: sessionStorage.getItem('hablemos-last-page') || '' });
        localStorage.setItem(LAST_SENT, String(Date.now()));
        done();
        if (s.user) { mine = null; load(); }
      } catch (ex) {
        console.error(ex);
        send.disabled = false; send.textContent = 'Send';
        note.className = 'small fb-error';
        note.replaceChildren('It couldn’t be sent just now. ',
          CONTACT_EMAIL ? h('a', { href: mailtoFor(CONTACT_EMAIL, { kind, message: msg.value }) }, 'Send it by email instead') : 'Please try again later.', '.');
      }
    };
    const done = () => {
      box.replaceChildren(
        h('h2', {}, '¡Gracias! 💛'),
        h('p', {}, 'Your suggestion was sent. ', s.user
          ? 'You’ll see here, and on your Progress page, when it’s built.'
          : 'If it gets built, it will appear in “You asked, I built it” below.'),
        h('button', { type: 'button', class: 'btn', onclick: () => render() }, 'Send another'));
    };

    const box = h('form', { class: 'card stack fb-form', onsubmit: onSubmit },
      h('div', { class: 'row wrap' }, segmented('Kind of message', KINDS, kind, v => { kind = v; })),
      msg,
      h('div', { class: 'row between' }, count),
      !s.user && h('div', { class: 'form-grid' },
        h('label', { class: 'field' }, h('span', {}, 'Your name (optional)'), name),
        h('label', { class: 'field' }, h('span', {}, 'Email, if you’d like a reply (optional)'), email)),
      trap,
      h('div', { class: 'row wrap' }, send,
        h('span', { class: 'muted small' }, s.user
          ? `Sending as ${s.user.name}. You’ll hear back here.`
          : [h('a', { href: '#/account' }, 'Sign in'), ' to be told when your idea is built.'])),
      note,
      h('p', { class: 'muted small' }, 'Please don’t include private information. You can also write to ', contactLink(), '.'));
    return box;
  };

  // ---- You asked, I built it ---------------------------------------------------
  const builtCard = () => {
    const card = h('div', { class: 'card stack' }, h('h2', {}, '🎉 You asked, I built it'));
    if (built === null) card.append(h('p', { class: 'muted small' }, 'Loading…'));
    else if (!built.length) card.append(h('p', { class: 'muted' }, 'Nothing here yet. Your idea could be the first!'));
    else card.append(h('ul', { class: 'fb-built' }, built.map(b => h('li', {},
      h('span', { class: 'fb-date muted small' }, fmtDate(b.built_at)),
      h('span', {}, b.reply),
      safeLink(b.link) && h('a', { class: 'btn small', href: safeLink(b.link) }, 'Try it')))));
    return card;
  };

  // ---- The learner's own suggestions -----------------------------------------------
  const mineCard = () => {
    const card = h('div', { class: 'card stack' }, h('h2', {}, 'Your suggestions'));
    if (mine === null) card.append(h('p', { class: 'muted small' }, 'Loading…'));
    else if (!mine.length) card.append(h('p', { class: 'muted' }, 'You haven’t sent any yet.'));
    else card.append(h('ul', { class: 'fb-list' }, mine.map(f => h('li', {},
      h('div', { class: 'row between wrap' },
        h('span', { class: 'muted small' }, fmtDate(f.created_at)),
        h('span', { class: `chip fb-s-${f.status}` }, statusLabel(f.status))),
      h('p', { class: 'fb-msg' }, f.message),
      f.reply && h('p', { class: 'fb-reply' }, '↳ ', f.reply, ' ', safeLink(f.link) && h('a', { href: safeLink(f.link) }, 'Try it →'))))));
    return card;
  };

  // ---- Admin ---------------------------------------------------------------------
  const adminCard = () => {
    const card = h('div', { class: 'card stack' }, h('h2', {}, 'All suggestions (admin)'));
    if (allError) { card.append(h('p', { class: 'fb-error small' }, 'Could not load suggestions: ', allError, '. Has supabase/feedback.sql been run?')); return card; }
    if (all === null) { card.append(h('p', { class: 'muted small' }, 'Loading…')); return card; }
    const counts = Object.fromEntries(STATUSES.map(([k]) => [k, all.filter(f => f.status === k).length]));
    const list = h('ul', { class: 'fb-list' });
    const fill = () => {
      const rows = all.filter(f => filter === 'all' || f.status === filter);
      list.replaceChildren(...(rows.length ? rows.map(adminRow) : [h('li', { class: 'muted' }, 'None.')]));
    };
    card.append(
      segmented('Show suggestions', [...STATUSES.map(([k, l]) => [k, `${l} (${counts[k]})`]), ['all', `All (${all.length})`]], filter, v => { filter = v; fill(); }),
      h('p', { class: 'muted small' }, 'Mark one “Built” and write what you built: that sentence (never their message, name or email) is shown publicly in “You asked, I built it”, and the person who asked sees it on their Progress page.'),
      list);
    fill();
    return card;
  };

  const adminRow = f => {
    let status = f.status;
    const reply = h('textarea', { rows: 2, maxlength: 500, placeholder: 'What you built, e.g. “Stories with audio, read aloud at two speeds.”', 'aria-label': 'Public reply' });
    reply.value = f.reply || '';
    const link = h('input', { type: 'text', maxlength: 200, placeholder: '#/stories', value: f.link || '', 'aria-label': 'Link (a page of the site)', 'data-accents': 'off' });
    const msg = h('span', { class: 'small', role: 'status' });
    const save = h('button', { type: 'button', class: 'btn small primary' }, 'Save');
    save.addEventListener('click', async () => {
      if (status === 'built' && !reply.value.trim()) { msg.className = 'small fb-error'; msg.textContent = 'Write what you built first: it is what people see.'; return; }
      if (link.value.trim() && !safeLink(link.value.trim())) { msg.className = 'small fb-error'; msg.textContent = 'Links must be a page of this site, starting with #/'; return; }
      save.disabled = true;
      const patch = { status, reply: reply.value.trim() || null, link: link.value.trim() || null,
        built_at: status === 'built' ? (f.built_at || new Date().toISOString()) : null };
      try { await cloud.updateFeedback(f.id, patch); Object.assign(f, patch); msg.className = 'small muted'; msg.textContent = 'Saved ✓'; }
      catch (e) { msg.className = 'small fb-error'; msg.textContent = e.message || String(e); }
      save.disabled = false;
    });
    const del = h('button', { type: 'button', class: 'btn small' }, 'Delete');
    del.addEventListener('click', async () => {
      if (!confirm('Delete this suggestion for good?')) return;
      try { await cloud.deleteFeedback(f.id); all = all.filter(x => x !== f); render(); }
      catch (e) { msg.className = 'small fb-error'; msg.textContent = e.message || String(e); }
    });
    const who = [f.name, f.email].filter(Boolean).join(' · ') || 'Anonymous';
    return h('li', { class: 'stack' },
      h('div', { class: 'row between wrap' },
        h('span', { class: 'small' }, h('strong', {}, (KINDS.find(([k]) => k === f.kind) || ['', f.kind])[1]), ' · ', fmtDate(f.created_at), ' · ', who,
          f.email && [' ', h('a', { href: `mailto:${f.email}` }, 'reply by email')]),
        f.page && h('span', { class: 'muted small' }, 'from ', f.page)),
      h('p', { class: 'fb-msg' }, f.message),
      segmented('Status', STATUSES, status, v => { status = v; }),
      reply,
      h('div', { class: 'row wrap' }, link, save, del, msg));
  };

  // ---- Loading -------------------------------------------------------------------
  const load = () => {
    const s = cloud.getState();
    if (!cloud.enabled) { built = []; render(); return; }
    if (built === null) cloud.builtFeatures().then(r => { built = r; render(); }, () => { built = []; render(); });
    if (s.user && mine === null) cloud.listFeedback().then(r => { mine = r; markSeen(r); render(); }, () => { mine = []; render(); });
    if (s.isAdmin && all === null && !allError) cloud.listFeedback({ all: true }).then(r => { all = r; render(); }, e => { allError = e.message || String(e); render(); });
  };

  const onCloud = () => { load(); render(); };
  render();
  load();
  window.addEventListener('cloud-change', onCloud);
  return () => { alive = false; window.removeEventListener('cloud-change', onCloud); };
}

// Built suggestions the learner has now been shown don't need announcing again.
function markSeen(mine) {
  const rec = store.getRecord('feedbackSeen');
  const ids = new Set(rec.ids || []);
  const before = ids.size;
  for (const f of mine) if (f.status === 'built') ids.add(f.id);
  if (ids.size !== before) store.setRecord('feedbackSeen', { ids: [...ids] });
}

// ---- Cards for the Progress page ----------------------------------------------------

// "You asked, I built it!" for the learner whose own suggestion was built.
export function builtBanner() {
  const slot = h('div');
  let shown = false;
  const fill = () => {
    const s = cloud.getState();
    if (shown || !cloud.enabled || !s.user) return;
    shown = true;
    cloud.listFeedback().then(mine => {
      const news = unseenBuilt(mine, store.getRecord('feedbackSeen').ids || []);
      if (!news.length || !slot.isConnected) return;
      const f = news[0];
      const dismiss = () => { markSeen(mine); slot.replaceChildren(); };
      slot.replaceChildren(h('div', { class: 'card fb-banner stack', style: 'margin-top:1rem' },
        h('h2', {}, '🎉 You asked, I built it!'),
        h('p', { class: 'muted small' }, 'You suggested: “', f.message.length > 140 ? f.message.slice(0, 140) + '…' : f.message, '”'),
        f.reply && h('p', {}, f.reply),
        h('div', { class: 'row wrap' },
          safeLink(f.link) && h('a', { class: 'btn primary', href: safeLink(f.link), onclick: dismiss }, 'Try it'),
          h('button', { type: 'button', class: 'btn', onclick: dismiss }, 'Thanks!'),
          news.length > 1 && h('a', { href: '#/feedback', class: 'small' }, `and ${news.length - 1} more`))));
    }, () => {});
  };
  fill();
  // Sign-in finishes after the page is drawn; stop listening once shown or once the page is gone.
  const onCloud = () => {
    if (shown || !slot.isConnected) { window.removeEventListener('cloud-change', onCloud); return; }
    fill();
  };
  window.addEventListener('cloud-change', onCloud);
  return slot;
}

// Small "got an idea?" card with the latest built suggestion.
export function suggestCard() {
  const latest = h('div');
  if (cloud.enabled) cloud.builtFeatures().then(list => {
    if (!list.length || !latest.isConnected) return;
    const b = list[0];
    latest.replaceChildren(h('p', { class: 'small' }, h('strong', {}, 'Latest from your suggestions: '), b.reply, ' ',
      safeLink(b.link) && h('a', { href: safeLink(b.link) }, 'Try it →')));
  }, () => {});
  return h('div', { class: 'card stack', style: 'margin-top:1rem' },
    h('h2', {}, '💬 Got an idea for Hablemos?'),
    h('p', { class: 'muted' }, 'Tell me what you’d like to see: a topic, a feature, or something that isn’t working.'),
    latest,
    h('div', {}, h('a', { class: 'btn', href: '#/feedback' }, 'Suggest a feature')));
}
