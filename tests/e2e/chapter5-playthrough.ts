import { expect,type Locator,type Page,type TestInfo } from '@playwright/test'
import { recoverBeforeScene } from './v11-recovery-playthrough'
import { chapter5Screenplay } from '../../src/content/chapter5Screenplay'
import { campaignChatRecovery, campaignContactName, chapter3Names } from '../../src/game/chapter3'
import { readPrimarySave,reloadScene } from './scene01-helper'

export async function playChapter5(page:Page,info:TestInfo,fromEnding=false,v11=false){
 const button=(name:string)=>page.getByRole('button',{name,exact:true})
 const reveal=async(target:Locator)=>{
  for(let i=0;i<45&&!await target.isVisible();i++)await page.clock.fastForward(12000)
  await expect(target).toBeVisible()
 }
 const dismiss=async()=>{for(let i=0;i<12&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
 const start=fromEnding?page.getByRole('dialog',{name:'Chapter 4 complete'}):page
 await start.getByRole('button',{name:'Continue to Chapter 5',exact:true}).click()
 let contact=''
 for(const [scene,turns] of chapter5Screenplay){
  if(v11&&(scene===45||scene===48)){
   await recoverBeforeScene(page,scene===45?9:10,dismiss)
   contact=''
  }
  for(const [i,[thread]] of turns.entries()){
   if(contact!==thread){
    if(contact){await dismiss();await button('Back to inbox').click()}
    const name=thread==='unknown'?'Adrian Ellis':thread==='unknown-number'?'Rowan Bell':chapter3Names[thread]
    const row=button('Open '+name+' conversation')
    await reveal(row)
    await dismiss()
    await row.click()
    contact=thread
   }
   const choices=page.locator('.scene01-options button')
   await reveal(choices.first())
   await expect(choices).toHaveCount(3)
   if(scene===44&&i===2)expect(campaignContactName(await readPrimarySave(page),'unknown-number')).toBe('Unknown Number')
   await dismiss()
   await choices.nth(i%3).click()
   await button('Send').click()
   if(scene===46&&i===3||scene===48&&i===3||scene===49&&i===2){
    if(scene===49){
     await dismiss()
     await button('Back to inbox').click()
     const daniel=button('Open Daniel Mercer conversation')
     await reveal(daniel)
     await dismiss()
     await daniel.click()
     contact='daniel'
    }
    const call=page.getByRole('region',{name:'Incoming video call from '+(scene===49?'Daniel Mercer':'Noah Reed')}).last()
    await reveal(call)
    await call.getByRole('button',{name:scene===46?'Decline video call':'Accept video call'}).click()
    await expect(call).toHaveCount(0)
    if(scene===46&&!fromEnding){
     expect((await readPrimarySave(page)).chapter5?.cinematicCalls?.['TA-S46-C4-REPLY-1']).toBe('declined')
     await reloadScene(page,true)
     await button('Open Messages').first().click()
     await button('Open Noah Reed conversation').click()
     await expect(call).toHaveCount(0)
    }
   }
   if(scene===44&&i===2||scene===45&&i===6||scene===48&&i===8){
    for(let step=0;step<18;step++){
     const save=await readPrimarySave(page)
     if(scene===44?campaignContactName(save,'unknown-number')==='Rowan Bell':campaignChatRecovery(save)===(scene===45?90:100))break
     await page.clock.fastForward(12000)
    }
    const saved=await readPrimarySave(page)
    if(scene===44)expect(campaignContactName(saved,'unknown-number')).toBe('Rowan Bell')
    else expect(campaignChatRecovery(saved)).toBe(scene===45?90:100)
   }
  }
 }
 const ending=page.getByRole('dialog',{name:'Greyhaven story complete'})
 await reveal(ending)
 await expect(ending).toContainText('100%')
 await expect(ending).toContainText('Found alive')
 expect((await readPrimarySave(page)).deliveredEvents).toContain('TA-CAMPAIGN-COMPLETE')
 await page.screenshot({path:info.outputPath('chapter5-ending.png')})
 await ending.getByRole('button',{name:'View Messages'}).click()
 await expect(button('Open Sophie Mercer conversation')).toBeVisible()
 await reloadScene(page,true)
 await button('Story complete · View ending').click()
 await expect(ending).toBeVisible()
 await ending.getByRole('button',{name:'Return to Main Menu'}).click()
 await expect(page.getByText('Story complete · The Final Connection')).toBeVisible()
}
