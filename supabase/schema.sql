-- ============================================================================
-- JAGO GAMES STUDIO — SUPABASE AUTH & MEMBER MANAGEMENT SCHEMA
-- Jalankan seluruh script ini di Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Tabel profil member & role
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  username text not null unique,
  role text not null default 'member' check (role in ('admin', 'member')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index pencarian cepat berdasarkan username & status
create index if not exists idx_profiles_username on public.profiles (lower(username));
create index if not exists idx_profiles_status on public.profiles (status);

-- 2. Trigger update kolom updated_at otomatis
create or replace function public.handle_profiles_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_profiles_updated_at();

-- 3. Helper function aman untuk cek apakah user saat ini adalah Admin yang aktif
-- Menggunakan SECURITY DEFINER agar tidak memicu infinite recursion di RLS
create or replace function public.is_approved_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
      and status = 'approved'
  );
$$;

-- 4. RPC untuk mengecek ketersediaan username saat pendaftaran
create or replace function public.check_username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not exists (
    select 1
    from public.profiles
    where lower(username) = lower(trim(p_username))
  );
$$;

grant execute on function public.check_username_available(text) to anon, authenticated;

-- 5. Trigger otomatis membuat profil saat user baru mendaftar
-- Role SELALU 'member' dan status SELALU 'pending' (tidak bisa dimanipulasi dari frontend)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_username text;
  v_full_name text;
begin
  v_username := lower(trim(coalesce(
    new.raw_user_meta_data->>'username',
    split_part(new.email, '@', 1)
  )));
  v_full_name := trim(coalesce(
    new.raw_user_meta_data->>'full_name',
    v_username
  ));

  insert into public.profiles (id, full_name, username, role, status)
  values (new.id, v_full_name, v_username, 'member', 'pending')
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 6. Aktifkan Row Level Security (RLS)
alter table public.profiles enable row level security;

-- Policy: User bisa membaca profil miliknya sendiri
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- Policy: Admin terverifikasi bisa melihat seluruh member
drop policy if exists "profiles_select_admin" on public.profiles;
create policy "profiles_select_admin"
  on public.profiles
  for select
  to authenticated
  using (public.is_approved_admin());

-- Policy: Admin terverifikasi bisa mengubah status verifikasi & role member
drop policy if exists "profiles_update_admin" on public.profiles;
create policy "profiles_update_admin"
  on public.profiles
  for update
  to authenticated
  using (public.is_approved_admin())
  with check (public.is_approved_admin());

-- Policy: Admin terverifikasi bisa menghapus profil member lain (tidak bisa menghapus diri sendiri)
drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin"
  on public.profiles
  for delete
  to authenticated
  using (public.is_approved_admin() and auth.uid() <> id);

-- ============================================================================
-- LANGKAH TERAKHIR SETELAH ANDA DAFTAR AKUN PERTAMA DI WEBSITE:
-- Jalankan query di bawah ini (ganti 'admin_anda' dengan username Anda)
-- untuk menjadikan akun pertama Anda sebagai Admin:
--
-- update public.profiles
-- set role = 'admin', status = 'approved'
-- where username = 'admin_anda';
-- ============================================================================
