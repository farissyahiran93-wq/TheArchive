import 'fake-indexeddb/auto'
import { describe, expect, it, vi } from 'vitest'
import { RegistrationQueue } from './registrationQueue'

const result = { player_id: 'player', public_player_id: 'GH-000001', playthrough_id: 'play' }
const lock = async <T,>(fn: () => Promise<T>) => fn()
describe('registration queue', () => {
  it('retries the same request after interruption and keeps one identity for new games', async () => {
    const name = `test-${crypto.randomUUID()}`
    const queue = new RegistrationQueue(name, lock)
    await queue.enqueue('first')
    const startGame = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(result).mockResolvedValueOnce({ ...result, playthrough_id: 'second-play' })
    await expect(queue.drain({ startGame })).rejects.toThrow('offline')
    await new RegistrationQueue(name, lock).drain({ startGame })
    expect(await queue.result('first')).toEqual(result)
    await queue.enqueue('second')
    await queue.drain({ startGame })
    expect(startGame).toHaveBeenLastCalledWith('second', false, 'player')
    expect((await queue.result('second'))?.playthrough_id).toBe('second-play')
  })
  it('retries a name update with the same event ID and does not resend it after acknowledgement', async () => {
    const queue = new RegistrationQueue(`test-${crypto.randomUUID()}`, lock)
    await queue.enqueue('first')
    await queue.drain({ startGame: vi.fn().mockResolvedValue(result) })
    const setName = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined)
    await expect(queue.syncName('first', 'Alex', { setName })).rejects.toThrow('offline')
    await queue.syncName('first', 'Alex', { setName })
    await queue.syncName('first', 'Alex', { setName })
    expect(setName).toHaveBeenCalledTimes(2)
    expect(setName.mock.calls[0]).toEqual(setName.mock.calls[1])
  })
  it('retries a progress event once and reuses its receipt', async () => {
    const queue = new RegistrationQueue(`test-${crypto.randomUUID()}`, lock)
    await queue.enqueue('first')
    await queue.drain({ startGame: vi.fn().mockResolvedValue(result) })
    const logProgress = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined)
    const events = [{ type: 'scene_completed', chapter: 1, scene: 1 }]
    await expect(queue.syncProgress('first', events, { logProgress })).rejects.toThrow('offline')
    await queue.syncProgress('first', events, { logProgress })
    await queue.syncProgress('first', events, { logProgress })
    expect(logProgress).toHaveBeenCalledTimes(2)
    expect(logProgress.mock.calls[0]).toEqual(logProgress.mock.calls[1])
  })

  it('preserves a TRACE level when sending an event', async () => {
    const queue=new RegistrationQueue(`test-${crypto.randomUUID()}`,lock)
    await queue.enqueue('first')
    await queue.drain({ startGame: vi.fn().mockResolvedValue(result) })
    const logProgress=vi.fn().mockResolvedValue(undefined)
    await queue.syncProgress('first',[{type:'trace_completed',chapter:1,scene:5,level:1,eventId:'trace-event'}],{logProgress})
    expect(logProgress).toHaveBeenCalledWith('play','trace-event','trace_completed',1,5,1)
  })
  it('registers offline new games in the order they were requested', async () => {
    const queue = new RegistrationQueue(`test-${crypto.randomUUID()}`, lock)
    await queue.enqueue('z-first')
    await queue.enqueue('a-second')
    const startGame = vi.fn().mockResolvedValue(result)
    await queue.drain({ startGame })
    expect(startGame.mock.calls.map(call => call[0])).toEqual(['z-first', 'a-second'])
  })
  it('refuses a different player identity', async () => {
    const queue = new RegistrationQueue(`test-${crypto.randomUUID()}`, lock)
    await queue.enqueue('first')
    await queue.drain({ startGame: vi.fn().mockResolvedValue(result) })
    await queue.enqueue('second')
    await expect(queue.drain({ startGame: vi.fn().mockResolvedValue({ ...result, player_id: 'other' }) })).rejects.toThrow('identity changed')
    expect(await queue.result('second')).toBeUndefined()
  })
})




