-- Run on a quiescent V12 baseline and again BEFORE OAuth / smoke tests.
-- One read-only statement, no profile calls, user identifiers or save bodies in output.
-- Use the same TimeZone (UTC) and server version. Compare the entire preserved object.
with player_map as (
  select p.*, to_jsonb(p)->>'support_id' as support,
    'GH-' || lpad(public_player_id::text,greatest(6,length(public_player_id::text)),'0') as legacy
  from public.players p
), records(kind, payload) as (
  select 'auth_users', jsonb_build_array(id,is_anonymous) from auth.users
  union all select 'auth_identities',jsonb_build_array(user_id,provider,provider_id) from auth.identities
  union all select 'players',to_jsonb(p)-'support_id' from public.players p
  union all select 'displayed_ids',jsonb_build_array(id,coalesce(support,legacy)) from player_map
  union all select 'runs',to_jsonb(t)-'story_id' from public.playthroughs t
  union all select 'saves',to_jsonb(s) from public.game_saves s
  union all select 'entitlements',to_jsonb(e)-'story_id' from public.player_entitlements e
  union all select 'events',to_jsonb(a) from public.analytics_events a
  union all select 'chapter_progress',to_jsonb(c) from public.chapter_progress c
  union all select 'scene_progress',to_jsonb(s) from public.scene_progress s
  union all select 'save_receipts',to_jsonb(r) from public.save_write_receipts r
  union all select 'name_receipts',to_jsonb(r) from public.name_update_receipts r
  union all select 'audit',to_jsonb(a) from public.admin_audit_logs a
  union all select 'admins',to_jsonb(a) from public.admin_users a
  union all select 'interest',to_jsonb(i) from public.player_interest i
  union all select 'configuration',to_jsonb(c) from public.game_configuration c
  union all select 'releases',to_jsonb(r)-'price_minor'-'price_currency' from public.chapter_releases r
  union all select 'objects',to_jsonb(o) from storage.objects o
), row_hashes as (
  select kind,encode(sha256(convert_to(payload::text,'UTF8')),'hex') as digest from records
), totals as (
  select kind,count(*) n,encode(sha256(convert_to(string_agg(digest,'' order by digest collate "C"),'UTF8')),'hex') as hash
  from row_hashes group by kind
), runs as (
  select p.is_test_player, t.id,
    exists(select from public.analytics_events a where a.player_id=t.player_id and a.playthrough_id=t.id
      and a.event_type='new_game_started' and a.event_id=t.start_request_id) as started,
    case when s.id is null then 'no_save'
      when exists(select from jsonb_each(s.save_data) k where k.key in ('story','story_id','storyId')
           and k.value is distinct from '"greyhaven"'::jsonb) then 'conflicting_tag'
      when s.save_data->'masterOpening'='true'::jsonb
       and s.save_data->>'cloudRegistrationRequest'=t.start_request_id::text then 'matched_opening'
      else 'unconfirmed_save' end as origin
  from public.playthroughs t join public.players p on p.id=t.player_id
  left join public.game_saves s on s.playthrough_id=t.id and s.player_id=t.player_id
), origins as (
  select origin,is_test_player,started,count(*) n from runs group by 1,2,3
), acl as (
  select n.nspname||'.'||c.relname as relation,c.relrowsecurity as rls,
    has_table_privilege('anon',c.oid,'SELECT') as anon_read,
    has_table_privilege('anon',c.oid,'INSERT,UPDATE,DELETE,TRUNCATE') as anon_write,
    has_table_privilege('authenticated',c.oid,'SELECT') as player_read,
    has_table_privilege('authenticated',c.oid,'INSERT,UPDATE,DELETE,TRUNCATE') as player_write
  from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname in ('public','storage') and c.relkind in ('r','p')
), routines as (
  select p.oid::regprocedure::text as signature,p.prosecdef as definer,
    has_function_privilege('anon',p.oid,'EXECUTE') as anon_exec,
    has_function_privilege('authenticated',p.oid,'EXECUTE') as player_exec,
    encode(sha256(convert_to(pg_get_functiondef(p.oid),'UTF8')),'hex') as definition_hash
  from pg_proc p where p.pronamespace='public'::regnamespace and p.proname ~ '^v1[2345]' and p.prokind='f'
)
select
  (select jsonb_agg(version order by version) from supabase_migrations.schema_migrations) as versions,
  exists(select from information_schema.columns where table_schema='public' and table_name='players'
         and column_name='support_id') as support_column,
  (select jsonb_object_agg(kind,jsonb_build_array(n,hash)) from totals) as preserved,
  (select jsonb_agg(o order by origin,is_test_player,started) from origins o) as provenance,
  (select jsonb_build_object(
    'players',count(*),'support_present',count(support),'distinct_support',count(distinct support),
    'changed_display_ids',count(*) filter(where support is not null and support<>legacy),
    'bad_player_ids',count(*) filter(where p.id<>auth_user_id or u.id is null or public_player_id<=0),
    'anonymous',count(*) filter(where u.is_anonymous))
   from player_map p left join auth.users u on u.id=p.auth_user_id) as identities,
  (select count(*) from public.game_saves s where not exists(select from public.playthroughs t
    where t.id=s.playthrough_id and t.player_id=s.player_id)) as orphan_saves,
  (select count(*) from public.game_saves s where not exists(select from public.save_write_receipts r
    where r.playthrough_id=s.playthrough_id and r.revision=s.revision and r.save_version=s.save_version
      and r.data_hash=sha256(convert_to(s.save_data::text,'UTF8')))) as unmatched_receipts,
  (select count(*) from public.playthroughs t where (to_jsonb(t)->>'story_id') is distinct from 'greyhaven') as unscoped_runs,
  (select count(*) from public.player_entitlements e where (to_jsonb(e)->>'story_id') is distinct from 'greyhaven') as unscoped_grants,
  (select jsonb_agg(jsonb_build_array(kind,chapter_id,revoked_at is null) order by id)
   from public.player_entitlements) as grant_types,
  (select jsonb_agg(jsonb_build_array(id,name=id,public) order by id) from storage.buckets
     where id ~ '^chapter-0[1-5]$') as buckets,
  (select jsonb_agg(a order by relation) from acl a) as tables,
  (select jsonb_agg(jsonb_build_array(schemaname,tablename,policyname,permissive,roles,cmd,
    encode(sha256(convert_to(jsonb_build_array(qual,with_check)::text,'UTF8')),'hex'))
    order by schemaname,tablename,policyname) from pg_policies where schemaname in ('public','storage')) as policies,
  (select jsonb_agg(r order by signature) from routines r) as functions,
  to_regprocedure('public.v14_qa_entry(integer)') is not null as unsafe_qa;
