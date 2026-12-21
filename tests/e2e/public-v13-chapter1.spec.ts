import { expect, test } from '@playwright/test'
import { playV13Episode1 } from './v13-episode1-helper'
import { readPrimarySave } from './scene01-helper'

test('public V13 completes free Episode 01 and blocks paid continuation', {tag:'@production'},async({page,baseURL})=>{
 test.setTimeout(900000)
 const localOrigin=new URL(baseURL!).origin
 await page.route('**/*',route=>new URL(route.request().url()).origin===localOrigin?route.continue():route.abort())
 // The recorded voice route has working audio. Exercise the fallback only
 // after a real media request fails, leaving normal playback to v13-full-episode.
 const failures=new Set<string>()
 await page.route('**/media/audio/v13-calls/ch01_s10_sophie_call_*.mp3', route=>{
   failures.add(new URL(route.request().url()).pathname)
   return route.abort('failed')
 })
 await playV13Episode1(page,true)
 expect(failures.size).toBe(4)
 const save=await readPrimarySave(page)
 expect(save.deliveredEvents).toContain('TA-CH01-COMPLETE')
 expect(save.deliveredEvents).not.toContain('TA-V13-EP02-PRIVATE-START')
 expect(save.chapter2Warning).toBeUndefined()
 expect(save.traceCampaign?.completed).toBe(0)
 await expect(page.getByRole('button',{name:/Private QA|Open TRACE/i})).toHaveCount(0)
})
