-- Reviews ("⭐ Review" on the Suggest page) and the public "What learners say" list.
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again.
-- A review is public only when its writer agreed (consent) AND an admin approved it.

create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id    uuid default auth.uid() references auth.users (id) on delete set null,
  name       text not null default 'Anonymous' check (char_length(name) between 1 and 40),
  rating     int  not null check (rating between 1 and 5),
  body       text not null check (char_length(body) between 3 and 1000),
  consent    boolean not null default false,
  approved   boolean not null default false
);

alter table public.reviews enable row level security;

drop policy if exists "anyone can review" on public.reviews;
create policy "anyone can review" on public.reviews
  for insert to anon, authenticated
  with check (approved = false and (user_id is null or user_id = auth.uid()));

drop policy if exists "read own review or admin" on public.reviews;
create policy "read own review or admin" on public.reviews
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists "admin updates reviews" on public.reviews;
create policy "admin updates reviews" on public.reviews
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin deletes reviews" on public.reviews;
create policy "admin deletes reviews" on public.reviews
  for delete to authenticated using (public.is_admin());

revoke all on public.reviews from anon, authenticated;
grant insert on public.reviews to anon, authenticated;
grant select, update, delete on public.reviews to authenticated;

create or replace function public.public_reviews()
returns table (id uuid, name text, rating int, body text, created_at timestamptz)
language sql stable security definer
set search_path = public
as $$
  select id, name, rating, body, created_at from public.reviews
  where approved and consent
  order by created_at desc
  limit 200;
$$;

revoke execute on function public.public_reviews() from public;
grant execute on function public.public_reviews() to anon, authenticated;
