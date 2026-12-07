-- Weekly leaderboard (#/leaderboard): learners who choose to join post their points for the week
-- under a display name they pick. Nobody sees anyone's email or account; only the name and points.
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again.

create table if not exists public.leaderboard (
  user_id    uuid not null references auth.users (id) on delete cascade,
  week       date not null check (extract(isodow from week) = 1),   -- the Monday the week starts
  name       text not null check (char_length(name) between 1 and 30),
  points     int  not null default 0 check (points between 0 and 5000),
  updated_at timestamptz not null default now(),
  primary key (user_id, week)
);

-- No direct access: only through the functions below.
alter table public.leaderboard enable row level security;
revoke all on public.leaderboard from anon, authenticated;

-- Post this week's points (they only go up) under a display name.
create or replace function public.post_week_points(p_week date, p_points int, p_name text)
returns void
language plpgsql volatile security definer
set search_path = public
as $$
declare n text := left(trim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), 30);
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if extract(isodow from p_week) <> 1 or p_week < current_date - 14 or p_week > current_date + 1 then
    raise exception 'That week isn''t open.';
  end if;
  if n = '' then raise exception 'Pick a name for the leaderboard.'; end if;
  insert into public.leaderboard (user_id, week, name, points)
  values (auth.uid(), p_week, n, greatest(0, least(coalesce(p_points, 0), 5000)))
  on conflict (user_id, week) do update
    set points = greatest(leaderboard.points, excluded.points), name = excluded.name, updated_at = now();
  -- A new name shows on every week you are on.
  update public.leaderboard set name = n where user_id = auth.uid() and name <> n;
end;
$$;

-- The top 20 for a week, plus your own place. user_id is given to admins only (to remove a bad name).
create or replace function public.week_leaderboard(p_week date)
returns table (place int, name text, points int, is_me boolean, user_id uuid)
language sql stable security definer
set search_path = public
as $$
  with r as (
    select l.user_id, l.name, l.points, rank() over (order by l.points desc, l.updated_at asc)::int as place
    from public.leaderboard l where l.week = p_week and l.points > 0
  )
  select r.place, r.name, r.points, r.user_id = auth.uid(), case when public.is_admin() then r.user_id end
  from r where r.place <= 20 or r.user_id = auth.uid()
  order by r.place
  limit 21;
$$;

-- Leave the leaderboard: removes your name and points from every week.
create or replace function public.leave_leaderboard()
returns void
language sql volatile security definer
set search_path = public
as $$
  delete from public.leaderboard where user_id = auth.uid();
$$;

-- Admin: remove someone (for example an unkind name).
create or replace function public.remove_from_leaderboard(p_user uuid)
returns void
language plpgsql volatile security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  delete from public.leaderboard where user_id = p_user;
end;
$$;

revoke execute on function public.post_week_points(date, int, text) from public, anon;
revoke execute on function public.week_leaderboard(date) from public, anon;
revoke execute on function public.leave_leaderboard() from public, anon;
revoke execute on function public.remove_from_leaderboard(uuid) from public, anon;
grant execute on function public.post_week_points(date, int, text) to authenticated;
grant execute on function public.week_leaderboard(date) to authenticated;
grant execute on function public.leave_leaderboard() to authenticated;
grant execute on function public.remove_from_leaderboard(uuid) to authenticated;
