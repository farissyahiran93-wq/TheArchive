import { afterEach, expect, it, vi } from 'vitest'
afterEach(()=>{vi.unstubAllEnvs();vi.resetModules()})
it('Scene 11 waits for a validated protected package and preserves the authored first message',async()=>{
 vi.stubEnv('VITE_PROTECTED_CHAPTER2_PILOT','true');vi.resetModules()
 const {newGame}=await import('./types')
 const {beginScene01}=await import('./scene01')
 const {advanceChapter2Warning}=await import('./chapter2Warning')
 const content=await import('./chapter2WarningContent')
 const {chapter2Warning}=await import('../content/chapter2Warning')
 const save={...beginScene01({...newGame(),masterOpening:true},0),masterScene10:{phase:'complete'} as import('./types').GameSave['masterScene10'],deliveredEvents:['TA-CH01-COMPLETE']}
 expect(advanceChapter2Warning(save,1)).toBe(save)
 content.installChapter2Warning({version:1,chapter:2,sections:{chapter2Warning:{chapter2Warning}}})
 expect(advanceChapter2Warning(save,1).chapter2Warning?.queue[0].text).toBe(chapter2Warning.opening[0])
})
