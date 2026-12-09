import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { newGame } from '../game/types'
import { normalizeSave } from '../game/engine'

const fake = vi.hoisted(() => ({
  startGame: vi.fn().mockResolvedValue({ player_id: 'player', public_player_id: 'GH-000001', playthrough_id: 'play' }),
  setName: vi.fn().mockResolvedValue(undefined), readSave: vi.fn().mockResolvedValue(null),
  writeSave: vi.fn().mockResolvedValue(1), logProgress: vi.fn().mockResolvedValue(undefined),
}))
vi.mock('./playerBackend', () => ({ createPlayerBackend: () => fake }))

describe('cloud registration integration', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_CLOUD_REGISTRATION_ENABLED', 'true')
    vi.stubEnv('VITE_CLOUD_TEST_ENABLED', 'true')
    vi.stubEnv('VITE_SUPABASE_URL', 'http://localhost:54321')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'test')
    let tail = Promise.resolve()
    Object.defineProperty(navigator, 'locks', { configurable: true, value: { request: (_name: string, fn: () => Promise<unknown>) => {
      const current = tail.then(fn); tail = current.then(() => undefined, () => undefined); return current
    } } })
  })
  it('retains the registration marker and synchronizes a committed save and name', async () => {
    const requestId = crypto.randomUUID()
    const save = normalizeSave({ ...newGame(), cloudRegistrationRequest: requestId, player: { name: 'Alex' }, saveRevision: 1 })
    const { syncCloudName, syncCloudSave } = await import('./cloudRegistration')
    await syncCloudName(requestId, 'Alex')
    await syncCloudSave(requestId, save)
    expect(fake.startGame).toHaveBeenCalledWith(requestId, true, undefined)
    expect(fake.setName).toHaveBeenCalledWith('play', expect.any(String), 'Alex')
    expect(fake.writeSave).toHaveBeenCalledWith('play', expect.any(String), 0, 1, save)
  })

  it('synchronizes a tagged offline playthrough after it is archived by a new game', async () => {
    const { openDB }=await import('idb')
    const { writeGame, archiveAndReplaceGame }=await import('../game/save')
    const db=await openDB('the-archive-reboot',1,{upgrade(database){database.createObjectStore('saves')}})
    await db.clear('saves'); db.close()
    const previousId=crypto.randomUUID(), nextId=crypto.randomUUID()
    const previous={...newGame(),player:{name:'Alex'},cloudRegistrationRequest:previousId,saveRevision:1}
    await writeGame(previous)
    await archiveAndReplaceGame(previous,{...newGame(),cloudRegistrationRequest:nextId,saveRevision:2})
    fake.startGame.mockImplementation(async (id:string)=>({player_id:'player',public_player_id:'GH-000001',playthrough_id:id}))
    const { syncArchivedCloudSaves }=await import('./cloudRegistration')
    await syncArchivedCloudSaves()
    expect(fake.writeSave).toHaveBeenCalledWith(previousId,expect.any(String),0,1,previous)
  })
  it('keeps valid V10 Chapter 1 TRACE events and excludes later events in the public build', async () => {
    vi.stubEnv('MODE','public-soft-launch')
    fake.logProgress.mockClear()
    const requestId=crypto.randomUUID()
    const { queueCloudRegistration, syncCloudProgress }=await import('./cloudRegistration')
    await queueCloudRegistration(requestId)
    const events=[{id:crypto.randomUUID(),type:'trace_completed' as const,chapter:1,scene:6,level:4},{id:crypto.randomUUID(),type:'trace_completed' as const,chapter:2,scene:15,level:5}]
    await syncCloudProgress(requestId,{...newGame(),cloudTraceEvents:events})
    expect(fake.logProgress).toHaveBeenCalledWith(expect.any(String),events[0].id,'trace_completed',1,6,4)
    expect(fake.logProgress).not.toHaveBeenCalledWith(expect.any(String),events[1].id,expect.anything(),expect.anything(),expect.anything(),expect.anything())
  })

})
