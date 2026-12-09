-- PayPal payments, next to GCash: US$4.99 for 30 days, checked by an admin like GCash.
-- Run once in Supabase, AFTER payments.sql: SQL Editor → New query → paste → Run. Safe to run again.
--
-- The learner sends US$4.99 by PayPal and types the transaction ID from the receipt
-- (17 letters and digits). The admin finds it in PayPal → Activity and presses Approve.

alter table public.payments add column if not exists method   text not null default 'gcash';
alter table public.payments add column if not exists currency text not null default 'PHP';
alter table public.payments alter column amount type numeric(10,2);

alter table public.payments drop constraint if exists payments_method_check;
alter table public.payments add constraint payments_method_check
  check (method in ('gcash', 'paypal') and currency in ('PHP', 'USD'));

-- GCash Ref. No. is digits only; a PayPal transaction ID is letters and digits.
alter table public.payments drop constraint if exists payments_reference_check;
alter table public.payments add constraint payments_reference_check
  check ((method = 'gcash' and reference ~ '^[0-9]{8,20}$')
      or (method = 'paypal' and reference ~ '^[A-Z0-9]{12,20}$'));

-- A learner reports a PayPal payment. Same rules as GCash: one waiting payment at a time,
-- a transaction ID only once. The price is fixed here, not taken from the browser.
create or replace function public.submit_paypal_payment(p_reference text, p_sender text)
returns void
language plpgsql volatile security definer
set search_path = public
as $$
declare ref text := upper(regexp_replace(coalesce(p_reference, ''), '[^A-Za-z0-9]', '', 'g'));
begin
  if auth.uid() is null then raise exception 'sign in first'; end if;
  if ref !~ '^[A-Z0-9]{12,20}$' then raise exception 'That transaction ID doesn''t look right.'; end if;
  if exists (select 1 from public.payments where user_id = auth.uid() and status = 'pending') then
    raise exception 'You already have a payment waiting to be checked.';
  end if;
  if exists (select 1 from public.payments where reference = ref) then
    raise exception 'That transaction ID was already used.';
  end if;
  insert into public.payments (user_id, reference, amount, sender, days, method, currency)
  values (auth.uid(), ref, 4.99, left(nullif(trim(p_sender), ''), 80), 30, 'paypal', 'USD');
end;
$$;

-- Admin list, now with the method and currency (the return type changed, so drop it first).
drop function if exists public.admin_payments();
create function public.admin_payments()
returns table (id uuid, created_at timestamptz, user_id uuid, name text, email text, reference text,
               amount numeric, sender text, days int, status text, note text, decided_at timestamptz,
               paid_until timestamptz, method text, currency text)
language sql stable security definer
set search_path = public
as $$
  select p.id, p.created_at, p.user_id, coalesce(g.name, u.raw_user_meta_data->>'full_name'), u.email::text,
         p.reference, p.amount, p.sender, p.days, p.status, p.note, p.decided_at, a.paid_until, p.method, p.currency
  from public.payments p
  join auth.users u on u.id = p.user_id
  left join public.progress g on g.user_id = p.user_id
  left join public.access a on a.user_id = p.user_id
  where public.is_admin()
  order by (p.status = 'pending') desc, p.created_at desc
  limit 300;
$$;

revoke execute on function public.submit_paypal_payment(text, text) from public, anon;
revoke execute on function public.admin_payments() from public, anon;
grant execute on function public.submit_paypal_payment(text, text) to authenticated;
grant execute on function public.admin_payments() to authenticated;
