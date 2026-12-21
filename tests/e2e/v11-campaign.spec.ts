import { expect,test } from '@playwright/test'
import { playV8Opening } from './chapter1-v8-opening'
import { readPrimarySave } from './scene01-helper'
import { recoveryMove } from '../../src/game/recoveryPuzzle'

test.use({reducedMotion:'reduce',viewport:{width:390,height:844}})
test('V11 historical opening gates the first archive fragment on a real recovery mission',{tag:'@trace-history'},async({page})=>{
 test.setTimeout(480000)
 await playV8Opening(page)
 const dismiss=async()=>{const notice=page.getByRole('button',{name:'Dismiss notification'});while(await notice.isVisible())await notice.click()}
 for(let i=0;i<10;i++){
  await page.locator('.scene01-options .opening-choice').first().click()
  await page.getByRole('button',{name:'Send',exact:true}).click()
  await page.clock.runFor(210000)
 }
 await expect(page.getByLabel('TRACE access')).toBeVisible()
 let save=await readPrimarySave(page)
 expect(save.traceCampaign?.flow).toBe('v11')
 await expect(page.getByRole('button',{name:'Complete level · playtest'})).toHaveCount(0)
 expect(save.traceCampaign?.completed).toBe(0)
 expect(save.masterScene05).toBeUndefined()
 expect(save.deliveredEvents).not.toContain('TA-V11-RECOVERY-001')
 await page.getByRole('button',{name:'OPEN TRACE',exact:true}).click()
 await expect(page.getByLabel('TRACE Archive Recovery Terminal')).toBeVisible()
 await expect(page.getByRole('progressbar',{name:'Archive recovery',exact:true})).toHaveAttribute('aria-valuenow','0')
 await page.getByRole('button',{name:'START RECOVERY · Level 1'}).click()
 const grid=page.getByLabel('Recovery blocks')
 const block=(cell:number)=>grid.getByRole('button',{name:new RegExp('row '+(Math.floor(cell/6)+1)+', column '+(cell%6+1)+'$')})
 for(let i=0;i<20;i++){
  save=await readPrimarySave(page)
  if(save.traceCampaign!.completed)break
  const puzzle=save.traceCampaign!.active!.puzzle
  const move=recoveryMove(puzzle.board,'special-v11')!
  await block(move[0]).click();await block(move[1]).click()
 }
 await expect(page.getByText('RECOVERY SUCCESSFUL')).toBeVisible()
 await expect(page.getByRole('progressbar',{name:'Archive recovery',exact:true})).toHaveAttribute('aria-valuenow','10')
 save=await readPrimarySave(page)
 expect(save.deliveredEvents.filter(id=>id==='TA-V11-RECOVERY-001')).toHaveLength(1)
 expect(save.evidence['TA-PH-MESSAGE-JUNE-01']).toBeDefined()
 await dismiss()
 await page.getByRole('button',{name:'RETURN TO CONVERSATION'}).click()
 await page.clock.runFor(210000)
 await expect(page.getByLabel('Recovered archive fragment')).toBeVisible()
 await expect(page.getByText('June Ellis said the old records might be worth another look.',{exact:false})).toBeVisible()
 await expect(page.getByRole('button',{name:'Send',exact:true})).toBeVisible()
 await dismiss()
 await page.getByRole('button',{name:'Go home'}).click()
 await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
 await page.getByRole('button',{name:'OPEN RECOVERED ARCHIVE'}).click()
 await expect(page.getByLabel('TRACE Digital Evidence Analyzer')).toBeVisible()
 await expect(page.getByText('Recovery: 10%',{exact:true})).toBeVisible()
 await expect(page.getByRole('button',{name:'Level 1',exact:true})).toHaveCount(0)
 await page.getByRole('button',{name:'Open Messages module'}).click()
 await page.getByRole('button',{name:/June Thread/}).click()
 await expect(page.getByText(/June Ellis said the old records might be worth another look/)).toBeVisible()
 await page.getByRole('button',{name:'BACK TO TRACE'}).click()
 await page.getByRole('button',{name:'BACK TO TRACE'}).click()
 await page.getByRole('button',{name:'BACK TO RECOVERY'}).click()
 await expect(page.getByLabel('TRACE Archive Recovery Terminal')).toBeVisible()
})
