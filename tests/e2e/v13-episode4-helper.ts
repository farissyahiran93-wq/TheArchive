import {expect,type Page} from '@playwright/test'
import {readPrimarySave} from './scene01-helper'
import {captureEntry} from './qaCapture'
import { chapter4V13DecisionIds, chapter4V13Screenplay } from '../../src/content/chapter4ScreenplayV13'
import { chapter3Names } from '../../src/game/chapter3'

export async function playEpisode4(page:Page,inspect:boolean,protectedRun=false){
 if(!protectedRun&&!process.env.ARCHIVE_QA_CODE) {
  await expect(page.getByRole('button',{name:'Continue to Episode 04'})).toBeVisible()
  await page.getByRole('button',{name:'Continue to Episode 04'}).click()
 }
 await captureEntry(page,4)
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
   const answer=scene===40&&decision===5
   await reveal(answer?button('Answer'):choices.first());await dismiss()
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
    const audio=protectedRun?page.locator('.trace-audio audio[src^="blob:"]'):page.locator('audio[src*="ch02_s19_recovered_audio_003_final_v2"]')
    await expect.poll(()=>audio.evaluate((element:HTMLAudioElement)=>element.currentTime)).toBeGreaterThan(0)
    await button('Pause recording').click()
    await recording.click()
   }
   if(scene===37&&decision===3)await expect(page.getByRole('region',{name:'Cipher conversation'})).toBeVisible()
   if(scene===37&&decision===4)await expect(page.getByRole('region',{name:'Adrian Ellis conversation'})).toBeVisible()
   if(scene===40&&decision===5)await expect(page.getByRole('region',{name:'Incoming call from Unknown Number'})).toBeVisible()
   if(scene===40&&decision===8)await expect(page.getByRole('log',{name:'Call subtitles'})).toContainText('The Blue Boat.')
   if(!answer)await choices.nth(scene===37&&decision===4&&!inspect?2:index%3).click()
   await button(answer?'Answer':'Send').click()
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
 expect(complete.chapter4?.lines.at(-1)?.text).toBe('I get to be his little sister again.')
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
