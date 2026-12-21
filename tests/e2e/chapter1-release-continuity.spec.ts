import { playChapter5 } from './chapter5-playthrough'
import { playCipherRecovery } from './chapter1-trace-v9'
import { playV8Opening } from './chapter1-v8-opening'
import { expect,test,type Page,type BrowserContext } from '@playwright/test'
import { openSophie,readPrimarySave,sceneReply,seedScene } from './scene01-helper'
import { playChapter2 } from './chapter2-playthrough'
import { playChapter3 } from './chapter3-playthrough'
import { playChapter4 } from './chapter4-playthrough'
import { readFileSync } from 'node:fs'

const cues: {start:number;end:number;text:string}[][]=JSON.parse(readFileSync('src/content/scene07SubtitleCues.json','utf8'))

import type { GameSave } from '../../src/game/types'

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

for(const flow of ['v10','v11'] as const) test.describe.serial(flow+' historical campaign', {tag:'@trace-history'},()=>{
 let state: Awaited<ReturnType<BrowserContext['storageState']>>
 let capturedAt:number
 let release:string
 let boundary:GameSave
 test('Completes the original opening, upgrades and earns the Chapter 3 checkpoint',async({page},info)=>{

 test.setTimeout(900000)
 page.setDefaultTimeout(15000)
 await page.addInitScript(() => {
  const original = Storage.prototype.setItem
  Storage.prototype.setItem = function(key, value) {
   try { return original.call(this,key,value) }
   catch (error) {
    if (key === 'the-archive-reboot:pending-save:v1') (window as Window & { journalWriteError?: string }).journalWriteError = error instanceof Error ? error.name : 'unknown'
    throw error
   }
  }
 })
 const v11=flow==='v11'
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
 await expect(page.getByLabel('Sophie camera footage')).toHaveAttribute('src',/5\.mp4/);await expect(page.locator('audio')).toHaveAttribute('src',/SOP10_VD_05.mp3/);await page.locator('audio').evaluate(e=>e.dispatchEvent(new Event('ended')));await expect(page.locator('audio')).toHaveAttribute('src',/SOP10_VD_06.mp3/);await expect(page.getByRole('button',{name:'Send',exact:true})).toHaveCount(0);await page.locator('audio').evaluate(e=>e.dispatchEvent(new Event('ended')));await expect(page.getByText(/But… I already did/).first()).toBeVisible();await page.clock.runFor(3100);await expect(page.locator('.scene10-fade')).toBeVisible();await page.clock.runFor(1500);await expect(page.getByText('Chapter 2 — The Other Copy unlocked')).toBeVisible()
 await page.getByRole('button',{name:'RETURN HOME',exact:true}).click()
 await page.clock.runFor(35000)
 await openSophie(page)
 await expect(page.getByText("But I can't stop thinking about that card.",{exact:true})).toBeVisible()
 // The production migration pins this existing warning. Exercise a real
 // upgrade using the complete saved fixture, including all replay entries.
 const checkpoint=await readPrimarySave(page)
 expect(checkpoint.chapter2Warning).toBeDefined()
 expect(checkpoint.deliveredEvents).toContain('TA-CH01-COMPLETE')
 release=info.config.projects.find(project=>project.name==='production')!.use.baseURL!
 expect(new URL(release).hostname).toBe('127.0.0.1')
 const context=await page.context().browser()!.newContext({...info.project.use,baseURL:release,viewport:page.viewportSize()})
 try {
  const resumed=await context.newPage()
  resumed.setDefaultTimeout(15000)
  await seedScene(resumed,checkpoint,{release:true})
  const loaded=await readPrimarySave(resumed)
  expect(loaded.deliveredEvents).toEqual(expect.arrayContaining(checkpoint.deliveredEvents))
  expect(loaded.choices).toMatchObject(checkpoint.choices)
  expect(loaded.evidence).toMatchObject(checkpoint.evidence)
  expect(loaded.traceCampaign?.completed).toBe(checkpoint.traceCampaign?.completed)
  await playChapter2(resumed,0,{v9:true,automatic:true,v11})
  boundary=await readPrimarySave(resumed)
  expect(boundary.deliveredEvents).toContain('TA-CH03-ELIGIBLE')
  state=await context.storageState({indexedDB:true})
  capturedAt=await resumed.evaluate(()=>Date.now())
 }finally{await context.close()}
 })

 // Only the checkpoint actually earned in this run can enter this test.
 test('Reopens the same IndexedDB checkpoint and completes the remaining missions and ending',async({browser},info)=>{
 test.setTimeout(900000)
 const v11=flow==='v11'
 const context=await browser.newContext({...info.project.use,baseURL:release,storageState:state})
 try{
  const resumed=await context.newPage()
  resumed.setDefaultTimeout(15000)
  await resumed.clock.install({time:capturedAt})
  await resumed.goto('/')
  await resumed.getByRole('button',{name:/CONTINUE GAME/}).click()
  const unlock=resumed.getByRole('button',{name:'Unlock phone',exact:true})
  if(await unlock.isVisible())await unlock.click()
  const loaded=await readPrimarySave(resumed)
  expect(loaded.deliveredEvents).toEqual(expect.arrayContaining(boundary.deliveredEvents))
  expect(loaded.choices).toMatchObject(boundary.choices)
  expect(loaded.evidence).toMatchObject(boundary.evidence)
  expect(loaded.traceCampaign?.completed).toBe(v11?4:8)
  await playChapter3(resumed,info,'phone-home',v11)
  await playChapter4(resumed,info,'ending',false,v11)
  await playChapter5(resumed,info,true,v11)
 }finally{await context.close()}
 })
})
