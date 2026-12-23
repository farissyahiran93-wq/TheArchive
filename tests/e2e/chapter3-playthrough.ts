import { expect, type Page, type TestInfo } from '@playwright/test'
import { recoverBeforeScene } from './v11-recovery-playthrough'
import { chapter3Screenplay } from '../../src/content/chapter3Screenplay'
import { chapter3Names } from '../../src/game/chapter3'
import { readPrimarySave, reloadScene } from './scene01-helper'

export async function playChapter3(page:Page,info:TestInfo,entry:'chapter2-ending'|'phone-home'='chapter2-ending',v11=false) {
 const button=(name:string)=>page.getByRole('button',{name,exact:true})
 const dismiss=async()=>{for(let i=0;i<12&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
 const reveal=async(target:ReturnType<typeof button>)=>{
  for(let i=0;i<30&&!await target.isVisible();i++)await page.clock.fastForward(14000)
  await expect(target).toBeVisible()
 }
 await button('Open TRACE').click()
 if(v11)await expect(page.getByRole('progressbar',{name:'Archive recovery'})).toHaveAttribute('aria-valuenow','40')
 else await expect(page.getByText('Recovery: 40%')).toBeVisible()
 if(entry==='phone-home')await button('Go home').click()
 await button('Continue to Chapter 3').click()
 const openMessages=button('Open Messages').first()
 if(entry==='chapter2-ending')await openMessages.click()
 let contact=''
 const longCheckpoint=info.file.includes('v12-long-')
 const requests=new Set<unknown>()
 if(longCheckpoint){
  page.on('request',r=>requests.add(r))
  page.on('requestfinished',r=>requests.delete(r))
  page.on('requestfailed',r=>{requests.delete(r);console.log('REQUEST_FAILED',r.resourceType(),r.failure()?.errorText)})
  page.on('pageerror',e=>console.log('PAGE_ERROR',e.name))
  page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE_ERROR',m.location().lineNumber)})
 }
 const started=Date.now()
 for(const [scene,turns] of chapter3Screenplay){
  if(longCheckpoint){
   // Multi-MB V10 journals are synchronously compressed on each write.
   // Grant time only on reaching a new scene. Keep all action limits intact.
   const elapsed=Date.now()-started
   const state=await page.evaluate(()=>({
    pendingJournal:sessionStorage.getItem('the-archive-reboot:pending-save:v1')?.length??0,
    visibleChoices:document.querySelectorAll('.scene01-options button').length
   }))
   console.log('CHECKPOINT_SCENE',scene,elapsed,state,'pendingRequests',requests.size)
   if(scene>21) info.setTimeout(900000+(scene-21)*240000)
  }
  if(v11&&(scene===23||scene===28)){
   await recoverBeforeScene(page,scene===23?5:6,dismiss)
   contact=''
  }
  for(const [index,[thread,,,]] of turns.entries()){
   if(contact!==thread){
    if(contact){await dismiss();await button('Back to inbox').click()}
    const row=button('Open '+(thread==='unknown'?'Cipher':chapter3Names[thread])+' conversation')
    await reveal(row);await dismiss();await row.click()
    contact=thread
   }
   const choices=page.getByRole('region',{name:(thread==='unknown'?'Cipher':chapter3Names[thread])+' conversation'}).locator('.scene01-options button')
   await reveal(choices.first())
   await expect(choices).toHaveCount(3)
   await dismiss()
   const choice=choices.nth(index%3),label=await choice.textContent()
   await choice.click()
   if(scene===21&&index===1){
    const persisted=await readPrimarySave(page)
    if(persisted.chapter3?.draft!==index%3)console.log('Draft persistence diagnostic:',await page.evaluate(() => ({ journalError:(window as Window & {journalWriteError?:string}).journalWriteError ?? 'none observed', pending:sessionStorage.getItem('the-archive-reboot:pending-save:v1') !== null })))
    expect(persisted.chapter3?.draft).toBe(index%3)
    await reloadScene(page,true)
    await button('Open Messages').first().click()
    await dismiss();await button('Open Sophie Mercer conversation').click()
    await expect(button(label!)).toHaveAttribute('aria-pressed','true')
   }
   const send=button('Send')
   if(longCheckpoint){
    // Preserve readiness checks separately from synchronous journal compression.
    await expect(send).toBeEnabled({timeout:15000})
    await send.click({timeout:45000})
   } else await send.click()
   if(scene===23&&index===1||scene===28&&index===1){
    await dismiss();await button('Go home').click();await button('Open TRACE').click()
    if(v11)await button('OPEN RECOVERED ARCHIVE').click()
    await expect(page.getByText('Recovery: '+(scene===23?'50%':'60%'))).toBeVisible()
    const traceBack=button('BACK TO TRACE')
    if(await traceBack.isVisible())await traceBack.click()
    await button('Open Documents module').click()
    await expect(page.getByText(scene===23?'Access locked':'Earlier Revision',{exact:true})).toBeVisible()
    if(scene===28){
     await page.getByText('Earlier Revision',{exact:true}).click()
     await expect(page.getByText(/earliest available version/)).toBeVisible()
    }
    await page.screenshot({path:info.outputPath('trace-'+scene+'.png')})
    await button('Go home').click();await button('Open Messages').first().click();contact=''
   }
  }
 }
 await dismiss()
 await button('Back to inbox').click()
 await button('Open Unknown Number conversation').click()
 const ending=page.getByRole('dialog',{name:'Chapter 3 complete'})
 await reveal(ending)
 await page.screenshot({path:info.outputPath('chapter3-ending.png')})
 expect((await readPrimarySave(page)).deliveredEvents).toContain('TA-CH04-ELIGIBLE')
 await reloadScene(page,true)
 await button('Chapter 3 complete · View ending').click()
 await expect(ending).toContainText('The Buried Truth')
}
