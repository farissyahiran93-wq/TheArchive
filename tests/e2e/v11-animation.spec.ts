import { expect,test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { recoveryMove,startRecoveryMission,swapRecoveryBlocks } from '../../src/game/recoveryPuzzle'
import { readPrimarySave,seedScene } from './scene01-helper'

for(const interrupt of [false,true]) test(interrupt
 ? 'V11 leaving during a swap preserves the committed board and booster inventory'
 : 'V11 swap animates before committing one deterministic recovery move',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 const puzzle=startRecoveryMission(1,30,20,'special-v11')
 const save={...beginScene01({...newGame(),masterOpening:true},1000),settings:{...newGame().settings,reduceMotion:false},traceCampaign:{completed:0,flow:'v11',active:{level:1,puzzle}},deliveredEvents:['TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED'],masterScene04:{version:1,revision:'v10',opened:false,beat:10,status:'accepted',messages:[],inspected:false,complete:true,preview:false,traceInstalled:true}} as GameSave
 await page.addInitScript(() => {
  const animate=Element.prototype.animate
  Element.prototype.animate=function(...args:Parameters<typeof animate>){
   const animation=animate.apply(this,args)
   if(this.classList.contains('trace-puzzle-block')&&args[1]&&typeof args[1]==='object'&&args[1].easing==='ease-in-out')
    animation.pause()
   return animation
  }
 })
 await seedScene(page,save)
 await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
 const grid=page.getByLabel('Recovery blocks',{exact:true}),cells=grid.getByRole('button')
 const move=recoveryMove(puzzle.board,'special-v11')!
 const expected=swapRecoveryBlocks(puzzle,...move)
 await cells.nth(move[0]).click();await cells.nth(move[1]).click()
 await expect(grid).toHaveAttribute('aria-busy','true')
 const shuffle=page.locator('.v11-boosters button').filter({hasText:'Shuffle'})
 await expect(shuffle).toBeDisabled()
 if(interrupt){
  await page.getByRole('button',{name:'Pause recovery'}).click()
  await page.clock.runFor(1500)
  const paused=await readPrimarySave(page)
  expect(paused.traceCampaign?.active?.puzzle).toEqual(puzzle)
  expect(paused.traceCampaign?.boosters).toBeUndefined()
  await page.getByRole('button',{name:'RESUME RECOVERY · Level 1'}).click()
  await expect(shuffle).toBeEnabled()
  await cells.nth(move[0]).click();await cells.nth(move[1]).click()
 }
 await grid.evaluate(element=>element.getAnimations({subtree:true}).forEach(animation=>animation.play()))
 await expect(grid).toHaveAttribute('aria-busy','false',{timeout:15000})
 const after=await readPrimarySave(page)
 expect(after.traceCampaign!.active!.puzzle).toEqual(expected)
})
