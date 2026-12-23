-- Projects, atomic credit mutations, and a private image bucket.
-- Apply in Supabase Dashboard → SQL Editor → Run (after 001_profiles.sql).

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  style text,
  status text not null default 'uploaded'
    check (status in ('uploaded', 'generating', 'completed', 'failed')),
  aspect_ratio text not null,
  source_width integer not null,
  source_height integer not null,
  source_path text not null,
  result_path text,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_user_id_created_at_idx
  on public.projects (user_id, created_at desc);

alter table public.projects enable row level security;

drop policy if exists "Users read own projects" on public.projects;
create policy "Users read own projects"
  on public.projects for select
  using (auth.uid() = user_id);

-- Credit mutations happen via Nuxt server (service role), not from the client.
create or replace function public.deduct_credit(p_user_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_credits integer;
begin
  update public.profiles
  set credits = credits - 1,
      updated_at = now()
  where id = p_user_id
    and credits >= 1
  returning credits into new_credits;

  if new_credits is null then
    raise exception 'INSUFFICIENT_CREDITS' using errcode = 'P0001';
  end if;

  return new_credits;
end;
$$;

create or replace function public.refund_credit(p_user_id uuid)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  new_credits integer;
begin
  update public.profiles
  set credits = credits + 1,
      updated_at = now()
  where id = p_user_id
  returning credits into new_credits;

  if new_credits is null then
    raise exception 'PROFILE_NOT_FOUND' using errcode = 'P0001';
  end if;

  return new_credits;
end;
$$;

revoke all on function public.deduct_credit(uuid) from public, anon, authenticated;
revoke all on function public.refund_credit(uuid) from public, anon, authenticated;
grant execute on function public.deduct_credit(uuid) to service_role;
grant execute on function public.refund_credit(uuid) to service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'project-images',
  'project-images',
  false,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Users read own project images" on storage.objects;
create policy "Users read own project images"
  on storage.objects for select
  using (
    bucket_id = 'project-images'
    and split_part(name, '/', 1) = auth.uid()::text
  );

drop policy if exists "Users insert own project images" on storage.objects;
drop policy if exists "Users update own project images" on storage.objects;
drop policy if exists "Users delete own project images" on storage.objects;
