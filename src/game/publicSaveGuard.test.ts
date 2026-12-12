import 'fake-indexeddb/auto'
import { openDB } from 'idb'
import { afterEach, expect, it, vi } from 'vitest'
import { hasExcludedHistoricalScene, hasLaterCampaignState, loadGame, writeGame } from './save'
import { newGame } from './types'

afterEach(()=>{vi.unstubAllEnvs();sessionStorage.clear()})
it('recognizes later campaign state but permits the Chapter 1 completion receipt',()=>{
 expect(hasLaterCampaignState({deliveredEvents:['TA-CH01-COMPLETE','TA-CH02-UNLOCKED']})).toBe(false)
 expect(hasLaterCampaignState({chapter2Warning:{turn:0}})).toBe(true)
 expect(hasLaterCampaignState({chapter5:{scene:41}})).toBe(true)
 expect(hasLaterCampaignState({deliveredEvents:['TA-S14-COMPLETE']})).toBe(true)
 expect(hasLaterCampaignState({deliveredEvents:['TA-CH03-COMPLETE']})).toBe(true)
})
it('recognizes an excluded historical investigation without rejecting normal Chapter 1',()=>{
 expect(hasExcludedHistoricalScene({chapter1:{inventorySheet:{complete:false}}})).toBe(true)
 expect(hasExcludedHistoricalScene({e01:{sceneId:'E01-S12'}})).toBe(true)
 expect(hasExcludedHistoricalScene({chapter1:{}})).toBe(false)
})
it('leaves a later-campaign primary save and pending journal untouched in public mode',async()=>{
 const state={...newGame(),deliveredEvents:['TA-S14-COMPLETE']}
 await writeGame(state)
 vi.stubEnv('MODE','public-soft-launch')
 const pending=JSON.stringify({baseRevision:0,save:{...state,saveRevision:1}})
 sessionStorage.setItem('the-archive-reboot:pending-save:v1',pending)
 const result=await loadGame()
 expect(result.recoveryRequired).toBe(true)
 expect(result.error).toMatch(/later-chapter progress/)
 await expect(writeGame(newGame())).rejects.toThrow(/Later-chapter saves/)
 const db=await openDB('the-archive-reboot',1)
 expect(await db.get('saves','primary')).toEqual(state)
 expect(sessionStorage.getItem('the-archive-reboot:pending-save:v1')).toBe(pending)
 db.close()
})
it('rejects writing a later save even when no revision check is requested',async()=>{
 vi.stubEnv('MODE','public-soft-launch')
 await expect(writeGame({...newGame(),deliveredEvents:['TA-S14-COMPLETE']})).rejects.toThrow(/Later-chapter saves/)
})
it('preserves an excluded historical Scene 10 save instead of normalizing it in public mode',async()=>{
 const historical={...newGame(),chapter1:{inventorySheet:{complete:false}}}
 const db=await openDB('the-archive-reboot',1)
 await db.put('saves',historical,'primary')
 vi.stubEnv('MODE','public-soft-launch')
 const result=await loadGame()
 expect(result.recoveryRequired).toBe(true)
 expect(result.error).toMatch(/historical investigation/)
 expect(await db.get('saves','primary')).toEqual(historical)
 db.close()
})
