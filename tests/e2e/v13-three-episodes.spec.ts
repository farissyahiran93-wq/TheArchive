import { devices, expect, test, type Page } from '@playwright/test'
import { playV8Opening } from './chapter1-v8-opening'
import { playV13Episode2 } from './v13-episode2-helper'
import { playV13Episode3 } from './v13-episode3-helper'
import { playV13Episode5 } from './v13-episode5-helper'
import { readPrimarySave, sceneReply } from './scene01-helper'
import { chapter4V13DecisionIds, chapter4V13Screenplay } from '../../src/content/chapter4ScreenplayV13'
import { chapter3Names } from '../../src/game/chapter3'

test('V13 private New Game through all fifty scenes and reload', {tag:'@production'}, async ({page,baseURL})=>{
 test.setTimeout(1500000)
 const localOrigin=new URL(baseURL!).origin
 await page.context().route('**/*',route=>new URL(route.request().url()).origin===localOrigin?route.continue():route.abort())
 await playV8Opening(page,false,'v13')
 await page.clock.runFor(30000)
 const reply=async()=>{await page.locator('.scene01-options .opening-choice').first().click();await page.getByRole('button',{name:'Send',exact:true}).click();await page.clock.runFor(40000)}
 await reply()
 await expect(page.getByRole('button',{name:"Open Daniel's Notes"})).toBeVisible()
 await page.getByRole('button',{name:"Open Daniel's Notes"}).click()
 await expect(page.getByRole('dialog',{name:"Daniel's Notes"})).toBeVisible()
 await page.getByRole('button',{name:'Close document'}).click()
 await reply()
 await expect(page.getByRole('button',{name:'Open Activity Timeline'})).toBeVisible()
 await page.getByRole('button',{name:'Open Activity Timeline'}).click()
 await expect(page.getByText('26 October 2026 · device time')).toBeVisible()
 await page.getByRole('button',{name:'Close document'}).click()
 await reply()
 await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
 const saved=await readPrimarySave(page)
 expect(saved.deliveredEvents).toContain('TA-V13-S06-CONVERSATION-COMPLETE')
 expect(saved.evidence['TA-V13-DANIEL-NOTES']).toBeDefined()
 expect(saved.evidence['TA-V13-S06-TIMELINE-DELIVERED']).toBeDefined()
 expect(saved.traceCampaign?.completed).toBe(0)
 expect(saved.masterScene04?.traceInstalled).toBeUndefined()
 await expect(page.getByText(/TRACE|recovery mission/i)).toHaveCount(0)
 await page.reload({waitUntil:'domcontentloaded'})
 await page.getByRole('button',{name:/CONTINUE GAME/}).click()
 const unlock=page.getByRole('button',{name:'Unlock phone',exact:true})
 if(await unlock.isVisible())await unlock.click()
 await page.getByRole('button',{name:'Open Messages',exact:true}).first().click()
 const reloaded=await readPrimarySave(page)
 expect(reloaded.deliveredEvents.filter(id=>id==='TA-V13-S06-CONVERSATION-COMPLETE')).toHaveLength(1)
 expect(reloaded.evidence['TA-V13-DANIEL-NOTES']).toBeDefined()
 expect(reloaded.evidence['TA-V13-S06-TIMELINE-DELIVERED']).toBeDefined()
 await page.getByRole('button',{name:'Open Sophie conversation'}).click()
 await page.clock.runFor(25000)
 await expect(page.getByText("There's something I think you should hear from me.",{exact:true})).toBeVisible()
 await sceneReply(page,"Of course. What's wrong?")
 await page.getByRole('button',{name:'Answer'}).click()
 for(let i=0;i<10;i++){
  await expect(page.locator('.phone-call-controls .opening-choice').first()).toBeVisible({timeout:120000})
  await page.locator('.phone-call-controls .opening-choice').first().click()
  await page.getByRole('button',{name:'Send',exact:true}).click()
 }
 await expect(page.getByText('Call ended',{exact:true})).toBeVisible({timeout:120000})
 await page.clock.runFor(45000)
 await page.getByRole('button',{name:'OPEN ATTACHMENT'}).click()
 await expect(page.getByRole('dialog',{name:'Daniel contacts export document'})).toContainText('Unreadable')
 await page.getByRole('button',{name:'Close document'}).click()
 await page.clock.runFor(10000)
 await sceneReply(page,"Do you know who had access to Daniel's shared folder?")
 await sceneReply(page,"It's okay to take your time with this.")
 await page.getByRole('button',{name:'Back to inbox'}).click()
 await page.getByRole('button',{name:'Open Maya Scene 8 conversation'}).click()
 await page.clock.runFor(20000)
 for(const line of ['Not at all. How are you doing?','Different how?','Would you be comfortable showing me?',"We don't know what he meant by another copy.",'Thank you for showing me.','What is it?','A card?','Can you show me the photograph?','GH-DSC-03-A. That looks like a reference code.','We could try looking up the reference.'])await sceneReply(page,line)
 await page.getByRole('button',{name:'Go home'}).click()
 await expect(page.getByLabel('Incoming call from Sophie')).toBeVisible()
 await page.getByRole('button',{name:'Answer'}).click()
 await page.getByRole('button',{name:'PLAY SOPHIE’S CALL'}).click()
 for(let i=0;i<4;i++){
  await expect(page.getByLabel('Sophie camera footage')).toHaveCount(0)
  const choices=page.getByRole('button',{name:'Send',exact:true})
  await expect(choices).toBeVisible({timeout:120000})
  await page.locator('.phone-call-controls .opening-choice').first().click()
  await choices.click()
 }
 await expect(page.getByText(/But I already did/).first()).toBeVisible({timeout:120000})
 await expect(page.locator('audio')).toHaveCount(0,{timeout:120000})
 await page.clock.runFor(3100)
 await page.clock.runFor(1500)
 await expect(page.getByText('EPISODE 01 COMPLETE',{exact:true})).toBeVisible()
 await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
 expect((await readPrimarySave(page)).deliveredEvents).toContain('TA-CH01-COMPLETE')
 await page.getByRole('button',{name:'RETURN TO EPISODE LIBRARY'}).click()
 await page.getByRole('button',{name:'START EPISODE 02 · PRIVATE QA'}).click()
 await page.clock.runFor(30000)
 await test.step('Complete Episode 02 from the fresh campaign',()=>playV13Episode2(page))
 await page.reload({waitUntil:'domcontentloaded'})
 await page.getByRole('button',{name:/CONTINUE GAME/}).click()
 const unlockAgain=page.getByRole('button',{name:'Unlock phone',exact:true})
 if(await unlockAgain.isVisible())await unlockAgain.click()
 expect((await readPrimarySave(page)).deliveredEvents).toContain('TA-CH01-COMPLETE')
 await page.getByRole('button',{name:'Start Episode 03 · Private QA'}).click()
 await test.step('Complete Episode 03 from the fresh campaign',()=>playV13Episode3(page))
 const episode3Checkpoint=await page.context().storageState({indexedDB:true})
 const checkpointTime=await page.evaluate(()=>Date.now())
 await test.step('Fresh cumulative path with optional media and evidence inspection',()=>playEpisode4(page,true))
 await test.step('Complete Episode 05 from the fresh fifty-scene campaign',()=>playV13Episode5(page,true))
 await test.step('Replay from the legitimately completed Episode 03 save without opening evidence',async()=>{
  const browser=page.context().browser()
  if(!browser)throw new Error('Browser unavailable for the Episode 04 replay')
  const context=await browser.newContext({...devices['Pixel 7'],baseURL:new URL(page.url()).origin,storageState:episode3Checkpoint})
  try {
   await context.route('**/*',route=>new URL(route.request().url()).origin===localOrigin?route.continue():route.abort())
   const replay=await context.newPage()
   await replay.clock.install({time:new Date(checkpointTime)})
   await replay.goto('/',{waitUntil:'domcontentloaded'})
   await replay.getByRole('button',{name:/CONTINUE GAME/}).click()
   const unlockReplay=replay.getByRole('button',{name:'Unlock phone',exact:true})
   if(await unlockReplay.isVisible())await unlockReplay.click()
   await playEpisode4(replay,false)
   await playV13Episode5(replay,false)
  } finally {
   await context.close()
  }
 })
})

