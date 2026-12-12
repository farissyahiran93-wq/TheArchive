import { expect, it, vi } from 'vitest'
import { flushGameWrites, useGameStore } from './store'
import { clearPendingSave, stagePendingSave, writeGame } from './save'
import { newGame } from './types'

vi.mock('./save', async original => ({
 ...await original<typeof import('./save')>(),
 writeGame: vi.fn(),
 stagePendingSave: vi.fn((save: {saveRevision?:number}) => ({revision:save.saveRevision ?? 0,token:'test'})),
 clearPendingSave: vi.fn(),
}))

it('coalesces queued snapshots while preserving the in-flight revision boundary', async () => {
 let finish!: () => void
 vi.mocked(writeGame).mockReset().mockImplementationOnce(() => new Promise<void>(resolve => { finish=resolve })).mockResolvedValue(undefined)
 vi.mocked(clearPendingSave).mockClear()
 useGameStore.setState({save:{...newGame(),saveRevision:0},recoveryRequired:false,saveError:null})
 useGameStore.getState().setReduceMotion(true)
 useGameStore.getState().setReduceMotion(false)
 useGameStore.getState().setReduceMotion(true)
 expect(writeGame).toHaveBeenCalledTimes(1)
 expect(vi.mocked(writeGame).mock.calls[0][1]).toBe(0)
 finish()
 await flushGameWrites()
 expect(writeGame).toHaveBeenCalledTimes(2)
 const [latest,expected,receipt]=vi.mocked(writeGame).mock.calls[1]
 expect(expected).toBe(1)
 expect(latest.saveRevision).toBe(3)
 expect(latest.settings.reduceMotion).toBe(true)
 expect(receipt?.revision).toBe(3)
 expect(vi.mocked(clearPendingSave).mock.calls.map(call=>call[0])).toEqual([1,3])
})

it('keeps the newest in-memory snapshot for recovery if an in-flight write conflicts', async () => {
 let fail!: (error: Error) => void
 vi.mocked(writeGame).mockReset().mockImplementationOnce(() => new Promise<void>((_,reject) => { fail=reject }))
 useGameStore.setState({save:{...newGame(),saveRevision:0},recoveryRequired:false,saveError:null})
 useGameStore.getState().setReduceMotion(true)
 useGameStore.getState().setReduceMotion(false)
 fail(new Error('conflict'))
 await flushGameWrites()
 const state=useGameStore.getState()
 expect(state.recoveryRequired).toBe(true)
 expect(state.recoveryRaw).toMatchObject({saveRevision:2,settings:{reduceMotion:false}})
 expect(writeGame).toHaveBeenCalledTimes(1)
})

it('reports an unavailable recovery journal until the primary write commits', async () => {
 let finish!: () => void
 vi.mocked(stagePendingSave).mockReturnValueOnce(undefined)
 vi.mocked(writeGame).mockReset().mockImplementationOnce(() => new Promise<void>(resolve => { finish=resolve }))
 useGameStore.setState({save:{...newGame(),saveRevision:0},recoveryRequired:false,saveError:null})
 useGameStore.getState().setReduceMotion(true)
 expect(useGameStore.getState().saveError).toContain('recovery backup unavailable')
 finish()
 await flushGameWrites()
 expect(useGameStore.getState().saveError).toBeNull()
})
