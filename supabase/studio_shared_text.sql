-- Run in the SQL Editor for the Supabase project used by Jago Studio.
begin;

create table if not exists public.studio_shared_text (
  template_key text primary key,
  content jsonb not null check (jsonb_typeof(content) = 'object'),
  revision bigint not null default 1 check (revision > 0)
);

alter table public.studio_shared_text
  drop constraint if exists studio_shared_text_template_key_check,
  add constraint studio_shared_text_template_key_check check (
    template_key in ('template1', 'template2', 'showcaseBundle', 'showcasePs', 'template3', 'template4', 'template5', 'psInfo', 'video')
  );

alter table public.studio_shared_text enable row level security;
revoke all on table public.studio_shared_text from public, anon, authenticated;
grant select, insert (template_key, content), update (content) on public.studio_shared_text to authenticated;

drop policy if exists studio_shared_text_approved on public.studio_shared_text;
create policy studio_shared_text_approved
  on public.studio_shared_text
  for all
  to authenticated
  using (
    exists (
      select 1 from public.profiles
      where id = (select auth.uid()) and status = 'approved'
    )
  )
  with check (
    exists (
      select 1 from public.profiles
      where id = (select auth.uid()) and status = 'approved'
    )
  );

create or replace function public.bump_studio_shared_text_revision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.revision := old.revision + 1;
  return new;
end;
$$;

drop trigger if exists studio_shared_text_revision on public.studio_shared_text;
create trigger studio_shared_text_revision
  before update on public.studio_shared_text
  for each row execute function public.bump_studio_shared_text_revision();

do $$
begin
  if not exists (
    select 1 from pg_catalog.pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public' and tablename = 'studio_shared_text'
  ) then
    if not exists (select 1 from pg_catalog.pg_publication where pubname = 'supabase_realtime') then
      create publication supabase_realtime;
    end if;
    alter publication supabase_realtime add table public.studio_shared_text;
  end if;
end;
$$;

commit;
