-- V12.1 analytics ingress. Identifiers derive from the authenticated owner.
-- No free-form metadata or dialogue content is accepted.
create unique index analytics_once_scene on public.analytics_events(playthrough_id, event_type, scene_id)
  where event_type in ('scene_started', 'scene_completed');
create unique index analytics_once_chapter on public.analytics_events(playthrough_id, event_type, chapter_id)
  where event_type in ('chapter_started', 'chapter_completed');
create unique index analytics_once_game on public.analytics_events(playthrough_id, event_type)
  where event_type = 'game_completed';

create function public.v12_log_progress(p_playthrough uuid, p_event_id uuid, p_event_type text,
  p_chapter smallint, p_scene smallint) returns void
language plpgsql security definer set search_path = '' as $$
declare v_player uuid; v_existing public.analytics_events%rowtype;
begin
  if auth.uid() is null or p_playthrough is null or p_event_id is null or p_event_type is null
    or p_event_type not in ('chapter_started','chapter_completed','scene_started','scene_completed',
      'trace_started','trace_failed','trace_completed','game_completed','session_resumed')
    or p_chapter is null or p_chapter not between 1 and 5
    or (p_scene is not null and (p_scene not between 1 and 50 or ((p_scene - 1) / 10 + 1) <> p_chapter))
    or (p_event_type in ('scene_started','scene_completed') and p_scene is null) then
    raise exception 'invalid event' using errcode = '22023';
  end if;
  select p.id into v_player from public.players p join public.playthroughs t on t.player_id = p.id
    where p.auth_user_id = auth.uid() and p.status = 'active' and t.id = p_playthrough for update of t;
  if not found then raise exception 'playthrough unavailable' using errcode = '42501'; end if;
  select * into v_existing from public.analytics_events where event_id = p_event_id;
  if found then
    if v_existing.player_id <> v_player or v_existing.playthrough_id <> p_playthrough
      or v_existing.event_type <> p_event_type or v_existing.chapter_id is distinct from p_chapter
      or v_existing.scene_id is distinct from p_scene then
      raise exception 'event id reused with different data' using errcode = '22023';
    end if;
    return;
  end if;
  insert into public.analytics_events(event_id, player_id, playthrough_id, event_type, chapter_id, scene_id)
    values (p_event_id, v_player, p_playthrough, p_event_type, p_chapter, p_scene)
    on conflict do nothing;
  if not found then
    select * into v_existing from public.analytics_events where event_id = p_event_id;
    if found and (v_existing.player_id <> v_player or v_existing.playthrough_id <> p_playthrough
      or v_existing.event_type <> p_event_type or v_existing.chapter_id is distinct from p_chapter
      or v_existing.scene_id is distinct from p_scene) then
      raise exception 'event id reused with different data' using errcode = '22023';
    end if;
    return;
  end if;
  if p_event_type = 'chapter_started' then
    insert into public.chapter_progress(player_id, playthrough_id, chapter_id)
      values (v_player, p_playthrough, p_chapter) on conflict do nothing;
  elsif p_event_type = 'chapter_completed' then
    insert into public.chapter_progress(player_id, playthrough_id, chapter_id, completed_at, status)
      values (v_player, p_playthrough, p_chapter, now(), 'completed')
      on conflict (playthrough_id, chapter_id) do update set completed_at = coalesce(public.chapter_progress.completed_at, now()), status = 'completed';
  elsif p_event_type = 'scene_started' then
    insert into public.scene_progress(player_id, playthrough_id, chapter_id, scene_id)
      values (v_player, p_playthrough, p_chapter, p_scene) on conflict do nothing;
    update public.playthroughs set current_chapter = p_chapter, current_scene = p_scene, last_active_at = now() where id = p_playthrough;
  elsif p_event_type = 'scene_completed' then
    insert into public.scene_progress(player_id, playthrough_id, chapter_id, scene_id, completed_at, status)
      values (v_player, p_playthrough, p_chapter, p_scene, now(), 'completed')
      on conflict (playthrough_id, scene_id) do update set completed_at = coalesce(public.scene_progress.completed_at, now()), status = 'completed';
  elsif p_event_type = 'game_completed' then
    update public.playthroughs set status = 'completed', completed_at = coalesce(completed_at, now()) where id = p_playthrough;
  end if;
  update public.players set last_active_at = now() where id = v_player;
end;
$$;
revoke all on function public.v12_log_progress(uuid, uuid, text, smallint, smallint) from public, anon;
grant execute on function public.v12_log_progress(uuid, uuid, text, smallint, smallint) to authenticated;



