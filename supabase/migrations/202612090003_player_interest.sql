-- Voluntary interest is scoped to the authenticated player and is idempotent.
-- Prepared for review; do not apply to production without explicit approval.
create table public.player_interest (
  player_id uuid not null references public.players(id),
  interest_type text not null check (interest_type in ('CHAPTER_2', 'FULL_GAME')),
  consent_version smallint not null check (consent_version = 1),
  created_at timestamptz not null default now(),
  primary key (player_id, interest_type)
);
alter table public.player_interest enable row level security;
revoke all on public.player_interest from public, anon, authenticated;

create function public.v12_register_interest(p_interest text, p_consent boolean)
returns void language plpgsql security definer set search_path = '' as $$
declare v_player uuid;
begin
  if auth.uid() is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;
  if p_consent is distinct from true or p_interest is null
     or p_interest not in ('CHAPTER_2', 'FULL_GAME') then
    raise exception 'invalid interest or consent' using errcode = '22023';
  end if;
  select id into v_player from public.players
    where auth_user_id = auth.uid() and status = 'active';
  if v_player is null then
    raise exception 'active player required' using errcode = '42501';
  end if;
  insert into public.player_interest (player_id, interest_type, consent_version)
    values (v_player, p_interest, 1) on conflict (player_id, interest_type) do nothing;
end;
$$;
revoke all on function public.v12_register_interest(text, boolean) from public, anon;
grant execute on function public.v12_register_interest(text, boolean) to authenticated;
