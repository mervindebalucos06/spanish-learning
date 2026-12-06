-- Feature suggestions ("Suggest a feature" page) and the public "You asked, I built it" list.
-- Run this once in Supabase: SQL Editor → New query → paste → Run. Safe to run again.

create table if not exists public.feedback (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id    uuid default auth.uid() references auth.users (id) on delete set null,
  name       text check (char_length(name) <= 80),
  email      text check (char_length(email) <= 200),
  kind       text not null default 'idea' check (kind in ('idea', 'problem', 'other')),
  message    text not null check (char_length(message) between 3 and 2000),
  page       text check (char_length(page) <= 200),
  status     text not null default 'new' check (status in ('new', 'planned', 'built', 'declined')),
  reply      text check (char_length(reply) <= 500),
  link       text check (char_length(link) <= 200),
  built_at   timestamptz
);

alter table public.feedback enable row level security;

-- Anyone, signed in or not, can send a suggestion, but only as a new one in their own name.
drop policy if exists "anyone can suggest" on public.feedback;
create policy "anyone can suggest" on public.feedback
  for insert to anon, authenticated
  with check (status = 'new' and reply is null and link is null and built_at is null
              and (user_id is null or user_id = auth.uid()));

-- Signed-in learners see their own suggestions (to hear back); admins see all.
drop policy if exists "read own feedback or admin" on public.feedback;
create policy "read own feedback or admin" on public.feedback
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- Only admins change or delete suggestions (status, reply, link).
drop policy if exists "admin updates feedback" on public.feedback;
create policy "admin updates feedback" on public.feedback
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin deletes feedback" on public.feedback;
create policy "admin deletes feedback" on public.feedback
  for delete to authenticated using (public.is_admin());

revoke all on public.feedback from anon, authenticated;
grant insert on public.feedback to anon, authenticated;
grant select, update, delete on public.feedback to authenticated;

-- The public list: only what the admin wrote about built features, never the
-- suggester's own words, name or email.
create or replace function public.built_features()
returns table (id uuid, reply text, link text, built_at timestamptz)
language sql stable security definer
set search_path = public
as $$
  select id, reply, link, built_at from public.feedback
  where status = 'built' and reply is not null
  order by built_at desc nulls last
  limit 50;
$$;

revoke execute on function public.built_features() from public;
grant execute on function public.built_features() to anon, authenticated;
