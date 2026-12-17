begin;
create table public.story_catalog (
  id text primary key check (id ~ '^[a-z][a-z0-9-]{0,63}$'),
  title text not null,
  version text not null,
  status text not null check(status in ('draft','testing','published','archived','coming-soon')),
  episodes smallint not null check(episodes between 1 and 100),
  free_episodes smallint not null check(free_episodes between 0 and episodes),
  sort_order integer not null default 0
);
insert into public.story_catalog values ('greyhaven','Greyhaven','V13','testing',5,1,1);
alter table public.story_catalog enable row level security;
revoke all on public.story_catalog from public,anon,authenticated;

-- V12 paths predate a story argument. Keep them pinned to this title forever.
alter table public.playthroughs add column story_id text not null default 'greyhaven'
 references public.story_catalog(id) check(story_id='greyhaven');
alter table public.player_entitlements add column story_id text not null default 'greyhaven'
 references public.story_catalog(id) check(story_id='greyhaven');
alter table public.v13_verified_episode_completions add column story_id text not null default 'greyhaven'
 references public.story_catalog(id) check(story_id='greyhaven');

-- Additional titles never enter the legacy APIs or their unscoped unique indexes.
create table public.story_saves (
 player_id uuid not null references public.players(id),
 story_id text not null references public.story_catalog(id) check(story_id<>'greyhaven'),
 revision bigint not null check(revision>0),
 save_version integer not null check(save_version>0),
 episode smallint not null check(episode>0),
 scene integer not null check(scene>0),
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object'),
 updated_at timestamptz not null default now(),
 primary key(player_id,story_id)
);
create table public.story_grants (
 player_id uuid not null references public.players(id),
 story_id text not null references public.story_catalog(id) check(story_id<>'greyhaven'),
 episode smallint not null check(episode>0),
 granted_at timestamptz not null default now(),
 revoked_at timestamptz,
 primary key(player_id,story_id,episode)
);
alter table public.story_saves enable row level security;
alter table public.story_grants enable row level security;
revoke all on public.story_saves,public.story_grants from public,anon,authenticated;

create function public.v15_player() returns uuid language plpgsql stable set search_path='' as $$
begin
 if auth.uid() is null or (auth.jwt()->'app_metadata'->>'provider') is distinct from 'google'
 or (auth.jwt()->>'is_anonymous') is distinct from 'false'
 or not exists(select from public.players where id=auth.uid() and status='active')
 then raise insufficient_privilege; end if;
 return auth.uid();
end $$;

create function public.v15_profile() returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 result:=public.v14_profile();
 return result || (select jsonb_build_object('registered',created_at,'active',last_active_at,
 'story','greyhaven','catalog',(select coalesce(jsonb_agg(jsonb_build_object(
   'id',id,'status',status,'sort_order',sort_order)),'[]') from public.story_catalog
   where status='published' or (id='greyhaven' and status='testing')))
 from public.players where id=auth.uid());
end $$;

create function public.v15_entitled(p_story text,p_episode integer) returns boolean
language plpgsql stable security definer set search_path='' as $$
declare owner_id uuid:=public.v15_player(); story public.story_catalog;
begin
 select * into story from public.story_catalog where id=p_story and status in ('testing','published');
 if not found or p_episode is null or p_episode not between 1 and story.episodes then return false; end if;
 if p_episode<=story.free_episodes then return true; end if;
 if p_story='greyhaven' then return p_episode=any(public.v14_chapters(owner_id)); end if;
 return exists(select from public.story_grants where player_id=owner_id and story_id=p_story
 and episode=p_episode and granted_at<=now() and revoked_at is null);
end $$;

-- An entitlement is never sufficient to deliver a paid episode.
create function public.v15_delivery(p_story text,p_chapter smallint) returns boolean
language sql stable security definer set search_path='' as $$
 select coalesce(p_story='greyhaven' and public.v15_entitled(p_story,p_chapter)
 and public.v13_paid_delivery_access(p_chapter),false)
$$;

create function public.v15_read_save(p_story text) returns jsonb
language sql stable security definer set search_path='' as $$
 select to_jsonb(s)-'player_id' from public.story_saves s
 where player_id=public.v15_player() and story_id=p_story and public.v15_entitled(p_story,episode)
$$;

create function public.v15_write_save(p_story text,p_revision bigint,p_version integer,p_episode smallint,
 p_scene integer,p_snapshot jsonb) returns bigint language plpgsql security definer set search_path='' as $$
