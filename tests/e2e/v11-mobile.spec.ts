import { expect,test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { seedScene } from './scene01-helper'

test.use({reducedMotion:'reduce'})
for(const [width,height] of [[320,568],[360,800],[390,844],[412,915],[430,932]]){
 test(`V11 campaign board remains accessible at ${width}x${height}`,async({page})=>{
  await page.setViewportSize({width,height})
  const save={...beginScene01({...newGame(),masterOpening:true},1000),traceCampaign:{completed:0,flow:'v11'},
   deliveredEvents:['TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED'],
   masterScene04:{version:1,revision:'v10',opened:false,beat:10,status:'accepted',messages:[],inspected:false,complete:true,preview:false,traceInstalled:true}} as GameSave
  await seedScene(page,save,{pauseClock:true})
  await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
  await expect(page.getByLabel('TRACE Archive Recovery Terminal')).toBeVisible()
  await page.getByRole('button',{name:'START RECOVERY · Level 1'}).click()
  const grid=page.getByLabel('Recovery blocks',{exact:true})
  await expect(grid.getByRole('button')).toHaveCount(36)
  await grid.scrollIntoViewIfNeeded()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  const bounds=await grid.boundingBox()
  expect(bounds).not.toBeNull()
  expect(bounds!.width).toBeLessThanOrEqual(width)
  expect(bounds!.height).toBeLessThan(height)
  await grid.getByRole('button').first().click()
  await expect(grid.getByRole('button').first()).toHaveAttribute('aria-pressed','true')
 })
}
