// @vitest-environment node
import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

const first = '11111111-1111-4111-8111-111111111111'
const second = '22222222-2222-4222-8222-222222222222'
const request = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
const request2 = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'
const write = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc'
let db: PGlite
let playthrough: string

async function identity(id: string) {
  await db.exec(`reset role; select set_config('request.jwt.claim.sub', '${id}', false); set role authenticated;`)
}

describe('V12 database migrations', () => {
  beforeAll(async () => {
    db = new PGlite()
    await db.exec(`create role anon; create role authenticated; create schema auth;
      create table auth.users (id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$
        select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      insert into auth.users values ('${first}'), ('${second}');`)
    for (const file of ['202612080001_v12_player_foundation.sql', '202612080002_v12_start_game.sql', '202612080003_v12_save_draft.sql', '202612080004_v12_progress_draft.sql', '202612080005_v12_name_event.sql', '202612080006_v12_resume.sql', '202612080007_v12_identity_constraint.sql', '202612080008_v12_public_grant_hardening.sql', '202612080020_v12_trace_level.sql', '202612080022_v12_trace_percentage.sql', '202612080024_monotonic_scene_progress.sql']) {
      await db.exec(await readFile(`supabase/migrations/${file}`, 'utf8'))
    }
    await identity(first)
  })
  afterAll(async () => { await db?.close() })

  it('creates one player and retries a new game without duplication', async () => {
    const start = await db.query<{player_id:string; public_player_id:string; playthrough_id:string}>('select * from public.v12_start_game($1)', [request])
    const retry = await db.query('select * from public.v12_start_game($1)', [request])
    expect(retry.rows).toEqual(start.rows)
    expect(start.rows[0].player_id).toBe(first)
    expect(start.rows[0].public_player_id).toMatch(/^GH-\d{6,}$/)
    playthrough = start.rows[0].playthrough_id
    const next = await db.query<{player_id:string; playthrough_id:string}>('select * from public.v12_start_game($1)', [request2])
    expect(next.rows[0].player_id).toBe(start.rows[0].player_id)
    expect(next.rows[0].playthrough_id).not.toBe(playthrough)
    const profile = await db.query<{player_id:string}>('select * from public.v12_current_profile()')
    expect(profile.rows[0].player_id).toBe(first)
    expect((await db.query('select * from public.v12_list_playthroughs()')).rows).toHaveLength(2)
  })

  it('saves with revision and request deduplication, rejects conflicting writes', async () => {
    const sql = 'select public.v12_write_save($1,$2,$3,$4,$5::jsonb) as revision'
    const args = [playthrough, write, 0, 1, JSON.stringify({ example: true })]
    expect((await db.query<{revision:number}>(sql, args)).rows[0].revision).toBe(1)
    expect((await db.query<{revision:number}>(sql, args)).rows[0].revision).toBe(1)
    const restored = await db.query<{save_data:unknown}>('select * from public.v12_read_save($1)', [playthrough])
    expect(restored.rows[0].save_data).toEqual({ example: true })
    await expect(db.query(sql, [playthrough, write, 0, 1, JSON.stringify({ example: false })])).rejects.toThrow()
    await expect(db.query(sql, [playthrough, 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', 0, 1, '{}'])).rejects.toThrow()
    await expect(db.query(sql, [playthrough, 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', 1, 1, JSON.stringify({ content: 'x'.repeat(5_242_880) })])).rejects.toThrow('invalid request')
  })

  it('deduplicates scene completions and validates progress ownership', async () => {
    const sql = 'select public.v12_log_progress($1,$2,$3,$4::smallint,$5::smallint)'
    await db.query(sql, [playthrough, '23232323-2323-4232-8232-232323232323', 'scene_started', 1, 3])
    await db.query(sql, [playthrough, '24242424-2424-4242-8242-242424242424', 'scene_started', 1, 2])
    await db.query(sql, [playthrough, 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', 'scene_completed', 1, 1])
    await db.query(sql, [playthrough, 'ffffffff-ffff-4fff-8fff-ffffffffffff', 'scene_completed', 1, 1])
    await expect(db.query(sql, [playthrough, 'ffffffff-ffff-4fff-8fff-ffffffffffff', 'scene_started', 1, 11])).rejects.toThrow()
    await db.exec('reset role')
    const count = await db.query<{count:number}>("select count(*)::int as count from public.analytics_events where event_type = 'scene_completed'")
    expect(count.rows[0].count).toBe(1)
    const current=await db.query<{current_scene:number}>('select current_scene from public.playthroughs where id=$1',[playthrough])
    expect(current.rows[0].current_scene).toBe(3)
    await identity(first)
  })
  it('records TRACE level once and rejects a changed level or wrong chapter', async () => {
    const id='17171717-1717-4171-8171-171717171717'
    const sql='select public.v12_log_trace($1,$2,$3,$4::smallint,$5::smallint,$6::smallint)'
    await db.query(sql,[playthrough,id,'trace_completed',1,1,1])
    await db.query(sql,[playthrough,id,'trace_completed',1,1,1])
    await expect(db.query(sql,[playthrough,id,'trace_completed',1,1,2])).rejects.toThrow()
    await expect(db.query(sql,[playthrough,'18181818-1818-4181-8181-181818181818','trace_started',2,11,1])).rejects.toThrow()
    await db.exec('reset role')
    const result=await db.query<{level:number}>("select (event_metadata->>'trace_level')::int as level from public.analytics_events where event_id=$1",[id])
    expect(result.rows).toEqual([{level:1}])
    const progress=await db.query<{trace_percentage:number}>('select trace_percentage from public.playthroughs where id=$1',[playthrough])
    expect(progress.rows[0].trace_percentage).toBe(10)
    await identity(first)
  })
  it('updates a name once without placing it in analytics', async () => {
    const id = '12121212-1212-4121-8121-121212121212'
    const sql = 'select public.v12_update_name($1,$2,$3)'
    await db.query(sql, [playthrough, id, 'Alex'])
    await db.query(sql, [playthrough, id, 'Alex'])
    await expect(db.query(sql, [playthrough, id, 'Another'])).rejects.toThrow()
    await db.exec('reset role')
    const result = await db.query<{display_name:string; count:number}>(`select p.display_name, count(e.id)::int as count from public.players p join public.analytics_events e on e.player_id = p.id where e.event_type = 'player_name_set' group by p.display_name`)
    expect(result.rows).toEqual([{ display_name: 'Alex', count: 1 }])
    await identity(first)
  })
  it('denies direct access and another player access to a save', async () => {
    await expect(db.query('select * from public.players')).rejects.toThrow()
    await identity(second)
    expect((await db.query('select * from public.v12_current_profile()')).rows).toEqual([])
    expect((await db.query('select * from public.v12_list_playthroughs()')).rows).toEqual([])
    const start = await db.query<{playthrough_id:string}>('select * from public.v12_start_game($1)', ['99999999-9999-4999-8999-999999999999'])
    await db.query('select public.v12_update_name($1, $2, $3)', [start.rows[0].playthrough_id, '13131313-1313-4131-8131-131313131313', 'Alex'])
    expect((await db.query('select * from public.v12_read_save($1)', [playthrough])).rows).toEqual([])
    await expect(db.query('select public.v12_write_save($1,$2,1,1,$3::jsonb)', [playthrough, write, '{}'])).rejects.toThrow()
    await expect(db.query('select public.v12_update_name($1,$2,$3)', [playthrough, '14141414-1414-4141-8141-141414141414', 'Other'])).rejects.toThrow()
    await expect(db.query('select public.v12_log_progress($1,$2,$3,$4::smallint,$5::smallint)', [playthrough, '15151515-1515-4151-8151-151515151515', 'scene_started', 1, 1])).rejects.toThrow()
    await expect(db.query('select public.v12_log_trace($1,$2,$3,$4::smallint,$5::smallint,$6::smallint)', [playthrough, '19191919-1919-4191-8191-191919191919', 'trace_started', 1, 1, 1])).rejects.toThrow()
  })
  it('denies unauthenticated RPC and direct table access', async () => {
    await db.exec('reset role; set role anon')
    await expect(db.query('select * from public.players')).rejects.toThrow()
    await expect(db.query('select * from public.v12_start_game($1)', ['16161616-1616-4161-8161-161616161616'])).rejects.toThrow()
    await expect(db.query('select public.v12_log_trace($1,$2,$3,$4::smallint,$5::smallint,$6::smallint)', [playthrough, '20202020-2020-4202-8202-202020202020', 'trace_started', 1, 1, 1])).rejects.toThrow()
  })
})














