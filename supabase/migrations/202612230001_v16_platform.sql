-- Requires the V15.1 delivery boundary. No publication or role bootstrap.
begin;
alter table public.admin_users add column platform_owner boolean not null default false,
 add constraint owner_role check(not platform_owner or role='SUPER_ADMIN');
alter table public.story_catalog add column slug text,
 add column manifest jsonb, add column accepting_orders boolean not null default false;
update public.story_catalog set slug=id;
alter table public.story_catalog alter column slug set not null,
 add constraint slug_shape check(slug ~ '^[a-z][a-z0-9-]{0,63}$'), add unique(slug);
alter table public.story_saves add column run_id uuid not null default gen_random_uuid(), add unique(run_id);
create table public.story_write_receipts(
 player_id uuid not null references public.players(id), story_id text not null references public.story_catalog(id),
 request_id uuid not null, run_id uuid not null references public.story_saves(run_id),
 digest bytea not null, revision bigint not null, created_at timestamptz not null default now(),
 primary key(player_id,story_id,request_id));
create table public.story_products(
 story_id text references public.story_catalog(id), episode integer check(episode>=0),
 price_minor integer not null check(price_minor>0), currency text not null check(currency ~ '^[A-Z]{3}$'),
 enabled boolean not null default false, primary key(story_id,episode));
-- One order line per manual payment. Episode zero freezes a full bundle at creation.
create table public.story_payments(
 id uuid primary key, player_id uuid not null references public.players(id),story_id text not null,
 episode integer not null, coverage integer[] not null check(cardinality(coverage)>0),
 price_minor integer not null check(price_minor>0), currency text not null,
 state text not null default 'pending' check(state in ('pending','approved','rejected','revoked')),
 reference text unique, created_at timestamptz not null default now(),
 foreign key(story_id,episode) references public.story_products(story_id,episode));
create index story_payments_owner on public.story_payments(player_id,story_id,state);
create index story_payments_queue on public.story_payments(state,created_at);
create table public.payment_history(
 payment_id uuid references public.story_payments(id), state text not null, actor uuid not null references auth.users(id),
 reason text not null, created_at timestamptz not null default now(), primary key(payment_id,state));
do $block$
declare t text;
begin
 foreach t in array array['story_products','story_payments','payment_history','story_write_receipts'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('revoke all on public.%I from public,anon,authenticated',t);
 end loop;
end $block$;

-- Preserve V14 MFA and require the same provider on legacy administration RPCs.
create or replace function public.v14_require_admin() returns void language plpgsql stable set search_path='' as $$
begin
 if auth.jwt()->>'aal' is distinct from 'aal2' or auth.jwt()->>'is_anonymous' is distinct from 'false'
 or auth.jwt()->'app_metadata'->>'provider' is distinct from 'google'
 or not exists(select from public.admin_users where user_id=auth.uid() and active and role in ('ADMIN','SUPER_ADMIN'))
 then raise insufficient_privilege; end if;
end $$;
create function public.v16_role() returns text language plpgsql stable security definer set search_path='' as $$
declare a public.admin_users;
begin
 if auth.uid() is null or auth.jwt()->>'is_anonymous' is distinct from 'false'
 or auth.jwt()->'app_metadata'->>'provider' is distinct from 'google' then raise insufficient_privilege; end if;
 select * into a from public.admin_users where user_id=auth.uid() and active;
 if not found or a.role='ANALYST' then return 'player'; end if;
 if auth.jwt()->>'aal' is distinct from 'aal2' then return 'challenge'; end if;
 perform public.v14_require_admin();
 return case when a.platform_owner then 'owner' else 'admin' end;
end $$;
create function public.v16_operator(owner_only boolean default false) returns void language plpgsql stable security definer set search_path='' as $$
begin
 if public.v16_role() not in ('admin','owner') or (owner_only and public.v16_role()<>'owner') then raise insufficient_privilege; end if;
end $$;

-- The old predicates remain private implementation details for Greyhaven.
alter function public.v151_runtime(text,smallint) rename to v16_legacy_runtime;
revoke all on function public.v16_legacy_runtime(text,smallint) from public,anon,authenticated;
create function public.v151_runtime(p_story text,p_chapter smallint) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select from public.story_catalog where id=p_story and status='published')
 and public.v16_legacy_runtime(p_story,p_chapter)
