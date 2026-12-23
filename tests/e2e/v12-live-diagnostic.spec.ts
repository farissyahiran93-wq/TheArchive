import { isolateLiveBackend } from './isolated-live-backend'
import { expect,test } from '@playwright/test'
import { writeFileSync } from 'node:fs'

test('diagnose live cloud registration and accelerated clock', {tag:'@production'}, async ({page})=>{
 test.skip(process.env.V12_LIVE_TEST !== '1','Live test only')
 const backendOrigin=await isolateLiveBackend(page)
 test.setTimeout(180000)
 const failures:{path:string;status:number;code?:string}[]=[]
 page.on('response', response=>{
  if (new URL(response.url()).origin!==backendOrigin) return
  if(response.status()>=400) void response.json().then(body=>failures.push({path:new URL(response.url()).pathname,status:response.status(),code:body?.code})).catch(()=>failures.push({path:new URL(response.url()).pathname,status:response.status()}))
  if(response.url().includes('/rest/v1/rpc/v12_start_game') && response.ok()) void response.json().then(rows=>{
   const playerId=rows?.[0]?.player_id
   if(typeof playerId==='string' && /^[0-9a-f-]{36}$/i.test(playerId))writeFileSync('supabase/.temp/v12-diagnostic-player.json',JSON.stringify({playerId}))
  }).catch(()=>undefined)
 })
 try {
  await page.clock.install()
  await page.goto('/')
  const registration=page.waitForResponse(response=>response.url().includes('/rest/v1/rpc/v12_start_game')&&response.ok(),{timeout:30000})
  await page.getByRole('button',{name:'NEW GAME',exact:true}).click()
  await registration
  await expect.poll(async()=>page.evaluate(async()=>{
   const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('the-archive-cloud-registration');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
   const keys=await new Promise<IDBValidKey[]>((resolve,reject)=>{const r=db.transaction('state').objectStore('state').getAllKeys();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
   db.close();return keys.some(key=>String(key).startsWith('request:'))
  }),{timeout:30000}).toBe(true)
  await page.waitForTimeout(1000)
  await page.clock.fastForward(7200000)
  await page.clock.runFor(60000)
  await page.waitForTimeout(1000)
 } finally {
  const info=await page.evaluate(async()=>{
   const nameKeys=Object.keys(localStorage).filter(k=>k.startsWith('sb-')&&k.endsWith('-auth-token'))
   const raw=nameKeys.length?JSON.parse(localStorage.getItem(nameKeys[0])||'null'):null
   return {sessionPresent:!!raw?.access_token,cloudWarning:!!document.querySelector('.cloud-sync-notice')}
  }).catch(()=>({sessionPresent:false,cloudWarning:false}))
  writeFileSync('supabase/.temp/v12-diagnostic-result.json',JSON.stringify({failures,info}))
 }
})
