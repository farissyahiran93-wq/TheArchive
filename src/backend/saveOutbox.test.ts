import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { SaveOutbox, type SaveOperation } from './saveOutbox'

const operation: SaveOperation = { requestId: 'request', playerId: 'player', playthroughId: 'play', expectedRevision: 0, saveVersion: 1, save: { progress: 1 } }

describe('local cloud save outbox', () => {
  it('retains an offline save and retries the same request without overwriting another player', async () => {
    const name = `test-${crypto.randomUUID()}`
    const queue = new SaveOutbox(name)
    await queue.enqueue(operation)
    await queue.enqueue(operation)
    const writeSave = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(1)
    await expect(queue.flush('other-player', 'play', { writeSave })).resolves.toBe(0)
    await expect(queue.flush('player', 'play', { writeSave })).rejects.toThrow('offline')
    await expect(new SaveOutbox(name).flush('player', 'play', { writeSave })).resolves.toBe(1)
    expect(writeSave).toHaveBeenCalledTimes(2)
    expect(writeSave).toHaveBeenLastCalledWith('play', 'request', 0, 1, { progress: 1 })
    await expect(queue.flush('player', 'play', { writeSave })).resolves.toBe(0)
  })
  it('rejects reuse of an ID with different data', async () => {
    const name = `test-${crypto.randomUUID()}`
    const queue = new SaveOutbox(name)
    await queue.enqueue(operation)
    await expect(queue.enqueue({ ...operation, save: { progress: 2 } })).rejects.toThrow('reused')
  })
})

