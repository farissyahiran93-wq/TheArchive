-- V15.1 only. Run before creating ANY new users or profiles. Expect zero rows.
-- No invocation of mutating functions. Also compare both snapshot.sql results.
with expected(signature, executable) as (values
  ('public.v14_profile(text)',true),
  ('public.v15_profile()',true),
  ('public.v14_assign_id()',false),
  ('public.v14_chapters(uuid)',false),
  ('public.v14_require_admin()',false),
  ('public.v14_change(text,integer,boolean,integer[],boolean,text,text)',false),
  ('public.v14_verified_access(smallint)',false),
  ('public.v13_paid_delivery_access(smallint)',false),
  ('public.v15_player()',false),
  ('public.v15_delivery(text,smallint)',true),
  ('public.v151_runtime(text,smallint)',true),
  ('public.v151_verify_completion(text,text,integer,text)',true)
), checks as (
  select 'Missing or incorrectly privileged function '||signature as problem
  from expected e left join pg_proc p on p.oid=to_regprocedure(e.signature)
  where p.oid is null or has_function_privilege('anon',p.oid,'EXECUTE')
    or p.prosecdef is distinct from (signature not in
      ('public.v14_chapters(uuid)','public.v14_require_admin()','public.v15_player()'))
    or has_function_privilege('authenticated',p.oid,'EXECUTE') is distinct from executable
  union all select 'Unexpected player access or missing RLS on '||c.relname
  from pg_class c where c.relnamespace='public'::regnamespace and c.relkind in ('r','p')
    and (not c.relrowsecurity or has_table_privilege('authenticated',c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE')
      or has_table_privilege('anon',c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'))
  union all select 'Historical ID changed or owner mismatch' where exists (
    select from public.players where id<>auth_user_id or support_id is distinct from
      'GH-'||lpad(public_player_id::text,greatest(6,length(public_player_id::text)),'0'))
  union all select 'Support IDs are not unique' where exists (
    select from public.players group by support_id having count(*)>1)
  union all select 'Support trigger missing or disabled' where not exists (
    select from pg_trigger where tgrelid='public.players'::regclass and tgname='assign_support_id'
      and tgenabled in ('O','A') and tgfoid='public.v14_assign_id()'::regprocedure)
  union all select 'Unscoped historical rows' where
    exists(select from public.playthroughs where story_id is distinct from 'greyhaven')
    or exists(select from public.player_entitlements where story_id is distinct from 'greyhaven')
  union all select 'Unexpected new story data, verification or publication' where
    exists(select from public.story_saves) or exists(select from public.story_grants)
    or exists(select from public.v13_verified_episode_completions)
    or (select count(*) from public.story_catalog)<>1
    or not exists(select from public.story_catalog where id='greyhaven' and status='testing' and episodes=5 and free_episodes=1)
  union all select 'QA entry installed' where to_regprocedure('public.v14_qa_entry(integer)') is not null
  union all select 'Storage boundary incomplete' where
    (select count(*) from storage.buckets where id=name and id ~ '^chapter-0[1-5]$' and public is false)<>5
    or not exists(select from pg_class where oid='storage.objects'::regclass and relrowsecurity)
    or (select count(*) from pg_policies where schemaname='storage' and tablename='objects'
      and policyname in ('v15_private_episode_objects','v151_private_free_runtime')
      and permissive='RESTRICTIVE' and cmd='ALL' and roles @> array['anon','authenticated']::name[]
      and qual is not null and with_check is not null)<>2
)
select problem from checks order by problem;
