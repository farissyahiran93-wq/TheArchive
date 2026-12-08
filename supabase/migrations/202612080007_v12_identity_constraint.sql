-- Enforce canonical Supabase identity for new and updated rows without silently
-- rewriting pre-existing experimental records. Validate explicitly after audit.
alter table public.players add constraint players_auth_identity_matches check (id = auth_user_id) not valid;
