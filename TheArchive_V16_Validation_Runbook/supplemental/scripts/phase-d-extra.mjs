// Offline rehearsal with no project URL or credentials. Do not run tester data migrations.
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { PGlite } from '@electric-sql/pglite'

const db = new PGlite()
const files = await readdir('supabase/migrations')
const preflight = await readFile('supabase/v151_preflight.sql', 'utf8')
const snapshot = await readFile('supabase/rehearsal/snapshot.sql', 'utf8')
const pending = [
  '202612120001_v13_episode_catalog.sql', '202612120002_v13_paid_delivery_access.sql',
  '202612160001_v14_accounts.sql', '202612160002_v15_story_platform.sql',
  '202612170001_v15_delivery_boundary.sql', '202612170002_v151_release.sql',
]
const platform='202612230001_v16_platform.sql'
assert.deepEqual(files.filter(f=>f.endsWith('.sql') && f.split('_')[0]>'202612090004').sort(),[...pending,platform])
const versions = pending.map(f=>f.split('_')[0])

async function capture() {
  await db.exec('begin read only')
  try { return (await db.query(snapshot)).rows[0] }
  finally { await db.exec('rollback') }
}

async function refuse(index, pattern) {
  try { await assert.rejects(apply([versions[index]]),pattern) }
  finally { await db.exec('rollback') }
  assert.equal((await capture()).versions.includes(versions[index]),false)
}

async function apply(versions) {
  for (const version of versions) {
    const matches = files.filter(file => file.startsWith(version + '_') && file.endsWith('.sql'))
    assert.equal(matches.length, 1, 'Review migration version ' + version)
    const sql = await readFile('supabase/migrations/' + matches[0], 'utf8')
    if (versions.includes(version))
      assert.doesNotMatch(sql,/\b(?:insert\s+into|update|delete\s+from|truncate|merge\s+into)\s+storage\./i)
    await db.exec(sql)
    await db.query('insert into supabase_migrations.schema_migrations values ($1)', [version])
  }
}

async function inspect(expectedBuckets) {
  const checks = await db.exec(preflight)
  assert.equal(checks.at(-2).rows[0].must_be_null_on_player_project, null)
  const { rows } = await db.query('select id, public from storage.buckets order by id')
  assert.deepEqual(rows, Array.from({ length: expectedBuckets }, (_, i) => ({
    id: 'chapter-0' + (i + 1), public: false,
  })))
  console.log('Preflight passed with', rows.length, 'private buckets and', checks.length, 'statements')
}

