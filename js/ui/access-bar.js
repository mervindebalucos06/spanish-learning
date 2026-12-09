// The slim bar under the top bar: days left in the trial, renewal reminders, payments to check.

import { h } from './dom.js';
import { getAccess, paymentsOn, priceText } from '../access.js';
import { PAID_DAYS } from '../config.js';
import { daysText, fmtDay } from '../lib/access.js';

export function renderAccessBar(el) {
  if (!el) return;
  const a = getAccess();
  const route = location.hash.replace(/^#\/?/, '').split('/')[0];
  const bar = (tone, ...content) => { el.className = `access-bar ${tone}`; el.hidden = false; el.replaceChildren(h('div', { class: 'access-bar-inner' }, ...content)); };
  const payLink = label => route === 'pay' ? null : h('a', { href: '#/pay', class: 'access-bar-btn' }, label);
  if (!paymentsOn()) { el.hidden = true; return; }
  if (a.status === 'admin') {
    if (a.toCheck > 0) bar('info', `💳 ${a.toCheck} GCash payment${a.toCheck === 1 ? '' : 's'} to check`, route === 'pay' ? null : h('a', { href: '#/pay', class: 'access-bar-btn' }, 'Check'));
    else el.hidden = true;
    return;
  }
  if (a.status === 'trial') bar('trial', `🎁 Free trial: ${daysText(a.daysLeft)} left`, payLink(`Continue for ${priceText()}/month`));
  else if (a.status === 'pending') bar('info', '⏳ Thanks! Your GCash payment is being checked. You can keep learning meanwhile.');
  else if (a.status === 'paid' && a.daysLeft <= 3) bar('trial', `Your access ends on ${fmtDay(a.until)}`, payLink(`Renew: ${priceText()} for ${PAID_DAYS} days`));
  else if (a.status === 'expired') bar('ended', 'Your free trial has ended.', payLink(`Continue for ${priceText()}/month`));
  else el.hidden = true;
}
