-- Paid access: a 7-day free trial, then ₱99 by GCash for 30 days, approved by an admin.
-- Run once in Supabase: SQL Editor → New query → paste → Run. Safe to run again.
--
-- How it works: the learner pays with the GCash QR and types the receipt's reference
-- number. They keep access while it waits (up to 2 days); an admin checks the GCash app
-- and presses Approve (adds 30 days) or Reject. Admins always have access.

create table if not exists public.access (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  trial_start timestamptz not null default now(),
  paid_until  timestamptz,
  updated_at  timestamptz not null default now()
);

create table if not exists public.payments (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id    uuid not null references auth.users (id) on delete cascade,
  reference  text not null unique check (reference ~ '^[0-9]{8,20}$'),
  amount     int  not null check (amount between 1 and 100000),
  sender     text check (char_length(sender) <= 80),
  days       int  not null default 30 check (days between 1 and 400),
  status     text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  note       text check (char_length(note) <= 300),
  decided_at timestamptz
);

alter table public.access   enable row level security;
alter table public.payments enable row level security;
revoke all on public.access, public.payments from anon, authenticated;

drop policy if exists "read own access or admin" on public.access;
create policy "read own access or admin" on public.access
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "read own payments or admin" on public.payments;
create policy "read own payments or admin" on public.payments
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
grant select on public.access, public.payments to authenticated;

-- Everyone who already has an account gets their 7 days from today.
insert into public.access (user_id, trial_start)
select id, now() from auth.users
on conflict (user_id) do nothing;

-- The signed-in learner's access. Starts their trial the first time it is asked.
create or replace function public.my_access()
returns table (trial_start timestamptz, trial_end timestamptz, paid_until timestamptz,
               pending_since timestamptz, is_admin boolean, to_check int, server_now timestamptz)
language plpgsql volatile security definer
set search_path = public
as $$
#variable_conflict use_column
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  insert into public.access (user_id) values (auth.uid()) on conflict (user_id) do nothing;
  return query
    select a.trial_start, a.trial_start + interval '7 days', a.paid_until,
           (select max(p.created_at) from public.payments p
             where p.user_id = auth.uid() and p.status = 'pending' and p.created_at > now() - interval '2 days'),
           public.is_admin(),
           case when public.is_admin() then (select count(*)::int from public.payments where status = 'pending') else 0 end,
           now()
    from public.access a where a.user_id = auth.uid();
end;
$$;

-- A learner reports a GCash payment. One waiting payment at a time; a reference number only once.
create or replace function public.submit_payment(p_reference text, p_amount int, p_sender text)
returns void
language plpgsql volatile security definer
set search_path = public
as $$
declare ref text := regexp_replace(coalesce(p_reference, ''), '\D', '', 'g');
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if ref !~ '^[0-9]{8,20}$' then raise exception 'That reference number doesn''t look right.'; end if;
  if exists (select 1 from public.payments where user_id = auth.uid() and status = 'pending') then
    raise exception 'You already have a payment waiting to be checked.';
  end if;
  if exists (select 1 from public.payments where reference = ref) then
    raise exception 'That reference number was already used.';
  end if;
  insert into public.payments (user_id, reference, amount, sender, days)
  values (auth.uid(), ref, greatest(1, least(coalesce(p_amount, 0), 100000)), left(nullif(trim(p_sender), ''), 80), 30);
end;
$$;

-- Admin: approve (adds the payment's days after any time already paid or left in the trial) or reject.
create or replace function public.decide_payment(p_id uuid, p_approve boolean, p_note text default null)
returns timestamptz
language plpgsql volatile security definer
set search_path = public
as $$
declare p public.payments; result timestamptz;
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  select * into p from public.payments where id = p_id for update;
  if not found then raise exception 'payment not found'; end if;
  if p.status <> 'pending' then raise exception 'this payment was already decided'; end if;
  if p_approve then
    insert into public.access (user_id) values (p.user_id) on conflict (user_id) do nothing;
    update public.access
       set paid_until = greatest(coalesce(paid_until, now()), trial_start + interval '7 days', now()) + make_interval(days => p.days),
           updated_at = now()
     where user_id = p.user_id
    returning paid_until into result;
  end if;
  update public.payments
     set status = case when p_approve then 'approved' else 'rejected' end,
         note = left(nullif(trim(p_note), ''), 300), decided_at = now()
   where id = p_id;
  return result;
end;
$$;

-- Admin: payments with the learner's name and email.
create or replace function public.admin_payments()
returns table (id uuid, created_at timestamptz, user_id uuid, name text, email text, reference text,
               amount int, sender text, days int, status text, note text, decided_at timestamptz, paid_until timestamptz)
language sql stable security definer
set search_path = public
as $$
  select p.id, p.created_at, p.user_id, coalesce(g.name, u.raw_user_meta_data->>'full_name'), u.email::text,
         p.reference, p.amount, p.sender, p.days, p.status, p.note, p.decided_at, a.paid_until
  from public.payments p
  join auth.users u on u.id = p.user_id
  left join public.progress g on g.user_id = p.user_id
  left join public.access a on a.user_id = p.user_id
  where public.is_admin()
  order by (p.status = 'pending') desc, p.created_at desc
  limit 300;
$$;

-- Admin: give someone free days (a gift, or to fix a mistake).
create or replace function public.gift_days(p_user uuid, p_days int)
returns timestamptz
language plpgsql volatile security definer
set search_path = public
as $$
declare result timestamptz;
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  insert into public.access (user_id) values (p_user) on conflict (user_id) do nothing;
  update public.access
     set paid_until = greatest(coalesce(paid_until, now()), now()) + make_interval(days => greatest(1, least(p_days, 3650))),
         updated_at = now()
   where user_id = p_user
  returning paid_until into result;
  return result;
end;
$$;

revoke execute on function public.my_access() from public, anon;
revoke execute on function public.submit_payment(text, int, text) from public, anon;
revoke execute on function public.decide_payment(uuid, boolean, text) from public, anon;
revoke execute on function public.admin_payments() from public, anon;
revoke execute on function public.gift_days(uuid, int) from public, anon;
grant execute on function public.my_access() to authenticated;
grant execute on function public.submit_payment(text, int, text) to authenticated;
grant execute on function public.decide_payment(uuid, boolean, text) to authenticated;
grant execute on function public.admin_payments() to authenticated;
grant execute on function public.gift_days(uuid, int) to authenticated;
