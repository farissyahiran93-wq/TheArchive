-- Defense in depth: remove inherited PUBLIC grants as well as direct role grants.
revoke all on public.players, public.player_sessions, public.playthroughs, public.game_saves,
  public.analytics_events, public.chapter_progress, public.scene_progress,
  public.save_write_receipts, public.name_update_receipts from public, anon, authenticated;
revoke all on sequence public.players_public_player_id_seq from public, anon, authenticated;
