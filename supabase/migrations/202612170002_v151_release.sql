begin;
-- Never adopt a public bucket. Storage policies apply even if another policy grants access.
insert into storage.buckets(id,name,public) values ('chapter-01','chapter-01',false)
on conflict (id) do nothing;
do $$ begin
 if (select count(*) from storage.buckets where id=name and id in
 ('chapter-01','chapter-02','chapter-03','chapter-04','chapter-05') and public is false) <> 5
 or not (select relrowsecurity from pg_class where oid='storage.objects'::regclass)
 then raise exception 'Unsafe episode storage'; end if;
end $$;
create policy v151_private_free_runtime on storage.objects as restrictive
 for all to anon,authenticated using (bucket_id <> 'chapter-01') with check (bucket_id <> 'chapter-01');

-- The engine replays earlier conversations and validates their receipts on load.
-- Authorize every included script, even after partial revocation of a full grant.
create function public.v151_runtime(p_story text,p_chapter smallint) returns boolean
language plpgsql stable security definer set search_path='' as $$
declare owner_id uuid:=public.v15_player(); n integer;
begin
 if p_story is distinct from 'greyhaven' or p_chapter is null or p_chapter not between 1 and 5
 or not exists(select from public.players where id=owner_id and auth_user_id=owner_id
   and nullif(btrim(display_name),'') is not null and not is_test_player)
 or not exists(select from public.story_catalog where id=p_story and episodes=5 and free_episodes=1
   and status in ('testing','published')) then return false; end if;
 for n in 2..p_chapter loop
   if public.v15_delivery(p_story,n::smallint) is not true then return false; end if;
 end loop;
 return true;
end $$;

-- Manual verification requires independent evidence and is separate from payment.
-- Never accept a client save, analytics event or grant as a completion.
create function public.v151_verify_completion(p_story text,p_id text,p_episode integer,p_evidence text)
returns void language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
 perform public.v14_require_admin();
 if p_story is distinct from 'greyhaven' or p_episode is null or p_episode not between 1 and 5
 or p_evidence is null or length(btrim(p_evidence)) not between 5 and 300 then
   raise exception 'Invalid review'; end if;
 select id into strict target from public.players where support_id=p_id and status='active'
   and not is_test_player and id<>auth.uid() for update;
 if p_episode>1 and (not (p_episode=any(public.v14_chapters(target))) or
   not exists(select from public.v13_verified_episode_completions where player_id=target
     and story_id=p_story and episode=p_episode-1 and verified_at<=now())) then
   raise exception 'Previous verification and access required'; end if;
 insert into public.v13_verified_episode_completions(player_id,story_id,episode)
 values(target,p_story,p_episode);
 insert into public.admin_audit_logs(admin_id,action,reason,before_value,after_value)
 values(auth.uid(),'completion_review',btrim(p_evidence),
   jsonb_build_object('access',public.v14_chapters(target)),
   jsonb_build_object('support_id',p_id,'story',p_story,'episode',p_episode,'access',public.v14_chapters(target)));
end $$;

-- Serialize mixed-version updates and forbid the older client from downgrading
-- a locked story snapshot through a write for a free episode.
create function public.v151_guard_story_write() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='UPDATE' and (old.player_id<>new.player_id or old.story_id<>new.story_id
   or new.revision<>old.revision+1 or new.save_version<old.save_version
   or not public.v15_entitled(old.story_id,old.episode)) then raise insufficient_privilege; end if;
 return new;
end $$;
create trigger v151_check_story_write before update on public.story_saves
 for each row execute function public.v151_guard_story_write();
revoke all on function public.v151_guard_story_write(), public.v151_runtime(text,smallint),
 public.v151_verify_completion(text,text,integer,text) from public,anon,authenticated;
grant execute on function public.v151_runtime(text,smallint),
 public.v151_verify_completion(text,text,integer,text) to authenticated;
commit;
