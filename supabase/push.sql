-- Phone notifications: one row per device that tapped "Allow".
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again.
-- The browser reaches this table only through the functions below, using the device's
-- push address (a long secret URL) as its key. The send-push Edge Function
-- (supabase/functions/send-push) reads it with the service key.

create table if not exists public.push_subscriptions (
  endpoint        text primary key check (char_length(endpoint) <= 1000),
  p256dh          text not null check (char_length(p256dh) <= 200),
  auth            text not null check (char_length(auth) <= 100),
  user_id         uuid references auth.users (id) on delete set null,
  tz              text not null default 'UTC' check (char_length(tz) <= 64),
  remind          boolean not null default true,
  remind_at       text not null default '19:00' check (remind_at ~ '^[0-2][0-9]:[0-5][0-9]$'),
  built           boolean not null default true,
  news            boolean not null default true,
  last_active     text check (last_active ~ '^\d{4}-\d{2}-\d{2}$'),
  streak          int not null default 0,
  due             int not null default 0,
  last_reminded   text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon, authenticated;

-- Saves this device's subscription and choices (and links it to the account, if signed in).
create or replace function public.save_push(
  p_endpoint text, p_p256dh text, p_auth text, p_tz text,
  p_remind boolean, p_remind_at text, p_built boolean, p_news boolean,
  p_last_active text, p_streak int, p_due int)
returns void
language sql volatile security definer
set search_path = public
as $$
  insert into public.push_subscriptions as s
    (endpoint, p256dh, auth, user_id, tz, remind, remind_at, built, news, last_active, streak, due)
  values (p_endpoint, p_p256dh, p_auth, auth.uid(), coalesce(nullif(p_tz, ''), 'UTC'),
          p_remind, p_remind_at, p_built, p_news, p_last_active, greatest(p_streak, 0), greatest(p_due, 0))
  on conflict (endpoint) do update set
    p256dh = excluded.p256dh, auth = excluded.auth,
    user_id = coalesce(auth.uid(), s.user_id), tz = excluded.tz,
    remind = excluded.remind, remind_at = excluded.remind_at, built = excluded.built, news = excluded.news,
    last_active = excluded.last_active, streak = excluded.streak, due = excluded.due, updated_at = now();
$$;

-- Keeps the streak shown in reminders up to date (and skips the reminder once they've practised).
create or replace function public.touch_push(p_endpoint text, p_last_active text, p_streak int, p_due int)
returns void
language sql volatile security definer
set search_path = public
as $$
  update public.push_subscriptions
  set last_active = p_last_active, streak = greatest(p_streak, 0), due = greatest(p_due, 0),
      user_id = coalesce(auth.uid(), user_id), updated_at = now()
  where endpoint = p_endpoint;
$$;

create or replace function public.delete_push(p_endpoint text)
returns void
language sql volatile security definer
set search_path = public
as $$
  delete from public.push_subscriptions where endpoint = p_endpoint;
$$;

-- For the admin page: how many devices would receive news.
create or replace function public.push_count()
returns int
language sql stable security definer
set search_path = public
as $$
  select case when public.is_admin() then (select count(*)::int from public.push_subscriptions where news) else null end;
$$;

revoke execute on function public.save_push(text, text, text, text, boolean, text, boolean, boolean, text, int, int) from public;
revoke execute on function public.touch_push(text, text, int, int) from public;
revoke execute on function public.delete_push(text) from public;
revoke execute on function public.push_count() from public;
grant execute on function public.save_push(text, text, text, text, boolean, text, boolean, boolean, text, int, int) to anon, authenticated;
grant execute on function public.touch_push(text, text, int, int) to anon, authenticated;
grant execute on function public.delete_push(text) to anon, authenticated;
grant execute on function public.push_count() to authenticated;

-- ---------------------------------------------------------------------------
-- DAILY REMINDERS: every 15 minutes, ask the send-push function to send any
-- reminders that are due. Replace YOUR-PROJECT and YOUR-CRON-SECRET (the same
-- value as the CRON_SECRET secret of the Edge Function), then run:
--
-- create extension if not exists pg_cron;
-- create extension if not exists pg_net;
-- select cron.schedule('hablemos-reminders', '*/15 * * * *', $cron$
--   select net.http_post(
--     url := 'https://YOUR-PROJECT.supabase.co/functions/v1/send-push',
--     headers := jsonb_build_object('Content-Type', 'application/json',
--       'Authorization', 'Bearer YOUR-ANON-KEY', 'x-cron-secret', 'YOUR-CRON-SECRET'),
--     body := '{"type":"reminders"}'::jsonb);
-- $cron$);
-- ---------------------------------------------------------------------------