$$;
alter function public.v15_entitled(text,integer) rename to v16_prior_entitled;
revoke all on function public.v16_prior_entitled(text,integer) from public,anon,authenticated;
create function public.v15_entitled(p_story text,p_episode integer) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select from public.story_catalog where id=p_story and status='published')
 and public.v16_prior_entitled(p_story,p_episode)
$$;
create function public.v16_account() returns jsonb language plpgsql security definer set search_path='' as $$
declare r text:=public.v16_role(); p jsonb;
begin
 if r<>'player' then return jsonb_build_object('role',r); end if;
 p:=public.v15_profile();
 return p||jsonb_build_object('role',r,'positions',coalesce((select jsonb_object_agg(x.story_id,jsonb_build_object('episode',x.episode,'scene',x.scene))
 from public.story_saves x where x.player_id=auth.uid() and public.v15_entitled(x.story_id,x.episode)),'{}'::jsonb),'products',coalesce((select jsonb_agg(to_jsonb(x)) from public.story_products x
 join public.story_catalog s on s.id=x.story_id where x.enabled and s.status='published' and s.accepting_orders),'[]'::jsonb),'catalog',coalesce((select jsonb_agg(jsonb_build_object(
 'id',id,'status',status,'sort_order',sort_order,'version',version)) from public.story_catalog
 where status in ('published','coming-soon')),'[]'::jsonb));
end $$;

-- One active run per player/story. A reset must go through a separate reviewed workflow.
create function public.v16_save(p_owner uuid,p_story text,p_request uuid,p_run uuid,p_revision bigint,p_version integer,
 p_episode smallint,p_scene integer,p_snapshot jsonb) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=public.v15_player(); h bytea; rec public.story_write_receipts; rev bigint; run uuid; m jsonb; payload bytea;
begin
 if p_owner is distinct from u then raise insufficient_privilege; end if;
 perform 1 from public.players where id=u for update;
 select manifest into m from public.story_catalog where id=p_story and status='published' for share;
 if p_story='greyhaven' or m is null or p_request is null or p_revision is null or p_revision<0
 or p_version is distinct from (m->>'saveSchema')::integer or p_scene is null or p_episode is null
 or p_scene<1 or p_scene>coalesce((m->'episodes'->(p_episode-1)->>'scenes')::integer,0)
 or p_snapshot is null
 or public.v15_entitled(p_story,p_episode) is not true then raise insufficient_privilege; end if;
 payload:=convert_to(p_snapshot::text,'UTF8');
 if octet_length(payload)>8388608 then raise exception 'Snapshot too large'; end if;
 h:=sha256(convert_to(jsonb_build_array(p_run,p_revision,p_version,p_episode,p_scene)::text,'UTF8')||sha256(payload));
 select * into rec from public.story_write_receipts where player_id=u and story_id=p_story and request_id=p_request;
 if found then
  if rec.digest<>h then raise exception 'Conflicting request'; end if;
 else
  if (p_revision=0 and p_run is not null) or (p_revision>0 and not exists(
    select from public.story_saves where player_id=u and story_id=p_story and run_id=p_run))
  then raise insufficient_privilege; end if;
  rev:=public.v15_write_save(p_story,p_revision,p_version,p_episode,p_scene,p_snapshot);
  select run_id into strict run from public.story_saves where player_id=u and story_id=p_story;
  insert into public.story_write_receipts(player_id,story_id,request_id,run_id,digest,revision)
    values(u,p_story,p_request,run,h,rev) returning * into rec;
 end if;
 return jsonb_build_object('request',rec.request_id,'run',rec.run_id,'revision',rec.revision,'story',p_story);
end $$;
revoke execute on function public.v15_write_save(text,bigint,integer,smallint,integer,jsonb) from authenticated;

