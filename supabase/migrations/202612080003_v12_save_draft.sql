-- Draft RPCs: direct table access remains denied to clients.
create table public.save_write_receipts (
  playthrough_id uuid not null references public.playthroughs(id), request_id uuid not null,
  revision bigint not null, expected_revision bigint not null, save_version integer not null, data_hash bytea not null, primary key (playthrough_id, request_id)
);
alter table public.save_write_receipts enable row level security;
revoke all on public.save_write_receipts from anon, authenticated;

create function public.v12_set_name(p_name text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_name text := btrim(p_name);
begin
  if auth.uid() is null or v_name is null or char_length(v_name) not between 1 and 40 then
    raise exception 'invalid request' using errcode = '22023';
  end if;
  update public.players set display_name = v_name, updated_at = now()
    where auth_user_id = auth.uid() and status = 'active';
  if not found then raise exception 'player unavailable' using errcode = '42501'; end if;
end;
$$;
revoke all on function public.v12_set_name(text) from public, anon;
grant execute on function public.v12_set_name(text) to authenticated;

create function public.v12_write_save(p_playthrough uuid, p_request uuid, p_expected_revision bigint,
  p_save_version integer, p_save_data jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_player uuid; v_actual bigint; v_receipt public.save_write_receipts%rowtype; v_hash bytea;
begin
  if auth.uid() is null or p_playthrough is null or p_request is null or p_expected_revision is null
    or p_expected_revision < 0 or p_save_version is null or p_save_version < 1 or p_save_data is null
    or jsonb_typeof(p_save_data) <> 'object' or octet_length(p_save_data::text) > 5242880 then
    raise exception 'invalid request' using errcode = '22023';
  end if;
  select p.id into v_player from public.players p join public.playthroughs t on t.player_id = p.id
    where p.auth_user_id = auth.uid() and p.status = 'active' and t.id = p_playthrough for update of t;
  if not found then raise exception 'playthrough unavailable' using errcode = '42501'; end if;
  v_hash := sha256(convert_to(p_save_data::text, 'UTF8'));
  select * into v_receipt from public.save_write_receipts
    where playthrough_id = p_playthrough and request_id = p_request;
  if found then
    if v_receipt.expected_revision <> p_expected_revision or v_receipt.save_version <> p_save_version or v_receipt.data_hash <> v_hash then
      raise exception 'request id reused with different data' using errcode = '22023';
    end if;
    return v_receipt.revision;
  end if;
  select revision into v_actual from public.game_saves where playthrough_id = p_playthrough;
  v_actual := coalesce(v_actual, 0);
  if v_actual <> p_expected_revision then raise exception 'save revision conflict' using errcode = '40001'; end if;
  v_actual := v_actual + 1;
  insert into public.game_saves(player_id, playthrough_id, save_version, revision, save_data)
    values (v_player, p_playthrough, p_save_version, v_actual, p_save_data)
    on conflict (playthrough_id) do update set save_version = excluded.save_version,
      revision = excluded.revision, save_data = excluded.save_data, updated_at = now();
  insert into public.save_write_receipts(playthrough_id, request_id, revision, expected_revision, save_version, data_hash)
    values (p_playthrough, p_request, v_actual, p_expected_revision, p_save_version, v_hash);
  return v_actual;
end;
$$;
revoke all on function public.v12_write_save(uuid, uuid, bigint, integer, jsonb) from public, anon;
grant execute on function public.v12_write_save(uuid, uuid, bigint, integer, jsonb) to authenticated;


create function public.v12_read_save(p_playthrough uuid)
returns table (save_version integer, revision bigint, save_data jsonb, updated_at timestamptz)
language sql security definer stable set search_path = '' as $$
  select s.save_version, s.revision, s.save_data, s.updated_at
  from public.game_saves s join public.players p on p.id = s.player_id
  where s.playthrough_id = p_playthrough and p.auth_user_id = auth.uid() and p.status = 'active';
$$;
revoke all on function public.v12_read_save(uuid) from public, anon;
grant execute on function public.v12_read_save(uuid) to authenticated;
