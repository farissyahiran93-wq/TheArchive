begin;
-- Fail on schema drift. Never reset an existing support_id column.
alter table public.players add column support_id text unique;
-- Preserve exactly what v12_start_game and v12_current_profile already returned,
-- including identifiers longer than six digits. Backfill before installing the
-- random generator, while the ALTER TABLE lock still excludes new writers.
update public.players
   set support_id = 'GH-' || lpad(public_player_id::text,
                                greatest(6, length(public_player_id::text)), '0')
 where support_id is null;
alter table public.players alter column support_id set not null;
create function public.v14_assign_id() returns trigger language plpgsql security definer set search_path='' as $$
declare code text;
begin
 if tg_op='UPDATE' then
   new.support_id := old.support_id;
   return new;
 end if;
 loop
   code := upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
   new.support_id := 'GH-' || left(code,5) || '-' || right(code,5);
   perform pg_advisory_xact_lock(hashtextextended(new.support_id,0));
   exit when not exists(select from public.players where support_id=new.support_id);
 end loop;
 return new;
end $$;
create trigger assign_support_id before insert or update of support_id on public.players
 for each row execute function public.v14_assign_id();
create index v14_recent on public.playthroughs(player_id,last_active_at desc);
create index v14_players on public.players(created_at desc,id);

create function public.v14_chapters(target uuid) returns integer[] language sql stable set search_path='' as $$
 select array(select n from generate_series(2,5) n where exists(
 select from public.player_entitlements e where player_id=target and revoked_at is null
 and granted_at<=now() and (kind='FULL_GAME' or kind='CHAPTER' and chapter_id=n)) order by n)
$$;

