-- Returning-session reads. The player identity comes solely from the verified JWT.
create function public.v12_current_profile()
returns table (player_id uuid, public_player_id text, display_name text)
language sql security definer stable set search_path = '' as $$
  select p.id, 'GH-' || case when length(p.public_player_id::text) < 6
    then lpad(p.public_player_id::text, 6, '0') else p.public_player_id::text end, p.display_name
  from public.players p where p.auth_user_id = auth.uid() and p.status = 'active';
$$;
create function public.v12_list_playthroughs()
returns table (playthrough_id uuid, started_at timestamptz, last_active_at timestamptz,
  current_chapter smallint, current_scene smallint, status text)
language sql security definer stable set search_path = '' as $$
  select t.id, t.started_at, t.last_active_at, t.current_chapter, t.current_scene, t.status
  from public.playthroughs t join public.players p on p.id = t.player_id
  where p.auth_user_id = auth.uid() and p.status = 'active'
  order by t.started_at desc, t.id;
$$;
revoke all on function public.v12_current_profile() from public, anon;
revoke all on function public.v12_list_playthroughs() from public, anon;
grant execute on function public.v12_current_profile() to authenticated;
grant execute on function public.v12_list_playthroughs() to authenticated;
