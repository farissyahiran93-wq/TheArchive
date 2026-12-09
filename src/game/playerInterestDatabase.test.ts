// @vitest-environment node
import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { expect, it } from 'vitest'

it('requires consent, scopes interest to the caller, and prevents duplicates', async () => {
 const db = new PGlite()
 const a='11111111-1111-4111-8111-111111111111', b='22222222-2222-4222-8222-222222222222'
 try {
  await db.exec(`create role anon; create role authenticated; create schema auth;
   create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
   create table public.players(id uuid primary key, auth_user_id uuid not null unique, status text not null);
   insert into public.players values ('${a}','${a}','active'),('${b}','${b}','active');`)
  await db.exec(await readFile('supabase/migrations/202612090003_player_interest.sql','utf8'))
  await db.exec(`select set_config('request.jwt.claim.sub','${a}',false); set role authenticated`)
  await expect(db.query("select public.v12_register_interest('CHAPTER_2',false)")).rejects.toThrow()
  await expect(db.query("select public.v12_register_interest('UNRELEASED',true)")).rejects.toThrow()
  await expect(db.query('select * from public.player_interest')).rejects.toThrow()
  await db.query("select public.v12_register_interest('CHAPTER_2',true)")
  await db.query("select public.v12_register_interest('CHAPTER_2',true)")
  await db.exec(`reset role; select set_config('request.jwt.claim.sub','${b}',false); set role authenticated`)
  await db.query("select public.v12_register_interest('CHAPTER_2',true)")
  await db.exec('reset role')
  const rows=await db.query<{player_id:string}>('select player_id from public.player_interest order by player_id')
  expect(rows.rows.map(row=>row.player_id)).toEqual([a,b])
  await db.exec(`update public.players set status='suspended' where id='${b}'; set role authenticated`)
  await expect(db.query("select public.v12_register_interest('FULL_GAME',true)")).rejects.toThrow()
  await db.exec('reset role; set role anon')
  await expect(db.query("select public.v12_register_interest('FULL_GAME',true)")).rejects.toThrow()
 } finally { await db.close() }
},30000)