try {
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key, email text, is_anonymous boolean default true);
    create table auth.identities(user_id uuid, provider text, provider_id text);
    create function auth.uid() returns uuid language sql stable as $$select current_setting('test.uid')::uuid$$;
    create function auth.jwt() returns jsonb language sql stable as $$
      select '{"app_metadata":{"provider":"google"},"is_anonymous":false}'::jsonb$$;
    create schema storage;
    create table storage.buckets(id text primary key, name text, public boolean);
    create table storage.objects(bucket_id text);
    alter table storage.objects enable row level security;
    create schema supabase_migrations;
    create table supabase_migrations.schema_migrations(version text primary key);
  `)
  await apply([
    '202612080001', '202612080002', '202612080003', '202612080004',
    '202612080005', '202612080006', '202612080007', '202612080008',
    '202612080020', '202612080022', '202612080024', '202612080026',
    '202612080027', '202612080030', '202612090001', '202612090003', '202612090004',
  ])
  if (process.argv.includes('--fresh')) await rehearseFreshStart()
  else await rehearseLegacy()
  if(process.argv.includes('--v16')){
    await db.exec('reset role')
    if(process.argv.includes('--benchmark'))await (await import('./v16-db-benchmark.mjs')).measure(db,false)
    const before=await capture()
    await apply([platform.split('_')[0]])
    assert.deepEqual((await capture()).preserved,before.preserved)
    if(process.argv.includes('--benchmark'))await (await import('./v16-db-benchmark.mjs')).measure(db,true)
    else if(process.argv.includes('--fresh')) await (await import('./v16-acceptance.mjs')).exercise(db)
    await (await import('./phase-d-save-check.mjs')).run(db)
    console.log('V16 migration preserves historical rows')
  }
} finally {
  await db.close()
}

// Reproduce the missing profile RPC and the first two Google identities after
// a clean start. No reset commands, credentials or production data are used.
async function rehearseFreshStart() {
  const profile = async()=> (await db.query('select public.v15_profile() as p')).rows[0].p
  const runtime = async n=>(await db.query("select public.v151_runtime('greyhaven',$1::smallint) as allowed",[n])).rows[0].allowed
  await assert.rejects(profile, e=>e.code==='42883')
  const before=await capture()
  await db.exec("insert into storage.buckets select 'chapter-0'||n,'chapter-0'||n,false from generate_series(1,5) n")
  await apply(versions)
  await inspect(5)
  const after=await capture()
  assert.deepEqual(after.preserved,before.preserved)
  assert.equal(after.identities.distinct_support,0)
  assert.deepEqual((await db.query(await readFile('supabase/rehearsal/after.sql','utf8'))).rows,[])
  await db.exec('set role anon')
  await assert.rejects(profile,e=>e.code==='42501')
  const ids=[]
  for (const n of [1,2]) {
    await db.exec(`reset role; set test.uid='00000000-0000-4000-8000-00000000000${n}';
      insert into auth.users(id,is_anonymous) values(auth.uid(),false);
      insert into auth.identities values(auth.uid(),'google','fixture-${n}');
      set role authenticated`)
    const first=await profile()
    assert.match(first.id,/^GH-[0-9A-F]{5}-[0-9A-F]{5}$/)
    assert.deepEqual(first.chapters,[])
    assert.equal(await runtime(1),false)
    await db.query('select public.v14_profile($1)', ['Player '+n])
    assert.equal((await profile()).name,'Player '+n)
    assert.equal((await profile()).id,first.id)
    ids.push(first.id)
    assert.equal(await runtime(1),true)
    for(const chapter of [2,3,4,5]) assert.equal(await runtime(chapter),false)
  }
  assert.notEqual(ids[0],ids[1])
  await db.exec("set test.uid='00000000-0000-4000-8000-000000000001'")
  assert.equal((await profile()).id,ids[0])
  assert.equal((await profile()).name,'Player 1')
  if(process.argv.includes('--review-admin-select')){
    await db.exec('reset role; set role service_role')
    await assert.rejects(db.query('select role from public.admin_users'),e=>e.code==='42501')
    await db.exec('reset role')
    await db.exec(await readFile('supabase/rehearsal/admin-overview-select.proposed.sql','utf8'))
    await db.exec('set role service_role')
    await db.exec(`
      select role from admin_users where active and user_id is not null;
      select player_id from player_entitlements where kind='TESTER' and revoked_at is null;
      select id from players where not is_test_player and last_active_at<=now();
      select t.id from playthroughs t join players p on p.id=t.player_id;
      select c.playthrough_id from chapter_progress c join players p on p.id=c.player_id where c.chapter_id=1 and c.completed_at is null;
      select i.player_id from player_interest i join players p on p.id=i.player_id where i.interest_type='FULL_GAME';
    `)
    await assert.rejects(db.query('select display_name from players'),e=>e.code==='42501')
    await assert.rejects(db.query('select save_data from game_saves'),e=>e.code==='42501')
    await assert.rejects(db.query('update admin_users set active=true where false'),e=>e.code==='42501')
    for(const role of ['anon','authenticated']){
      await db.exec('reset role; set role '+role)
      await assert.rejects(db.query('select role from admin_users'),e=>e.code==='42501')
      await assert.rejects(db.query('select id from players'),e=>e.code==='42501')
    }
    console.log('Proposed admin SELECT permissions verified in disposable PGlite only.')
  }
  console.log('Fresh V12 to V15.1 passed with two distinct accounts, stable IDs and free-only runtime access.')
}

async function rehearseLegacy() {
  // Synthetic V12 rows only. Deliberately retain a seven-digit public number.
  await db.exec(`
    set test.uid='11111111-1111-4111-8111-111111111111';
    insert into auth.users(id) values(auth.uid()),('22222222-2222-4222-8222-222222222222');
    insert into auth.identities values(auth.uid(),'anonymous','fixture');
    select * from public.v12_start_game('33333333-3333-4333-8333-333333333333');
    select public.v12_write_save(id,gen_random_uuid(),0,1,
      jsonb_build_object('masterOpening',true,'cloudRegistrationRequest',start_request_id))
      from public.playthroughs;
    insert into public.players(id,auth_user_id,public_player_id,is_test_player) overriding system value
      values('22222222-2222-4222-8222-222222222222','22222222-2222-4222-8222-222222222222',1000000,true);
    insert into public.player_entitlements(player_id,kind,chapter_id)
      select id,'TESTER',2 from public.players where is_test_player;
    insert into public.playthroughs(player_id,start_request_id) select id,gen_random_uuid() from public.players where is_test_player;
    insert into storage.objects values('chapter-02');
  `)
  const before = await capture()
  assert.equal(before.support_column,false)
  assert.equal(before.identities.support_present,0)
  assert.deepEqual(before.provenance.map(p=>p.origin),['matched_opening','no_save'])
  assert.equal(before.unmatched_receipts,0)
  await apply(versions.slice(0,2))
  await inspect(0)
  // Drift case: an existing support column must cause a stop, never a rewrite.
  await db.exec("alter table public.players add column support_id text default 'existing'")
  await refuse(2,/already exists/)
  assert.equal((await db.query("select count(*)::int n from players where support_id='existing'")).rows[0].n,2)
  await db.exec('alter table public.players drop column support_id') // discard simulated drift in PGlite only
  await apply(versions.slice(2,4))
  await db.exec("update public.players set support_id=null; update public.players set support_id='attempt'")
  assert.deepEqual((await db.query('select support_id from players order by public_player_id')).rows.map(p=>p.support_id),
    ['GH-000001','GH-1000000'])
  // Fake the metadata returned by Storage, never connect to a project.
  await refuse(4,/Missing or unsafe paid bucket/)
  await db.exec(`insert into storage.buckets select 'chapter-0'||n,'chapter-0'||n,n=2 from generate_series(2,5) n`)
  await refuse(4,/Missing or unsafe paid bucket/)
  await db.exec("update storage.buckets set public=false,name='mismatch' where id='chapter-02'")
  await refuse(4,/Missing or unsafe paid bucket/)
  await db.exec('update storage.buckets set name=id; alter table storage.objects disable row level security')
  await refuse(4,/Storage object RLS/)
  await db.exec('alter table storage.objects enable row level security')
  await apply([versions[4]])
  await refuse(5,/Unsafe episode storage/)
  await db.exec("insert into storage.buckets values('chapter-01','chapter-01',true)")
  await refuse(5,/Unsafe episode storage/)
  await db.exec('update storage.buckets set public=false; alter table storage.objects disable row level security')
  await refuse(5,/Unsafe episode storage/)
  await db.exec('alter table storage.objects enable row level security')
  await apply([versions[5]])
  await inspect(5)
  const after = await capture()
  assert.equal(after.support_column,true)
  const checks=await readFile('supabase/rehearsal/after.sql','utf8')
  await db.exec('begin read only')
  assert.deepEqual((await db.query(checks)).rows,[])
  await db.exec('rollback; begin; grant execute on function public.v15_profile() to anon')
  assert.deepEqual((await db.query(checks)).rows,[{problem:'Missing or incorrectly privileged function public.v15_profile()'}])
  await db.exec('rollback')
  assert.deepEqual(after.preserved,before.preserved)
  assert.equal(after.identities.changed_display_ids,0)
  assert.equal(after.identities.distinct_support,2)
  assert.equal(after.unscoped_runs+after.unscoped_grants+after.orphan_saves+after.unmatched_receipts,0)
  assert.deepEqual(after.provenance,before.provenance)
  assert.equal(after.unsafe_qa,false)
  assert.ok(after.tables.filter(t=>t.relation.startsWith('public.')).every(t=>t.rls&&!t.anon_write&&!t.player_write))
  for(const signature of ['v14_profile(text)','v15_profile()']){
    const fn=after.functions.find(f=>f.signature===signature)
    assert.ok(fn?.definer && fn.player_exec && !fn.anon_exec)
  }
  assert.equal(after.policies.filter(p=>p[1]==='objects' && p[3]==='RESTRICTIVE').length,2)
  await db.exec(`set test.uid='44444444-4444-4444-8444-444444444444';
    insert into auth.users(id,is_anonymous) values(auth.uid(),false); set role authenticated`)
  const profile=async()=> (await db.query("select public.v15_profile()->>'id' as id")).rows[0].id
  const id=await profile()
  assert.match(id,/^GH-[0-9A-F]{5}-[0-9A-F]{5}$/)
  assert.equal(await profile(),id)
  // A different Google subject must not see the anonymous owner's save.
  await db.exec('reset role')
  const legacy = (await db.query("select playthrough_id,revision,save_data from game_saves")).rows
  assert.equal(legacy.length,1)
  const readLegacy = async () => (await db.query(
    'select revision,save_data from public.v12_read_save($1)',[legacy[0].playthrough_id])).rows
  await db.exec('set role authenticated')
  assert.deepEqual(await readLegacy(),[])
  // Model the DB effect of a provider upgrade only. No real OAuth exchange.
  await db.exec(`reset role; begin;
    set local test.uid='11111111-1111-4111-8111-111111111111';
    update auth.users set is_anonymous=false where id=auth.uid();
    set local role authenticated`)
  try {
    assert.equal(await profile(),'GH-000001')
    assert.equal(await profile(),'GH-000001')
    assert.deepEqual(await readLegacy(),[{revision:legacy[0].revision,save_data:legacy[0].save_data}])
  } finally { await db.exec('rollback; reset role') }
  assert.equal((await db.query("select count(*)::int n from players")).rows[0].n,3)
  assert.deepEqual((await db.query("select playthrough_id,revision,save_data from game_saves")).rows,legacy)
  console.log('Six pending migrations verified offline with preserved V12 rows, ID and Storage refusal tests.')
}
