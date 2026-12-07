import { expect,test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { recoveryMove,startRecoveryMission,swapRecoveryBlocks } from '../../src/game/recoveryPuzzle'
import { readPrimarySave,seedScene } from './scene01-helper'

test('V11 swap animates before committing one deterministic recovery move',async({page})=>{
 await page.setViewportSize({width:390,height:844})
 const puzzle=startRecoveryMission(1,30,20,'special-v11')
 const save={...beginScene01({...newGame(),masterOpening:true},1000),settings:{...newGame().settings,reduceMotion:false},traceCampaign:{completed:0,flow:'v11',active:{level:1,puzzle}},deliveredEvents:['TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED'],masterScene04:{version:1,revision:'v10',opened:false,beat:10,status:'accepted',messages:[],inspected:false,complete:true,preview:false,traceInstalled:true}} as GameSave
 await seedScene(page,save)
 await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
 const grid=page.getByLabel('Recovery blocks',{exact:true}),cells=grid.getByRole('button')
 const move=recoveryMove(puzzle.board,'special-v11')!
 const expected=swapRecoveryBlocks(puzzle,...move)
 await cells.nth(move[0]).click();await cells.nth(move[1]).click()
 await expect(grid).toHaveAttribute('aria-busy','true')
 await expect(grid).toHaveAttribute('aria-busy','false',{timeout:15000})
 const after=await readPrimarySave(page)
 expect(after.traceCampaign!.active!.puzzle).toEqual(expected)
})
