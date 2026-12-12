import { playV11Mission } from './v11-recovery-playthrough'
import { playMission } from './chapter1-trace-v9'
import { readPrimarySave } from './scene01-helper'
import { expect, test, type Page } from '@playwright/test'

export async function playChapter2(page:Page,branch:0|2=2,{fromScene14=false,interrupt=false,v9=false,automatic=false,v11=false,capture=undefined as undefined | (()=>Promise<void>)}={}){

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
      await button('Send').click()
      sent++
      await page.clock.fastForward(15_000)
    }
  }
  if(!fromScene14){
    await chat('Open Sophie conversation')
    await reply(10)
    await chat('Open Same Old Chaos group conversation')
    await reply(10)
    await chat('Open Lucas private photo conversation')
    await reply(1)
  if(!v9){
    await reveal(button('Open Lucas and Daniel’s chat capture'))
    await button('Open Lucas and Daniel’s chat capture').click()
    await button('Close capture').click()
  }
    await reply(9)
  }
  await chat('Open Unknown conversation')
  await reply(1)
  if(v9){
    await reply(2)
    await reveal(page.getByText(/I compared the two copies/))
    await page.screenshot({path:test.info().outputPath('document-comparison-chat.png')})
    await reply(8)
    await traceHome()
    if(v11)await playV11Mission(page,3)
    else if(!automatic){await playMission(page,5);await playMission(page,6)}
    await page.screenshot({path:test.info().outputPath('recovery-30.png')})
  }
  if(!v9){
  await reveal(button('Open attachment'))
  await button('Open attachment').click()
  if(interrupt){
    await reload()
    await chat('Open Unknown conversation')
  }
  await button('Transfer to TRACE').click()
  await reply(2)
  await traceHome()
  for(const name of ['Contact 006','No matching player entry','Contact 008']){
    await reveal(button(name))
    await button(name).click()
    if(interrupt&&name==='Contact 006'){
      await reload()
      await traceHome()
      await expect(button(name)).toHaveAttribute('aria-pressed','true')
    }
  }
  await expect(button('Record discrepancy')).toBeEnabled()
  await button('Record discrepancy').click()
  await chat('Open Unknown conversation')
  await reply(8)
  await traceHome()
  for(const name of ['I checked','the correct one','affected entry unresolved']){
    await reveal(button(name))
    await button(name).click()
  }
  await button('Start reconstruction').click()
  if(interrupt){
    await reload()
    await traceHome()
  }
  await page.clock.fastForward(10_000)
  }
  if(v11)await expect(page.getByRole('progressbar',{name:'Archive recovery'})).toHaveAttribute('aria-valuenow','30')
  else await expect(page.getByText('Recovery: 30%')).toBeVisible()
  await chat('Open Unknown conversation')
  await reply(9)
  for(const [name,count] of [
    ['Open noah private conversation',3],['Open Maya Scene 8 conversation',4],['Open ana private conversation',3],
  ] as const){
    await chat(name)
    if(interrupt&&name==='Open noah private conversation'){
      await reply(1)
      await reload()
      await chat(name)
      await reply(count-1)
    }else await reply(count)
  }
  await chat('Open eli private conversation')
  await reply(4)
  if(!v9){
  await traceHome()
  for(const name of [/Verification complete/,/Entry modification/,/Updated export created/,/^Contact 007/]){
    await reveal(button(name))
    await button(name).click()
    if(interrupt&&String(name).includes('Verification')){
      await reload()
      await traceHome()
      await expect(button(name)).toBeDisabled()
    }
  }
  await chat('Open eli private conversation')
  }
  await reply(6)
  await chat('Open Maya Scene 8 conversation')
  await reply(1)
  await reveal(button('Send introduction request'))
  await button('Send introduction request').click()
  const shareDiscrepancy=async()=>{
    const disclosure=page.locator('details').filter({has:page.getByText('Share evidence',{exact:true})})
    await reveal(disclosure.locator('summary'))
    await disclosure.locator('summary').click()
    await disclosure.getByRole('checkbox',{name:/starred entry appears/}).check()
    await button('Send selected evidence').click()
  }
  await chat('Open nora private conversation')
  await reply(3)
  if(branch===0)await shareDiscrepancy()
  await reply(6)
  await chat('Open Unknown conversation')
  await reply(2)
  await traceHome()
  if(v9){
    if(v11)await playV11Mission(page,4)
    else if(!automatic){await playMission(page,7);await playMission(page,8)}
    await page.screenshot({path:test.info().outputPath('recovery-40.png')})
  }
  if(!v9){
  await button('Open Audio module').click()
  for(const label of [/Opening static/,/Second voice and damaged/,/End marker/]){
    await reveal(button(label))
    await button(label).click()
  }
  await button('Reconstruct audio fragment').click()
  await page.clock.fastForward(10_000)
  await expect(page.getByText('Recovery: 40%')).toBeVisible()
  await page.getByText('Full transcript',{exact:true}).click()
  }
  await chat('Open Unknown conversation')
  if(v9){
    const recovered=page.getByText('Recovered Audio 003',{exact:true})
    await reveal(recovered)
    await recovered.scrollIntoViewIfNeeded()
    await page.screenshot({path:test.info().outputPath('recovered-audio-chat.png')})
  }
  await reply(8)
  if(capture){await capture();return}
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
  expect(sent).toBe(fromScene14?70:100)
}

