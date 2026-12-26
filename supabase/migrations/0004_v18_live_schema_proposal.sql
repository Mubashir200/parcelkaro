-- Parcelkaro V18 Additive Schema Proposal: 0004_v18_live_schema_proposal.sql
-- STATUS: PROPOSAL ONLY — NOT EXECUTED against production Supabase.
--
-- READ-ONLY LIVE INSPECTION RESULT (2026-12-26):
--   Already exist (HTTP 401 anon / RLS-protected):
--     - public.profiles
--     - public.trips
--     - public.payments
--   Missing (HTTP 404 PGRST205):
--     - public.sender_profiles
--     - public.traveller_profiles
--     - public.parcels
--     - public.deliveries
--     - public.tracking_events
--     - public.notifications
--     - public.saved_addresses
--   Storage buckets exposed anonymously: [] (confirm `avatars` bucket in Dashboard)
--
-- IMPORTANT:
--   1. Inspect existing columns & policies on public.profiles, public.trips, and public.payments
--      in Supabase SQL Editor BEFORE running this file.
--   2. Every statement below is additive (`create table if not exists`, `add column if not exists`).
--   3. Do NOT drop, truncate, or overwrite existing tables or rows.

-- 1. Ensure avatar_path exists on existing public.profiles (non-destructive)
alter table if exists public.profiles
  add column if not exists avatar_path text;

-- 2. Missing Sender / Traveller profile extension tables
create table if not exists public.sender_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  phone_verified boolean not null default false,
  date_of_birth date,
  preferred_categories text[] not null default '{}',
  contact_preference text not null default 'in_app',
  setup_completed boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.traveller_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text,
  phone_verified boolean not null default false,
  travel_mode text not null default 'car',
  vehicle_type text,
  max_capacity_kg numeric not null default 10,
  service_areas text[] not null default '{}',
  available boolean not null default false,
  kyc_status text not null default 'not_started'
    check (kyc_status in ('not_started', 'pending_review', 'approved', 'rejected')),
  setup_completed boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 3. Saved Addresses (Sender)
create table if not exists public.saved_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null default 'Home',
  house_no text not null default '',
  street text not null default '',
  locality text not null,
  city text not null,
  state text not null default '',
  pin_code text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_saved_addresses_user on public.saved_addresses (user_id);

-- 4. Parcels (missing in live inspection)
create table if not exists public.parcels (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  sender_id uuid not null references auth.users (id),
  traveller_id uuid references auth.users (id),
  pickup_address jsonb not null,
  destination_address jsonb not null,
  recipient jsonb not null,
  category text not null,
  description text not null,
  weight_kg numeric not null check (weight_kg > 0),
  dimensions jsonb not null,
  fragile boolean not null default false,
  price_breakdown jsonb not null,
  payment_status text not null default 'pending',
  status text not null default 'pending'
    check (status in ('pending','matched','pickup_pending','picked_up','in_transit','arrived','delivered','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_parcels_sender on public.parcels (sender_id);
create index if not exists idx_parcels_traveller on public.parcels (traveller_id);
create index if not exists idx_parcels_status on public.parcels (status);

-- 5. Deliveries
create table if not exists public.deliveries (
  id uuid primary key default gen_random_uuid(),
  parcel_id uuid unique not null references public.parcels (id) on delete cascade,
  traveller_id uuid not null references auth.users (id),
  status text not null default 'matched',
  pickup_otp_verified boolean not null default false,
  delivery_otp_verified boolean not null default false,
  transit_progress_pct numeric not null default 0,
  step_index int not null default 1,
  completed_at timestamptz,
  updated_at timestamptz not null default now()
);
create index if not exists idx_deliveries_traveller on public.deliveries (traveller_id);

-- 6. Tracking Events
create table if not exists public.tracking_events (
  id uuid primary key default gen_random_uuid(),
  parcel_id uuid not null references public.parcels (id) on delete cascade,
  event_type text not null,
  title text not null,
  description text not null,
  location_label text,
  created_at timestamptz not null default now()
);
create index if not exists idx_tracking_events_parcel on public.tracking_events (parcel_id, created_at desc);

-- 7. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role_scope text not null default 'all',
  title text not null,
  message text not null,
  notification_type text not null,
  related_id text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists idx_notifications_user on public.notifications (user_id, created_at desc);

-- Enable RLS on all new tables
alter table public.sender_profiles enable row level security;
alter table public.traveller_profiles enable row level security;
alter table public.saved_addresses enable row level security;
alter table public.parcels enable row level security;
alter table public.deliveries enable row level security;
alter table public.tracking_events enable row level security;
alter table public.notifications enable row level security;

-- Per-user RLS policies (idempotent guard via drop if exists)
drop policy if exists "sender_profiles_own" on public.sender_profiles;
create policy "sender_profiles_own" on public.sender_profiles
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "traveller_profiles_select_own" on public.traveller_profiles;
create policy "traveller_profiles_select_own" on public.traveller_profiles
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "traveller_profiles_insert_own" on public.traveller_profiles;
create policy "traveller_profiles_insert_own" on public.traveller_profiles
  for insert to authenticated
  with check (auth.uid() = user_id and kyc_status = 'not_started');

drop policy if exists "traveller_profiles_update_non_kyc" on public.traveller_profiles;
create policy "traveller_profiles_update_non_kyc" on public.traveller_profiles
  for update to authenticated
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and kyc_status = (select tp.kyc_status from public.traveller_profiles tp where tp.user_id = auth.uid())
  );

drop policy if exists "saved_addresses_own" on public.saved_addresses;
create policy "saved_addresses_own" on public.saved_addresses
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "parcels_select_authorized" on public.parcels;
create policy "parcels_select_authorized" on public.parcels
  for select to authenticated
  using (
    auth.uid() = sender_id
    or auth.uid() = traveller_id
    or (
      status = 'pending'
      and exists (
        select 1 from public.profiles p
        where p.id = auth.uid() and p.traveller_approval_status = 'approved'
      )
    )
  );

drop policy if exists "parcels_insert_sender" on public.parcels;
create policy "parcels_insert_sender" on public.parcels
  for insert to authenticated
  with check (auth.uid() = sender_id and traveller_id is null and status = 'pending');

drop policy if exists "parcels_update_sender_cancel" on public.parcels;
create policy "parcels_update_sender_cancel" on public.parcels
  for update to authenticated
  using (auth.uid() = sender_id and status in ('pending', 'matched'))
  with check (auth.uid() = sender_id and status = 'cancelled');

drop policy if exists "deliveries_select_parties" on public.deliveries;
create policy "deliveries_select_parties" on public.deliveries
  for select to authenticated
  using (
    auth.uid() = traveller_id
    or exists (
      select 1 from public.parcels p
      where p.id = parcel_id and p.sender_id = auth.uid()
    )
  );

drop policy if exists "tracking_events_select_parties" on public.tracking_events;
create policy "tracking_events_select_parties" on public.tracking_events
  for select to authenticated
  using (
    exists (
      select 1 from public.parcels p
      where p.id = parcel_id and (p.sender_id = auth.uid() or p.traveller_id = auth.uid())
    )
  );

drop policy if exists "notifications_own" on public.notifications;
create policy "notifications_own" on public.notifications
  for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "notifications_mark_read" on public.notifications;
create policy "notifications_mark_read" on public.notifications
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- NOTE: Apply private `avatars` bucket & atomic `accept_parcel` RPC from 0003_avatars_and_rpc_proposal.sql
-- after confirming existing `public.profiles` columns.
