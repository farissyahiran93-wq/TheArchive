// @vitest-environment node
import 'fake-indexeddb/auto'
import { PGlite } from '@electric-sql/pglite'
import { readFile } from 'node:fs/promises'
import { expect, it } from 'vitest'
import { RegistrationQueue } from './registrationQueue'
import { SyncJournal } from './syncJournal'
import { newGame } from '../game/types'

it('persists and resumes a player-owned save through the local PostgreSQL API', async () => {
  const db = new PGlite()
  const player = '11111111-1111-4111-8111-111111111111'
  const other = '22222222-2222-4222-8222-222222222222'
  try {
    await db.exec(`create role anon; create role authenticated; create schema auth;
      create table auth.users(id uuid primary key);
      create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub', true),'')::uuid$$;
      insert into auth.users values ('${player}'), ('${other}');`)
    for (const file of ['202612080001_v12_player_foundation.sql','202612080002_v12_start_game.sql','202612080003_v12_save_draft.sql','202612080004_v12_progress_draft.sql','202612080005_v12_name_event.sql','202612080006_v12_resume.sql','202612080007_v12_identity_constraint.sql','202612080008_v12_public_grant_hardening.sql']) {
      await db.exec(await readFile(`supabase/migrations/${file}`, 'utf8'))
    }
    await db.exec(`select set_config('request.jwt.claim.sub','${player}',false); set role authenticated;`)
    const backend = {
      startGame: async (id: string) => (await db.query<{player_id:string; public_player_id:string; playthrough_id:string}>('select * from public.v12_start_game($1)', [id])).rows[0],
      setName: async (run:string,id:string,name:string) => { await db.query('select public.v12_update_name($1,$2,$3)', [run,id,name]) },
      writeSave: async (run:string,id:string,revision:number,version:number,save:unknown) => (await db.query<{revision:number}>('select public.v12_write_save($1,$2,$3,$4,$5::jsonb)::int as revision', [run,id,revision,version,JSON.stringify(save)])).rows[0].revision,
      logProgress: async (run:string,id:string,type:string,chapter:number,scene:number | null) => { await db.query('select public.v12_log_progress($1,$2,$3,$4::smallint,$5::smallint)', [run,id,type,chapter,scene]) },
    }
    const queueName = `queue-${crypto.randomUUID()}`
    const journalName = `journal-${crypto.randomUUID()}`
    const lock = async <T,>(fn: () => Promise<T>) => fn()
    const queue = new RegistrationQueue(queueName, lock)
    const request = crypto.randomUUID()
    await queue.enqueue(request); await queue.drain(backend)
    const registration = (await queue.result(request))!
    expect(registration.player_id).toBe(player)
    await queue.syncName(request, 'Alex', backend)
    const snapshot = { ...newGame(), player: { name: 'Alex' }, saveRevision: 1, cloudRegistrationRequest: request }
    const journal = new SyncJournal(journalName)
    await journal.attach(player, registration.playthrough_id, 0)
    await journal.stage(player, registration.playthrough_id, { localRevision: 1, saveVersion: 1, save: snapshot })
    await journal.flush(player, registration.playthrough_id, backend)
    await queue.syncProgress(request, [{ type: 'scene_started', chapter: 1, scene: 1 }], backend)
    const restored = await db.query<{save_data:unknown}>('select * from public.v12_read_save($1)', [registration.playthrough_id])
    expect(restored.rows[0].save_data).toEqual(snapshot)
    expect((await new SyncJournal(journalName).inspect(registration.playthrough_id))?.serverRevision).toBe(1)
    await db.exec(`reset role; select set_config('request.jwt.claim.sub','${other}',false); set role authenticated;`)
    expect((await db.query('select * from public.v12_read_save($1)', [registration.playthrough_id])).rows).toHaveLength(0)
  } finally { await db.close() }
}, 30000)
