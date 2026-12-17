-- Read-only. Run on a restored copy first. No provider, data or release changes.
begin read only;
select version from supabase_migrations.schema_migrations order by version;
select current_database(), current_user, current_setting('server_version');
select count(*) as players, count(distinct auth_user_id) as owners,
 count(*) filter(where id<>auth_user_id) as incompatible_owner_ids,
 count(*) filter(where is_test_player) as qa_players from public.players;
select count(*) as saves, sum(s.revision) as revision_total,
 count(*) filter(where p.id is null) as orphaned,
 max(octet_length(s.save_data::text)) as largest_bytes
 from public.game_saves s left join public.playthroughs p on p.id=s.playthrough_id and p.player_id=s.player_id;
select kind, chapter_id, revoked_at is null as active, count(*) from public.player_entitlements group by 1,2,3;
select episode,count(*) from public.v13_verified_episode_completions group by 1;
select chapter_id,release_status,is_free from public.chapter_releases order by 1;
select action,count(*) from public.admin_audit_logs group by 1;
select id,name,public from storage.buckets where id ~ '^chapter-0[1-5]$';
select bucket_id,count(*) from storage.objects where bucket_id ~ '^chapter-0[1-5]$' group by 1;
select n.nspname,c.relname,c.relrowsecurity,
 has_table_privilege('authenticated',c.oid,'INSERT,UPDATE,DELETE') as player_can_write,
 has_table_privilege('anon',c.oid,'INSERT,UPDATE,DELETE') as anon_can_write
 from pg_class c join pg_namespace n on c.relnamespace=n.oid
 where n.nspname in ('public','storage') and c.relkind='r' order by 1,2;
select schemaname,tablename,policyname,permissive,roles,cmd,qual,with_check
 from pg_policies where schemaname in ('public','storage') order by 1,2,3;
select p.oid::regprocedure,p.prosecdef,p.proconfig,
 has_function_privilege('anon',p.oid,'EXECUTE') as anon_execute,
 has_function_privilege('authenticated',p.oid,'EXECUTE') as player_execute
 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
 where n.nspname='public' and p.proname ~ '^v1[2345]' order by 1;
select to_regprocedure('public.v14_qa_entry(integer)') as must_be_null_on_player_project;
rollback;