declare owner_id uuid:=public.v15_player(); result bigint;
begin
 if p_story='greyhaven' or not public.v15_entitled(p_story,p_episode)
 or p_snapshot->>'story' is distinct from p_story then raise insufficient_privilege; end if;
 if p_revision=0 then
   insert into public.story_saves(player_id,story_id,revision,save_version,episode,scene,snapshot)
   values(owner_id,p_story,1,p_version,p_episode,p_scene,p_snapshot)
   on conflict do nothing returning revision into result;
 else
   update public.story_saves set revision=revision+1,save_version=p_version,episode=p_episode,
     scene=p_scene,snapshot=p_snapshot,updated_at=now()
   where player_id=owner_id and story_id=p_story and revision=p_revision returning revision into result;
 end if;
 if result is null then raise exception 'Save revision conflict' using errcode='40001'; end if;
 return result;
end $$;

create function public.v15_admin_change(p_story text,p_id text,p_chapter integer,p_grant boolean,
 p_expected integer[],p_verified boolean,p_reference text,p_remark text) returns integer[]
language plpgsql security definer set search_path='' as $$
declare target uuid; story public.story_catalog; prior integer[]; result integer[]; n integer;
begin
 perform public.v14_require_admin();
 select * into strict story from public.story_catalog where id=p_story and status in ('testing','published');
 if p_story='greyhaven' then
   return public.v14_change(p_id,p_chapter,p_grant,p_expected,p_verified,p_reference,p_remark);
 end if;
 if p_grant is null or p_chapter is null or not (p_chapter=0 and p_grant or p_chapter>story.free_episodes and p_chapter<=story.episodes)
 or p_grant and p_verified is not true or length(p_reference)>120 or length(p_remark)>500 then raise exception 'Invalid change'; end if;
 select id into strict target from public.players where support_id=p_id and status='active' and not is_test_player for update;
 prior:=array(select episode::integer from public.story_grants where player_id=target and story_id=p_story and revoked_at is null order by episode);
 if prior is distinct from p_expected then raise exception 'Refresh access'; end if;
 for n in story.free_episodes+1..story.episodes loop
   if p_chapter<>0 and p_chapter<>n then continue; end if;
   if p_grant then
     insert into public.story_grants(player_id,story_id,episode) values(target,p_story,n)
     on conflict(player_id,story_id,episode) do update set granted_at=now(),revoked_at=null where story_grants.revoked_at is not null;
   else
     update public.story_grants set revoked_at=now() where player_id=target and story_id=p_story and episode=n and revoked_at is null;
   end if;
 end loop;
 result:=array(select episode::integer from public.story_grants where player_id=target and story_id=p_story and revoked_at is null order by episode);
 if prior<>result then
   insert into public.admin_audit_logs(admin_id,action,reason,before_value,after_value)
   values(auth.uid(),'story_access',coalesce(p_remark,''),jsonb_build_object('access',prior),
   jsonb_build_object('story',p_story,'support_id',p_id,'access',result,'verified',p_grant and p_verified,'reference',p_reference));
 end if;
 return result;
end $$;
revoke execute on function public.v14_change(text,integer,boolean,integer[],boolean,text,text) from authenticated;

create function public.v15_history(p_story text,p_id text) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 perform public.v14_require_admin();
 return (select coalesce(jsonb_agg(h),'[]') from (
 select created_at,admin_id,action,reason,before_value->'access' previous,after_value->'access' access,
 after_value->>'reference' reference,after_value->>'verified' verified from public.admin_audit_logs
 where after_value->>'support_id'=p_id and coalesce(after_value->>'story','greyhaven')=p_story
 order by created_at desc limit 25) h);
end $$;

create function public.v15_catalog(p_story text default null,p_order integer default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare prior integer;
begin
 perform public.v14_require_admin();
 if p_story is not null then
   select sort_order into strict prior from public.story_catalog where id=p_story for update;
   update public.story_catalog set sort_order=p_order where id=p_story;
   insert into public.admin_audit_logs(admin_id,action,reason,before_value,after_value)
   values(auth.uid(),'catalog_order','Story order',jsonb_build_object('order',prior),jsonb_build_object('story',p_story,'order',p_order));
 end if;
 return (select jsonb_agg(s order by sort_order,id) from public.story_catalog s);
end $$;
revoke execute on function public.v15_player() from public,anon,authenticated;
revoke execute on function public.v15_profile(),public.v15_entitled(text,integer),public.v15_delivery(text,smallint),
 public.v15_read_save(text),public.v15_write_save(text,bigint,integer,smallint,integer,jsonb),
 public.v15_admin_change(text,text,integer,boolean,integer[],boolean,text,text),
 public.v15_history(text,text),public.v15_catalog(text,integer) from public,anon,authenticated;
grant execute on function public.v15_profile(),public.v15_entitled(text,integer),public.v15_delivery(text,smallint),
 public.v15_read_save(text),public.v15_write_save(text,bigint,integer,smallint,integer,jsonb),
 public.v15_admin_change(text,text,integer,boolean,integer[],boolean,text,text),
 public.v15_history(text,text),public.v15_catalog(text,integer) to authenticated;
commit;
