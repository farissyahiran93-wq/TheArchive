// @vitest-environment node
import { PGlite } from '@electric-sql/pglite'
import { readFile, readdir } from 'node:fs/promises'
import { expect, it } from 'vitest'

it('isolates Google accounts and requires MFA plus admin membership for changes', async()=>{
  const db = new PGlite()
  const player = '11111111-1111-4111-8111-111111111111'
  const admin = '22222222-2222-4222-8222-222222222222'
  try {
    await db.exec(`create role anon; create role authenticated; create role service_role;
      create schema auth;
      create table auth.users(id uuid primary key,email text);
      insert into auth.users values('${player}','a@example.test'),('${admin}','b@example.test');
      create function auth.uid() returns uuid language sql stable as $$select current_setting('test.uid')::uuid$$;
      create function auth.jwt() returns jsonb language sql stable as $$select current_setting('test.jwt')::jsonb$$;`)
    const files = await readdir('supabase/migrations')
    for(const prefix of ['202612080001','202612080002','202612080003','202612080006','202612080026','202612120002','202612160001']){
      if(prefix==='202612160001'){
        await db.exec(`insert into public.players(id,auth_user_id) values('${player}','${player}');
          insert into public.playthroughs(id,player_id,start_request_id,current_chapter,current_scene)
          values('${player}','${player}',gen_random_uuid(),1,8);
          insert into public.game_saves(player_id,playthrough_id,save_version,revision,save_data)
          values('${player}','${player}',1,12,'{"saveRevision":15}')`)
      }
      await db.exec(await readFile('supabase/migrations/'+files.find(f=>f.startsWith(prefix)),'utf8'))
    }
    await db.exec(`insert into public.admin_users(user_id,role) values('${admin}','ADMIN');
      set role authenticated; set test.uid='${player}';
      set test.jwt='{"app_metadata":{"provider":"google"},"is_anonymous":false,"aal":"aal1"}';`)
    const profile = async()=> (await db.query<{p:{id:string,name:string,chapters:number[]}}>('select v14_profile() p')).rows[0].p
    const first = await profile()
    expect(first.chapters).toEqual([])
    await db.exec("select v14_profile('李 Mei')")
    expect(await profile()).toMatchObject({name:'李 Mei',id:first.id})
    const unlock = `select v14_change('${first.id}',0,true,'{}',true,'ref','verified')`
    await expect(db.exec(unlock)).rejects.toThrow()
    await expect(db.exec("select v14_search('',0,0,0)")).rejects.toThrow()
    await expect(db.exec("update players set support_id='x'")).rejects.toThrow()
    await db.exec(`set test.uid='${admin}'`)
    await expect(db.exec(unlock)).rejects.toThrow()
    await db.exec(`set test.jwt='{"app_metadata":{"provider":"google"},"is_anonymous":false,"aal":"aal2"}';`)
    expect((await profile()).id).not.toBe(first.id)
    await db.exec('select v14_metrics()')
    await db.exec(unlock)
    await db.exec(`select v14_search('${first.id}',2,0,0);
      select v14_change('${first.id}',3,false,'{2,3,4,5}',false,'','revoke');
      set test.uid='${player}'`)
    expect((await profile()).chapters).toEqual([2,4,5])
    await expect(db.exec('delete from admin_audit_logs')).rejects.toThrow()
    await db.exec('reset role')
    await db.exec(await readFile('supabase/migrations/202612160002_v15_story_platform.sql','utf8'))
    await db.exec(`reset role;
      create schema storage;
      create table storage.buckets(id text primary key,name text,public boolean);
      insert into storage.buckets select 'chapter-0'||n,'chapter-0'||n,false from generate_series(2,5) n;
      create table storage.objects(bucket_id text);
      alter table storage.objects enable row level security;
      grant usage on schema storage to anon,authenticated;
      grant select,insert on storage.objects to anon,authenticated;
      create policy broad_access on storage.objects for all using(true) with check(true);
      insert into storage.objects values ('chapter-02'),('chapter-03'),('chapter-04'),('chapter-05'),('other');`)
    await db.exec(await readFile('supabase/migrations/202612170001_v15_delivery_boundary.sql','utf8'))
    expect((await db.query('select * from storage.buckets where public is false')).rows).toHaveLength(4)
    for (const role of ['anon','authenticated']) {
      await db.exec('set role '+role)
      expect((await db.query('select * from storage.objects')).rows).toEqual([{bucket_id:'other'}])
      await expect(db.exec("insert into storage.objects values('chapter-05')")).rejects.toThrow()
      await expect(db.exec('select v13_paid_delivery_access(3::smallint)')).rejects.toThrow()
      await db.exec('reset role')
    }
    await db.exec("insert into storage.buckets values ('chapter-01','chapter-01',false)")
    await db.exec(await readFile('supabase/migrations/202612170002_v151_release.sql','utf8'))
    await db.exec(`insert into story_catalog values('synthetic','Fixture','test','testing',3,1,2);
      set role authenticated`)
    const query = async(sql:string)=>(await db.query<{v:unknown}>('select '+sql+' as v')).rows[0].v
    const review = `select v151_verify_completion('greyhaven','${first.id}',1,'independent-review')`
    const delivery=(n:number)=>query("v151_runtime('greyhaven',"+n+"::smallint)")
    expect(await delivery(1)).toBe(true)
    expect(await delivery(2)).toBe(false)
    expect(await query("v151_runtime('synthetic',1::smallint)")).toBe(false)
    await expect(db.exec(review)).rejects.toThrow()
    await expect(db.exec("insert into v13_verified_episode_completions(player_id,episode) values(auth.uid(),1)")).rejects.toThrow()
    await expect(db.exec("update player_entitlements set revoked_at=null")).rejects.toThrow()
    await expect(db.exec("select v15_catalog('greyhaven',4)")).rejects.toThrow()
    await expect(db.exec("select v15_history('greyhaven','unknown')")).rejects.toThrow()
    expect(await query('v15_profile()')).toMatchObject({id:first.id,chapters:[2,4,5]})
    expect(await query("v15_entitled('greyhaven',2)")).toBe(true)
    expect(await query("v15_entitled('synthetic',2)")).toBe(false)
    expect(await query("v15_delivery('synthetic',2::smallint)")).toBe(false)
    const read = `(select save_data from public.v12_read_save('${player}'))`
    expect(await query(read)).toEqual({saveRevision:15})
    const unlockThree = `select v15_admin_change('greyhaven','${first.id}',3,true,'{2,4,5}',true,'invoice','checked')`
    await expect(db.exec(unlockThree)).rejects.toThrow()
    await db.exec(`set test.uid='${admin}'`)
    expect(await query(read)).toBeNull()
    expect(await query(`v14_search('${first.id}',2,1,0)`)).toMatchObject([{id:first.id,scene:8}])
    await db.exec(unlockThree)
    await expect(db.exec(unlockThree)).rejects.toThrow('Refresh access')
    await db.exec(`set test.uid='${player}'`)
    expect(await query('v15_profile()')).toMatchObject({chapters:[2,3,4,5]})
    expect(await query("v15_delivery('greyhaven',3::smallint)")).toBe(false)
    await db.exec(`reset role;update chapter_releases set release_status='PUBLIC' where chapter_id=3;
      insert into v13_verified_episode_completions(player_id,episode) values('${player}',2);
      set role authenticated`)
    expect(await query("v15_delivery('greyhaven',3::smallint)")).toBe(false)
    await db.exec("reset role; update story_catalog set status='published' where id='greyhaven'; set role authenticated")
    expect(await query("v15_delivery('greyhaven',3::smallint)")).toBe(true)
    expect(await query("v15_delivery('synthetic',3::smallint)")).toBe(false)
    await db.exec(`set test.uid='${admin}';
      select v15_admin_change('greyhaven','${first.id}',3,false,'{2,3,4,5}',false,'','revoke');
      set test.uid='${player}'`)
    expect(await query("v15_delivery('greyhaven',3::smallint)")).toBe(false)
    expect(await query(read)).toEqual({saveRevision:15})
    await db.exec(`reset role;update chapter_releases set release_status='PUBLIC',is_free=false where chapter_id>=2;
      update game_saves set save_data='{"chapter5":{"complete":true},"deliveredEvents":["TA-CH01-COMPLETE"],"admin":true}';
      set role authenticated`)
    expect(await delivery(2)).toBe(false)
    await db.exec(`set test.uid='${admin}';${review}`)
    await expect(db.exec(review)).rejects.toThrow()
    await db.exec(`set test.uid='${player}'`)
    expect(await delivery(2)).toBe(true)
    expect(await delivery(3)).toBe(false)
    expect(await delivery(5)).toBe(false)
    await db.exec(`set test.uid='${admin}';${unlockThree};
      select v151_verify_completion('greyhaven','${first.id}',3,'review-3');
      select v151_verify_completion('greyhaven','${first.id}',4,'review-4');
      set test.uid='${player}'`)
    for (const n of [2,3,4,5])expect(await delivery(n)).toBe(true)
    await db.exec(`set test.uid='${admin}';
      select v15_admin_change('greyhaven','${first.id}',3,false,'{2,3,4,5}',false,'','revoke');
      set test.uid='${player}'`)
    for (const n of [3,4,5])expect(await delivery(n)).toBe(false)
    expect(await query(read)).toMatchObject({chapter5:{complete:true}})
    const grant = `select v15_admin_change('synthetic','${first.id}',3,true,'{}',true,'test','test')`
    await expect(db.exec(grant)).rejects.toThrow()
    await db.exec(`set test.uid='${admin}';${grant};select v15_catalog();`)
    expect(await query("v15_catalog('synthetic',10)")).toMatchObject([{id:'greyhaven'},{id:'synthetic',sort_order:10}])
    expect(await query(`v15_history('greyhaven','${first.id}')`)).toHaveLength(9)
    await db.exec(`set test.uid='${player}'`)
    expect(await query("v15_entitled('synthetic',3)")).toBe(true)
    expect(await query("v15_entitled('greyhaven',3)")).toBe(false)
    const write = `select v15_write_save('synthetic',0,1,3::smallint,1,'{"story":"synthetic"}')`
    await db.exec(write)
    await expect(db.exec(write)).rejects.toThrow('Save revision conflict')
    await expect(db.exec(write.replace("'synthetic'","'greyhaven'"))).rejects.toThrow()
    expect(await query("v15_read_save('synthetic')")).toMatchObject({story_id:'synthetic'})
    await db.exec(`set test.uid='${admin}'`)
    expect(await query("v15_read_save('synthetic')")).toBeNull()
    await db.exec(`set test.uid='${player}';reset role`)
    await db.exec(await readFile('supabase/qa/v14_private.sql','utf8'))
    await db.exec(`insert into v14_qa_entries values(1,'{}');set role authenticated`)
    await expect(db.exec('select v14_qa_entry(1)')).rejects.toThrow()
    await db.exec(`reset role; update players set is_test_player=true where id='${player}';
      insert into player_entitlements(player_id,chapter_id,kind) values('${player}',1,'TESTER');
      set role authenticated;select v14_qa_entry(1);reset role`)
    expect((await db.query('select * from admin_audit_logs')).rows).toHaveLength(11)
  } finally { await db.close() }
},60000)
