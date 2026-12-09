-- Active player identity is required for all non-public-free chapter decisions.
create or replace function public.v12_chapter_access(p_chapter smallint) returns boolean
language sql stable security definer set search_path = '' as $$
 select coalesce((select case
  when r.chapter_id=1 and r.release_status='PUBLIC' and r.is_free then true
  when auth.uid() is null then false
  when not exists(select 1 from public.players p where p.id=auth.uid() and p.status='active') then false
  when exists(select 1 from public.player_entitlements e where e.player_id=auth.uid() and e.kind='TESTER' and e.chapter_id=r.chapter_id and e.revoked_at is null) then true
  when r.release_status='PUBLIC' and (r.is_free or exists(select 1 from public.player_entitlements e where e.player_id=auth.uid() and e.revoked_at is null and (e.kind='FULL_GAME' or e.kind='CHAPTER' and e.chapter_id=r.chapter_id))) then true
  else false end from public.chapter_releases r where r.chapter_id=p_chapter),false);
$$;
revoke all on function public.v12_chapter_access(smallint) from public;
grant execute on function public.v12_chapter_access(smallint) to anon,authenticated;
