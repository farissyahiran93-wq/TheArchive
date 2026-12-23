import { isolateLiveBackend } from './isolated-live-backend'
import { expect,test } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { beginScene01 } from '../../src/game/scene01'
import { newGame } from '../../src/game/types'
import { readPrimarySave,seedScene } from './scene01-helper'

test('existing local V11 save is linked without rewriting its progress', {tag:'@production'}, async ({page})=>{
 test.skip(process.env.V12_LIVE_TEST!=='1','Live test only')
 await isolateLiveBackend(page)
 test.setTimeout(120000)
 page.on('response',response=>{
  if(response.url().includes('/rest/v1/rpc/v12_start_game') && response.ok())void response.json().then(rows=>{
   const playerId=rows?.[0]?.player_id
   if(typeof playerId==='string' && /^[0-9a-f-]{36}$/i.test(playerId))writeFileSync('supabase/.temp/v12-existing-test-player.json',JSON.stringify({playerId}))
  }).catch(()=>undefined)
 })
 const previous=beginScene01({...newGame(),masterOpening:true,traceCampaign:{flow:'v11',completed:0}},Date.now())
 expect(previous.cloudRegistrationRequest).toBeUndefined()
 await seedScene(page,previous,{release:true})
 const saved=await readPrimarySave(page)
 expect(saved.cloudRegistrationRequest).toMatch(/^[0-9a-f-]{36}$/i)
 expect(saved.prologue?.scene01?.masterScene01).toBe(true)
 expect(saved.deliveredEvents).toEqual(expect.arrayContaining(previous.deliveredEvents))
 await expect.poll(async()=>page.evaluate(async requestId=>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('the-archive-cloud-registration');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  const value=await new Promise<any>((resolve,reject)=>{const r=db.transaction('state').objectStore('state').get(`request:${requestId}`);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  db.close();return !!value?.result?.player_id
 },saved.cloudRegistrationRequest!),{timeout:30000}).toBe(true)
 await expect.poll(async()=>page.evaluate(async({requestId,url,key})=>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('the-archive-cloud-registration');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  const value=await new Promise<any>((resolve,reject)=>{const r=db.transaction('state').objectStore('state').get(`request:${requestId}`);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  db.close()
  const session=JSON.parse(localStorage.getItem('sb-'+new URL(url).hostname.split('.')[0]+'-auth-token')||'null')
  if(!value?.result?.playthrough_id||!session?.access_token)return false
  const response=await fetch(`${url}/rest/v1/rpc/v12_read_save`,{method:'POST',headers:{'Content-Type':'application/json',apikey:key,Authorization:`Bearer ${session.access_token}`},body:JSON.stringify({p_playthrough:value.result.playthrough_id})})
  if(!response.ok)return false
  const rows=await response.json()
  return rows?.[0]?.save_data?.cloudRegistrationRequest===requestId && rows?.[0]?.save_data?.prologue?.scene01?.masterScene01===true
 },{requestId:saved.cloudRegistrationRequest!,url:process.env.VITE_SUPABASE_URL!,key:process.env.VITE_SUPABASE_ANON_KEY!}),{timeout:30000}).toBe(true)
})
