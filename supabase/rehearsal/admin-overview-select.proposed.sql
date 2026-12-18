-- Pending separate review. For a project with automatic API grants disabled.
-- No grants to player roles. No access to snapshots or admin mutations.
begin;
grant select (user_id, active, role) on public.admin_users to service_role;
grant select (player_id, kind, revoked_at) on public.player_entitlements to service_role;
grant select (id, is_test_player, last_active_at) on public.players to service_role;
grant select (id, player_id) on public.playthroughs to service_role;
grant select (player_id, playthrough_id, chapter_id, completed_at) on public.chapter_progress to service_role;
grant select (player_id, interest_type) on public.player_interest to service_role;
commit;
