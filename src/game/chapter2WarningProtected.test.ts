import { afterEach, expect, it, vi } from 'vitest'
afterEach(()=>{vi.unstubAllEnvs();vi.resetModules()})
it('protected pilot never falls back to bundled Scene 11 if the remote package is missing or invalid',async()=>{
 vi.stubEnv('VITE_PROTECTED_CHAPTER2_PILOT','true')
 vi.resetModules()
 const content=await import('./chapter2WarningContent')
 expect(content.chapter2WarningContent()).toBeUndefined()
 expect(()=>content.installChapter2Warning({version:1,chapter:2,sections:{}})).toThrow()
 expect(content.chapter2WarningContent()).toBeUndefined()
})
