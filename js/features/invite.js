// Invite a friend (#/invite): your invite link; when a friend signs up with it, you both get
// 7 extra free days (supabase/invites.sql). A link looks like  <site>/?invite=ABC234#/invite
// The code is kept on the device until the friend signs in, then used once (initInvites).
import { h } from '../ui/dom.js';
import * as cloud from '../cloud.js';
import { refreshAccess } from '../access.js';

const PENDING = 'hablalia-invite:code';     // a friend's code waiting for sign-in
const RESULT = 'hablalia-invite:result';    // what happened when it was used: { ok, text }
const DAYS = 7;

export const inviteLink = code => `${location.origin}${location.pathname}?invite=${encodeURIComponent(code)}#/invite`;
const readResult = () => { try { return JSON.parse(localStorage.getItem(RESULT) || 'null'); } catch { return null; } };

// At start-up: remember a code from the link, and use it once the visitor is signed in.
export function initInvites() {
  const url = new URL(location.href);
  const code = (url.searchParams.get('invite') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  if (code) {
    localStorage.setItem(PENDING, code);
    url.searchParams.delete('invite');
    history.replaceState(null, '', url.pathname + url.search + (url.hash || '#/invite'));
  }
  if (!cloud.enabled) return;
  let busy = false;
  const tryRedeem = async () => {
    const pending = localStorage.getItem(PENDING);
    if (!pending || busy || !cloud.getState().user) return;
    busy = true;
    try {
      await cloud.redeemInvite(pending);
      localStorage.setItem(RESULT, JSON.stringify({ ok: true, text: `🎉 Welcome! Your friend’s invite gave you ${DAYS} extra free days (and them too).` }));
      localStorage.removeItem(PENDING);
      refreshAccess({ force: true });
      location.hash = '#/invite';
    } catch (e) {
      const msg = String(e?.message || e);
      if (/function|schema cache|404|fetch|network/i.test(msg)) { busy = false; return; } // not set up yet or offline: try later
      localStorage.setItem(RESULT, JSON.stringify({ ok: false, text: msg }));
      localStorage.removeItem(PENDING);
    }
    busy = false;
  };
  window.addEventListener('cloud-change', tryRedeem);
  tryRedeem();
}

export function mount(root) {
  const body = h('div');
  root.append(
    h('div', { class: 'page-head' },
      h('h1', {}, '🎁 Invite a friend'),
      h('p', {}, `Learning with a friend is more fun. When a friend signs up with your link, you both get ${DAYS} extra free days of everything on Hablalia.`)),
    body);
  let alive = true;

  const draw = async () => {
    if (!alive) return;
    const s = cloud.getState();
    const result = readResult();
    const resultCard = result && h('div', { class: `card ${result.ok ? 'invite-ok' : ''}`, style: 'margin-bottom:1rem' },
      h('p', { style: 'margin:0' }, result.text),
      h('button', { class: 'btn ghost small', type: 'button', style: 'margin-top:.5rem', onclick: () => { localStorage.removeItem(RESULT); draw(); } }, 'OK'));
    if (!cloud.enabled) { body.replaceChildren(h('div', { class: 'card' }, h('p', {}, 'Invites need accounts, which aren’t set up on this site.'))); return; }
    if (!s.ready) { body.replaceChildren(h('p', { class: 'muted' }, 'Loading…')); return; }
    if (!s.user) {
      const invited = localStorage.getItem(PENDING);
      body.replaceChildren(...[resultCard, h('div', { class: 'card stack' },
        h('h2', { style: 'margin:0' }, invited ? 'A friend invited you! 👋' : 'Sign in to get your invite link'),
        h('p', { class: 'muted', style: 'margin:0' }, invited
          ? `Sign in with Google (it’s free) and you’ll get ${DAYS} extra free days on top of your free trial. Your friend gets ${DAYS} days too.`
          : 'Your link is tied to your account, so the free days reach you.'),
        h('div', {}, h('button', { class: 'btn primary', type: 'button', onclick: () => cloud.signInWithGoogle() }, 'Sign in with Google')))].filter(Boolean));
      return;
    }
    const card = h('div', { class: 'card stack' }, h('p', { class: 'muted' }, 'Getting your link…'));
    body.replaceChildren(...[resultCard, card].filter(Boolean));
    try {
      const inv = await cloud.myInvite();
      if (!alive || !inv?.code) return;
      const link = inviteLink(inv.code);
      const status = h('p', { class: 'small muted', 'aria-live': 'polite', style: 'margin:0' });
      const message = `I’m learning Spanish on Hablalia 🇪🇸 Join me with my link and we both get ${DAYS} free days: ${link}`;
      const share = async () => {
        try {
          if (navigator.share) { await navigator.share({ text: message }); return; }
          await navigator.clipboard.writeText(message);
          status.textContent = 'Copied! Paste it in Messenger, Viber, WhatsApp…';
        } catch (e) { if (e?.name !== 'AbortError') status.textContent = 'Couldn’t share. Copy the link above instead.'; }
      };
      const copy = async () => {
        try { await navigator.clipboard.writeText(link); status.textContent = 'Link copied!'; } catch { status.textContent = 'Select the link above and copy it.'; }
      };
      card.replaceChildren(
        h('h2', { style: 'margin:0' }, 'Your invite link'),
        h('input', { type: 'text', readonly: true, value: link, class: 'invite-link', 'aria-label': 'Your invite link', onfocus: e => e.target.select() }),
        h('div', { class: 'btn-row' },
          h('button', { class: 'btn primary', type: 'button', onclick: share }, '📤 Share'),
          h('button', { class: 'btn', type: 'button', onclick: copy }, 'Copy link')),
        status,
        h('div', { class: 'stat-row', style: 'margin-top:.5rem' },
          h('div', { class: 'stat' }, h('b', {}, inv.joined), h('span', {}, inv.joined === 1 ? 'friend joined' : 'friends joined')),
          h('div', { class: 'stat' }, h('b', {}, inv.rewarded * inv.days), h('span', {}, 'free days earned')),
          h('div', { class: 'stat' }, h('b', {}, Math.max(0, inv.max_rewarded - inv.rewarded)), h('span', {}, 'rewards left'))),
        h('p', { class: 'small muted', style: 'margin:0' },
          `Your friend must be new to Hablalia and sign in with the link. You get ${DAYS} days for each of your first ${inv.max_rewarded} friends.`));
    } catch (e) {
      const missing = /my_invite|function|schema cache|404/i.test(String(e?.message || e?.code || e));
      card.replaceChildren(h('p', { class: 'muted', style: 'margin:0' }, missing ? 'Invites aren’t switched on yet. (Admin: run supabase/invites.sql in Supabase.)' : 'Couldn’t load your link. Check your connection and try again.'));
    }
  };

  const onCloud = () => draw();
  window.addEventListener('cloud-change', onCloud);
  draw();
  return () => { alive = false; window.removeEventListener('cloud-change', onCloud); };
}

// Progress-page card.
export function inviteCard() {
  if (!cloud.enabled) return h('div');
  return h('div', { class: 'card row spread', style: 'margin-top:1rem' },
    h('div', {},
      h('h2', { style: 'margin:0' }, '🎁 Invite a friend'),
      h('div', { class: 'small muted' }, `You both get ${DAYS} extra free days when they sign up with your link.`)),
    h('a', { class: 'btn', href: '#/invite' }, 'Get my link'));
}
