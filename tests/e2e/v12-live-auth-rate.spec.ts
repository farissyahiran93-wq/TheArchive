import { isolateLiveBackend } from './isolated-live-backend'
import { expect,test } from '@playwright/test'
import { writeFileSync } from 'node:fs'
test('rate-limited token refresh retains the anonymous session', {tag:'@production'}, async ({page})=>{
 test.skip(process.env.V12_LIVE_TEST!=='1','Live test only')
 await isolateLiveBackend(page)
 test.setTimeout(180000)
 let limited=0
 await page.route('**/auth/v1/token?grant_type=refresh_token',async route=>{limited++;await route.fulfill({status:429,json:{code:'over_request_rate_limit',msg:'Test rate limit'}})})
 page.on('response',response=>{
  if(response.url().includes('/rest/v1/rpc/v12_start_game') && response.ok())void response.json().then(rows=>{
   const playerId=rows?.[0]?.player_id
   if(typeof playerId==='string' && /^[0-9a-f-]{36}$/i.test(playerId))writeFileSync('supabase/.temp/v12-rate-test-player.json',JSON.stringify({playerId}))
  }).catch(()=>undefined)
 })
 await page.clock.install()
 await page.goto('/')
 const registered=page.waitForResponse(response=>response.url().includes('/rest/v1/rpc/v12_start_game')&&response.ok(),{timeout:30000})
 await page.getByRole('button',{name:'NEW GAME',exact:true}).click()
 await registered
 await page.clock.fastForward(7200000)
 await page.clock.runFor(60000)
 await expect.poll(()=>limited,{timeout:20000}).toBeGreaterThan(0)
 const sessionPresent=await page.evaluate(()=>{
  const key=Object.keys(localStorage).find(key=>key.startsWith('sb-')&&key.endsWith('-auth-token'))
  return !!(key && JSON.parse(localStorage.getItem(key)||'null')?.refresh_token)
 })
 expect(sessionPresent).toBe(true)
})
