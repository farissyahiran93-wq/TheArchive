import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { SyncJournal } from './syncJournal'

describe('cloud sync journal', () => {
  it('adopts an already verified identical cloud snapshot without writing it again', async () => {
    const journal = new SyncJournal(`test-${crypto.randomUUID()}`)
    await journal.attach('player', 'run', 8, 12)
    await journal.stage('player', 'run', { localRevision: 12, saveVersion: 1, save: { n: 12 } })
    const writeSave=vi.fn()
    await journal.flush('player', 'run', { writeSave })
    expect(writeSave).not.toHaveBeenCalled()
    expect(await journal.inspect('run')).toMatchObject({ serverRevision: 8, acknowledgedLocalRevision: 12 })
  })
  it('persists an offline request, retries it, then sends the newest staged revision', async () => {
    const name = `test-${crypto.randomUUID()}`
    const journal = new SyncJournal(name)
    await journal.attach('player', 'run', 0)
    await journal.stage('player', 'run', { localRevision: 1, saveVersion: 1, save: { n: 1 } })
    const writeSave = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(1).mockResolvedValueOnce(2)
    await expect(journal.flush('player', 'run', { writeSave })).rejects.toThrow('offline')
    const pending = (await journal.inspect('run'))!.pending!
    await journal.stage('player', 'run', { localRevision: 2, saveVersion: 1, save: { n: 2 } })
    await journal.stage('player', 'run', { localRevision: 3, saveVersion: 1, save: { n: 3 } })
    await new SyncJournal(name).flush('player', 'run', { writeSave })
    expect(writeSave.mock.calls[1]).toEqual(['run', pending.requestId, 0, 1, { n: 1 }])
    expect(writeSave.mock.calls[2][2]).toBe(1)
    expect(writeSave.mock.calls[2][4]).toEqual({ n: 3 })
    expect(await journal.inspect('run')).toMatchObject({ serverRevision: 2, acknowledgedLocalRevision: 3 })
  })
  it('preserves a conflicting request and prevents a different identity from accessing it', async () => {
    const journal = new SyncJournal(`test-${crypto.randomUUID()}`)
    await journal.attach('player', 'run', 4)
    await journal.stage('player', 'run', { localRevision: 5, saveVersion: 1, save: { n: 5 } })
    await expect(journal.flush('other', 'run', { writeSave: vi.fn() })).rejects.toThrow('identity')
    await expect(journal.flush('player', 'run', { writeSave: vi.fn().mockRejectedValue(new Error('revision conflict')) })).rejects.toThrow('conflict')
    expect(await journal.inspect('run')).toMatchObject({ serverRevision: 4, pending: { expectedRevision: 4, save: { n: 5 } } })
  })
  it('reuses a request for concurrent flushes', async () => {
    const journal = new SyncJournal(`test-${crypto.randomUUID()}`)
    await journal.attach('player', 'run', 0)
    await journal.stage('player', 'run', { localRevision: 1, saveVersion: 1, save: { n: 1 } })
    const writeSave = vi.fn().mockResolvedValue(1)
    await Promise.all([journal.flush('player', 'run', { writeSave }), journal.flush('player', 'run', { writeSave })])
    const requests = writeSave.mock.calls.map(call => call[1])
    expect(new Set(requests).size).toBe(1)
    expect(await journal.inspect('run')).toMatchObject({ serverRevision: 1, acknowledgedLocalRevision: 1 })
  })
})
