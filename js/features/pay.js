// Payment page (#/pay): the GCash QR, the form for the receipt's reference number, the
// learner's payments, and for admins the payments to check (Approve / Reject).
// Also shown instead of other pages once the free trial has ended (params[0] === 'locked').

import { h } from '../ui/dom.js';
import * as cloud from '../cloud.js';
import { getAccess, refreshAccess, paymentsOn } from '../access.js';
import { GCASH_QR, PRICE_PHP, PAID_DAYS, TRIAL_DAYS } from '../config.js';
import { checkReference, cleanReference, fmtDay, daysText, FREE_LIMITS } from '../lib/access.js';
import { contactLink } from './privacy.js';

const fmtDate = s => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtTime = s => new Date(s).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const STATUS = { pending: 'Being checked', approved: 'Approved ✓', rejected: 'Not approved' };

export function mount(root, params = []) {
  const lockedFrom = params[0] === 'locked' ? params[1] : null;
  let mine = null, admin = null, alive = true, payEl = null, payUser = '';

  const render = () => {
    if (!alive) return;
    const s = cloud.getState();
    const a = getAccess();
    if (!paymentsOn() || a.status === 'off') {
      root.replaceChildren(h('div', { class: 'page-head' }, h('h1', {}, 'Hablalia is free right now')),
        h('div', { class: 'card' }, h('p', {}, 'Enjoy everything. ', h('a', { href: '#/' }, 'Go to your progress'))));
      return;
    }
    root.replaceChildren(...[
      head(a),
      a.status === 'expired' && freeCard(),
      a.status !== 'admin' && planCard(a, s),
      a.status !== 'admin' && (s.user ? cachedPayCard(s) : signInCard()),
      s.user && a.status !== 'admin' && mineCard(),
      a.status === 'admin' && adminCard(),
    ].filter(Boolean));
  };

  const head = a => {
    const title = a.status === 'admin' ? 'GCash payments'
      : a.status === 'expired' ? 'Your free trial has ended'
      : a.status === 'paid' ? 'Your Hablalia access'
      : 'Keep learning with Hablalia';
    const sub = a.status === 'admin' ? 'Check each payment in your GCash app, then approve it.'
      : a.status === 'expired' ? (lockedFrom != null ? 'To open this page and the rest of Hablalia, continue for just ₱' + PRICE_PHP + ' a month.' : `Continue for just ₱${PRICE_PHP} a month. Your progress is saved and waiting for you.`)
      : a.status === 'trial' ? `You have ${daysText(a.daysLeft)} left in your free ${TRIAL_DAYS}-day trial. Pay any time: your ${PAID_DAYS} days start when the trial ends.`
      : a.status === 'paid' ? `You have full access until ${fmtDay(a.until)}. Paying again adds ${PAID_DAYS} more days.`
      : a.status === 'pending' ? 'Your payment is being checked. You can keep learning meanwhile.'
      : '';
    return h('div', { class: 'page-head' }, h('h1', {}, title), sub && h('p', {}, sub));
  };

  const freeCard = () => h('div', { class: 'card stack free-card' },
    h('h2', {}, 'Still free for you'),
    h('p', { class: 'small muted', style: 'margin:0' }, 'These stay free forever. Your streak and progress keep counting.'),
    h('div', { class: 'row wrap' },
      h('a', { class: 'btn', href: '#/' }, '◎ Progress & streaks'),
      h('a', { class: 'btn', href: '#/challenge' }, '🎯 Daily challenge'),
      h('a', { class: 'btn', href: '#/course/a1' }, '✦ A1 lessons'),
      h('a', { class: 'btn', href: '#/word' }, '☀ Word of the Day'),
      h('a', { class: 'btn', href: '#/videos' }, '▶ Videos'),
      h('a', { class: 'btn', href: '#/flashcards' }, `▤ ${FREE_LIMITS.cardsPerDay} flashcards a day`),
      h('a', { class: 'btn', href: '#/stories' }, `❝ ${FREE_LIMITS.storyLevels.join('–')} stories`),
      h('a', { class: 'btn', href: '#/verbs' }, '⟳ Present-tense verbs'),
      h('a', { class: 'btn', href: '#/mistakes' }, '✗ 1 mistakes set a day'),
      h('a', { class: 'btn', href: '#/roadmap' }, '⌖ Roadmap'),
      h('a', { class: 'btn', href: '#/dele/placement' }, '✪ Placement quiz'),
      h('a', { class: 'btn', href: '#/translate' }, '⇄ Translator'),
      h('a', { class: 'btn', href: '#/leaderboard' }, '🏆 Leaderboard'),
      h('a', { class: 'btn', href: '#/invite' }, '🎁 Invite friends')));

  const planCard = a => h('div', { class: 'card plan-card' },
    h('div', { class: 'plan-price' }, h('b', {}, `₱${PRICE_PHP}`), h('span', {}, ` for ${PAID_DAYS} days`)),
    h('ul', { class: 'plan-list' },
      h('li', {}, 'The full course, A2 → C2 (A1 is always free)'),
      h('li', {}, 'Stories with audio, videos, flashcards and verb drills'),
      h('li', {}, 'Calls, reading and DELE exam practice'),
      h('li', {}, 'Your progress saved on all your devices')),
    a.status === 'expired' && h('p', { class: 'muted small', style: 'margin:0' }, 'No automatic charges: you pay by GCash only when you choose to.'));

  const signInCard = () => h('div', { class: 'card stack' },
    h('h2', {}, 'Step 1: sign in'),
    h('p', {}, 'Sign in with Google first, so your payment is linked to your account and your progress is saved.'),
    h('div', {}, h('a', { class: 'btn primary', href: '#/account' }, 'Sign in with Google')));

  // Kept between redraws so a half-typed reference number isn't lost.
  const cachedPayCard = s => {
    if (!payEl || payUser !== s.user.id) { payUser = s.user.id; payEl = payCard(s); }
    return payEl;
  };

  const payCard = s => {
    const ref = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: 30, placeholder: 'e.g. 1234 567 890123', 'data-accents': 'off', 'aria-label': 'GCash reference number' });
    const sender = h('input', { type: 'text', maxlength: 80, autocomplete: 'name', 'data-accents': 'off', placeholder: 'e.g. Juan D.', 'aria-label': 'Name on your GCash account' });
    const note = h('p', { class: 'small', role: 'status', 'aria-live': 'polite' });
    const send = h('button', { type: 'submit', class: 'btn primary' }, 'I’ve paid: send');
    const onSubmit = async e => {
      e.preventDefault();
      const err = checkReference(ref.value);
      if (err) { note.className = 'small fb-error'; note.textContent = err; ref.focus(); return; }
      send.disabled = true; send.textContent = 'Sending…';
      try {
        await cloud.submitPayment({ reference: cleanReference(ref.value), amount: PRICE_PHP, sender: sender.value });
        mine = null;
        form.replaceChildren(h('h2', {}, '¡Gracias! 💛'),
          h('p', {}, 'Your payment was sent for checking. It’s usually approved within a day, and you can keep learning meanwhile.'),
          h('p', { class: 'muted small' }, 'Wrong reference number? Contact ', contactLink(), '.'));
        load();
        refreshAccess({ force: true });
      } catch (ex) {
        console.error(ex);
        send.disabled = false; send.textContent = 'I’ve paid: send';
        note.className = 'small fb-error';
        note.textContent = /already|look right|sign in/i.test(ex.message || '') ? ex.message : 'It couldn’t be sent just now. Please try again in a moment.';
      }
    };
    const form = h('form', { class: 'stack', onsubmit: onSubmit },
      h('h2', {}, 'Step 2: tell us you paid'),
      h('label', { class: 'field' }, h('span', {}, 'Reference number (Ref. No.) from your GCash receipt'), ref),
      h('label', { class: 'field' }, h('span', {}, 'Name on your GCash account (helps us find your payment)'), sender),
      h('div', {}, send), note);
    return h('div', { class: 'card stack pay-card' },
      h('h2', {}, `Step 1: pay ₱${PRICE_PHP} with GCash`),
      h('div', { class: 'pay-grid' },
        GCASH_QR
          ? h('div', { class: 'pay-qr' },
            h('img', { src: GCASH_QR, alt: `GCash QR code: pay ₱${PRICE_PHP} to Hablalia`, class: 'gcash-qr' }),
            h('a', { class: 'btn small', href: GCASH_QR, download: 'hablalia-gcash-qr.jpeg' }, 'Save QR picture'))
          : h('p', { class: 'muted' }, 'The GCash QR code is not set up yet.'),
        h('ol', { class: 'pay-steps' },
          h('li', {}, 'Open your ', h('strong', {}, 'GCash'), ' app and tap ', h('strong', {}, 'QR'), '.'),
          h('li', {}, 'Scan this code. On your phone? Save the picture, then in GCash tap ', h('strong', {}, 'QR → Upload QR'), ' and choose it.'),
          h('li', {}, 'Pay exactly ', h('strong', {}, `₱${PRICE_PHP}`), '.'),
          h('li', {}, 'Copy the ', h('strong', {}, 'Ref. No.'), ' from the receipt and send it below.'))),
      h('hr', { class: 'pay-hr' }),
      form);
  };

  const mineCard = () => {
    const card = h('div', { class: 'card stack' }, h('h2', {}, 'Your payments'));
    if (mine == null) card.append(h('p', { class: 'muted small' }, 'Loading…'));
    else if (!mine.length) card.append(h('p', { class: 'muted' }, 'None yet.'));
    else card.append(h('ul', { class: 'fb-list' }, mine.map(p => h('li', { class: 'row between wrap' },
      h('span', {}, fmtDate(p.created_at), ' · ₱', p.amount, ' · Ref. ', p.reference),
      h('span', { class: `chip pay-${p.status}` }, STATUS[p.status] || p.status),
      p.note && h('p', { class: 'small muted', style: 'margin:0;flex-basis:100%' }, p.note)))));
    return card;
  };

  // ---- Admin -----------------------------------------------------------------------------
  const adminCard = () => {
    const card = h('div', { class: 'card stack' });
    if (admin == null) { card.append(h('p', { class: 'muted small' }, 'Loading…')); return card; }
    if (admin.error) { card.append(h('p', { class: 'fb-error small' }, 'Could not load payments: ', admin.error, '. Has supabase/payments.sql been run?')); return card; }
    const pending = admin.filter(p => p.status === 'pending');
    const done = admin.filter(p => p.status !== 'pending');
    card.append(
      h('h2', {}, `To check (${pending.length})`),
      h('p', { class: 'muted small' }, `Open GCash → Inbox / Transactions, find the payment with the same Ref. No. and amount, then Approve (adds ${PAID_DAYS} days). Reject it if you can’t find it.`),
      pending.length ? h('ul', { class: 'fb-list' }, pending.map(adminRow)) : h('p', { class: 'muted' }, 'Nothing to check. 🎉'),
      done.length > 0 && h('details', {}, h('summary', {}, `Earlier payments (${done.length})`),
        h('ul', { class: 'fb-list', style: 'margin-top:.6rem' }, done.map(p => h('li', { class: 'small' },
          fmtTime(p.created_at), ' · ', p.name || p.email, ' · ₱', p.amount, ' · Ref. ', p.reference, ' · ',
          h('strong', {}, STATUS[p.status]), p.note ? ` · ${p.note}` : '')))));
    return card;
  };

  const adminRow = p => {
    const msg = h('span', { class: 'small', role: 'status' });
    const decide = async approve => {
      let note = '';
      if (!approve) {
        note = prompt('Reason, shown to the learner (optional):', 'We couldn’t find this payment in GCash.');
        if (note === null) return;
      }
      try {
        const until = await cloud.decidePayment(p.id, approve, note);
        msg.className = 'small'; msg.textContent = approve ? `Approved: access until ${fmtDate(until)}` : 'Rejected';
        admin = null; load(); refreshAccess({ force: true });
      } catch (e) { msg.className = 'small fb-error'; msg.textContent = e.message || String(e); }
    };
    return h('li', { class: 'stack' },
      h('div', { class: 'row between wrap' },
        h('strong', {}, p.name || 'No name', ' ', h('span', { class: 'muted small' }, p.email)),
        h('span', { class: 'muted small' }, fmtTime(p.created_at))),
      h('div', { class: 'pay-ref' }, 'Ref. No. ', h('strong', {}, p.reference), ` · ₱${p.amount}`, p.sender ? ` · GCash name: ${p.sender}` : ''),
      p.paid_until && h('div', { class: 'small muted' }, 'Currently paid until ', fmtDate(p.paid_until)),
      h('div', { class: 'row wrap' },
        h('button', { type: 'button', class: 'btn small primary', onclick: () => decide(true) }, `Approve (+${PAID_DAYS} days)`),
        h('button', { type: 'button', class: 'btn small', onclick: () => decide(false) }, 'Reject'),
        msg));
  };

  const load = () => {
    const s = cloud.getState();
    const a = getAccess();
    if (!s.user) return;
    if (a.status === 'admin' && admin == null) { admin = undefined; cloud.adminPayments().then(r => { admin = r; render(); }, e => { admin = Object.assign([], { error: e.message || String(e) }); render(); }); }
    if (a.status !== 'admin' && mine == null) { mine = undefined; cloud.myPayments().then(r => { mine = r; render(); }, () => { mine = []; render(); }); }
  };

  const onChange = () => { load(); render(); };
  render();
  load();
  window.addEventListener('cloud-change', onChange);
  window.addEventListener('access-change', onChange);
  return () => { alive = false; window.removeEventListener('cloud-change', onChange); window.removeEventListener('access-change', onChange); };
}
