begin;
-- A published chapter alone cannot publish an entire testing story.
create or replace function public.v15_delivery(p_story text,p_chapter smallint) returns boolean
language sql stable security definer set search_path='' as $$
 select coalesce(p_story='greyhaven' and p_chapter between 2 and 5
   and exists(select from public.story_catalog where id=p_story and status='published'
              and p_chapter>free_episodes and p_chapter<=episodes)
   and public.v15_entitled(p_story,p_chapter)
   and public.v13_paid_delivery_access(p_chapter),false)
$$;
revoke execute on function public.v13_paid_delivery_access(smallint) from public,anon,authenticated;

-- Provision missing private buckets through the Storage API before this step.
-- Do not change existing buckets or their contents.
do $$
declare bucket text;
begin
 if not exists(select from pg_class where oid='storage.objects'::regclass and relrowsecurity)
   then raise exception 'Storage object RLS is required'; end if;
 foreach bucket in array array['chapter-02','chapter-03','chapter-04','chapter-05'] loop
   if not exists(select from storage.buckets where id=bucket and name=bucket and public is false)
     then raise exception 'Missing or unsafe paid bucket %',bucket; end if;
 end loop;
end $$;

-- Restrictive policies intersect even with permissive policies added elsewhere.
create policy v15_private_episode_objects on storage.objects as restrictive
 for all to anon, authenticated
 using (bucket_id not in ('chapter-02','chapter-03','chapter-04','chapter-05'))
 with check (bucket_id not in ('chapter-02','chapter-03','chapter-04','chapter-05'));
commit;
