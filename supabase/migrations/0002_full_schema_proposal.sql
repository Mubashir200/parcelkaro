-- Parcelkaro Proposed Full Schema: 0002_full_schema_proposal.sql
-- STATUS: PROPOSAL ONLY — NOT EXECUTED against any live database.
-- Inspect your existing Supabase schema first and get explicit approval before applying.

create table if not exists public.sender_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  phone text,
  phone_verified boolean not null default false,
  default_address jsonb,
  saved_addresses jsonb not null default '[]'::jsonb,
  preferred_categories text[] not null default '{}',
  contact_preference text not null default 'in_app',
  setup_completed boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.traveller_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  phone text,
  phone_verified boolean not null default false,
  travel_mode text not null default 'car',
  vehicle_type text,
  max_capacity_kg numeric not null default 10,
  service_areas text[] not null default '{}',
  home_address jsonb,
  available boolean not null default false,
  kyc_status text not null default 'not_started'
    check (kyc_status in ('not_started', 'in_progress', 'pending_review', 'approved', 'rejected')),
  setup_completed boolean not null default false,
  updated_at timestamptz not null default now()
);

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
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  traveller_id uuid not null references auth.users (id),
  origin_city text not null,
  destination_city text not null,
  departure_at timestamptz not null,
  arrival_at timestamptz not null,
  travel_mode text not null,
  max_capacity_kg numeric not null,
  available_capacity_kg numeric not null,
  accepted_categories text[] not null default '{}',
  suggested_fee numeric not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  check (arrival_at > departure_at)
);

create table if not exists public.tracking_events (
  id uuid primary key default gen_random_uuid(),
  parcel_id uuid not null references public.parcels (id) on delete cascade,
  event_type text not null,
  title text not null,
  description text not null,
  location_label text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role_scope text not null default 'all',
  title text not null,
  message text not null,
  notification_type text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Enable RLS on every table (add strict per-user policies after inspecting existing project policies)
alter table public.sender_profiles enable row level security;
alter table public.traveller_profiles enable row level security;
alter table public.parcels enable row level security;
alter table public.trips enable row level security;
alter table public.tracking_events enable row level security;
alter table public.notifications enable row level security;
