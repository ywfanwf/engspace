-- Stripe credit purchases and atomic credit grants.
-- Apply in Supabase Dashboard → SQL Editor → Run (after 003_project_results.sql).

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  email text not null,
  pack_id text not null,
  credits integer not null check (credits > 0),
  amount_cents integer not null check (amount_cents > 0),
  currency text not null default 'usd',
  status text not null default 'paid'
    check (status in ('paid', 'fulfilled')),
  stripe_checkout_session_id text not null unique,
  stripe_payment_intent_id text,
  receipt_url text,
  notified_at timestamptz,
  paid_at timestamptz not null default now(),
  fulfilled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists payments_user_id_created_at_idx
  on public.payments (user_id, created_at desc);

create index if not exists payments_email_created_at_idx
  on public.payments (email, created_at desc);

alter table public.payments enable row level security;

drop policy if exists "Users read own payments" on public.payments;
create policy "Users read own payments"
  on public.payments for select
  using (auth.uid() = user_id);

create or replace function public.add_credits(p_user_id uuid, p_amount integer)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_credits integer;
begin
  if p_amount is null or p_amount < 1 then
    raise exception 'INVALID_CREDIT_AMOUNT' using errcode = 'P0001';
  end if;

  update public.profiles
  set credits = credits + p_amount,
      updated_at = now()
  where id = p_user_id
  returning credits into new_credits;

  if new_credits is null then
    raise exception 'PROFILE_NOT_FOUND' using errcode = 'P0001';
  end if;

  return new_credits;
end;
$$;

revoke all on function public.add_credits(uuid, integer) from public, anon, authenticated;
grant execute on function public.add_credits(uuid, integer) to service_role;
