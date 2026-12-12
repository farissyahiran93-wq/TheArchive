-- Only a trusted verifier may record completion for paid delivery. Client
-- playthrough analytics, local saves and tester grants never populate this table.
create table public.v13_verified_episode_completions (
  player_id uuid not null references public.players(id),
  episode smallint not null references public.chapter_releases(chapter_id),
  verified_at timestamptz not null default now(),
  primary key (player_id, episode)
);
alter table public.v13_verified_episode_completions enable row level security;
revoke all on public.v13_verified_episode_completions from public, anon, authenticated;
grant select, insert, delete on public.v13_verified_episode_completions to service_role;

create function public.v13_paid_delivery_access(p_chapter smallint)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(p_chapter between 2 and 5 and exists (
    select 1
    from public.players p
    join public.chapter_releases r on r.chapter_id = p_chapter
    join public.v13_verified_episode_completions c
      on c.player_id = p.id and c.episode = p_chapter - 1
    where p.id = auth.uid() and p.status = 'active'
      and r.release_status = 'PUBLIC' and not r.is_free
      and c.verified_at <= now()
      and exists (
        select 1 from public.player_entitlements e
        where e.player_id = p.id and e.revoked_at is null and e.granted_at <= now()
          and (e.kind = 'FULL_GAME' or (e.kind = 'CHAPTER' and e.chapter_id = r.chapter_id))
      )
  ), false);
$$;
revoke all on function public.v13_paid_delivery_access(smallint) from public, anon;
grant execute on function public.v13_paid_delivery_access(smallint) to authenticated;