async function playEpisode4(page:Page,inspect:boolean){
 await expect(page.getByRole('button',{name:'Continue to Episode 04'})).toBeVisible()
 await page.getByRole('button',{name:'Continue to Episode 04'}).click()
 await page.clock.fastForward(60000)
 await expect(page.getByRole('button',{name:'Open Same Old Chaos conversation'})).toBeVisible()
 await page.getByRole('button',{name:'Open Same Old Chaos conversation'}).click()
 await page.clock.fastForward(60000)
 await expect(page.getByText("I've been thinking about the record Daniel wanted us to see.")).toBeVisible()
 await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
 const ep4=await readPrimarySave(page)
 expect(ep4.chapter4?.scene).toBe(31)
 expect(ep4.chapter4?.narrativeV13).toBe(true)
 expect(ep4.chapter4?.episode4Polished).toBe(true)
 expect(ep4.deliveredEvents).toContain('TA-V13-EP04-PRIVATE-START')
 expect(ep4.traceCampaign?.completed).toBe(0)
 await page.reload({waitUntil:'domcontentloaded'})
 await page.getByRole('button',{name:/CONTINUE GAME/}).click()
 if(await page.getByRole('button',{name:'Unlock phone',exact:true}).isVisible())await page.getByRole('button',{name:'Unlock phone',exact:true}).click()
 expect((await readPrimarySave(page)).chapter4?.scene).toBe(31)
 await page.getByRole('button',{name:'Open Messages',exact:true}).first().click()
 const button=(name:string)=>page.getByRole('button',{name,exact:true})
 const dismiss=async()=>{for(let i=0;i<12&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
 const reveal=async(target:ReturnType<typeof button>)=>{for(let i=0;i<40&&!await target.isVisible();i++)await page.clock.fastForward(14000);await expect(target).toBeVisible()}
 let contact='',identity=false
 const resumeMessages=async()=>{
  await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
  await page.reload({waitUntil:'domcontentloaded'})
  await page.getByRole('button',{name:/CONTINUE GAME/}).click()
  if(await button('Unlock phone').isVisible())await button('Unlock phone').click()
  await dismiss()
  await button('Open Messages').first().click()
  contact=''
 }
 const documents=[['References to the older material','References link records Daniel was reviewing'],['Linked records','More material supports a link']] as const
 const inspectFiles=async(count:number)=>{
  await dismiss()
  if(!await button('Open Files').isVisible())await button('Show home page 1').click()
  await button('Open Files').click()
  const files=page.getByRole('region',{name:'Case Files'})
  for(const [title,description] of documents.slice(count-1,count)){
   const open=files.getByRole('button',{name:'Open '+title,exact:true})
   await expect(open).toHaveCount(1)
   await open.click()
   await expect(page.getByRole('dialog',{name:title})).toContainText(description)
   await button('Close document').click()
  }
  await button('Back to home').click()
 }
 for(const [scene,turns] of chapter4V13Screenplay){
  if(scene===34)await page.setViewportSize({width:320,height:720})
  if(scene===36)await page.setViewportSize({width:360,height:800})
  if(scene===39)await page.setViewportSize({width:390,height:844})
  if(scene===40)await page.setViewportSize({width:430,height:932})
  for(const [index,[thread]] of turns.entries()){
   const decision=chapter4V13DecisionIds[scene][index]
   if(scene===37&&(decision===3||decision===4))await resumeMessages()
   if(contact!==thread){
    if(contact){await dismiss();await button('Back to inbox').click()}
    const name=thread==='unknown'?(identity?'Adrian Ellis':'Cipher'):chapter3Names[thread]
    await reveal(button('Open '+name+' conversation'));await dismiss();await button('Open '+name+' conversation').click();contact=thread
   }
   const choices=page.locator('.scene01-options button')
   await reveal(choices.first());await dismiss()
   if(inspect&&scene===34&&decision===5){
    await page.getByRole('button',{name:/Open Ana's photo/}).click()
    const photo=page.getByRole('dialog',{name:'Photo viewer'})
    await expect.poll(()=>photo.getByRole('img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true)
    await photo.getByRole('button',{name:'Close photo'}).click()
   }
   if(inspect&&scene===35&&decision===1){
    const recording=page.getByText('Recovered Audio 003',{exact:true})
    await recording.click()
    await button('Replay from start').click()
    const audio=page.locator('audio[src*="ch02_s19_recovered_audio_003_final_v2"]')
    await expect.poll(()=>audio.evaluate((element:HTMLAudioElement)=>element.currentTime)).toBeGreaterThan(0)
    await button('Pause recording').click()
    await recording.click()
   }
   if(scene===37&&decision===3)await expect(page.getByRole('region',{name:'Cipher conversation'})).toBeVisible()
   if(scene===37&&decision===4)await expect(page.getByRole('region',{name:'Adrian Ellis conversation'})).toBeVisible()
   if(scene===40&&decision===5)await expect(page.getByRole('region',{name:'Incoming call from Unknown Number'})).toBeVisible()
   if(scene===40&&decision===8)await expect(page.getByRole('log',{name:'Call subtitles'})).toContainText('The Blue Boat.')
   await choices.nth(scene===37&&decision===4&&!inspect?2:index%3).click();await button(scene===40&&decision===5?'Answer':'Send').click()
   if(scene===40&&[5,7,8].includes(decision)){
    const clips=decision===5?['Daniel voice recording 1']:decision===7?['Daniel voice recording 2']:['Daniel voice recording 3','Unknown voice recording']
    for(const label of clips){
     const recording=page.getByLabel(label,{exact:true})
     await expect.poll(()=>recording.evaluate((audio:HTMLAudioElement)=>audio.currentTime),{timeout:15000}).toBeGreaterThan(0)
     await expect(recording).toHaveCount(0,{timeout:30000})
    }
   }
   if(inspect&&(scene===35||scene===39)&&decision===5){
    const title=scene===35?'References to the older material':'Linked records'
    await reveal(button('Open '+title));await dismiss();await button('Open '+title).click();await expect(page.getByRole('dialog',{name:title})).toBeVisible();await button('Close document').click()
    await button('Go home').click()
    await inspectFiles(scene===35?1:2)
    await dismiss()
    await button('Open Messages').first().click()
    contact=''
   }
   if(scene===37&&decision===3){await reveal(page.getByRole('region',{name:'Adrian Ellis conversation'}));identity=true}
  }
 }
 const ending=page.getByRole('dialog',{name:'Episode 4 complete'})
 await reveal(ending)
 await expect(ending).toContainText('EPISODE 04 COMPLETE')
 await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
 const complete=await readPrimarySave(page)
 expect(complete.chapter4?.complete).toBe(true)
 expect(complete.evidence['TA-S35-recovered-references']).toBeDefined()
 expect(complete.evidence['TA-S39-linked-records']).toBeDefined()
 expect(complete.deliveredEvents).not.toContain('TA-S35-RECOVERY')
 expect(complete.deliveredEvents).not.toContain('TA-S39-RECOVERY')
 expect(complete.traceCampaign?.completed).toBe(0)
 await page.reload({waitUntil:'domcontentloaded'})
 await page.getByRole('button',{name:/CONTINUE GAME/}).click()
 if(await button('Unlock phone').isVisible())await button('Unlock phone').click()
 expect((await readPrimarySave(page)).chapter4?.complete).toBe(true)
 if(inspect){
  await inspectFiles(1)
  await inspectFiles(2)
 }
}

