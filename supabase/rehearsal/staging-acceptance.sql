-- Companion to after.sql for the fresh staging baseline (zero pre-V14 players).
-- Keep the original pre-onboarding assertions intact. Return aggregate evidence only.
with cols(t,c) as (values
 ('players','id'),('admin_users','role'),('playthroughs','player_id'),
 ('player_entitlements','player_id'),('chapter_progress','chapter_id'),
 ('player_interest','player_id')
), google_runs as (
 select t.id,t.player_id,t.start_request_id,
   row_number() over(partition by t.player_id order by t.last_active_at desc) as recency
 from public.playthroughs t join auth.users u on t.player_id=u.id
 where u.raw_app_meta_data->>'provider'='google'
), current_saves as (
 select s.*,t.start_request_id from google_runs t join public.game_saves s
 on s.playthrough_id=t.id and s.player_id=t.player_id where t.recency=1
), fixtures as (
 select id from auth.users where raw_user_meta_data->>'fixture'='Simulated V151'
 and email like 'accept-%@example.invalid'
)
select
 (select count(*) from supabase_migrations.schema_migrations) versions,
 (select count(*) from public.players p left join auth.users u on u.id=p.auth_user_id
  where u.id is null or p.id<>p.auth_user_id or p.support_id is null
  or p.support_id !~ '^GH-[A-F0-9]{5}-[A-F0-9]{5}$') invalid_new_ids,
 (select count(*) from public.players p join auth.users u on u.id=p.auth_user_id
  where u.raw_app_meta_data->>'provider'='google' and u.last_sign_in_at is not null
  and nullif(trim(p.display_name),'') is not null) named_google_players,
 (select count(*) from public.game_saves where player_id not in (select id from fixtures)) other_saves,
 (select count(*) from current_saves) google_current_saves,
 (select count(*) from current_saves s where s.save_data->>'cloudRegistrationRequest'=s.start_request_id::text
   and s.save_data ? 'saveRevision' and exists (
     select from public.save_write_receipts r where r.playthrough_id=s.playthrough_id
       and r.revision=s.revision and r.data_hash=sha256(convert_to(s.save_data::text,'UTF8')))) matched_google_saves,
 (select count(*) from current_saves where save_data->'deliveredEvents' ? 'TA-CH01-COMPLETE') first_episode_endings,
 (select count(*) from public.v13_verified_episode_completions where story_id='greyhaven' and episode=1) verified_endings,
 (select status from public.story_catalog where id='greyhaven') story_status,
 (select release_status from public.chapter_releases where chapter_id=2) episode_two_status,
 (select count(*) from cols where has_column_privilege('service_role','public.'||t,c,'SELECT')) overview_reads,
 (select count(*) from cols where has_column_privilege('authenticated','public.'||t,c,'SELECT')
  or has_column_privilege('anon','public.'||t,c,'SELECT')) exposed_reads,
 (select count(*) from public.admin_users where active) active_operators,
 (select count(*) from public.player_entitlements where revoked_at is null and player_id in (select id from fixtures)) remaining_simulated_grants,
 (select count(*) from public.admin_audit_logs where admin_id in (select id from fixtures)
   and after_value->>'reference'='SIMULATED-V151-NO-PAYMENT') simulated_events,
 (select count(*) from public.game_saves where player_id in (select id from fixtures)
   and save_data->>'marker'='SIMULATED-ACCEPTANCE') retained_simulated_saves,
 (select count(*) from storage.buckets where id=name and id ~ '^chapter-0[1-5]$' and not public) private_buckets,
 (select count(*) from storage.objects where bucket_id ~ '^chapter-0[1-5]$') objects;
