-- Parcelkaro Starter Migration: 0001_initial_profiles.sql
-- Status: Prepared for Stage 2. NOT applied to any live Supabase project yet.
-- Apply via Supabase SQL Editor or `supabase db push` once your project is linked.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  phone text,
  phone_verified boolean not null default false,
  role text check (role in ('sender', 'traveller')),
  sender_setup_completed boolean not null default false,
  traveller_setup_completed boolean not null default false,
  traveller_approval_status text not null default 'not_started'
    check (traveller_approval_status in ('not_started', 'pending_review', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Users can read only their own profile
create policy "Users can view own profile"
  on public.profiles
  for select
  using (auth.uid() = id);

-- Users can insert only their own profile row
create policy "Users can insert own profile"
  on public.profiles
  for insert
  with check (auth.uid() = id);

-- Users can update basic fields on their own profile.
-- Traveller approval status MUST only be changed by server-side admin/service logic.
create policy "Users can update own non-privileged profile fields"
  on public.profiles
  for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and traveller_approval_status = (
      select p.traveller_approval_status from public.profiles p where p.id = auth.uid()
    )
  );

-- Auto-create profile row when a new Supabase Auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep updated_at current
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();
