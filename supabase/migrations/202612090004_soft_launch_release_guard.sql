-- Prepared for review; do not apply to production without explicit approval.
-- Admin release changes require a verified administrator and MFA assurance.
create or replace function public.v12_set_chapter_release(p_chapter smallint,p_status text,p_free boolean,p_reason text)
returns void language plpgsql security definer set search_path='' as $$
declare prior public.chapter_releases%rowtype; updated public.chapter_releases%rowtype; actor uuid:=auth.uid();
begin
 if actor is null or coalesce(auth.jwt()->>'is_anonymous','true')<>'false' or coalesce(auth.jwt()->>'aal','')<>'aal2'
   or not exists(select 1 from public.admin_users a where a.user_id=actor and a.active and a.role in ('ADMIN','SUPER_ADMIN')) then
   raise exception 'administrator with MFA required' using errcode='42501';
 end if;
 if p_chapter not between 1 and 5 or p_status not in ('COMING_SOON','PRIVATE_ACCESS','PUBLIC') or p_free is null
   or p_reason is null or length(btrim(p_reason)) not between 3 and 500 then
   raise exception 'invalid release update' using errcode='22023';
 end if;
 -- Chapters 2–5 have no approved public delivery architecture in this release.
 -- A future reviewed deployment must replace this guard before publishing them.
 if p_chapter > 1 and p_status='PUBLIC' then
   raise exception 'chapter content is not deployed for public release' using errcode='22023';
 end if;
 select * into prior from public.chapter_releases where chapter_id=p_chapter for update;
 if not found then raise exception 'chapter unavailable' using errcode='22023'; end if;
 update public.chapter_releases set release_status=p_status,is_free=p_free,updated_at=now()
   where chapter_id=p_chapter returning * into updated;
 insert into public.admin_audit_logs(admin_id,action,reason,before_value,after_value)
   values(actor,'chapter_release_updated',btrim(p_reason),to_jsonb(prior),to_jsonb(updated));
end;
$$;
revoke all on function public.v12_set_chapter_release(smallint,text,boolean,text) from public,anon;
grant execute on function public.v12_set_chapter_release(smallint,text,boolean,text) to authenticated;
