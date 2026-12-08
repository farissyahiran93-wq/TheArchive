-- Derive the telemetry percentage from acknowledged TRACE completions.
create or replace function public.v12_log_trace(p_playthrough uuid, p_event_id uuid, p_event_type text,
  p_chapter smallint, p_scene smallint, p_level smallint) returns void
language plpgsql security definer set search_path = '' as $$
declare prior jsonb;
begin
  if p_event_type is null or p_event_type not in ('trace_started','trace_failed','trace_completed')
    or p_level is null or p_level not between 1 and 10 or p_chapter is null
    or ((p_level - 1) / 2 + 1) <> p_chapter then
    raise exception 'invalid trace event' using errcode = '22023';
  end if;
  perform public.v12_log_progress(p_playthrough, p_event_id, p_event_type, p_chapter, p_scene);
  select e.event_metadata into prior from public.analytics_events e
    where e.event_id = p_event_id and e.player_id = auth.uid() and e.playthrough_id = p_playthrough for update;
  if not found then raise exception 'event unavailable' using errcode = '42501'; end if;
  if prior ? 'trace_level' and prior->>'trace_level' <> p_level::text then
    raise exception 'event id reused with different level' using errcode = '22023';
  end if;
  update public.analytics_events set event_metadata=jsonb_build_object('trace_level',p_level)
    where event_id=p_event_id;
  if p_event_type = 'trace_completed' then
    update public.playthroughs set trace_percentage=greatest(trace_percentage,p_level*10), last_active_at=now()
      where id=p_playthrough and player_id=auth.uid();
  end if;
end;
$$;
revoke all on function public.v12_log_trace(uuid,uuid,text,smallint,smallint,smallint) from public, anon;
grant execute on function public.v12_log_trace(uuid,uuid,text,smallint,smallint,smallint) to authenticated;

