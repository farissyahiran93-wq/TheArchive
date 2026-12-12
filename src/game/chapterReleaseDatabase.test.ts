// @vitest-environment node
import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { expect,it } from 'vitest'
it('separates release, full-game and chapter-specific tester access',async()=>{
 const db=new PGlite()
 const id='11111111-1111-4111-8111-111111111111'
 try {
  await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key);create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb$$;create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;insert into auth.users values ('${id}');create table public.players(id uuid primary key references auth.users(id),status text not null default 'active');insert into public.players values ('${id}');`)
  await db.exec(await readFile('supabase/migrations/202612080026_chapter_access_foundation.sql','utf8'))
  await db.exec(await readFile('supabase/migrations/202612080027_chapter_admin_draft.sql','utf8'))
  await db.exec(await readFile('supabase/migrations/202612080030_active_player_chapter_access.sql','utf8'))
  await db.exec(await readFile('supabase/migrations/202612090001_private_tester_delivery.sql','utf8'))
  await db.exec(`select set_config('request.jwt.claim.sub','${id}',false);set role authenticated`)
  const allowed=async(n:number)=>(await db.query<{allowed:boolean}>('select public.v12_chapter_access($1::smallint) as allowed',[n])).rows[0].allowed
  expect(await allowed(1)).toBe(true);expect(await allowed(2)).toBe(false)
  await expect(db.query('select * from public.chapter_releases')).rejects.toThrow()
  await db.exec(`reset role;insert into public.player_entitlements(player_id,kind) values ('${id}','FULL_GAME');set role authenticated`)
  expect(await allowed(2)).toBe(false)
  expect((await db.query<{ok:boolean}>('select public.v12_private_tester_access(2::smallint) as ok')).rows[0].ok).toBe(false)
  await db.exec(`reset role;insert into public.player_entitlements(player_id,kind,chapter_id) values ('${id}','TESTER',2);set role authenticated`)
  expect(await allowed(2)).toBe(true);expect(await allowed(3)).toBe(false)
  expect((await db.query<{ok:boolean}>('select public.v12_private_tester_access(2::smallint) as ok')).rows[0].ok).toBe(true)
  expect((await db.query<{ok:boolean}>('select public.v12_private_tester_access(3::smallint) as ok')).rows[0].ok).toBe(false)
  await db.exec(`reset role;update public.players set status='suspended' where id='${id}';set role authenticated`)
  expect(await allowed(2)).toBe(false)
  await db.exec(`reset role;update public.players set status='active' where id='${id}';set role authenticated`)
  await db.exec(`reset role;update public.chapter_releases set release_status='PUBLIC' where chapter_id=3;set role authenticated`)
  expect(await allowed(3)).toBe(true)
  const update='select public.v12_set_chapter_release($1::smallint,$2,$3,$4)'
  await expect(db.query(update,[4,'PUBLIC',true,'Test release'])).rejects.toThrow()
  await db.exec(`reset role;insert into public.admin_users(user_id,role) values ('${id}','ADMIN');select set_config('request.jwt.claims','{"is_anonymous":true,"aal":"aal2"}',false);set role authenticated`)
  await expect(db.query(update,[4,'PUBLIC',true,'Test release'])).rejects.toThrow()
  await db.exec(`reset role;select set_config('request.jwt.claims','{"is_anonymous":false,"aal":"aal1"}',false);set role authenticated`)
  await expect(db.query(update,[4,'PUBLIC',true,'Test release'])).rejects.toThrow()
  await db.exec(`reset role;select set_config('request.jwt.claims','{"is_anonymous":false,"aal":"aal2"}',false);set role authenticated`)
  await db.query(update,[4,'PUBLIC',true,'Test release'])
  expect(await allowed(4)).toBe(true)
  await db.exec('reset role')
  const logs=await db.query<{count:number}>('select count(*)::int as count from public.admin_audit_logs')
  expect(logs.rows[0].count).toBe(1)
  await db.exec(await readFile('supabase/migrations/202612090004_soft_launch_release_guard.sql','utf8'))
  await db.exec('set role authenticated')
  await expect(db.query(update,[5,'PUBLIC',true,'Undeployed content'])).rejects.toThrow('chapter content is not deployed')
  await db.query(update,[5,'PRIVATE_ACCESS',true,'Private tester access'])
  await db.exec('reset role')
  await db.exec(await readFile('supabase/migrations/202612120001_v13_episode_catalog.sql','utf8'))
  const catalogue = () => db.query<{episode:number;availability:string;is_free:boolean;owned:boolean;price_minor:number|null;price_currency:string|null}>('select * from public.v13_episode_catalog()')
  await db.exec(`select set_config('request.jwt.claim.sub','',false);set role anon`)
  expect((await catalogue()).rows.map(row => [row.episode,row.is_free,row.owned])).toEqual([
    [1,true,false],[2,false,false],[3,false,false],[4,false,false],[5,false,false],
  ])
  await db.exec(`reset role;select set_config('request.jwt.claim.sub','${id}',false);
    update public.player_entitlements set revoked_at=now() where kind='FULL_GAME';
    update public.chapter_releases set price_minor=499,price_currency='MYR' where chapter_id=5;
    set role authenticated`)
  expect((await catalogue()).rows.find(row=>row.episode===2)?.owned).toBe(false)
  expect((await catalogue()).rows.find(row=>row.episode===5)).toMatchObject({
    availability:'COMING_SOON',is_free:false,owned:false,price_minor:null,price_currency:null,
  })
  await expect(db.query('update public.chapter_releases set price_minor=1 where chapter_id=5')).rejects.toThrow()
  await db.exec(`reset role;insert into public.player_entitlements(player_id,kind,chapter_id) values ('${id}','CHAPTER',5);set role authenticated`)
  expect((await catalogue()).rows.find(row=>row.episode===5)?.owned).toBe(true)
  expect(await allowed(5)).toBe(false)
  await db.exec('reset role;update public.player_entitlements set revoked_at=now() where kind=\'CHAPTER\';set role authenticated')
  expect((await catalogue()).rows.find(row=>row.episode===5)?.owned).toBe(false)
  await db.exec('reset role;create role service_role bypassrls')
  await db.exec(await readFile('supabase/migrations/202612120002_v13_paid_delivery_access.sql','utf8'))
  const paid=async(n:number)=>(await db.query<{ok:boolean}>('select public.v13_paid_delivery_access($1::smallint) as ok',[n])).rows[0].ok
  await db.exec(`update public.chapter_releases set release_status='PUBLIC',is_free=false where chapter_id in (2,4);set role authenticated`)
  expect(await paid(2)).toBe(false)
  await expect(db.query(`insert into public.v13_verified_episode_completions values ('${id}',1)`)).rejects.toThrow()
  await db.exec(`reset role;insert into public.player_entitlements(player_id,kind,chapter_id) values ('${id}','CHAPTER',2),('${id}','CHAPTER',4);set role authenticated`)
  expect(await paid(2)).toBe(false)
  await db.exec(`reset role;set role service_role;
    insert into public.v13_verified_episode_completions(player_id,episode) values ('${id}',1),('${id}',3);
    reset role;set role authenticated`)
  expect(await paid(2)).toBe(true)
  expect(await paid(4)).toBe(true)
  expect(await paid(3)).toBe(false)
  await db.exec(`reset role;update public.player_entitlements set revoked_at=now() where kind='CHAPTER' and chapter_id=2;set role authenticated`)
  expect(await paid(2)).toBe(false)
  expect(await paid(4)).toBe(true)
  await db.exec('reset role;set role anon')
  await expect(paid(4)).rejects.toThrow()
 } finally {await db.close()}
},30000)