create function public.v16_order(p_id uuid,p_story text,p_episode integer) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=public.v15_player(); product public.story_products; s public.story_catalog; coverage_set integer[];
begin
 perform 1 from public.players where id=u for update;
 if exists(select from public.story_payments where id=p_id and player_id=u and story_id=p_story and episode=p_episode)
 then return p_id; end if;
 if exists(select from public.story_payments where id=p_id) then raise insufficient_privilege; end if;
 select * into strict s from public.story_catalog where id=p_story and status='published' and accepting_orders for share;
 select * into strict product from public.story_products where story_id=p_story and episode=p_episode and enabled for share;
 coverage_set:=array(select i from generate_series(s.free_episodes+1,s.episodes) i where p_episode=0 or i=p_episode);
 if cardinality(coverage_set)=0 then raise exception 'Invalid product'; end if;
 if exists(select from public.story_payments where player_id=u and story_id=p_story and state='pending' and coverage && coverage_set)
 or exists(select from unnest(coverage_set) n where public.v15_entitled(p_story,n))
 then raise exception 'Already owned or awaiting verification'; end if;
 insert into public.story_payments(id,player_id,story_id,episode,coverage,price_minor,currency)
 values(p_id,u,p_story,p_episode,coverage_set,product.price_minor,product.currency);
 insert into public.payment_history(payment_id,state,actor,reason) values(p_id,'pending',u,'Order created');
 return p_id;
end $$;

create function public.v16_decide(p_id uuid,p_state text,p_ref text,p_reason text) returns text
language plpgsql security definer set search_path='' as $$
declare pay public.story_payments; prior integer[]; wanted integer[]; sid text; n integer;
 receipt text:=upper(btrim(p_ref)); result integer[];
begin
 perform public.v16_operator();
 if p_state is null or p_state not in ('approved','rejected','revoked') or coalesce(length(btrim(p_reason)),0) not between 1 and 500
 or receipt is null or receipt !~ '^[A-Z0-9._/-]{3,120}$' then raise exception 'Invalid decision'; end if;
 select * into strict pay from public.story_payments where id=p_id for update;
 if pay.player_id=auth.uid() then raise insufficient_privilege; end if;
 if pay.state=p_state and pay.reference=receipt and exists(select from public.payment_history where payment_id=p_id and state=p_state and reason=p_reason)
 then return pay.state; end if;
 if not ((pay.state='pending' and p_state in ('approved','rejected')) or
 (pay.state='approved' and p_state='revoked' and receipt=pay.reference)) then raise exception 'Invalid transition'; end if;
 select support_id into strict sid from public.players where id=pay.player_id and status='active' and not is_test_player for update;
 if p_state<>'rejected' then
  perform 1 from public.story_catalog where id=pay.story_id for share;
  if p_state='approved' and not exists(select from public.story_catalog where id=pay.story_id and status='published' and accepting_orders)
   then raise exception 'Sales suspended'; end if;
  if pay.story_id='greyhaven' then prior:=public.v14_chapters(pay.player_id);
  else prior:=array(select episode::integer from public.story_grants where player_id=pay.player_id and story_id=pay.story_id and revoked_at is null order by episode); end if;
  -- Reject overlaps instead of removing a prior manual or bundle allocation.
  if (p_state='approved' and prior && pay.coverage) or (p_state='revoked' and not prior @> pay.coverage)
   then raise exception 'Reconcile existing grants'; end if;
  foreach n in array pay.coverage loop
   wanted:=case when p_state='approved' then array_append(prior,n) else array_remove(prior,n) end;
   result:=public.v16_prior_change(pay.story_id,sid,n,p_state='approved',prior,true,receipt,p_reason);
   if not (result @> wanted and result <@ wanted) then raise exception 'Grant mismatch'; end if;
   prior:=result;
  end loop;
 end if;
 update public.story_payments set state=p_state,reference=receipt where id=p_id;
 insert into public.payment_history(payment_id,state,actor,reason) values(p_id,p_state,auth.uid(),p_reason);
 insert into public.admin_audit_logs(admin_id,action,reason,before_value,after_value)
 values(auth.uid(),'payment_decision',p_reason,jsonb_build_object('state',pay.state),
 jsonb_build_object('payment',p_id,'story',pay.story_id,'state',p_state));
 return p_state;
end $$;

create function public.v16_console() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 perform public.v16_operator();
 return jsonb_build_object('role',public.v16_role(),'players',(select count(*) from public.players where not is_test_player),
 'runs',(select count(*) from public.playthroughs),'events',(select count(*) from public.analytics_events),
 'stories',(select jsonb_agg(jsonb_build_object('id',id,'status',status,'version',version,'episodes',episodes,'sales',accepting_orders) order by sort_order,id) from public.story_catalog),
 'products',(select jsonb_agg(to_jsonb(p)) from public.story_products p),
 'payments',(select jsonb_agg(to_jsonb(t)) from (select o.id,p.support_id,o.story_id,o.episode,o.price_minor,o.currency,o.state,o.reference from public.story_payments o join public.players p on p.id=o.player_id order by o.created_at desc limit 100)t),
 'audit',(select jsonb_agg(to_jsonb(t)) from (select action,created_at,reason from public.admin_audit_logs order by created_at desc limit 50)t));
