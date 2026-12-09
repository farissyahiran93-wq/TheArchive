-- Narrow pilot authorization: only an active player with explicit chapter tester permission.
create function public.v12_private_tester_access(p_chapter smallint) returns boolean
language sql stable security definer set search_path='' as $$
 select coalesce(auth.uid() is not null and p_chapter=2 and exists(
   select 1 from public.players p join public.player_entitlements e on e.player_id=p.id
   where p.id=auth.uid() and p.status='active' and e.kind='TESTER'
     and e.chapter_id=p_chapter and e.revoked_at is null
 ),false);
$$;
revoke all on function public.v12_private_tester_access(smallint) from public,anon;
grant execute on function public.v12_private_tester_access(smallint) to authenticated;