create function public.v14_profile(p_name text default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare player public.players;
begin
 if auth.uid() is null or (auth.jwt()->'app_metadata'->>'provider') is distinct from 'google'
 or (auth.jwt()->>'is_anonymous') is distinct from 'false' then
   raise insufficient_privilege;
 end if;
 if p_name is not null and (char_length(btrim(p_name)) not between 1 and 40
 or p_name ~ '[[:cntrl:]<>]' or p_name ~ U&'[\202A-\202E\2066-\2069]') then
   raise exception 'Invalid name';
 end if;
 insert into public.players(id,auth_user_id) values(auth.uid(),auth.uid()) on conflict(auth_user_id) do nothing;
 update public.players set display_name=coalesce(btrim(p_name),display_name), last_active_at=now()
 where id=auth.uid() and status='active' returning * into strict player;
 return jsonb_build_object('id',player.support_id,'name',player.display_name,'chapters',public.v14_chapters(player.id),
 'progress',(select jsonb_build_object('chapter',t.current_chapter,'scene',t.current_scene,'saved',s.updated_at)
 from public.playthroughs t left join public.game_saves s on s.playthrough_id=t.id
 where t.player_id=player.id order by t.last_active_at desc limit 1));
end $$;

create function public.v14_require_admin() returns void language plpgsql stable set search_path='' as $$
begin
 if (auth.jwt()->>'aal') is distinct from 'aal2' or (auth.jwt()->>'is_anonymous') is distinct from 'false'
 or not exists(select from public.admin_users where user_id=auth.uid() and active and role in ('ADMIN','SUPER_ADMIN'))
 then raise insufficient_privilege; end if;
end $$;

create function public.v14_change(p_id text,p_chapter integer,p_grant boolean,p_expected integer[],
 p_verified boolean,p_reference text,p_remark text) returns integer[]
language plpgsql security definer set search_path='' as $$
declare target uuid; prior integer[]; result integer[]; chapters integer[]; n integer;
begin
 perform public.v14_require_admin();
 if p_grant is null or p_chapter is null or not (p_chapter between 2 and 5 or p_chapter=0 and p_grant)
 or (p_grant and p_verified is not true) or length(p_reference)>120 or length(p_remark)>500 then
 raise exception 'Invalid change'; end if;
 select id into strict target from public.players where support_id=p_id and status='active' and not is_test_player for update;
 prior := public.v14_chapters(target);
 chapters := case when p_chapter=0 then array[2,3,4,5] else array[p_chapter] end;
 if prior is distinct from p_expected then raise exception 'Refresh access before changing'; end if;
 if p_grant then
   foreach n in array chapters loop
     if not n=any(prior) then
       insert into public.player_entitlements(player_id,kind,chapter_id) values(target,'CHAPTER',n);
     end if;
   end loop;
 else
   if not p_chapter=any(prior) then return prior; end if;
   update public.player_entitlements set revoked_at=now() where player_id=target and revoked_at is null
   and (kind='FULL_GAME' or kind='CHAPTER' and chapter_id=p_chapter);
   foreach n in array prior loop
     if n<>p_chapter then
       insert into public.player_entitlements(player_id,kind,chapter_id) values(target,'CHAPTER',n) on conflict do nothing;
     end if;
   end loop;
 end if;
 result := public.v14_chapters(target);
 if prior<>result then
 insert into public.admin_audit_logs(admin_id,action,reason,before_value,after_value)
 values(auth.uid(),case when p_grant then 'manual_unlock' else 'manual_revoke' end,coalesce(p_remark,''),
 jsonb_build_object('player',target,'access',prior),
 jsonb_build_object('player',target,'support_id',p_id,'chapters',chapters,'access',result,
 'verified',p_grant and p_verified,'reference',p_reference));
 end if;
 return result;
end $$;

create function public.v14_search(q text,chapter integer,progress integer,page_no integer) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 perform public.v14_require_admin();
 return (select coalesce(jsonb_agg(row_data),'[]') from (
 select p.support_id id,p.display_name name,u.email,p.created_at registered,p.last_active_at active,
 t.current_scene scene,t.current_chapter chapter_no,s.updated_at saved,public.v14_chapters(p.id) access,
 array(select episode from public.v13_verified_episode_completions where player_id=p.id order by episode) completed
 from public.players p join auth.users u on u.id=p.id
 left join lateral (select * from public.playthroughs where player_id=p.id order by last_active_at desc limit 1)t on true
 left join public.game_saves s on s.playthrough_id=t.id
 where not p.is_test_player and not exists(select from public.player_entitlements e where e.player_id=p.id and kind='TESTER' and revoked_at is null)
 and (q='' or p.support_id=upper(q) or strpos(lower(p.display_name),lower(q))>0 or strpos(lower(u.email),lower(q))>0)
 and (chapter=0 or chapter=any(public.v14_chapters(p.id)))
 and (progress=0 or t.current_chapter=progress)
 order by p.created_at desc,p.id limit 25 offset greatest(page_no,0)::bigint*25
 ) row_data);
end $$;

-- Keep the trusted progress check intact and additionally restrict paid requests to Google.
alter function public.v13_paid_delivery_access(smallint) rename to v14_verified_access;
revoke all on function public.v14_verified_access(smallint) from public,anon,authenticated;
create function public.v13_paid_delivery_access(p_chapter smallint)
returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(auth.jwt()->'app_metadata'->>'provider'='google'
 and auth.jwt()->>'is_anonymous'='false' and public.v14_verified_access(p_chapter),false)
$$;
revoke all on function public.v13_paid_delivery_access(smallint) from public,anon;
grant execute on function public.v13_paid_delivery_access(smallint) to authenticated;

create function public.v14_metrics() returns jsonb language plpgsql security definer set search_path='' as $$
begin
 perform public.v14_require_admin();
 return (with eligible as (
   select * from public.players p where not is_test_player and not exists(
    select from public.player_entitlements e where e.player_id=p.id and e.kind='TESTER' and revoked_at is null)
 ), completions as (
   select episode,count(*) total from public.v13_verified_episode_completions c
   join eligible e on e.id=c.player_id group by episode
 )
 select jsonb_build_object('registered',count(*),'recent',count(*) filter(where created_at>=now()-interval '7 days'),
 'active',count(*) filter(where last_active_at>=now()-interval '7 days'),
 'paid',count(*) filter(where cardinality(public.v14_chapters(id))>0 and exists(
 select from public.admin_audit_logs a where a.action='manual_unlock' and a.after_value->>'player'=eligible.id::text
 and a.after_value->>'verified'='true')),
 'completed',(select jsonb_object_agg(episode,total) from completions))
 from eligible);
end $$;
revoke all on function public.v14_metrics() from public,anon;
grant execute on function public.v14_metrics() to authenticated;

revoke execute on function public.v14_assign_id(),public.v14_chapters(uuid),public.v14_require_admin(),
 public.v14_profile(text),public.v14_search(text,integer,integer,integer),
 public.v14_change(text,integer,boolean,integer[],boolean,text,text) from public,anon,authenticated;
grant execute on function public.v14_profile(text),public.v14_search(text,integer,integer,integer),
 public.v14_change(text,integer,boolean,integer[],boolean,text,text) to authenticated;
commit;