end $$;
create function public.v16_manage(p_action text,p_story text,p_value jsonb,p_reason text) returns void
language plpgsql security definer set search_path='' as $$
declare prior jsonb; s public.story_catalog; n integer;
begin
 perform public.v16_operator(true);
 if coalesce(length(btrim(p_reason)),0) not between 1 and 500 then raise exception 'Reason required'; end if;
 if p_action='administrator' then
  if p_story::uuid=auth.uid() then raise insufficient_privilege; end if;
  select jsonb_build_object('role',role,'active',active) into prior from public.admin_users where user_id=p_story::uuid for update;
  if exists(select from public.admin_users where user_id=p_story::uuid and (platform_owner or role<>'ADMIN'))
   or not exists(select from auth.users where id=p_story::uuid and is_anonymous=false)
   then raise insufficient_privilege; end if;
  insert into public.admin_users(user_id,role,active) values(p_story::uuid,'ADMIN',(p_value->>'active')::boolean)
   on conflict(user_id) do update set active=excluded.active where admin_users.role='ADMIN' and not admin_users.platform_owner;
  if not found then raise insufficient_privilege; end if;
 else
  select * into strict s from public.story_catalog where id=p_story for update;
  prior:=to_jsonb(s)-'manifest';
  if p_action='publication' then
   if p_value->>'status' not in ('draft','coming-soon','published','archived') or
    (p_value->>'status'='published' and s.id<>'greyhaven' and s.manifest is null) then raise exception 'Invalid release'; end if;
   if p_value->>'status'<>'published' and exists(select from public.story_payments where story_id=s.id and state='approved')
    then raise exception 'Reconcile active purchases before withdrawal'; end if;
   if p_value->>'status'='published' and s.id<>'greyhaven' and (
    s.manifest->>'id' is distinct from s.id or s.manifest->>'slug' is distinct from s.slug
    or s.manifest->>'contentVersion' is distinct from s.version or s.manifest->'manifestVersion' is distinct from '1'::jsonb
    or (s.manifest->>'saveSchema')::int>0 is not true
    or (s.manifest#>>'{runtimeApi,min}')::int is distinct from 1
    or ((s.manifest#>>'{runtimeApi,max}')::int>=1) is not true
    or jsonb_array_length(s.manifest->'episodes') is distinct from s.episodes
    or exists(select from jsonb_array_elements(s.manifest->'episodes') with ordinality a(ep,i)
       where ep->'number' is distinct from to_jsonb(i) or ep->'free' is distinct from to_jsonb(i<=s.free_episodes)
       or ((ep->>'scenes')::int>0) is not true or coalesce(ep->>'sha256','') !~ '^[a-f0-9]{64}$'))
   then raise exception 'Manifest mismatch'; end if;
   update public.story_catalog set status=p_value->>'status' where id=p_story;
  elsif p_action='sales' then
   update public.story_catalog set accepting_orders=(p_value->>'enabled')::boolean where id=p_story;
  elsif p_action='product' then
   n:=(p_value->>'episode')::integer;
   if n<>0 and n not between s.free_episodes+1 and s.episodes then raise exception 'Invalid episode'; end if;
   select to_jsonb(p) into prior from public.story_products p where story_id=p_story and episode=n;
   insert into public.story_products values(p_story,n,(p_value->>'price')::integer,p_value->>'currency',(p_value->>'enabled')::boolean)
    on conflict(story_id,episode) do update set price_minor=excluded.price_minor,currency=excluded.currency,enabled=excluded.enabled;
  else raise exception 'Unknown action'; end if;
 end if;
 insert into public.admin_audit_logs(admin_id,action,reason,before_value,after_value)
 values(auth.uid(),p_action,p_reason,prior,jsonb_build_object('target',p_story,'changes',p_value));
end $$;
-- Manual legacy access must not invalidate ledger-owned allocations.
alter function public.v15_admin_change(text,text,integer,boolean,integer[],boolean,text,text) rename to v16_prior_change;
revoke execute on function public.v16_prior_change(text,text,integer,boolean,integer[],boolean,text,text) from public,anon,authenticated;
create function public.v15_admin_change(p_story text,p_id text,p_chapter integer,p_grant boolean,
 p_expected integer[],p_verified boolean,p_reference text,p_remark text) returns integer[]
language plpgsql security definer set search_path='' as $$
declare u uuid;
begin
 perform public.v16_operator();
 select id into strict u from public.players where support_id=p_id for update;
 if u=auth.uid() then raise insufficient_privilege; end if;
 if exists(select from public.story_payments where player_id=u and story_id=p_story and state='approved'
 and (p_chapter=0 or p_chapter=any(coverage))) then raise exception 'Use payment workflow'; end if;
 return public.v16_prior_change(p_story,p_id,p_chapter,p_grant,p_expected,p_verified,p_reference,p_remark);
end $$;
revoke all on function public.v16_operator(boolean) from public,anon,authenticated;
do $block$
declare f regprocedure;
begin
 foreach f in array array[
 'public.v16_role()'::regprocedure,'public.v16_account()'::regprocedure,
 'public.v151_runtime(text,smallint)'::regprocedure,'public.v15_entitled(text,integer)'::regprocedure,
 'public.v16_save(uuid,text,uuid,uuid,bigint,integer,smallint,integer,jsonb)'::regprocedure,
 'public.v16_order(uuid,text,integer)'::regprocedure,'public.v16_decide(uuid,text,text,text)'::regprocedure,
 'public.v16_console()'::regprocedure,'public.v16_manage(text,text,jsonb,text)'::regprocedure,
 'public.v15_admin_change(text,text,integer,boolean,integer[],boolean,text,text)'::regprocedure] loop
 execute format('revoke all on function %s from public,anon',f);
 execute format('grant execute on function %s to authenticated',f);
 end loop;
end $block$;
-- No user-supplied storage path. Additional stories are data-only packages.
create function public.v16_ticket(p_story text,p_chapter integer,p_version text) returns text
language sql stable security definer set search_path='' as $$
 select manifest->'episodes'->(p_chapter-1)->>'sha256' from public.story_catalog
 where id=p_story and id<>'greyhaven' and status='published' and version=p_version
 and manifest->>'contentVersion'=version and manifest->>'id'=id
 and p_chapter between 1 and episodes and public.v15_entitled(id,p_chapter)
$$;
revoke all on function public.v16_ticket(text,integer,text) from public,anon;
grant execute on function public.v16_ticket(text,integer,text) to authenticated;

create function public.v16_ready() returns boolean language sql stable security definer set search_path='' as $$
 select not has_function_privilege('authenticated','public.v16_ready()','execute')
 and not has_function_privilege('anon','public.v16_account()','execute')
 and not has_function_privilege('authenticated','public.v15_write_save(text,bigint,integer,smallint,integer,jsonb)','execute')
 and to_regprocedure('public.v16_ticket(text,integer,text)') is not null
 and to_regprocedure('public.v16_save(uuid,text,uuid,uuid,bigint,integer,smallint,integer,jsonb)') is not null
 and to_regprocedure('public.v16_decide(uuid,text,text,text)') is not null
 and to_regprocedure('public.v15_profile()') is not null
 and to_regprocedure('public.v16_account()') is not null
 and to_regprocedure('public.v16_console()') is not null
 and to_regprocedure('public.v151_runtime(text,smallint)') is not null
 and (select count(*) from storage.buckets where id=name and id ~ '^chapter-0[1-5]$' and not public)=5
 and (select relrowsecurity from pg_class where oid='storage.objects'::regclass)
 and (select count(*) from pg_policies where schemaname='storage' and tablename='objects'
  and policyname in ('v151_private_free_runtime','v15_private_episode_objects')
  and roles @> array['anon','authenticated']::name[] and permissive='RESTRICTIVE' and cmd='ALL')=2
 and exists(select from public.story_catalog where id='greyhaven' and status='published' and version='V13' and free_episodes=1 and episodes=5)
 and (select count(*) from supabase_migrations.schema_migrations where version in
 ('202612120001','202612120002','202612160001','202612160002','202612170001','202612170002','202612230001'))=7
$$;
revoke all on function public.v16_ready() from public,anon,authenticated;
grant execute on function public.v16_ready() to service_role;
commit;
