import { captureEntry } from './qaCapture'
import { expect, type Locator, type Page } from '@playwright/test'
import { chapter5PreviousMorning, chapter5PreviousMorningIds, chapter5V13DecisionIds, chapter5V13Screenplay } from '../../src/content/chapter5ScreenplayV13'
import { chapter3Names } from '../../src/game/chapter3'
import { chapter3V13Documents, chapter5V13Deliveries } from '../../src/content/chapter3V13Documents'
import { readPrimarySave } from './scene01-helper'

export async function playV13Episode5(page:Page, inspect:boolean,protectedRun=false) {
 const button=(name:string)=>page.getByRole('button',{name,exact:true})
 const dismiss=async()=>{
  for(let i=0;i<12&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()
 }
 const reveal=async(locator:Locator)=>{
  for(let i=0;i<50&&!await locator.isVisible();i++)await page.clock.fastForward(14000)
  await expect(locator).toBeVisible()
 }
 const paidBefore=(await readPrimarySave(page)).unlockedEpisodes
 await dismiss()
 if(!protectedRun&&!process.env.ARCHIVE_QA_CODE) await button('Continue to Episode 05').click()
 await captureEntry(page,5)
 const priorMorning=!(await readPrimarySave(page)).chapter5?.blueBoat
 let thread=''
 let rowan=false
 const openThread=async(next:keyof typeof chapter3Names)=>{
  if(next===thread)return
  await dismiss()
  if(thread)await button('Back to inbox').click()
  const name=next==='unknown'?'Adrian Ellis':next==='unknown-number'&&rowan?'Rowan Bell':chapter3Names[next]
  const row=button('Open '+name+' conversation')
  await reveal(row)
  await dismiss()
  await row.click()
  thread=next
 }
 const reloadConversation=async(contact:keyof typeof chapter3Names)=>{
  await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
  await page.reload({waitUntil:'domcontentloaded'})
  await page.getByRole('button',{name:/CONTINUE GAME/}).click()
  if(await button('Unlock phone').isVisible())await button('Unlock phone').click()
  await dismiss()
  await button('Open Messages').first().click()
  thread=''
  await openThread(contact)
 }
 for(const [scene,turns] of priorMorning?[chapter5PreviousMorning,...chapter5V13Screenplay.slice(1)]:chapter5V13Screenplay){
  if(scene===41)await page.setViewportSize({width:360,height:800})
  if(scene===45)await page.setViewportSize({width:320,height:720})
  if(scene===48)await page.setViewportSize({width:390,height:844})
  if(scene===50)await page.setViewportSize({width:430,height:932})
  for(const [index,[contact]] of turns.entries()){
   const decision=(scene===41&&priorMorning?chapter5PreviousMorningIds:chapter5V13DecisionIds[scene])[index]
   await openThread(contact)
   const choices=page.locator('.scene01-options button')
   await reveal(choices.first())
   await dismiss()
   if(scene===44&&decision===3){
    expect((await readPrimarySave(page)).deliveredEvents).not.toContain('TA-S44-IDENTITY')
   }
   const choice=choices.nth(scene===41&&decision===11?0:(index+(inspect?0:1))%3)
   await choice.click()
   if(inspect&&scene===42&&decision===3){
    await reloadConversation(contact)
    await expect(choice).toHaveAttribute('aria-pressed','true')
   }
   await button('Send').click()
   if(scene===44&&decision===3){
    const confirmation=page.getByText('Communications identification',{exact:true})
    await reveal(confirmation)
    rowan=true
   }
   if(inspect&&(scene===42&&decision===3||scene===45&&decision===1||scene===47&&decision===2||scene===48&&decision===6)){
    const id=scene===42?'TA-S42-planted-entry':scene===45?'TA-S45-authorization':scene===47?'TA-S47-cctv-identification':'TA-S48-rescue-confirmed'
    const doc=chapter3V13Documents[id]
    const open=button('Open '+doc.title)
    await reveal(open)
    await dismiss()
    await open.click()
    await expect(page.getByRole('dialog',{name:doc.title})).toContainText(doc.description)
    await button('Close document').click()
   }
   if(scene===46&&decision===4||scene===48&&decision===4||scene===49&&decision===3){
    const actor=scene===49?'Daniel Mercer':'Noah Reed'
    if(scene===49)await openThread('daniel')
    const invitation=page.getByRole('region',{name:'Incoming video call from '+actor}).last()
    await reveal(invitation)
    await dismiss()
    await invitation.getByRole('button',{name:scene===49||inspect?'Accept video call':'Decline video call'}).click()
    await expect(invitation).toHaveCount(0)
    if(inspect&&scene!==49){
     const video=page.getByLabel(scene===46?'The forgotten building':'Daniel is safe',{exact:true})
     await expect(video).toHaveAttribute('src',protectedRun?/^blob:/:new RegExp(`S${scene}_04_Part01`))
     let previous=''
     await video.evaluate((element:HTMLVideoElement)=>element.play())
     const partCount=scene===46?4:3
     for(let part=1;part<=partCount;part++){
      if (protectedRun) {
        await expect.poll(()=>video.getAttribute('src'),{timeout:30000}).not.toBe(previous)
        previous=(await video.getAttribute('src'))!
        expect(previous).toMatch(/^blob:/)
      } else await expect(video).toHaveAttribute('src',new RegExp(`S${scene}_04_Part0${part}`),{timeout:30000})
      await expect.poll(()=>video.evaluate((element:HTMLVideoElement)=>element.currentTime)).toBeGreaterThan(0)
     }
     await expect.poll(()=>video.evaluate((element:HTMLVideoElement)=>element.ended),{timeout:30000}).toBe(true)
    }
    if(scene===49){
     if(inspect){
      await reloadConversation('daniel')
      await expect(invitation).toHaveCount(0)
     }
     const video=page.getByLabel('Finally, Daniel',{exact:true})
     const unavailable=page.getByText('Finally, Daniel · Video unavailable. Continue in Messages.',{exact:true})
     await expect(video.or(unavailable)).toBeVisible()
     if(await video.isVisible())await expect.poll(()=>video.evaluate((element:HTMLVideoElement)=>element.readyState)).toBeGreaterThan(0)
    }
   }
  }
 }
 const ending=page.getByRole('dialog',{name:'Story complete',exact:true})
 await reveal(ending)
 await expect(ending).toContainText('EPISODE 05 COMPLETE')
 await expect(ending).toContainText('Your progress has been saved.')
 await expect(ending).not.toContainText(/TRACE|Recovery:/i)
 const saved=await readPrimarySave(page)
 for(let scene=31;scene<=50;scene++)expect(saved.deliveredEvents).toContain('TA-S'+scene+'-COMPLETE')
 expect(saved.chapter5?.complete).toBe(true)
 expect(saved.deliveredEvents).toEqual(expect.arrayContaining(['TA-V13-EP05-PRIVATE-START','TA-CH05-COMPLETE','TA-CAMPAIGN-COMPLETE']))
 expect(saved.deliveredEvents.filter(id=>/^TA-S(?:35|39|45|48)-RECOVERY$|^TA-V11-RECOVERY-/.test(id))).toEqual([])
 expect(saved.traceCampaign?.completed).toBe(0)
 expect(saved.unlockedEpisodes).toEqual(paidBefore)
 for(const [lineId,id] of Object.entries(chapter5V13Deliveries)){
  expect(saved.evidence[id]).toBeDefined()
  expect(saved.chapter5?.lines.filter(line=>line.id===lineId)).toHaveLength(1)
 }
 if(inspect){
  await button('Return to Episode Library').click()
  await expect(page.getByRole('dialog',{name:'Episode Library'})).toContainText('The Final Connection · Complete')
  await button('Review Case Files').click()
  const files=page.getByRole('region',{name:'Case Files'})
  for(const id of Object.values(chapter5V13Deliveries)){
   const {title,description}=chapter3V13Documents[id]
   const open=files.getByRole('button',{name:'Open '+title,exact:true})
   await expect(open).toHaveCount(1)
   await open.click()
   await expect(page.getByRole('dialog',{name:title})).toContainText(description)
   await button('Close document').click()
  }
 }
 await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
 await page.reload({waitUntil:'domcontentloaded'})
 await page.getByRole('button',{name:/CONTINUE GAME/}).click()
 const unlock=button('Unlock phone')
 if(await unlock.isVisible())await unlock.click()
 await expect(button('Open TRACE')).toHaveCount(0)
 await button('Story complete · View ending').click()
 await expect(ending).toBeVisible()
 const reloaded=await readPrimarySave(page)
 expect(reloaded.deliveredEvents.filter(id=>id==='TA-CAMPAIGN-COMPLETE')).toHaveLength(1)
 expect(reloaded.chapter5?.lines).toEqual(saved.chapter5?.lines)
}
