-- Local release preparation. This catalogue does not serve story assets or process purchases.
alter table public.chapter_releases
  add column price_minor integer,
  add column price_currency text,
  add constraint chapter_configured_price check (
    (price_minor is null and price_currency is null) or
    (chapter_id between 2 and 5 and price_minor is not null and price_minor > 0
      and price_currency is not null and price_currency ~ '^[A-Z]{3}$')
  );

-- Only server-recorded ownership is exposed. TESTER access stays separate.
-- Unreleased and private-access episodes have the same public catalogue state.
create function public.v13_episode_catalog()
returns table (
  episode smallint, availability text, is_free boolean, owned boolean,
  price_minor integer, price_currency text
)
language sql stable security definer set search_path = '' as $$
  select release.chapter_id,
    case when release.release_status = 'PUBLIC' then 'AVAILABLE' else 'COMING_SOON' end,
    release.chapter_id = 1 and release.is_free,
    exists (
      select 1
      from public.players player
      join public.player_entitlements entitlement on entitlement.player_id = player.id
      where player.id = auth.uid() and player.status = 'active'
        and entitlement.revoked_at is null and entitlement.granted_at <= now()
        and (entitlement.kind = 'FULL_GAME'
          or (entitlement.kind = 'CHAPTER' and entitlement.chapter_id = release.chapter_id))
    ),
    case when release.release_status = 'PUBLIC' then release.price_minor end,
    case when release.release_status = 'PUBLIC' then release.price_currency end
  from public.chapter_releases release
  order by release.chapter_id;
$$;

revoke all on function public.v13_episode_catalog() from public;
grant execute on function public.v13_episode_catalog() to anon, authenticated;
