-- Private QA project only. Install after the V14 migration.
begin;
create table public.v14_qa_entries (
 chapter integer primary key check(chapter between 1 and 5),
 entry jsonb not null check(jsonb_typeof(entry)='object')
);
alter table public.v14_qa_entries enable row level security;
revoke all on public.v14_qa_entries from public,anon,authenticated;
create function public.v14_qa_entry(p_chapter integer) returns jsonb
 language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
 if (auth.jwt()->'app_metadata'->>'provider') is distinct from 'google'
 or not exists(select from public.players p join public.player_entitlements e on e.player_id=p.id
 where p.id=auth.uid() and p.is_test_player and p.status='active' and e.kind='TESTER'
 and e.granted_at<=now() and e.revoked_at is null and e.chapter_id=p_chapter)
 then raise insufficient_privilege; end if;
 select entry into strict result from public.v14_qa_entries where chapter=p_chapter;
 return result;
end $$;
revoke execute on function public.v14_qa_entry(integer) from public,anon;
grant execute on function public.v14_qa_entry(integer) to authenticated;
commit;
