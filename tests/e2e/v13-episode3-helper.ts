import { expect, type Page } from '@playwright/test'
import { chapter3V13Screenplay } from '../../src/content/chapter3ScreenplayV13'
import { chapter3Names } from '../../src/game/chapter3'
import { readPrimarySave } from './scene01-helper'

export async function playV13Episode3(page:Page) {
 const button=(name:string)=>page.getByRole('button',{name,exact:true})
 const dismiss=async()=>{for(let i=0;i<12&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
 const reveal=async(target:ReturnType<typeof button>)=>{
  for(let i=0;i<40&&!await target.isVisible();i++)await page.clock.fastForward(14000)
  await expect(target).toBeVisible()
 }
 let contact=''
 for(const [scene,turns] of chapter3V13Screenplay){
  for(const [index,[thread]] of turns.entries()){
   if(contact!==thread){
    if(contact){await dismiss();await button('Back to inbox').click()}
    const name=thread==='unknown'?'Cipher':chapter3Names[thread]
    await reveal(button('Open '+name+' conversation'));await dismiss();await button('Open '+name+' conversation').click()
    contact=thread
   }
   const name=thread==='unknown'?'Cipher':chapter3Names[thread]
   const choices=page.getByRole('region',{name:name+' conversation'}).locator('.scene01-options button')
   await reveal(choices.first());await expect(choices).toHaveCount(3)
   if(scene===23&&index===2||scene===28&&index===0){
    const title=scene===23?'Axiom verification record':'Previous Revision'
    await button('Open '+title).click()
    await expect(page.getByRole('dialog',{name:title})).toBeVisible()
    await button('Close document').click()
   }
   await dismiss();await choices.nth(index%3).click();await button('Send').click()
  }
 }
 await dismiss();await button('Back to inbox').click()
 await reveal(button('Open Unknown Number conversation'));await dismiss();await button('Open Unknown Number conversation').click()
 await reveal(page.getByRole('dialog',{name:'Episode 3 complete'}))
 await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
 const saved=await readPrimarySave(page)
 expect(saved.deliveredEvents).toContain('TA-CH03-COMPLETE')
 expect(saved.deliveredEvents).toContain('TA-V13-EP03-PRIVATE-START')
 expect(saved.evidence['TA-S23-verification']).toBeDefined()
 expect(saved.evidence['TA-S28-revisions']).toBeDefined()
 expect(saved.traceCampaign?.completed).toBe(0)
 expect(saved.deliveredEvents).not.toContain('TA-V11-RECOVERY-005')
 expect(saved.deliveredEvents).not.toContain('TA-V11-RECOVERY-006')
 expect(saved.unlockedEpisodes).not.toContain('chapter4')
 await page.reload({waitUntil:'domcontentloaded'})
 await page.getByRole('button',{name:/CONTINUE GAME/}).click()
 if(await button('Unlock phone').isVisible())await button('Unlock phone').click()
 const reloaded=await readPrimarySave(page)
 expect(reloaded.deliveredEvents.filter(id=>id==='TA-CH03-COMPLETE')).toHaveLength(1)
 expect(reloaded.evidence['TA-S23-verification']).toBeDefined()
 expect(reloaded.evidence['TA-S28-revisions']).toBeDefined()
}
