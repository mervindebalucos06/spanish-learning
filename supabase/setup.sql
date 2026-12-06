-- Database setup for accounts and progress sync.
-- Run this once in Supabase: SQL Editor → New query → paste → Run.

-- One row per learner: all their saved data plus a small summary for the admin page.
create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text,
  name       text,
  avatar_url text,
  data       jsonb not null default '{}'::jsonb,
  summary    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Accounts allowed to open the admin page. Only added from the SQL editor (see the end of this file).
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.progress enable row level security;
alter table public.admins   enable row level security;

-- True when the signed-in user is an admin. "security definer" lets it read
-- the admins table without opening that table to everyone.
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Learners can read and change only their own row; admins can read every row.
drop policy if exists "read own progress or admin" on public.progress;
create policy "read own progress or admin" on public.progress
  for select to authenticated using (auth.uid() = user_id or public.is_admin());

drop policy if exists "insert own progress" on public.progress;
create policy "insert own progress" on public.progress
  for insert to authenticated with check (auth.uid() = user_id);

drop policy if exists "update own progress" on public.progress;
create policy "update own progress" on public.progress
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "delete own progress" on public.progress;
create policy "delete own progress" on public.progress
  for delete to authenticated using (auth.uid() = user_id);

-- Each user can only see whether they themselves are an admin.
drop policy if exists "see own admin row" on public.admins;
create policy "see own admin row" on public.admins
  for select to authenticated using (auth.uid() = user_id);

revoke all on public.progress, public.admins from anon;
grant select, insert, update, delete on public.progress to authenticated;
grant select on public.admins to authenticated;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------------------------------------------------------------------------
-- MAKE YOURSELF ADMIN: sign in on the site with Google once, then run this
-- separately with your own Google address in place of the example:
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'your.address@gmail.com';
-- ---------------------------------------------------------------------------

-- Feature suggestions: see supabase/feedback.sql (run it after this file).
-- Reviews: supabase/reviews.sql. Phone notifications: supabase/push.sql and supabase/functions/send-push.
-- Paid access (trial + GCash): supabase/payments.sql.
