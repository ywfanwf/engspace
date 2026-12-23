-- Version history for generated and refined images.
-- Apply in Supabase Dashboard → SQL Editor → Run (after 002_projects.sql).

create table if not exists public.project_results (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  path text not null,
  instruction text,
  created_at timestamptz not null default now()
);

create index if not exists project_results_project_id_created_at_idx
  on public.project_results (project_id, created_at asc);

alter table public.project_results enable row level security;

drop policy if exists "Users read own project results" on public.project_results;
create policy "Users read own project results"
  on public.project_results for select
  using (
    exists (
      select 1
      from public.projects p
      where p.id = project_id
        and p.user_id = auth.uid()
    )
  );

insert into public.project_results (project_id, path, instruction)
select p.id, p.result_path, null
from public.projects p
where p.result_path is not null
  and not exists (
    select 1
    from public.project_results r
    where r.project_id = p.id
      and r.path = p.result_path
  );
