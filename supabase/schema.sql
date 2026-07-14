create extension if not exists pgcrypto;

create table if not exists public.families (
  id uuid primary key default gen_random_uuid(),
  family_name text not null check (char_length(trim(family_name)) between 2 and 100),
  token text not null unique,
  allocated_seats integer not null check (allocated_seats between 1 and 50),
  used_seats integer not null default 0 check (used_seats >= 0),
  attendance_status text not null default 'pending' check (attendance_status in ('pending','confirmed','declined')),
  responded_at timestamptz,
  last_updated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint used_seats_not_over_allocated check (used_seats <= allocated_seats)
);

create table if not exists public.attendance_history (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  previous_used_seats integer,
  new_used_seats integer not null,
  previous_status text,
  new_status text not null,
  action_type text not null check (action_type in ('created','updated','admin_updated')),
  created_at timestamptz not null default now()
);

create table if not exists public.notification_logs (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families(id) on delete cascade,
  recipient_number text not null,
  event_type text not null check (event_type in ('confirmed','declined','updated')),
  status text not null default 'pending' check (status in ('pending','sent','failed')),
  provider_message_id text,
  error_message text,
  attempt_count integer not null default 1,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists families_token_idx on public.families(token);
create index if not exists families_status_idx on public.families(attendance_status);
create index if not exists notifications_status_idx on public.notification_logs(status);

alter table public.families enable row level security;
alter table public.attendance_history enable row level security;
alter table public.notification_logs enable row level security;

-- Authenticated administrators may read the dashboard data.
create policy "authenticated can read families" on public.families for select to authenticated using (true);
create policy "authenticated can read attendance history" on public.attendance_history for select to authenticated using (true);
create policy "authenticated can read notification logs" on public.notification_logs for select to authenticated using (true);

-- All writes are performed on the server with the service-role key.
