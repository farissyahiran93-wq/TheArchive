import { expect,type Locator,type Page,type TestInfo } from '@playwright/test'
import { recoverBeforeScene } from './v11-recovery-playthrough'
import { chapter4Screenplay } from '../../src/content/chapter4Screenplay'
import { chapter3Names } from '../../src/game/chapter3'
import { readPrimarySave,reloadScene } from './scene01-helper'

export async function playChapter4(page:Page,info:TestInfo,entry:'ending'|'home',inspectMedia=false,v11=false){
 const button=(name:string)=>page.getByRole('button',{name,exact:true})
 const dismiss=async()=>{for(let i=0;i<12&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
 const reveal=async(target:Locator)=>{
  for(let i=0;i<36&&!await target.isVisible();i++)await page.clock.fastForward(12000)
  await expect(target).toBeVisible()
 }
 const begin=entry==='ending'?page.getByRole('dialog',{name:'Chapter 3 complete'}).getByRole('button',{name:'Continue to Chapter 4'}):button('Continue to Chapter 4')
 await dismiss()
 await begin.click()
 let contact=''
 let identity=false
 const contactName=(thread:keyof typeof chapter3Names)=>thread==='unknown'?(identity?'Adrian Ellis':'Cipher'):chapter3Names[thread]
 const openThread=async(thread:keyof typeof chapter3Names)=>{
  await dismiss()
  const row=button('Open '+contactName(thread)+' conversation')
  await reveal(row)
  await dismiss()
  await row.click()
  contact=thread
 }
 const reopen=async(thread:keyof typeof chapter3Names)=>{
  await readPrimarySave(page)
  await reloadScene(page,true)
  await button('Open Messages').first().click()
  await openThread(thread)
 }
 for(const [scene,turns] of chapter4Screenplay){
  if(v11&&(scene===35||scene===39)){
   await recoverBeforeScene(page,scene===35?7:8,dismiss)
   contact=''
  }
  for(const [index,[thread]] of turns.entries()){
   if(contact!==thread){
    if(contact){await dismiss();await button('Back to inbox').click()}
    await openThread(thread)
   }
   const choices=page.locator('.scene01-options button')
   await reveal(choices.first())
   await expect(choices).toHaveCount(3)
   await dismiss()
   if(scene===34&&index===4&&inspectMedia){
    const open=page.getByRole('button',{name:/Open Ana's photo/})
    await open.click()
    const photo=page.getByRole('dialog',{name:'Photo viewer'})
    await expect.poll(()=>photo.getByRole('img').evaluate((img:HTMLImageElement)=>img.complete&&img.naturalWidth>0)).toBe(true)
    await photo.getByRole('button',{name:'Close photo'}).click()
   }
   if(scene===35&&index===0&&inspectMedia){
    await page.getByText('Recovered Audio 003',{exact:true}).click()
    const audio=page.locator('audio[src*="ch02_s19_recovered_audio_003_final_v2"]')
    await expect(audio).toHaveCount(1)
    await expect.poll(()=>audio.evaluate((element:HTMLAudioElement)=>element.readyState)).toBeGreaterThan(0)
    await page.getByText('Recovered Audio 003',{exact:true}).click()
   }
   if(scene===37&&index===2){
    await expect(page.getByRole('region',{name:'Cipher conversation'})).toBeVisible()
    await expect(button('Profile')).toHaveCount(0)
   }
   if(scene===37&&index===3){
    await expect(page.getByRole('region',{name:'Adrian Ellis conversation'})).toBeVisible()
    if(inspectMedia)await reopen(thread)
    await button('Profile').click()
    await expect(page.getByRole('region',{name:'Adrian Ellis profile'})).toContainText('June Ellis')
    await button('Profile').click()
   }
   if(scene===40&&index===4)await expect(page.getByRole('region',{name:'Incoming call from Unknown Number'})).toBeVisible()
   if(scene===40&&index===6)await expect(page.getByRole('log',{name:'Call subtitles'})).toContainText('Daniel')
   const choice=choices.nth(index%3)
   const label=(await choice.textContent())!
   await choice.click()
   if(inspectMedia&&(scene===31&&index===0||scene===37&&index===2||scene===40&&index===6)){
    await reopen(thread)
    await expect(button(label)).toHaveAttribute('aria-pressed','true')
   }
   await button('Send').click()
   if(scene===37&&index===2){
    await reveal(page.getByRole('region',{name:'Adrian Ellis conversation'}))
    identity=true
   }
   if(inspectMedia&&(scene===35&&index===4||scene===39&&index===4)){
    await reveal(choices.first().or(button('Open notification from TRACE')).first())
    await dismiss()
    await button('Go home').click()
    await button('Open TRACE').click()
    await expect(page.getByText(scene===35?'Recovery: 70%':'Recovery: 80%',{exact:true})).toBeVisible()
    await page.screenshot({path:info.outputPath('chapter4-trace-'+scene+'.png')})
    await button('Go home').click()
    await button('Open Messages').first().click()
    contact=''
   }
  }
 }
 const ending=page.getByRole('dialog',{name:'Chapter 4 complete'})
 await reveal(ending)
 await expect(ending).toContainText('The Final Connection')
 const save=await readPrimarySave(page)
 expect(save.chapter4?.lines.filter(line=>line.sender==='player')).toHaveLength(100)
 expect(save.deliveredEvents).toContain('TA-CH05-ELIGIBLE')
 expect(save.unlockedEpisodes).toContain('chapter5')
 await page.screenshot({path:info.outputPath('chapter4-ending.png')})
 await reloadScene(page,true)
 await button('Chapter 4 complete · View ending').click()
 await expect(ending).toContainText('80%')
}
