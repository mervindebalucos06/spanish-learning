// Supabase Edge Function "send-push": sends phone notifications.
//
//   { type: 'reminders' }               every 15 minutes from pg_cron (needs the x-cron-secret header):
//                                       the daily practice reminder, at each device's chosen local time,
//                                       skipped if the learner already practised that day.
//   { type: 'built', id }               admin only: tells the learner whose suggestion was built.
//   { type: 'news', title, body, url }  admin only: a message to every device that allows news.
//
// Secrets (Edge Functions → Secrets): VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT, CRON_SECRET.
// SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
// Turn OFF "Verify JWT" for this function: it checks the cron secret or the admin itself.

import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2';

const env = (k: string) => Deno.env.get(k) ?? '';
webpush.setVapidDetails(env('VAPID_SUBJECT') || 'mailto:admin@example.com', env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'));

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

type Sub = {
  endpoint: string; p256dh: string; auth: string; tz: string; remind_at: string;
  last_active: string | null; streak: number; due: number; last_reminded: string | null;
};
type Payload = { title: string; body: string; url: string; tag?: string };

const safeUrl = (u: unknown) => (typeof u === 'string' && /^#\/[\w\-/%]*$/.test(u) ? u : '#/');

// Local date (YYYY-MM-DD) and minutes since midnight in a time zone.
function localNow(now: Date, tz: string) {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  } catch {
    return localNow(now, 'UTC');
  }
  const get = (t: string) => parts.find(p => p.type === t)?.value ?? '00';
  return { date: `${get('year')}-${get('month')}-${get('day')}`, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

function dayBefore(date: string) {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function reminderMessage(s: Pick<Sub, 'last_active' | 'streak' | 'due'>, today: string): Payload {
  const alive = s.streak > 0 && s.last_active === dayBefore(today);
  const cards = s.due > 0 ? `${s.due} flashcard${s.due === 1 ? ' is' : 's are'} waiting.` : '';
  if (alive) {
    return { title: `🔥 ${s.streak}-day streak`, body: `Keep it going today! ${cards || 'A few minutes of Spanish is enough.'}`.trim(), url: s.due > 0 ? '#/flashcards' : '#/', tag: 'reminder' };
  }
  return { title: '¡Hola! ¿Practicamos?', body: cards || 'A short story or a few cards keeps your Spanish growing.', url: s.due > 0 ? '#/flashcards' : '#/stories', tag: 'reminder' };
}

// deno-lint-ignore no-explicit-any
async function sendAll(db: any, subs: Sub[], payload: (s: Sub) => Payload) {
  let sent = 0, removed = 0, failed = 0;
  const ok: string[] = [];
  for (let i = 0; i < subs.length; i += 50) {
    await Promise.all(subs.slice(i, i + 50).map(async s => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(payload(s)), { TTL: 6 * 3600 });
        sent++; ok.push(s.endpoint);
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) { // the device unsubscribed or the app was removed
          await db.from('push_subscriptions').delete().eq('endpoint', s.endpoint);
          removed++;
        } else { failed++; console.error('push failed', code, String(e)); }
      }
    }));
  }
  return { sent, removed, failed, ok };
}

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  const body = await req.json().catch(() => ({}));
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });

  if (body.type === 'reminders') {
    if (!env('CRON_SECRET') || req.headers.get('x-cron-secret') !== env('CRON_SECRET')) return json({ error: 'forbidden' }, 403);
    const { data, error } = await db.from('push_subscriptions').select('*').eq('remind', true);
    if (error) return json({ error: error.message }, 500);
    const now = new Date();
    const due: (Sub & { today: string })[] = [];
    for (const s of (data ?? []) as Sub[]) {
      const { date, minutes } = localNow(now, s.tz);
      const [hh, mm] = s.remind_at.split(':').map(Number);
      const target = hh * 60 + mm;
      if (minutes < target || minutes >= target + 180) continue; // within 3 hours after the chosen time
      if (s.last_reminded === date || s.last_active === date) continue; // already reminded / already practised
      due.push({ ...s, today: date });
    }
    const result = await sendAll(db, due, s => reminderMessage(s, (s as Sub & { today: string }).today));
    for (const s of due.filter(s => result.ok.includes(s.endpoint))) {
      await db.from('push_subscriptions').update({ last_reminded: s.today }).eq('endpoint', s.endpoint);
    }
    return json({ checked: data?.length ?? 0, sent: result.sent, removed: result.removed, failed: result.failed });
  }

  // Everything else is for admins only.
  const asUser = createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), {
    global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }, auth: { persistSession: false },
  });
  const { data: isAdmin } = await asUser.rpc('is_admin');
  if (isAdmin !== true) return json({ error: 'admins only' }, 403);

  if (body.type === 'built') {
    const { data: f } = await db.from('feedback').select('user_id, status, reply, link').eq('id', body.id).maybeSingle();
    if (!f || f.status !== 'built' || !f.user_id) return json({ sent: 0, note: 'not built, or sent without an account' });
    const { data: subs } = await db.from('push_subscriptions').select('*').eq('user_id', f.user_id).eq('built', true);
    const r = await sendAll(db, (subs ?? []) as Sub[], () => ({
      title: '🎉 You asked, I built it!', body: f.reply || 'Your suggestion is now on Hablemos.', url: safeUrl(f.link || '#/feedback'), tag: 'built',
    }));
    return json({ sent: r.sent, removed: r.removed, failed: r.failed });
  }

  if (body.type === 'news') {
    const title = String(body.title ?? '').trim().slice(0, 80);
    const text = String(body.body ?? '').trim().slice(0, 240);
    if (!title || !text) return json({ error: 'title and message are needed' }, 400);
    const { data: subs } = await db.from('push_subscriptions').select('*').eq('news', true);
    const r = await sendAll(db, (subs ?? []) as Sub[], () => ({ title, body: text, url: safeUrl(body.url), tag: 'news' }));
    return json({ sent: r.sent, removed: r.removed, failed: r.failed });
  }

  return json({ error: 'unknown type' }, 400);
});
