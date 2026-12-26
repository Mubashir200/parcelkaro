-- Parcelkaro Additive Migration Proposal: 0003_avatars_and_rpc_proposal.sql
-- STATUS: PROPOSAL ONLY — NOT EXECUTED against any live database.
-- Inspect your existing schema and approve explicitly before running in Supabase SQL Editor.

-- 1. Add nullable avatar_path column to public.profiles (non-destructive, preserves all existing rows)
alter table if exists public.profiles
  add column if not exists avatar_path text;

-- 2. Create PRIVATE Storage bucket for user avatars (max 5 MB, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

-- 3. Strict Storage RLS: each authenticated user can ONLY read/write/delete inside `<auth.uid()>/`
create policy "Users can view own avatar"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can upload own avatar"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update own avatar"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete own avatar"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 4. Atomic parcel acceptance RPC (prevents race conditions / double assignment)
-- Apply ONLY after public.parcels and public.profiles exist and are reviewed.
create or replace function public.accept_parcel(p_parcel_id uuid)
returns public.parcels
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_kyc text;
  v_parcel public.parcels;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select traveller_approval_status into v_kyc
  from public.profiles
  where id = v_user_id;

  if v_kyc is distinct from 'approved' then
    raise exception 'Real traveller KYC approval is required before accepting live deliveries';
  end if;

  select * into v_parcel
  from public.parcels
  where id = p_parcel_id
  for update;

  if not found then
    raise exception 'Parcel not found';
  end if;

  if v_parcel.sender_id = v_user_id then
    raise exception 'Senders cannot accept their own parcel';
  end if;

  if v_parcel.status <> 'pending' or v_parcel.traveller_id is not null then
    raise exception 'Parcel has already been assigned or cancelled';
  end if;

  update public.parcels
  set
    traveller_id = v_user_id,
    status = 'matched',
    updated_at = now()
  where id = p_parcel_id
  returning * into v_parcel;

  return v_parcel;
end;
$$;
