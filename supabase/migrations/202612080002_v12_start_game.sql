-- An authenticated Supabase anonymous user can start a playthrough. Reusing the
-- request UUID after a retry returns the original result, not another game.
alter table public.playthroughs add column start_request_id uuid not null;
alter table public.playthroughs add constraint playthroughs_start_request_key unique (player_id, start_request_id);

create function public.v12_start_game(p_request_id uuid)
returns table (player_id uuid, public_player_id text, playthrough_id uuid)
language plpgsql security definer set search_path = '' as $$
declare
  v_auth uuid := auth.uid();
  v_player public.players%rowtype;
  v_playthrough public.playthroughs%rowtype;
  v_created boolean := false;
begin
  if v_auth is null or p_request_id is null then
    raise exception 'authentication and request id required' using errcode = '42501';
  end if;
  insert into public.players(id, auth_user_id) values (v_auth, v_auth)
    on conflict (auth_user_id) do nothing returning * into v_player;
  if found then v_created := true;
  else select * into strict v_player from public.players where auth_user_id = v_auth;
  end if;
  if v_player.status <> 'active' then
    raise exception 'player unavailable' using errcode = '42501';
  end if;
  insert into public.playthroughs(player_id, start_request_id, current_chapter, current_scene)
    values (v_player.id, p_request_id, 1, 1)
    on conflict on constraint playthroughs_start_request_key do nothing returning * into v_playthrough;
  if not found then
    select * into strict v_playthrough from public.playthroughs
      where public.playthroughs.player_id = v_player.id and start_request_id = p_request_id;
  else
    insert into public.analytics_events(event_id, player_id, playthrough_id, event_type, chapter_id, scene_id)
      values (p_request_id, v_player.id, v_playthrough.id, 'new_game_started', 1, 1);
    if v_created then
      insert into public.analytics_events(event_id, player_id, playthrough_id, event_type)
        values (gen_random_uuid(), v_player.id, v_playthrough.id, 'player_created');
    end if;
  end if;
  return query select v_player.id, 'GH-' || case when length(v_player.public_player_id::text) < 6 then lpad(v_player.public_player_id::text, 6, '0') else v_player.public_player_id::text end, v_playthrough.id;
end;
$$;
revoke all on function public.v12_start_game(uuid) from public, anon;
grant execute on function public.v12_start_game(uuid) to authenticated;


