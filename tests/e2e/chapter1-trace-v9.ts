import { expect,test,type Page } from '@playwright/test'
import { playV11Mission } from './v11-recovery-playthrough'
import { recoveryLevels } from '../../src/game/campaignRecovery'
import { recoveryMove,startRecoveryMission,swapRecoveryBlocks } from '../../src/game/recoveryPuzzle'

export async function playMission(page:Page,level:number){
 const config=recoveryLevels[level-1]
 let restored=false
 let puzzle=startRecoveryMission(level,config.target,config.moves)
 const missions=page.getByRole('region',{name:'Campaign recovery missions'})
 await missions.getByRole('button',{name:'Level '+level,exact:true}).click()
 const grid=missions.getByLabel('Recovery blocks')
 const cells=grid.getByRole('button')
 if(level===1)await page.screenshot({path:test.info().outputPath('campaign-mission.png')})
 while(puzzle.recovered<puzzle.target&&puzzle.moves){
  const move=recoveryMove(puzzle.board)!
  await cells.nth(move[0]).click()
  await cells.nth(move[1]).click()
  puzzle=swapRecoveryBlocks(puzzle,...move)
  if(level===1&&!restored){
   restored=true
   await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
   await page.reload({waitUntil:'domcontentloaded'})
   await page.getByRole('button',{name:/CONTINUE GAME/}).click()
   const unlock=page.getByRole('button',{name:'Unlock phone',exact:true})
   if(await unlock.isVisible())await unlock.click()
   await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
   await expect(missions.getByText(new RegExp('Moves remaining '+puzzle.moves))).toBeVisible()
  }
 }
 await expect(missions.getByText('Mission complete.')).toBeVisible()
 await expect(page.getByRole('progressbar',{name:'Dashboard archive recovery'})).toHaveAttribute('aria-valuenow',String(level*5))
}

export async function playCipherRecovery(page:Page,flow:'v10'|'v11'='v10'){
 const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:typeof name==='string'})
 const unknown=page.getByRole('region',{name:/^(Unknown Sender|Cipher) conversation$/})
 const options=unknown.locator('.scene01-options .opening-choice')
 const dismiss=async()=>{for(let i=0;i<8&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
 const reveal=async(target:ReturnType<Page['locator']>)=>{
  for(let i=0;i<35&&!await target.isVisible();i++)await page.clock.fastForward(6000)
  await expect(target).toBeVisible()
 }
 const reply=async(i=0)=>{await reveal(options.nth(i));await dismiss();await options.nth(i).click();await unknown.getByRole('button',{name:'Send',exact:true}).click()}
 const home=async()=>{await dismiss();await button('Go home').click()}
 const chat=async()=>{await home();await button('Open Messages').first().click();await dismiss();await button('Open Cipher conversation').click()}
 const trace=async()=>{await home();await button('Open TRACE').click()}
 for(let i=0;i<3;i++)await reply()
 await reveal(page.getByRole('region',{name:'Cipher conversation'}))
 for(let i=3;i<10;i++)await reply(i===9&&flow==='v10'?1:0)
 if(flow==='v11'){
  await reveal(button('OPEN TRACE'))
  await dismiss();await button('OPEN TRACE').click()
  await playV11Mission(page,1,true)
  await dismiss();await button('RETURN TO CONVERSATION').click()
 }
 await reveal(unknown.getByText(/We’ve got our first readable records/))
 await page.screenshot({path:test.info().outputPath('recovered-data-chat.png')})
 for(let i=0;i<10;i++)await reply()
 await page.clock.runFor(60000)
 await trace()
 if(flow==='v11') await playV11Mission(page,2)
 else await expect(page.getByText('Recovery: 20%',{exact:true})).toBeVisible()
 await page.screenshot({path:test.info().outputPath('recovery-20.png')})
 await chat()
 await reveal(unknown.getByText(/An entire hour/))
 await page.screenshot({path:test.info().outputPath('missing-hour-chat.png')})
 for(let i=0;i<10;i++)await reply()
 await page.clock.runFor(60000)
 await dismiss()
}
