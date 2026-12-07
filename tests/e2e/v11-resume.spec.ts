import { expect,test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { startRecoveryMission,recoveryMove } from '../../src/game/recoveryPuzzle'
import { readPrimarySave,seedScene } from './scene01-helper'

test.use({reducedMotion:'reduce',viewport:{width:390,height:844}})
test('V11 recovery persists a played move and resumes it after reload',async({page})=>{
 const puzzle=startRecoveryMission(1,30,20,'special-v11')
 const save={...beginScene01({...newGame(),masterOpening:true},1000),traceCampaign:{completed:0,flow:'v11',active:{level:1,puzzle}},
  deliveredEvents:['TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED'],
  masterScene04:{version:1,revision:'v10',opened:false,beat:10,status:'accepted',messages:[],inspected:false,complete:true,preview:false,traceInstalled:true}} as GameSave
 await seedScene(page,save)
 await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
 const grid=page.getByLabel('Recovery blocks',{exact:true}),cells=grid.getByRole('button')
 const move=recoveryMove(puzzle.board,'special-v11')!
 await cells.nth(move[0]).click();await cells.nth(move[1]).click()
 await expect(page.getByText(/Moves remaining 19/)).toBeVisible()
 const before=(await readPrimarySave(page)).traceCampaign!.active!.puzzle
 await page.reload()
 await page.getByRole('button',{name:'Unlock phone',exact:true}).click()
 await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
 await expect(page.getByText(/Moves remaining 19/)).toBeVisible()
 const after=await readPrimarySave(page)
 expect(after.traceCampaign!.active!.puzzle).toEqual(before)
 expect(after.deliveredEvents).not.toContain('TA-V11-RECOVERY-001')
})
