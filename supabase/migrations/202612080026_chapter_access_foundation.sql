-- V12.2 server-side release and entitlement foundation; no story content is served here.
create table public.chapter_releases (
  chapter_id smallint primary key check (chapter_id between 1 and 5),
  release_status text not null check (release_status in ('COMING_SOON','PRIVATE_ACCESS','PUBLIC')),
  is_free boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.chapter_releases(chapter_id,release_status,is_free) values
 (1,'PUBLIC',true),(2,'COMING_SOON',false),(3,'COMING_SOON',false),(4,'COMING_SOON',false),(5,'COMING_SOON',false);
create table public.admin_users (
  user_id uuid primary key references auth.users(id),
  role text not null check(role in ('SUPER_ADMIN','ADMIN','ANALYST')),
  active boolean not null default true, created_at timestamptz not null default now()
);
create table public.player_entitlements (
  id uuid primary key default gen_random_uuid(), player_id uuid not null references public.players(id),
  kind text not null check(kind in ('CHAPTER','FULL_GAME','TESTER')),
  chapter_id smallint references public.chapter_releases(chapter_id),
  granted_at timestamptz not null default now(), revoked_at timestamptz,
  check((kind='FULL_GAME' and chapter_id is null) or (kind in ('CHAPTER','TESTER') and chapter_id is not null))
);
create unique index player_active_entitlement on public.player_entitlements(player_id,kind,coalesce(chapter_id,0)) where revoked_at is null;
create table public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(), admin_id uuid not null references public.admin_users(user_id),
  action text not null, reason text not null, before_value jsonb, after_value jsonb, created_at timestamptz not null default now()
);
create table public.game_configuration (key text primary key,value jsonb not null,updated_at timestamptz not null default now());
insert into public.game_configuration(key,value) values ('monetization_enabled','false'),('payment_enabled','false');
alter table public.chapter_releases enable row level security;
alter table public.admin_users enable row level security;
alter table public.player_entitlements enable row level security;
alter table public.admin_audit_logs enable row level security;
alter table public.game_configuration enable row level security;
revoke all on public.chapter_releases,public.admin_users,public.player_entitlements,public.admin_audit_logs,public.game_configuration from public,anon,authenticated;
-- This is an access decision only. Narrative progression is a separate prerequisite.
create function public.v12_chapter_access(p_chapter smallint) returns boolean
language sql stable security definer set search_path = '' as $$
 select coalesce((select case
  when r.chapter_id=1 and r.release_status='PUBLIC' and r.is_free then true
  when auth.uid() is null then false
  when exists(select 1 from public.player_entitlements e where e.player_id=auth.uid() and e.kind='TESTER' and e.chapter_id=r.chapter_id and e.revoked_at is null) then true
  when r.release_status='PUBLIC' and (r.is_free or exists(select 1 from public.player_entitlements e where e.player_id=auth.uid() and e.revoked_at is null and (e.kind='FULL_GAME' or e.kind='CHAPTER' and e.chapter_id=r.chapter_id))) then true
  else false end from public.chapter_releases r where r.chapter_id=p_chapter),false);
$$;
revoke all on function public.v12_chapter_access(smallint) from public;
grant execute on function public.v12_chapter_access(smallint) to anon,authenticated;
