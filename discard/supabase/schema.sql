-- ============================================================
-- DISCARD – Smart Disaster Management Mobile Application
-- Supabase PostgreSQL Database Schema + Row Level Security (RLS)
-- Run this script in your Supabase Dashboard -> SQL Editor.
-- ============================================================

-- Extensions
create extension if not exists "pgcrypto";

-- ============================================================
-- ENUM TYPES
-- ============================================================
create type user_role as enum ('citizen', 'volunteer', 'rescue_team', 'admin');
create type severity_level as enum ('low', 'medium', 'high', 'critical');
create type verification_status as enum ('pending', 'verified', 'rejected');
create type emergency_category as enum (
  'medical', 'flood_rescue', 'fire', 'accident', 'trapped', 'missing', 'other'
);
create type sos_status as enum (
  'submitted', 'received', 'team_assigned', 'approaching', 'completed', 'cancelled'
);
create type disaster_category as enum (
  'flood', 'earthquake', 'cyclone', 'tsunami', 'landslide', 'fire', 'industrial', 'other'
);
create type alert_category as enum (
  'flood_warning', 'cyclone_warning', 'earthquake_alert', 'tsunami_warning',
  'fire_alert', 'heavy_rainfall', 'landslide_warning'
);
create type availability_status as enum ('available', 'busy', 'offline');

-- ============================================================
-- 1. USERS (profiles linked to auth.users)
-- ============================================================
create table public.users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text unique,
  phone text,
  role user_role not null default 'citizen',
  profile_image text,
  emergency_contacts jsonb not null default '[]'::jsonb,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'ta', 'hi')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 2. RESCUE TEAMS
