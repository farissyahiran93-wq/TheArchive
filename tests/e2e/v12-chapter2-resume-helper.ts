import { readPrimarySave } from './scene01-helper'
import { expect, test, type Page } from '@playwright/test'

export async function playChapter2(page:Page,branch:0|2=2,{interrupt=false,v9=false,automatic=false,v11=false}={}){

  const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:typeof name==='string'})
  const reveal=async(target:ReturnType<typeof button>)=>{
    for(let i=0;i<36;i++){
      if(await target.isVisible()&&await target.isEnabled())return
      await page.clock.fastForward(15_000)
    }
    await expect(target).toBeVisible()
  }
  const dismiss=async()=>{
    const control=button('Dismiss notification')
    for(let i=0;i<8&&await control.isVisible();i++)await control.click()
  }
  const app=async(name:string)=>{
    if(await button('Go home').isVisible())await button('Go home').click()
    await dismiss()
    await button(name).first().click()
  }
  const traceHome=async()=>{
    await app('Open TRACE')
    const back=page.getByRole('button',{name:/^(BACK TO TRACE|RETURN TO TIMELINE)$/})
    for(let i=0;i<4&&await back.isVisible();i++)await back.click()
  }
  const chat=async(name:string)=>{
    await app('Open Messages')
    const row=button(automatic&&name==='Open Unknown conversation'?'Open Cipher conversation':name)
    await reveal(row)
    await dismiss()
    await row.click()
  }
  const reload=async()=>{
    await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
    await page.reload()
    const unlock=button('Unlock phone')
    const continueGame=button(/^CONTINUE GAME/)
    await expect(unlock.or(continueGame)).toBeVisible()
    if(await continueGame.isVisible())await continueGame.click()
    if(await unlock.isVisible())await unlock.click()
  }
  let sent=0
  const reply=async(count:number)=>{
    for(let i=0;i<count;i++){
      const choice=page.locator('.opening-v4-composer .scene01-options .opening-choice').nth(branch)
      await reveal(choice)
      await choice.click()
      const send=button('Send')
      await expect(send).toBeEnabled({timeout:15000})
      await send.click({timeout:45000}) // multi-MB journal compression after input
      sent++
      await page.clock.fastForward(15_000)
    }
  }
  const shareDiscrepancy=async()=>{
    const disclosure=page.locator('details').filter({has:page.getByText('Share evidence',{exact:true})})
    await reveal(disclosure.locator('summary'))
    await disclosure.locator('summary').click()
    await disclosure.getByRole('checkbox',{name:/starred entry appears/}).check()
    await button('Send selected evidence').click()
  }
  await chat('Open Same Old Chaos group conversation')
  await expect(page.getByLabel('Group participants')).not.toContainText('Lucas')
  await reply(2)
  if(branch===0)await shareDiscrepancy()
  await reply(3)
  await chat('Open Unknown conversation')
  if(interrupt){
    await reply(1)
    await reload()
    await chat('Open Unknown conversation')
    await reply(4)
  }else await reply(5)
  await traceHome()
  if(!v9){
  await reveal(button('Open revision reference'))
  await button('Open revision reference').click()
  }
  if(v11)await button('OPEN RECOVERED ARCHIVE').click()
  const ending=page.getByRole('dialog',{name:'Chapter 2 complete'})
  if(v9)await reveal(ending)
  await expect(ending).toBeVisible()
  if(v9){
    await page.screenshot({path:test.info().outputPath('chapter2-completion.png')})
    await ending.getByRole('button',{name:'Return to phone'}).click()
    try { await expect(ending).not.toBeVisible({timeout:30_000}) }
    catch (error) {
      console.log('Ending save diagnostic:',await page.evaluate(() => ({journalError:(window as Window & {journalWriteError?:string}).journalWriteError ?? 'none observed', pending:sessionStorage.getItem('the-archive-reboot:pending-save:v1') !== null})))
      throw error
    }
    await expect(page.getByRole('button',{name:'Open TRACE',exact:true})).toBeVisible()
    await reload()
    const save=await readPrimarySave(page)
    expect(save.traceCampaign?.completed).toBe(v11?4:8)
    expect(save.deliveredEvents).toContain('TA-CH03-ELIGIBLE')
    expect(save.unlockedEpisodes).toContain('chapter3')
    expect(save.chapter2Finale?.revision).toBe(true)
  }
  expect(sent).toBe(10)
}


