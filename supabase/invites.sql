-- Invite a friend (#/invite): each learner has an invite link. When a friend signs up with it,
-- both get 7 extra free days. An inviter is rewarded for up to 10 friends.
-- Needs payments.sql first (it adds the days to public.access).
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again.

create table if not exists public.invite_codes (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  code       text not null unique check (code ~ '^[A-Z2-9]{6}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.invites (
  invitee    uuid primary key references auth.users (id) on delete cascade,   -- one invite per new account
  inviter    uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists invites_inviter on public.invites (inviter);

-- No direct access: only through the functions below.
alter table public.invite_codes enable row level security;
alter table public.invites      enable row level security;
revoke all on public.invite_codes, public.invites from anon, authenticated;

-- Adds free days after any time already paid or left in the trial. Not callable by learners.
create or replace function public.add_free_days(p_user uuid, p_days int)
returns void
language sql volatile security definer
set search_path = public
as $$
  insert into public.access (user_id) values (p_user) on conflict (user_id) do nothing;
  update public.access
     set paid_until = greatest(coalesce(paid_until, now()), trial_start + interval '7 days', now()) + make_interval(days => p_days),
         updated_at = now()
   where user_id = p_user;
$$;

-- Your invite code (made the first time), how many friends joined and how many earned you days.
create or replace function public.my_invite()
returns table (code text, joined int, rewarded int, max_rewarded int, days int)
language plpgsql volatile security definer
set search_path = public
as $$
#variable_conflict use_column
declare c text; tries int := 0;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  select ic.code into c from public.invite_codes ic where ic.user_id = auth.uid();
  while c is null and tries < 20 loop
    tries := tries + 1;
    c := translate(upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6)), '01', '89');
    begin
      insert into public.invite_codes (user_id, code) values (auth.uid(), c);
    exception when unique_violation then c := null;
    end;
  end loop;
  return query
    select c, (select count(*)::int from public.invites i where i.inviter = auth.uid()),
           least(10, (select count(*)::int from public.invites i where i.inviter = auth.uid())), 10, 7;
end;
$$;

-- A new learner uses a friend's code: both get 7 days (the inviter for their first 10 friends).
create or replace function public.redeem_invite(p_code text)
returns int
language plpgsql volatile security definer
set search_path = public
as $$
declare who uuid; joined int;
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  select user_id into who from public.invite_codes where code = upper(trim(coalesce(p_code, '')));
  if who is null then raise exception 'That invite link isn''t valid.'; end if;
  if who = auth.uid() then raise exception 'That''s your own invite link: share it with a friend.'; end if;
  if exists (select 1 from public.invites where invitee = auth.uid()) then
    raise exception 'You already used an invite link.';
  end if;
  if exists (select 1 from public.invites where invitee = who and inviter = auth.uid()) then
    raise exception 'You invited this friend, so their link can''t give you days too.';
  end if;
  if (select created_at from auth.users where id = auth.uid()) < now() - interval '14 days' then
    raise exception 'Invite links are for new accounts (in their first 14 days).';
  end if;
  insert into public.invites (invitee, inviter) values (auth.uid(), who);
  perform public.add_free_days(auth.uid(), 7);
  select count(*) into joined from public.invites where inviter = who;
  if joined <= 10 then perform public.add_free_days(who, 7); end if;
  return 7;
end;
$$;

-- Admin: who invited whom.
create or replace function public.admin_invites()
returns table (created_at timestamptz, inviter_email text, invitee_email text)
language sql stable security definer
set search_path = public
as $$
  select i.created_at, a.email::text, b.email::text
  from public.invites i
  join auth.users a on a.id = i.inviter
  join auth.users b on b.id = i.invitee
  where public.is_admin()
  order by i.created_at desc
  limit 300;
$$;

revoke execute on function public.add_free_days(uuid, int) from public, anon, authenticated;
revoke execute on function public.my_invite() from public, anon;
revoke execute on function public.redeem_invite(text) from public, anon;
revoke execute on function public.admin_invites() from public, anon;
grant execute on function public.my_invite() to authenticated;
grant execute on function public.redeem_invite(text) to authenticated;
grant execute on function public.admin_invites() to authenticated;
