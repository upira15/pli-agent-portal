-- PLI/RPLI portal: secure foundation (run in the NEW PLI/RPLI Supabase project only)
-- This creates staff profiles and application records. Public customer submissions and uploads
-- must go through a server-side Edge Function; do not grant anonymous INSERT/Storage access.

create extension if not exists pgcrypto;

create table if not exists public.staff_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  agent_code text unique,
  role text not null default 'agent'
    check (role in ('primary_admin','admin','agent')),
  status text not null default 'pending'
    check (status in ('pending','active','disabled')),
  created_at timestamptz not null default now()
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  application_number text unique,
  insurance_type text not null check (insurance_type in ('PLI','RPLI')),
  agent_user_id uuid not null references public.staff_profiles(user_id),
  status text not null default 'submitted'
    check (status in ('submitted','under_review','pdf_ready','printed','forwarded','rejected')),
  proposal_data jsonb not null default '{}'::jsonb,
  private_files jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists applications_agent_user_id_idx
  on public.applications(agent_user_id);
create index if not exists applications_created_at_idx
  on public.applications(created_at desc);

alter table public.staff_profiles enable row level security;
alter table public.applications enable row level security;

-- SECURITY DEFINER helpers avoid recursive RLS checks on staff_profiles.
create or replace function public.pli_rpli_is_active_staff()
returns boolean
language sql stable security definer
set search_path = public
as $func$
  select exists (
    select 1 from public.staff_profiles
    where user_id = auth.uid() and status = 'active'
  );
$func$;

create or replace function public.pli_rpli_is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $func$
  select exists (
    select 1 from public.staff_profiles
    where user_id = auth.uid()
      and role in ('primary_admin','admin')
      and status = 'active'
  );
$func$;

-- Active staff may read their own profile. Admins may read all staff profiles.
drop policy if exists "staff read own profile" on public.staff_profiles;
create policy "staff read own profile"
on public.staff_profiles for select to authenticated
using (user_id = auth.uid());

drop policy if exists "admins read staff profiles" on public.staff_profiles;
create policy "admins read staff profiles"
on public.staff_profiles for select to authenticated
using (public.pli_rpli_is_admin());

-- Agents can read only their own applications. Active admins can read all.
drop policy if exists "agents read own applications" on public.applications;
create policy "agents read own applications"
on public.applications for select to authenticated
using (
  agent_user_id = auth.uid()
  and public.pli_rpli_is_active_staff()
);

drop policy if exists "admins read all applications" on public.applications;
create policy "admins read all applications"
on public.applications for select to authenticated
using (public.pli_rpli_is_admin());

-- Deliberately no client INSERT/UPDATE/DELETE policies on applications,
-- and no client INSERT/UPDATE policy on staff_profiles.
-- A trusted Edge Function will create applications and assign agent_user_id.
-- A separate protected admin workflow will approve agents and appoint admins.

-- Private bucket. No public reads and no anonymous uploads.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pli-rpli-private',
  'pli-rpli-private',
  false,
  10485760,
  array['image/jpeg','image/png','application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = 10485760,
    allowed_mime_types = excluded.allowed_mime_types;

-- Staff can view only files stored under their own auth UID folder.
drop policy if exists "staff read own private files" on storage.objects;
create policy "staff read own private files"
on storage.objects for select to authenticated
using (
  bucket_id = 'pli-rpli-private'
  and (storage.foldername(name))[1] = auth.uid()::text
  and public.pli_rpli_is_active_staff()
);

-- Active admins may view all files in this private bucket.
drop policy if exists "admins read all private files" on storage.objects;
create policy "admins read all private files"
on storage.objects for select to authenticated
using (
  bucket_id = 'pli-rpli-private'
  and public.pli_rpli_is_admin()
);

-- Upload/delete policies are intentionally omitted until the secure upload
-- Edge Function and ownership/path validation are implemented.
