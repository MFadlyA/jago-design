-- Run in the same Supabase project as the Jago Studio profiles table.
begin;

create schema if not exists vault;
create extension if not exists supabase_vault with schema vault;

create table if not exists public.studio_voice_usage (
  user_id uuid primary key references auth.users(id) on delete cascade,
  recent_requests timestamptz[] not null
);

alter table public.studio_voice_usage enable row level security;
revoke all on table public.studio_voice_usage from public, anon, authenticated;

create or replace function public.studio_voice_key_status(p_admin_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  last_changed timestamptz;
begin
  if not exists (
    select 1 from public.profiles
    where id = p_admin_id and role = 'admin' and status = 'approved'
  ) then
    raise insufficient_privilege using message = 'Admin access required';
  end if;

  select updated_at into last_changed from vault.secrets
    where name = 'jago_studio_gemini_tts';
  return jsonb_build_object('configured', found, 'updatedAt', last_changed);
end;
$$;

create or replace function public.studio_voice_save_key(p_admin_id uuid, p_api_key text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  vault_id uuid;
begin
  if not exists (
    select 1 from public.profiles
    where id = p_admin_id and role = 'admin' and status = 'approved'
  ) then
    raise insufficient_privilege using message = 'Admin access required';
  end if;
  if p_api_key is null or char_length(p_api_key) not between 1 and 4096
    or p_api_key collate "C" ~ '[^!-~]' then
    raise invalid_parameter_value using message = 'Invalid API key format';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('jago_studio_gemini_tts', 0));
  select id into vault_id from vault.secrets where name = 'jago_studio_gemini_tts';
  if vault_id is null then
    perform vault.create_secret(p_api_key, 'jago_studio_gemini_tts', 'Shared Gemini voiceover key for Jago Studio');
  else
    perform vault.update_secret(vault_id, p_api_key);
  end if;

  return public.studio_voice_key_status(p_admin_id);
end;
$$;

create or replace function public.studio_voice_claim_request(p_user_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  api_key text;
  requested_at timestamptz := statement_timestamp();
begin
  if not exists (
    select 1 from public.profiles where id = p_user_id and status = 'approved'
  ) then
    raise insufficient_privilege using message = 'Approved account required';
  end if;

  select decrypted_secret into api_key from vault.decrypted_secrets
    where name = 'jago_studio_gemini_tts';
  if api_key is null then return null; end if;

  insert into public.studio_voice_usage as usage (user_id, recent_requests)
    values (p_user_id, array[requested_at])
  on conflict (user_id) do update
    set recent_requests = array(
      select stamp from unnest(usage.recent_requests) as stamp
      where stamp > requested_at - interval '1 minute'
    ) || requested_at
    where (
      select count(*) from unnest(usage.recent_requests) as stamp
      where stamp > requested_at - interval '1 minute'
    ) < 6;
  if not found then
    raise sqlstate 'PT429' using message = 'Voiceover request limit reached';
  end if;

  return api_key;
end;
$$;

revoke all on function public.studio_voice_key_status(uuid) from public, anon, authenticated;
revoke all on function public.studio_voice_save_key(uuid, text) from public, anon, authenticated;
revoke all on function public.studio_voice_claim_request(uuid) from public, anon, authenticated;
grant execute on function public.studio_voice_key_status(uuid) to service_role;
grant execute on function public.studio_voice_save_key(uuid, text) to service_role;
grant execute on function public.studio_voice_claim_request(uuid) to service_role;

commit;
