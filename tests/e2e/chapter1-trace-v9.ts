import { expect,test,type Page } from '@playwright/test'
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

export async function playTraceV9(page:Page){
 const button=(name:string|RegExp)=>page.getByRole('button',{name,exact:typeof name==='string'})
 const unknown=page.getByRole('region',{name:'Unknown conversation'})
 const options=unknown.locator('.scene01-options .opening-choice')
 const dismiss=async()=>{for(let i=0;i<8&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
 const reveal=async(target:ReturnType<Page['locator']>)=>{
  for(let i=0;i<35&&!await target.isVisible();i++)await page.clock.fastForward(6000)
  await expect(target).toBeVisible()
 }
 const reply=async(i=0)=>{await reveal(options.nth(i));await dismiss();await options.nth(i).click();await unknown.getByRole('button',{name:'Send',exact:true}).click()}
 const home=async()=>{await dismiss();await button('Go home').click()}
 const chat=async()=>{await home();await button('Open Messages').first().click();await dismiss();await button('Open Unknown conversation').click()}
 const trace=async()=>{await home();await button('Open TRACE').click()}
 for(let i=0;i<5;i++)await reply(i===4?1:0)
 await reveal(button(/I've thought about it/))
 await dismiss()
 await button(/I've thought about it/).click()
 await reveal(button('INSTALL TRACE'))
 await button('INSTALL TRACE').click()
 await page.screenshot({path:test.info().outputPath('trace-installation.png')})
 await page.clock.fastForward(14000);await button('CONTINUE').click()
 await trace()
 await playMission(page,1)
 await playMission(page,2)
 await page.screenshot({path:test.info().outputPath('recovery-10.png')})
 await chat()
 await reveal(unknown.getByText(/We’ve got our first readable records/))
 await page.screenshot({path:test.info().outputPath('recovered-data-chat.png')})
 await reply();await reply()
 await page.clock.runFor(60000)
 await trace();await playMission(page,3);await playMission(page,4)
 await page.screenshot({path:test.info().outputPath('recovery-20.png')})
 await chat()
 await reveal(unknown.getByText(/An entire hour/))
 await page.screenshot({path:test.info().outputPath('missing-hour-chat.png')})
 await reply()
 await page.clock.runFor(60000)
 await dismiss()
}
