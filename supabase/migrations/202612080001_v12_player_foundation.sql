-- V12.1 foundation. No public client write policies are installed: writes must
-- go through a separately reviewed server API. Never expose service credentials.
create table public.players (
  id uuid primary key default gen_random_uuid(),
  public_player_id bigint generated always as identity unique,
  auth_user_id uuid not null unique references auth.users(id),
  display_name text check (display_name is null or char_length(display_name) between 1 and 40),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(), status text not null default 'active',
  is_test_player boolean not null default false
);
create table public.player_sessions (
  id uuid primary key default gen_random_uuid(), player_id uuid not null references public.players(id),
  created_at timestamptz not null default now(), last_active_at timestamptz not null default now(),
  expires_at timestamptz not null, revoked_at timestamptz
);
create table public.playthroughs (
  id uuid primary key default gen_random_uuid(), player_id uuid not null references public.players(id),
  started_at timestamptz not null default now(), last_active_at timestamptz not null default now(),
  current_chapter smallint check (current_chapter between 1 and 5),
  current_scene smallint check (current_scene between 1 and 50),
  trace_percentage smallint not null default 0 check (trace_percentage between 0 and 100),
  status text not null default 'active', completed_at timestamptz,
  unique (id, player_id)
);
create table public.game_saves (
  id uuid primary key default gen_random_uuid(), player_id uuid not null,
  playthrough_id uuid not null unique, save_version integer not null check (save_version > 0),
  revision bigint not null check (revision >= 0), save_data jsonb not null,
  updated_at timestamptz not null default now(),
  foreign key (playthrough_id, player_id) references public.playthroughs(id, player_id)
);
create table public.analytics_events (
  id uuid primary key default gen_random_uuid(), event_id uuid not null unique,
  player_id uuid not null, playthrough_id uuid not null, event_type text not null,
  chapter_id smallint check (chapter_id between 1 and 5), scene_id smallint check (scene_id between 1 and 50),
  event_metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now(),
  foreign key (playthrough_id, player_id) references public.playthroughs(id, player_id)
);
create table public.chapter_progress (
  player_id uuid not null, playthrough_id uuid not null, chapter_id smallint not null check (chapter_id between 1 and 5),
  started_at timestamptz not null default now(), completed_at timestamptz, status text not null default 'started',
  primary key (playthrough_id, chapter_id),
  foreign key (playthrough_id, player_id) references public.playthroughs(id, player_id)
);
create table public.scene_progress (
  player_id uuid not null, playthrough_id uuid not null, chapter_id smallint not null check (chapter_id between 1 and 5),
  scene_id smallint not null check (scene_id between 1 and 50), started_at timestamptz not null default now(),
  completed_at timestamptz, status text not null default 'started', primary key (playthrough_id, scene_id),
  foreign key (playthrough_id, player_id) references public.playthroughs(id, player_id)
);
create index player_sessions_player_id_idx on public.player_sessions(player_id);
create index playthroughs_player_id_idx on public.playthroughs(player_id);
create index analytics_events_player_time_idx on public.analytics_events(player_id, created_at);
create index analytics_events_type_time_idx on public.analytics_events(event_type, created_at);
-- Deny access by default, including reads, until narrow API contracts and
-- ownership checks have been implemented and tested.
alter table public.players enable row level security;
alter table public.player_sessions enable row level security;
alter table public.playthroughs enable row level security;
alter table public.game_saves enable row level security;
alter table public.analytics_events enable row level security;
alter table public.chapter_progress enable row level security;
alter table public.scene_progress enable row level security;
revoke all on public.players, public.player_sessions, public.playthroughs, public.game_saves,
  public.analytics_events, public.chapter_progress, public.scene_progress from anon, authenticated;