-- ============================================================
create table public.rescue_teams (
  team_id uuid primary key default gen_random_uuid(),
  team_name text not null,
  members jsonb not null default '[]'::jsonb,
  lead_user_id uuid references public.users(user_id) on delete set null,
  current_latitude double precision,
  current_longitude double precision,
  availability_status availability_status not null default 'available',
  base_area text not null default 'Field operations',
  assigned_requests uuid[] not null default '{}',
  contact_phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 3. EMERGENCY REQUESTS (SOS)
-- ============================================================
create table public.emergency_requests (
  request_id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(user_id) on delete cascade,
  emergency_type emergency_category not null,
  latitude double precision not null,
  longitude double precision not null,
  address text,
  description text,
  severity severity_level not null default 'high',
  assigned_team_id uuid references public.rescue_teams(team_id) on delete set null,
  status sos_status not null default 'submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_emergency_requests_user on public.emergency_requests(user_id);
create index idx_emergency_requests_status on public.emergency_requests(status);

-- ============================================================
-- 4. DISASTER REPORTS
-- ============================================================
create table public.disaster_reports (
  report_id uuid primary key default gen_random_uuid(),
  report_code text not null unique,
  user_id uuid not null references public.users(user_id) on delete cascade,
  disaster_type disaster_category not null,
  description text not null,
  media_urls text[] not null default '{}',
  latitude double precision not null,
  longitude double precision not null,
  address text,
  severity severity_level not null default 'medium',
  verification_status verification_status not null default 'pending',
  verified_by uuid references public.users(user_id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_disaster_reports_status on public.disaster_reports(verification_status);
create index idx_disaster_reports_type on public.disaster_reports(disaster_type);

-- ============================================================
-- 5. SHELTERS
-- ============================================================
create table public.shelters (
  shelter_id uuid primary key default gen_random_uuid(),
  shelter_name text not null,
  address text not null,
  latitude double precision not null,
  longitude double precision not null,
  capacity integer not null check (capacity >= 0),
  available_capacity integer not null check (available_capacity >= 0),
  facilities text[] not null default '{}',
  family_friendly boolean not null default true,
  contact_number text not null,
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 6. DISASTER ALERTS
-- ============================================================
create table public.disaster_alerts (
  alert_id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  disaster_type alert_category not null,
  affected_area text not null,
  severity severity_level not null default 'high',
  source text not null,
  safety_instructions text[] not null default '{}',
  start_time timestamptz not null default now(),
  end_time timestamptz,
  created_by uuid references public.users(user_id) on delete set null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 7. VOLUNTEERS
-- ============================================================
create table public.volunteers (
  volunteer_id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.users(user_id) on delete cascade,
  skills text[] not null default '{}',
  availability availability_status not null default 'available',
  current_latitude double precision,
  current_longitude double precision,
  tasks_completed integer not null default 0,
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 8. PUSH TOKENS (for FCM / Expo Push Notifications)
-- ============================================================
create table public.push_tokens (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(user_id) on delete cascade,
  token text not null unique,
  platform text not null check (platform in ('android', 'ios', 'web')),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- HELPER FUNCTION: Current User Role
-- ============================================================
create or replace function public.current_user_role()
returns user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.users where user_id = auth.uid();
$$;

-- ============================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.users (user_id, full_name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(coalesce(new.email, 'User'), '@', 1)),
    new.email,
    new.phone,
    'citizen' -- Elevated roles must be granted by an admin for security
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================
alter table public.users enable row level security;
alter table public.rescue_teams enable row level security;
alter table public.emergency_requests enable row level security;
alter table public.disaster_reports enable row level security;
alter table public.shelters enable row level security;
alter table public.disaster_alerts enable row level security;
alter table public.volunteers enable row level security;
alter table public.push_tokens enable row level security;

-- Users: users read/update only their own profile; admins manage all
create policy "users_read_own_or_admin" on public.users
  for select using (auth.uid() = user_id or public.current_user_role() in ('admin', 'rescue_team'));

create policy "users_update_own_safe" on public.users
  for update using (auth.uid() = user_id)
  with check (auth.uid() = user_id and role = (select role from public.users where user_id = auth.uid()));

create policy "users_admin_all" on public.users
  for all using (public.current_user_role() = 'admin');

-- Emergency Requests: owner creates & sees own; rescue teams & admins view/update
create policy "sos_insert_own" on public.emergency_requests
  for insert with check (auth.uid() = user_id);

create policy "sos_select_authorized" on public.emergency_requests
  for select using (
    auth.uid() = user_id
    or public.current_user_role() in ('rescue_team', 'admin')
  );

create policy "sos_update_authorized" on public.emergency_requests
  for update using (
    public.current_user_role() in ('rescue_team', 'admin')
    or (auth.uid() = user_id and status = 'submitted')
  );

-- Disaster Reports: authenticated users create; public reads verified + own; admin verifies
create policy "reports_insert_auth" on public.disaster_reports
  for insert with check (auth.uid() = user_id);

create policy "reports_select_verified_or_own" on public.disaster_reports
  for select using (
    verification_status = 'verified'
    or auth.uid() = user_id
    or public.current_user_role() in ('admin', 'rescue_team')
  );

create policy "reports_admin_update" on public.disaster_reports
  for update using (public.current_user_role() = 'admin');

-- Shelters: public read; admin write
create policy "shelters_public_read" on public.shelters
  for select using (true);

create policy "shelters_admin_write" on public.shelters
  for all using (public.current_user_role() = 'admin');

-- Alerts: public read; admin write
create policy "alerts_public_read" on public.disaster_alerts
  for select using (true);

create policy "alerts_admin_write" on public.disaster_alerts
  for all using (public.current_user_role() = 'admin');

-- Rescue Teams: authorized read; lead or admin update
create policy "rescue_teams_read_auth" on public.rescue_teams
  for select using (auth.role() = 'authenticated');

create policy "rescue_teams_update_lead_or_admin" on public.rescue_teams
  for update using (auth.uid() = lead_user_id or public.current_user_role() = 'admin');

create policy "rescue_teams_admin_insert" on public.rescue_teams
  for insert with check (public.current_user_role() = 'admin');

-- Volunteers: own record or admin/rescue read
create policy "volunteers_select_auth" on public.volunteers
  for select using (
    auth.uid() = user_id or public.current_user_role() in ('admin', 'rescue_team')
  );

create policy "volunteers_upsert_own" on public.volunteers
  for insert with check (auth.uid() = user_id);

create policy "volunteers_update_own" on public.volunteers
  for update using (auth.uid() = user_id or public.current_user_role() = 'admin');

-- Push Tokens: own only
create policy "push_tokens_own" on public.push_tokens
  for all using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ============================================================
-- STORAGE BUCKET FOR DISASTER MEDIA
-- ============================================================
-- The app calls getPublicUrl() for uploaded evidence, so this starter bucket
-- is public-read. Use signed URLs and a private bucket before handling
-- sensitive evidence in production.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'disaster-media',
  'disaster-media',
  true,
  10485760,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'video/mp4',
    'video/quicktime'
  ]
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "disaster_media_insert_own" on storage.objects;
create policy "disaster_media_insert_own"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'disaster-media'
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "disaster_media_public_read" on storage.objects;
create policy "disaster_media_public_read"
on storage.objects
for select
using (bucket_id = 'disaster-media');

