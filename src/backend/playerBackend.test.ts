import type { SupabaseClient } from '@supabase/supabase-js'
import { describe, expect, it, vi } from 'vitest'
import { PlayerBackend } from './playerBackend'

describe('player backend adapter', () => {
  it('shares anonymous session creation and keeps the retry request ID', async () => {
    const getSession = vi.fn().mockResolvedValue({ data: { session: null }, error: null })
    const signInAnonymously = vi.fn().mockResolvedValue({ data: { session: { access_token: 'test' } }, error: null })
    const rpc = vi.fn().mockResolvedValue({ data: [{ player_id: 'player', public_player_id: 'GH-000001', playthrough_id: 'play' }], error: null })
    const backend = new PlayerBackend({ auth: { getSession, signInAnonymously }, rpc } as unknown as SupabaseClient)
    await Promise.all([backend.startGame('same-request', true), backend.startGame('same-request', true)])
    expect(signInAnonymously).toHaveBeenCalledTimes(1)
    expect(rpc).toHaveBeenCalledTimes(2)
    expect(rpc).toHaveBeenCalledWith('v12_start_game', { p_request_id: 'same-request' })
  })

  it('does not create a replacement identity when an existing session is missing', async () => {
    const signInAnonymously = vi.fn()
    const backend = new PlayerBackend({ auth: { getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }), signInAnonymously } } as unknown as SupabaseClient)
    await expect(backend.startGame('request')).rejects.toThrow('recovery is required')
    expect(signInAnonymously).not.toHaveBeenCalled()
  })
  it('rejects a different restored identity before starting a remote playthrough', async () => {
    const rpc = vi.fn()
    const backend = new PlayerBackend({ auth: { getSession: vi.fn().mockResolvedValue({ data: { session: { user: { id: 'other' } } }, error: null }) }, rpc } as unknown as SupabaseClient)
    await expect(backend.startGame('request', false, 'expected')).rejects.toThrow('identity changed')
    expect(rpc).not.toHaveBeenCalled()
  })
  it('does not replace an existing session and surfaces a failed save', async () => {
    const signInAnonymously = vi.fn()
    const failure = new Error('revision conflict')
    const rpc = vi.fn().mockResolvedValue({ data: null, error: failure })
    const backend = new PlayerBackend({ auth: { getSession: vi.fn().mockResolvedValue({ data: { session: {} }, error: null }), signInAnonymously }, rpc } as unknown as SupabaseClient)
    await expect(backend.writeSave('play', 'request', 4, 1, { example: true })).rejects.toBe(failure)
    expect(signInAnonymously).not.toHaveBeenCalled()
  })

  it('uses the level-aware TRACE endpoint', async () => {
    const rpc=vi.fn().mockResolvedValue({data:null,error:null})
    const backend=new PlayerBackend({auth:{getSession:vi.fn().mockResolvedValue({data:{session:{}},error:null})},rpc} as unknown as SupabaseClient)
    await backend.logProgress('play','event','trace_completed',1,5,1)
    expect(rpc).toHaveBeenCalledWith('v12_log_trace',expect.objectContaining({p_level:1,p_event_id:'event'}))
  })
})



