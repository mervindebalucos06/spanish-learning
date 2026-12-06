// "Suggest a feature": anyone can send an idea; the public "You asked, I built it"
// list shows what has been built from suggestions; signed-in learners see what
// happened to theirs; admins manage everything here too.

import { h, segmented } from '../ui/dom.js';
import * as cloud from '../cloud.js';
import * as store from '../store.js';
import { CONTACT_EMAIL } from '../config.js';
import { KINDS, STATUSES, MAX_LEN, COOLDOWN_MS, checkSuggestion, checkReview, reviewStats, starText, unseenBuilt, safeLink, mailtoFor } from '../lib/feedback.js';
import { contactLink } from './privacy.js';

const LAST_SENT = 'hablemos-feedback:last'; // not synced: only throttles this browser
const fmtDate = s => (s ? new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
const statusLabel = s => (STATUSES.find(([k]) => k === s) || [s, s])[1];

export function mount(root, params = []) {
  let built = null, mine = null, all = null, allError = '', filter = 'new';
  let reviews = null, allReviews = null, reviewFilter = 'pending', devices = null;
  let mode = params[0] === 'review' ? 'review' : 'idea';
  let formEl = null, formUser;
  let alive = true;

  // The form is kept between redraws so nothing typed is lost when lists finish loading.
  const render = () => {
    if (!alive) return;
    const s = cloud.getState();
    if (!formEl || formUser !== (s.user?.id || '')) {
      formUser = s.user?.id || '';
      formEl = mode === 'review' ? reviewForm(s) : form(s);
    }
    root.replaceChildren(...[
      h('div', { class: 'page-head' },
        h('h1', {}, 'Suggest a feature'),
        h('p', {}, 'What would make Hablemos better for you? Every message is read. You can also write a review.')),
      formEl,
      builtCard(),
      reviewsCard(),
      s.user && mineCard(),
      s.isAdmin && adminCard(),
      s.isAdmin && adminReviewsCard(),
      s.isAdmin && newsCard(),
    ].filter(Boolean));
  };
  const redrawForm = () => { formEl = null; render(); };
  const kindPicker = () => segmented('Kind of message', [...KINDS, ['review', '⭐ Review']], mode, v => {
    const wasReview = mode === 'review';
    mode = v;
    if (wasReview !== (v === 'review')) redrawForm();
  });

  // ---- The form -------------------------------------------------------------
  const form = s => {
    const kind = () => mode;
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
        await cloud.sendFeedback({ kind: kind(), message: msg.value, name: name.value, email: email.value, page: sessionStorage.getItem('hablemos-last-page') || '' });
        localStorage.setItem(LAST_SENT, String(Date.now()));
        done();
        if (s.user) { mine = null; load(); }
      } catch (ex) {
        console.error(ex);
        send.disabled = false; send.textContent = 'Send';
        note.className = 'small fb-error';
        note.replaceChildren('It couldn’t be sent just now. ',
          CONTACT_EMAIL ? h('a', { href: mailtoFor(CONTACT_EMAIL, { kind: kind(), message: msg.value }) }, 'Send it by email instead') : 'Please try again later.', '.');
      }
    };
    const done = () => {
      box.replaceChildren(
        h('h2', {}, '¡Gracias! 💛'),
        h('p', {}, 'Your suggestion was sent. ', s.user
          ? 'You’ll see here, and on your Progress page, when it’s built.'
          : 'If it gets built, it will appear in “You asked, I built it” below.'),
        h('button', { type: 'button', class: 'btn', onclick: redrawForm }, 'Send another'));
    };

    const box = h('form', { class: 'card stack fb-form', onsubmit: onSubmit },
      h('div', { class: 'row wrap' }, kindPicker()),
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

  // ---- Writing a review ----------------------------------------------------------
  const reviewForm = s => {
    let rating = 0;
    const stars = h('div', { class: 'stars-input', role: 'radiogroup', 'aria-label': 'Your rating' });
    const drawStars = () => stars.replaceChildren(...[1, 2, 3, 4, 5].map(n => h('button', {
      type: 'button', role: 'radio', 'aria-checked': String(n === rating), 'aria-label': `${n} star${n > 1 ? 's' : ''}`,
      class: n <= rating ? 'on' : '', onclick: () => { rating = n; drawStars(); },
    }, '★')));
    drawStars();
    const body = h('textarea', { maxlength: 1000, rows: 4, placeholder: 'What do you like about Hablemos? What helped you most?', 'aria-label': 'Your review' });
    const name = h('input', { type: 'text', maxlength: 40, autocomplete: 'given-name', 'data-accents': 'off', placeholder: 'e.g. Ana from Manila' });
    if (s.user) name.value = (s.user.name || '').split(' ')[0];
    const consent = h('input', { type: 'checkbox', checked: true });
    const trap = h('input', { type: 'text', name: 'website', tabindex: '-1', autocomplete: 'off', class: 'hp', 'aria-hidden': 'true', 'data-accents': 'off' });
    const note = h('p', { class: 'small', role: 'status', 'aria-live': 'polite' });
    const send = h('button', { type: 'submit', class: 'btn primary' }, 'Send review');
    const fail = t => { note.className = 'small fb-error'; note.replaceChildren(t); };
    const onSubmit = async e => {
      e.preventDefault();
      const err = checkReview({ rating, body: body.value });
      if (err) { fail(err); return; }
      if (trap.value) { thanks(); return; }
      if (Date.now() - Number(localStorage.getItem(LAST_SENT) || 0) < COOLDOWN_MS) { fail('Thanks! Please wait a few seconds before sending another one.'); return; }
      send.disabled = true; send.textContent = 'Sending…';
      try {
        await cloud.sendReview({ rating, body: body.value, name: name.value, consent: consent.checked });
        localStorage.setItem(LAST_SENT, String(Date.now()));
        thanks();
      } catch (ex) {
        console.error(ex);
        send.disabled = false; send.textContent = 'Send review';
        fail('It couldn’t be sent just now. Please try again later.');
      }
    };
    const thanks = () => box.replaceChildren(
      h('h2', {}, '¡Muchas gracias! ⭐'),
      h('p', {}, consent.checked ? 'Your review was sent. It will appear under “What learners say” once it has been checked.' : 'Your review was sent. Only the site owner will read it.'),
      h('button', { type: 'button', class: 'btn', onclick: redrawForm }, 'Done'));
    const box = h('form', { class: 'card stack fb-form', onsubmit: onSubmit },
      h('div', { class: 'row wrap' }, kindPicker()),
      h('div', { class: 'field' }, h('span', { class: 'muted small' }, 'How would you rate Hablemos?'), stars),
      body,
      h('label', { class: 'field' }, h('span', {}, 'Name to show with your review'), name),
      h('label', { class: 'row', style: 'gap:.5rem;align-items:flex-start' }, consent,
        h('span', { class: 'small' }, 'Hablemos may show this review, with the name above, on the site.')),
      trap,
      h('div', { class: 'row wrap' }, send),
      note);
    return box;
  };

  // ---- What learners say ------------------------------------------------------------
  const reviewsCard = () => {
    const card = h('div', { class: 'card stack' });
    if (reviews == null) { card.append(h('h2', {}, '⭐ What learners say'), h('p', { class: 'muted small' }, 'Loading…')); return card; }
    const st = reviewStats(reviews);
    card.append(h('div', { class: 'row between wrap' },
      h('h2', { style: 'margin:0' }, '⭐ What learners say'),
      st.count > 0 && h('span', { class: 'review-avg' }, starText(Math.round(st.average)), ' ', h('strong', {}, st.average.toFixed(1)), h('span', { class: 'muted small' }, ` from ${st.count} review${st.count === 1 ? '' : 's'}`))));
    if (!reviews.length) {
      card.append(...[h('p', { class: 'muted' }, 'No reviews yet.'),
        mode !== 'review' && h('div', {}, h('button', { type: 'button', class: 'btn', onclick: () => { mode = 'review'; redrawForm(); window.scrollTo(0, 0); } }, 'Write the first review'))].filter(Boolean));
      return card;
    }
    card.append(h('ul', { class: 'review-list' }, reviews.map(r => reviewItem(r))));
    return card;
  };

  const adminReviewsCard = () => {
    const card = h('div', { class: 'card stack' }, h('h2', {}, 'Reviews (admin)'));
    if (allReviews == null) { card.append(h('p', { class: 'muted small' }, 'Loading…')); return card; }
    if (allReviews.error) { card.append(h('p', { class: 'fb-error small' }, 'Could not load reviews: ', allReviews.error, '. Has supabase/reviews.sql been run?')); return card; }
    const groups = { pending: r => !r.approved && r.consent, shown: r => r.approved, private: r => !r.consent };
    const list = h('ul', { class: 'fb-list' });
    const fill = () => {
      const rows = allReviews.filter(groups[reviewFilter]);
      list.replaceChildren(...(rows.length ? rows.map(adminReview) : [h('li', { class: 'muted' }, 'None.')]));
    };
    card.append(
      segmented('Show reviews', [
        ['pending', `To check (${allReviews.filter(groups.pending).length})`],
        ['shown', `On the site (${allReviews.filter(groups.shown).length})`],
        ['private', `Private (${allReviews.filter(groups.private).length})`]], reviewFilter, v => { reviewFilter = v; fill(); }),
      h('p', { class: 'muted small' }, 'A review appears in “What learners say” only after you press “Show on site”. Private ones are reviews whose writer didn’t agree to show them.'),
      list);
    fill();
    return card;
  };

  const adminReview = r => {
    const msg = h('span', { class: 'small', role: 'status' });
    const act = async (fn, after) => {
      try { await fn(); after(); reviews = null; load(); render(); }
      catch (e) { msg.className = 'small fb-error'; msg.textContent = e.message || String(e); }
    };
    return h('li', { class: 'stack' },
      reviewItem(r, true),
      h('div', { class: 'row wrap' },
        r.consent && !r.approved && h('button', { type: 'button', class: 'btn small primary', onclick: () => act(() => cloud.updateReview(r.id, { approved: true }), () => { r.approved = true; }) }, 'Show on site'),
        r.approved && h('button', { type: 'button', class: 'btn small', onclick: () => act(() => cloud.updateReview(r.id, { approved: false }), () => { r.approved = false; }) }, 'Hide'),
        h('button', { type: 'button', class: 'btn small', onclick: () => { if (confirm('Delete this review for good?')) act(() => cloud.deleteReview(r.id), () => { allReviews = allReviews.filter(x => x !== r); }); } }, 'Delete'),
        msg));
  };

  // ---- News to phones (admin) ----------------------------------------------------------
  const newsCard = () => {
    const title = h('input', { type: 'text', maxlength: 80, placeholder: 'e.g. New: 10 football stories ⚽', 'aria-label': 'Notification title' });
    const text = h('textarea', { rows: 2, maxlength: 240, placeholder: 'e.g. Read and listen to them in Stories.', 'aria-label': 'Notification message' });
    const link = h('input', { type: 'text', maxlength: 200, placeholder: '#/stories', 'aria-label': 'Page it opens', 'data-accents': 'off' });
    const msg = h('p', { class: 'small', role: 'status' });
    const send = h('button', { type: 'button', class: 'btn primary' }, devices == null ? 'Send to phones' : `Send to ${devices} device${devices === 1 ? '' : 's'}`);
    send.addEventListener('click', async () => {
      if (!title.value.trim() || !text.value.trim()) { msg.className = 'small fb-error'; msg.textContent = 'Write a title and a message.'; return; }
      if (link.value.trim() && !safeLink(link.value.trim())) { msg.className = 'small fb-error'; msg.textContent = 'The link must be a page of this site, starting with #/'; return; }
      if (!confirm('Send this notification to everyone who allows news? It can’t be taken back.')) return;
      send.disabled = true;
      try {
        const r = await cloud.sendPush({ type: 'news', title: title.value, body: text.value, url: link.value.trim() || '#/' });
        msg.className = 'small'; msg.textContent = `Sent to ${r.sent} device${r.sent === 1 ? '' : 's'}.`;
        title.value = ''; text.value = '';
      } catch (e) { msg.className = 'small fb-error'; msg.textContent = 'Couldn’t send: ' + (e.message || e) + '. Is the send-push function set up?'; }
      send.disabled = false;
    });
    return h('div', { class: 'card stack' },
      h('h2', {}, '🔔 Send news to phones (admin)'),
      h('p', { class: 'muted small' }, 'Goes to every device that turned on notifications with “News about Hablemos”. Use it rarely, for things people will be glad to hear.'),
      title, text, h('div', { class: 'row wrap' }, link, send), msg);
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
      const newlyBuilt = status === 'built' && f.status !== 'built';
      try {
        await cloud.updateFeedback(f.id, patch); Object.assign(f, patch); msg.className = 'small muted'; msg.textContent = 'Saved ✓';
        if (newlyBuilt && f.user_id) {
          cloud.sendPush({ type: 'built', id: f.id }).then(
            r => { if (r?.sent) msg.textContent = `Saved ✓ and sent to their phone${r.sent > 1 ? ` (${r.sent} devices)` : ''}`; },
            () => {});
        }
      }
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
    if (!cloud.enabled) { built = []; reviews = []; render(); return; }
    if (built === null) cloud.builtFeatures().then(r => { built = r; render(); }, () => { built = []; render(); });
    if (s.user && mine === null) cloud.listFeedback().then(r => { mine = r; markSeen(r); render(); }, () => { mine = []; render(); });
    if (s.isAdmin && all === null && !allError) cloud.listFeedback({ all: true }).then(r => { all = r; render(); }, e => { allError = e.message || String(e); render(); });
    if (reviews === null) { reviews = undefined; cloud.publicReviews().then(r => { reviews = r; render(); }, () => { reviews = []; render(); }); }
    if (s.isAdmin && allReviews === null) { allReviews = undefined; cloud.listReviews().then(r => { allReviews = r; render(); }, e => { allReviews = Object.assign([], { error: e.message || String(e) }); render(); }); }
    if (s.isAdmin && devices === null) { devices = undefined; cloud.pushCount().then(n => { devices = n; render(); }, () => {}); }
  };

  const onCloud = () => { load(); render(); };
  render();
  load();
  window.addEventListener('cloud-change', onCloud);
  return () => { alive = false; window.removeEventListener('cloud-change', onCloud); };
}

// One review: stars, text, name and date.
function reviewItem(r, admin = false) {
  return h('li', { class: 'review' },
    h('div', { class: 'row between wrap' },
      h('span', { class: 'review-stars', 'aria-label': `${r.rating} out of 5 stars` }, starText(r.rating)),
      h('span', { class: 'muted small' }, fmtDate(r.created_at))),
    h('p', { class: 'fb-msg' }, r.body),
    h('p', { class: 'small muted', style: 'margin:0' }, '— ', r.name || 'Anonymous', admin && !r.consent ? ' · private (not to be shown)' : ''));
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
    h('p', { class: 'muted' }, 'Tell me what you’d like to see: a topic, a feature, or something that isn’t working. Enjoying it? A review helps other learners find it.'),
    latest,
    h('div', { class: 'row wrap' },
      h('a', { class: 'btn', href: '#/feedback' }, 'Suggest a feature'),
      h('a', { class: 'btn', href: '#/feedback/review' }, '⭐ Write a review')));
}
