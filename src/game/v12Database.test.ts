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
    for (const file of ['202612080001_v12_player_foundation.sql', '202612080002_v12_start_game.sql', '202612080003_v12_save_draft.sql', '202612080004_v12_progress_draft.sql', '202612080005_v12_name_event.sql']) {
      await db.exec(await readFile(`supabase/migrations/${file}`, 'utf8'))
    }
    await identity(first)
  })
  afterAll(async () => { await db?.close() })

  it('creates one player and retries a new game without duplication', async () => {
    const start = await db.query<{player_id:string; public_player_id:string; playthrough_id:string}>('select * from public.v12_start_game($1)', [request])
    const retry = await db.query('select * from public.v12_start_game($1)', [request])
    expect(retry.rows).toEqual(start.rows)
    expect(start.rows[0].public_player_id).toMatch(/^GH-\d{6,}$/)
    playthrough = start.rows[0].playthrough_id
    const next = await db.query<{player_id:string; playthrough_id:string}>('select * from public.v12_start_game($1)', [request2])
    expect(next.rows[0].player_id).toBe(start.rows[0].player_id)
    expect(next.rows[0].playthrough_id).not.toBe(playthrough)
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
  })

  it('deduplicates scene completions and validates progress ownership', async () => {
    const sql = 'select public.v12_log_progress($1,$2,$3,$4::smallint,$5::smallint)'
    await db.query(sql, [playthrough, 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee', 'scene_completed', 1, 1])
    await db.query(sql, [playthrough, 'ffffffff-ffff-4fff-8fff-ffffffffffff', 'scene_completed', 1, 1])
    await expect(db.query(sql, [playthrough, 'ffffffff-ffff-4fff-8fff-ffffffffffff', 'scene_started', 1, 11])).rejects.toThrow()
    await db.exec('reset role')
    const count = await db.query<{count:number}>("select count(*)::int as count from public.analytics_events where event_type = 'scene_completed'")
    expect(count.rows[0].count).toBe(1)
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
    const start = await db.query<{playthrough_id:string}>('select * from public.v12_start_game($1)', ['99999999-9999-4999-8999-999999999999'])
    await db.query('select public.v12_update_name($1, $2, $3)', [start.rows[0].playthrough_id, '13131313-1313-4131-8131-131313131313', 'Alex'])
    expect((await db.query('select * from public.v12_read_save($1)', [playthrough])).rows).toEqual([])
    await expect(db.query('select public.v12_write_save($1,$2,1,1,$3::jsonb)', [playthrough, write, '{}'])).rejects.toThrow()
  })
})







