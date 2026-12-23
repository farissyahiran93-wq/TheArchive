import { isolateLiveBackend } from './isolated-live-backend'
import { writeFileSync } from 'node:fs'
import { readPrimarySave } from './scene01-helper'
import { playCipherRecovery } from './chapter1-trace-v9'
import { playV8Opening } from './chapter1-v8-opening'
import { expect,test,type Page } from '@playwright/test'
import { openSophie,sceneReply } from './scene01-helper'
import { readFileSync } from 'node:fs'

const cues: {start:number;end:number;text:string}[][]=JSON.parse(readFileSync('src/content/scene07SubtitleCues.json','utf8'))

import type { GameSave } from '../../src/game/types'

test.afterEach(async ({page}, info) => {
 if (process.env.V12_LIVE_TEST !== '1' || info.status === info.expectedStatus) return
 const summary=await page.evaluate(async()=>{
  const open=(name:string)=>new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(name);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  const reg=await open('the-archive-cloud-registration')
  const keys=await new Promise<IDBValidKey[]>((resolve,reject)=>{const r=reg.transaction('state').objectStore('state').getAllKeys();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  const entries=await Promise.all(keys.filter(key=>String(key).startsWith('request:')).map(key=>new Promise<any>((resolve,reject)=>{const r=reg.transaction('state').objectStore('state').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})))
  reg.close()
  const db=await open('the-archive-cloud-journal')
  const journal=await new Promise<any[]>((resolve,reject)=>{const r=db.transaction('runs').objectStore('runs').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  db.close()
  const tokenKey=Object.keys(localStorage).find(key=>key.startsWith('sb-')&&key.endsWith('-auth-token'))
  const session=tokenKey?JSON.parse(localStorage.getItem(tokenKey)||'null'):null
  return {registrations:entries.map(item=>({complete:!!item.result})),journals:journal.map(item=>({serverRevision:item.serverRevision,acknowledgedLocalRevision:item.acknowledgedLocalRevision,pendingRevision:item.pending?.localRevision,latestRevision:item.latest?.localRevision})),sessionPresent:!!session?.access_token,sessionExpiresAt:session?.expires_at,clock:Date.now(),warning:!!document.querySelector('.cloud-sync-notice')}
 }).catch(()=>null)
 writeFileSync('supabase/.temp/v12-live-summary.json',JSON.stringify(summary))
})

async function persistedScene07(page:Page){
 await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
 return page.evaluate(async()=>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('the-archive-reboot',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  const save=await new Promise<GameSave>((resolve,reject)=>{const r=db.transaction('saves').objectStore('saves').get('primary');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  db.close();return save.masterScene07
 })
}

async function resumeAfterReload(page:Page) {
 await page.reload({waitUntil:'domcontentloaded',timeout:60000})
 await page.getByRole('button',{name:/CONTINUE GAME/}).click()
 const unlock=page.getByRole('button',{name:'Unlock phone',exact:true})
 if(await unlock.isVisible())await unlock.click()
}


test.use({viewport:{width:390,height:844},reducedMotion:'reduce'})
test('live Supabase Chapter 1 saves and resumes', {tag:'@production'}, async ({page}) => {
 test.skip(process.env.V12_LIVE_TEST !== '1', 'Runs only against an explicitly configured test project')
 const backendOrigin=await isolateLiveBackend(page)
 const failures: {path:string; status:number; code?:string}[]=[]
 // The story test advances the browser clock by many hours in seconds. Keep
 // the client-side expiry hint beyond that artificial time; the real signed
 // access token remains subject to Supabase's real server-side expiry.
 await page.route('**/auth/v1/signup', async route => {
  if(new URL(route.request().url()).origin!==backendOrigin) return route.abort()
  const response=await route.fetch({maxRedirects:0})
  if (!response.ok()) return route.fulfill({response})
  const body=await response.json()
  if (body.access_token) { body.expires_in=3153600000; body.expires_at=Math.floor(Date.now()/1000)+3153600000 }
  await route.fulfill({response,json:body})
 })
 page.on('response', response => {
  if (new URL(response.url()).origin===backendOrigin && response.status() >= 400) {
   void response.json().then(body=>failures.push({path:new URL(response.url()).pathname,status:response.status(),code:body?.code})).catch(()=>failures.push({path:new URL(response.url()).pathname,status:response.status()}))
  }
  if (!response.url().includes('/rest/v1/rpc/v12_start_game') || !response.ok()) return
  void response.json().then(rows => {
   const playerId=rows?.[0]?.player_id
   if (typeof playerId === 'string' && /^[0-9a-f-]{36}$/i.test(playerId)) writeFileSync('supabase/.temp/v12-live-test-player.json',JSON.stringify({playerId}))
  }).catch(()=>undefined)
 })
 page.on('close',()=>writeFileSync('supabase/.temp/v12-live-http-errors.json',JSON.stringify(failures)))
 test.setTimeout(900000)
 page.setDefaultTimeout(15000)
 const flow='v11' as const; const v11=true
 await playV8Opening(page,false,flow)
 await playCipherRecovery(page,flow)
 await page.getByRole('button',{name:'Back to inbox'}).click()
 await page.getByRole('button',{name:'Open Sophie conversation'}).click()
 await expect(page.getByRole('button',{name:'Answer'})).toHaveCount(0)
 await page.clock.runFor(25000)
 await expect(page.getByText("There's something I think you should hear from me.",{exact:true})).toBeVisible()
 await expect(page.getByText('Later · Sophie is online')).toHaveCount(0)
 await sceneReply(page,"Of course. What's wrong?")
 await page.getByRole('button',{name:'Answer'}).click()
 for(let i=0;i<10;i++){
  const audio=page.locator('audio');await expect(audio).toHaveAttribute('src',new RegExp(`call-${String(i+1).padStart(2,'0')}.wav`));await expect.poll(()=>audio.evaluate((node:HTMLAudioElement)=>Number.isFinite(node.duration)&&node.duration>0)).toBe(true);await expect(page.getByRole('button',{name:'Send',exact:true})).toHaveCount(0)
  if(i===0){
   await expect.poll(()=>audio.evaluate((node:HTMLAudioElement)=>!node.paused)).toBe(true)
   await expect(audio).not.toHaveAttribute('controls','')
   const cue=cues[0][1]
   await audio.evaluate((node:HTMLAudioElement,t)=>{node.currentTime=t;node.dispatchEvent(new Event('timeupdate'))},(cue.start+cue.end)/2)
   await expect(page.locator('.cinematic-subtitle')).toHaveText(cue.text)
   // A reload during this clip restores its playback position and matching cue.
   const resumeCue=cues[0].find(c=>c.start>5&&c.end-c.start>.5)!
   const resumeTime=(resumeCue.start+resumeCue.end)/2
   await audio.evaluate((node:HTMLAudioElement,t)=>{node.currentTime=t;node.dispatchEvent(new Event('timeupdate'))},resumeTime)
   await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
   await resumeAfterReload(page);await page.getByRole('button',{name:'Open Messages',exact:true}).first().click();await page.getByRole('button',{name:'Open Sophie conversation'}).click()
   const resumed=page.locator('audio')
   await expect.poll(()=>resumed.evaluate((node:HTMLAudioElement)=>node.currentTime)).toBeGreaterThan(resumeCue.start-.2)
   const reconnect=page.getByRole('button',{name:'RESUME CALL'})
   if(await reconnect.isVisible())await reconnect.click()
   // Real audio keeps advancing independently of the page clock after reconnect.
   await expect.poll(async()=>{
     const actual=await resumed.evaluate((node:HTMLAudioElement)=>({
       time:node.currentTime, subtitle:document.querySelector('.cinematic-subtitle')?.textContent,
     }))
     if(actual.time<resumeCue.start-.2||actual.time>=resumeTime+6)return false
     return cues[0].some(cue=>actual.time>=cue.start-.2&&actual.time<=cue.end+.2&&actual.subtitle===cue.text)
   }).toBe(true)
  }
  await audio.evaluate(e=>e.dispatchEvent(new Event('ended')));await expect(page.locator('.cinematic-subtitle')).toHaveCount(0);await expect(page.locator('.phone-call-controls .opening-choice')).toHaveCount(3)
  await page.locator('.phone-call-controls .opening-choice').nth(i%3).click()
  if(i===2){await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'));await resumeAfterReload(page);await page.getByRole('button',{name:'Open Messages',exact:true}).first().click();await page.getByRole('button',{name:'Open Sophie conversation'}).click();await expect(page.locator('audio')).toHaveCount(1);await expect(page.locator('audio')).not.toHaveAttribute('controls', '');await expect(page.locator('.phone-call-controls .opening-choice').nth(i%3)).toHaveAttribute('aria-pressed','true')}
  await page.getByRole('button',{name:'Send',exact:true}).click()
 }
 await page.locator('audio').evaluate(e=>e.dispatchEvent(new Event('ended')))
 await expect(page.getByText('Voice call with Sophie',{exact:true})).toHaveCount(1)
 await expect(page.getByText('Call ended',{exact:true})).toHaveCount(1)
 await page.clock.runFor(45000)
 await expect(page.getByText("I'll keep this between us.",{exact:true})).toBeVisible()
 await page.clock.runFor(10000)
 await sceneReply(page,"Do you know who had access to Daniel's shared folder?")
 await expect(page.getByText("Those last few weeks, he'd text instead.",{exact:true})).toBeVisible()
 await expect(page.getByText('Optional group sharing')).toHaveCount(0)
 await page.getByRole('button',{name:"It's okay to take your time with this."}).click()
 await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
 await resumeAfterReload(page);await openSophie(page)
 await expect(page.getByRole('button',{name:"It's okay to take your time with this."})).toHaveAttribute('aria-pressed','true')
 await page.getByRole('button',{name:'Send',exact:true}).click();await page.clock.runFor(60000)
 await expect(page.getByText('Maybe talk to her when you get a chance?',{exact:true})).toBeVisible()
 await expect(page.getByRole('button',{name:'OPEN ATTACHMENT'})).toHaveCount(1)
 await expect(page.getByText('Voice call with Sophie',{exact:true})).toHaveCount(1)
 await expect(page.getByText('Sophie is offline.',{exact:true})).toHaveCount(0)
 expect(await persistedScene07(page)).toMatchObject({phase:'complete',saved:false,shareSent:false})
 await page.getByRole('button',{name:'Go home'}).click();await page.getByRole('button',{name:'Open TRACE'}).click()
 if(v11)await expect(page.getByRole('progressbar',{name:'Archive recovery'})).toHaveAttribute('aria-valuenow','20')
 else await expect(page.getByText('Recovery: 20%')).toBeVisible()
 await expect(page.getByText('Daniel_Contacts_Export',{exact:true})).toHaveCount(0)
 for(let i=1;i<=11;i++){const res=await page.request.get(`/media/audio/scene07-ver1/call-${String(i).padStart(2,'0')}.wav`);expect(res.status()).toBe(200)}
 await page.getByRole('button',{name:'Go home'}).click()
 await page.getByRole('button',{name:'Open Messages',exact:true}).first().click()
 await page.getByRole('button',{name:'Open Maya Scene 8 conversation'}).click()
 await page.clock.runFor(20000)
 for(const line of ['Not at all. How are you doing?','Different how?','Would you be comfortable showing me?'])await sceneReply(page,line)
 await page.clock.runFor(20000)
 await sceneReply(page,"We don't know what he meant by another copy.")
 await sceneReply(page,'Thank you for showing me.')
 await sceneReply(page,'What is it?')
 await sceneReply(page,'A card?')
 await sceneReply(page,'Can you show me the photograph?')
 await page.getByRole('button',{name:/Open Maya.s photo: Photograph of a Greyhaven/}).click()
 const photo=page.getByRole('dialog',{name:'Photo viewer'})
 await expect.poll(()=>photo.getByRole('img').evaluate((e:HTMLImageElement)=>e.complete&&e.naturalWidth>0)).toBe(true)
 await photo.getByRole('button',{name:'Zoom in'}).click()
 await photo.getByRole('button',{name:'Close photo'}).click()
 await sceneReply(page,'GH-DSC-03-A. That looks like a reference code.')
 await sceneReply(page,'We could try looking up the reference.')
 await page.getByRole('button',{name:'Go home'}).click()
 await expect(page.getByLabel('Incoming call from Sophie')).toBeVisible();await page.getByRole('button',{name:'Decline'}).click();await page.getByRole('button',{name:'CALL SOPHIE BACK'}).click()
 await page.getByRole('button',{name:'PLAY SOPHIE’S CALL'}).click()
 for(let i=0;i<10;i++){const a=page.locator('audio');await expect(a).toHaveAttribute('src',new RegExp(`SOP10_${i<6?'VC':'VD'}_0${i<6?i+1:i-5}.mp3`));await expect(page.locator('.phone-call-controls .opening-choice')).toHaveCount(0);await a.evaluate(e=>e.dispatchEvent(new Event('ended')));const buttons=page.locator('.phone-call-controls .opening-choice');await expect(buttons).toHaveCount(3);if(i===5){await buttons.nth(2).click();await page.getByRole('button',{name:'Send',exact:true}).click();await expect(page.getByText(/Video remains off/)).toBeVisible()}await buttons.nth(i===5?0:i%3).click();await page.getByRole('button',{name:'Send',exact:true}).click();if(i===5)await page.clock.runFor(1100);if(i===2){await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'));await resumeAfterReload(page);await page.getByRole('button',{name:'RESUME VOICE CLIP'}).click()}}
 await expect(page.getByLabel('Text representation of the separate warning card')).toContainText('DO NOT CONTACT THIS NUMBER!!');await expect(page.locator('audio')).toHaveAttribute('src',/SOP10_VD_05.mp3/);await page.locator('audio').evaluate(e=>e.dispatchEvent(new Event('ended')));await expect(page.locator('audio')).toHaveAttribute('src',/SOP10_VD_06.mp3/);await expect(page.getByRole('button',{name:'Send',exact:true})).toHaveCount(0);await page.locator('audio').evaluate(e=>e.dispatchEvent(new Event('ended')));await expect(page.getByText(/But… I already did/).first()).toBeVisible();await page.clock.runFor(3100);await expect(page.locator('.scene10-fade')).toBeVisible();await page.clock.runFor(1500);await expect(page.getByText('Chapter 2 — The Other Copy unlocked')).toBeVisible()

 await page.getByRole('button',{name:'RETURN HOME',exact:true}).click()
 const local=await readPrimarySave(page)
 expect(local.cloudRegistrationRequest).toBeTruthy()
 expect(local.cloudTraceEvents?.filter(event=>event.type==='trace_completed').length).toBeGreaterThanOrEqual(2)
 await expect.poll(async()=>page.evaluate(async({requestId,traceIds})=>{
   const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('the-archive-cloud-registration');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
   const get=(key:string)=>new Promise<any>((resolve,reject)=>{const r=db.transaction('state').objectStore('state').get(key);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
   const chapter=await get(`progress:${requestId}:chapter_completed:1:chapter`)
   const trace=await Promise.all(traceIds.map(id=>get(`progress:${requestId}:${id}`)))
   db.close();return !!chapter?.sent && trace.every(receipt=>receipt?.sent)
 },{requestId:local.cloudRegistrationRequest!,traceIds:(local.cloudTraceEvents??[]).filter(event=>event.type==='trace_completed').map(event=>event.id)}),{timeout:120000,intervals:[1000,2000,5000]}).toBe(true)
 await expect.poll(async()=>page.evaluate(async({requestId,projectUrl,publicKey})=>{
   const open=(name:string)=>new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(name);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
   const db=await open('the-archive-cloud-registration')
   const registration=await new Promise<any>((resolve,reject)=>{const r=db.transaction('state').objectStore('state').get(`request:${requestId}`);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
   db.close()
   const session=JSON.parse(localStorage.getItem('sb-'+new URL(projectUrl).hostname.split('.')[0]+'-auth-token')||'null')
   if (!registration?.result?.playthrough_id || !session?.access_token) return null
   const response=await fetch(`${projectUrl}/rest/v1/rpc/v12_read_save`,{method:'POST',headers:{'Content-Type':'application/json',apikey:publicKey,Authorization:`Bearer ${session.access_token}`},body:JSON.stringify({p_playthrough:registration.result.playthrough_id})})
   if(!response.ok)return null
   const rows=await response.json()
   return rows?.[0]?.save_data?.masterScene10?.phase ?? null
 },{requestId:local.cloudRegistrationRequest!,projectUrl:process.env.VITE_SUPABASE_URL!,publicKey:process.env.VITE_SUPABASE_ANON_KEY!}),{timeout:120000,intervals:[1000,2000,5000]}).toBe('complete')
 await page.reload({waitUntil:'domcontentloaded',timeout:60000})
 await expect(page.getByRole('button',{name:/CONTINUE GAME/})).toBeEnabled()
 const resumed=await readPrimarySave(page)
 expect(resumed.cloudRegistrationRequest).toBe(local.cloudRegistrationRequest)
 expect(resumed.masterScene10?.phase).toBe('complete')
 await page.getByRole('button',{name:/CONTINUE GAME/}).click()
})
