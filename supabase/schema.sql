create extension if not exists pgcrypto;

create table if not exists public.places (
  id text primary key,
  name text not null,
  hindi_name text,
  category text not null default 'other',
  city text not null default 'Unknown City',
  district text,
  state text not null default 'Unknown State',
  address text,
  latitude double precision default 0,
  longitude double precision default 0,
  average_wait integer default 0,
  current_wait integer default 0,
  queue_level text default 'moderate',
  last_reported_at timestamptz default now(),
  recent_reports_count integer default 0,
  confidence_score integer default 0,
  image_url text,
  description text,
  is_verified boolean default true,
  busy_hours jsonb default '[]'::jsonb,
  should_go_now text default 'maybe_wait',
  spike_alert jsonb,
  today_stats jsonb default '{"avg_wait":0,"min_wait":0,"max_wait":0,"reports":0,"confirmations":0}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.queue_reports (
  id text primary key,
  place_id text not null references public.places(id) on delete cascade,
  place_name text not null,
  category text not null default 'other',
  city text not null default 'Unknown City',
  state text not null default 'Unknown State',
  user_id text default 'anonymous',
  user_name text default 'Anonymous Citizen',
  is_anonymous boolean default true,
  wait_time integer default 0,
  wait_range text default '0-10 min',
  queue_level text default 'moderate',
  queue_size text default 'medium',
  service_type text default 'General',
  photo_url text,
  reported_at timestamptz default now(),
  confidence integer default 0,
  confirmations_count integer default 0,
  rejections_count integer default 0,
  status text default 'verified',
  user_vote text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_places_updated_at on public.places;
create trigger trg_places_updated_at
before update on public.places
for each row
execute function public.set_updated_at();

drop trigger if exists trg_reports_updated_at on public.queue_reports;
create trigger trg_reports_updated_at
before update on public.queue_reports
for each row
execute function public.set_updated_at();

create index if not exists idx_places_city on public.places(city);
create index if not exists idx_places_state on public.places(state);
create index if not exists idx_places_category on public.places(category);
create index if not exists idx_places_last_reported on public.places(last_reported_at desc);
create index if not exists idx_reports_place on public.queue_reports(place_id);
create index if not exists idx_reports_reported_at on public.queue_reports(reported_at desc);

alter table public.places enable row level security;
alter table public.queue_reports enable row level security;

create policy "Allow read access to all users" on public.places
for select using (true);

create policy "Allow insert for authenticated or anonymous row writes" on public.places
for insert with check (true);

create policy "Allow update for all users" on public.places
for update using (true) with check (true);

create policy "Allow read access to all users" on public.queue_reports
for select using (true);

create policy "Allow insert for authenticated or anonymous row writes" on public.queue_reports
for insert with check (true);

create policy "Allow update for all users" on public.queue_reports
for update using (true) with check (true);
