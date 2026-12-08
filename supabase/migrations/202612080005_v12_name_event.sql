create table public.name_update_receipts (
  event_id uuid primary key references public.analytics_events(event_id),
  name_hash bytea not null
);
alter table public.name_update_receipts enable row level security;
revoke all on public.name_update_receipts from anon, authenticated;
-- A name is recorded only for the authenticated owner; no name is copied into analytics.
create function public.v12_update_name(p_playthrough uuid, p_event_id uuid, p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_player uuid; v_name text := btrim(p_name); v_existing public.analytics_events%rowtype; v_hash bytea; v_prior_hash bytea;
begin
  if auth.uid() is null or p_playthrough is null or p_event_id is null or v_name is null
    or char_length(v_name) not between 1 and 40 then
    raise exception 'invalid request' using errcode = '22023';
  end if;
  select p.id into v_player from public.players p join public.playthroughs t on t.player_id = p.id
    where p.auth_user_id = auth.uid() and p.status = 'active' and t.id = p_playthrough for update of t;
  if not found then raise exception 'playthrough unavailable' using errcode = '42501'; end if;
  v_hash := sha256(convert_to(v_name, 'UTF8'));
  select * into v_existing from public.analytics_events where event_id = p_event_id;
  if found then
    if v_existing.player_id <> v_player or v_existing.playthrough_id <> p_playthrough or v_existing.event_type <> 'player_name_set' then
      raise exception 'event id reused' using errcode = '22023';
    end if;
    select name_hash into v_prior_hash from public.name_update_receipts where event_id = p_event_id;
    if not found or v_prior_hash <> v_hash then raise exception 'event id reused' using errcode = '22023'; end if;
    return;
  end if;
  update public.players set display_name = v_name, updated_at = now() where id = v_player;
  insert into public.analytics_events(event_id, player_id, playthrough_id, event_type)
    values (p_event_id, v_player, p_playthrough, 'player_name_set');
  insert into public.name_update_receipts(event_id, name_hash) values (p_event_id, v_hash);
end;
$$;
revoke all on function public.v12_update_name(uuid, uuid, text) from public, anon;
grant execute on function public.v12_update_name(uuid, uuid, text) to authenticated;
-- Force callers to associate the change with a playthrough and event receipt.
drop function public.v12_set_name(text);

