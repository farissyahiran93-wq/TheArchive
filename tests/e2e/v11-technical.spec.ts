import { expect,test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { startRecoveryMission,recoveryMove } from '../../src/game/recoveryPuzzle'
import { readPrimarySave,seedScene } from './scene01-helper'

test.use({reducedMotion:'reduce',viewport:{width:390,height:844}})
test('V11 technical restart restores a playable board without a failure or clue',async({page})=>{
 const puzzle={...startRecoveryMission(1,30,20,'special-v11'),technicalRecovery:true as const}
 const save={...beginScene01({...newGame(),masterOpening:true},1000),traceCampaign:{completed:0,flow:'v11',active:{level:1,puzzle}},
  deliveredEvents:['TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED'],
  masterScene04:{version:1,revision:'v10',opened:false,beat:10,status:'accepted',messages:[],inspected:false,complete:true,preview:false,traceInstalled:true}} as GameSave
 await seedScene(page,save)
 await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
 await expect(page.getByRole('alert')).toContainText('Restart without a penalty')
 await page.getByRole('button',{name:'Restart level safely'}).click()
 await expect(page.getByRole('alert')).toHaveCount(0)
 const after=await readPrimarySave(page)
 expect(after.traceCampaign?.active?.puzzle.technicalRecovery).toBeUndefined()
 expect(after.traceCampaign?.failures).toBeUndefined()
 expect(after.traceCampaign?.completed).toBe(0)
 expect(after.deliveredEvents).not.toContain('TA-V11-RECOVERY-001')
 expect(after.evidence['TA-PH-MESSAGE-JUNE-01']).toBeUndefined()
 const move=recoveryMove(after.traceCampaign!.active!.puzzle.board,'special-v11')!
 expect(move).toBeDefined()
 const grid=page.getByLabel('Recovery blocks',{exact:true})
 const cells=grid.getByRole('button')
 await cells.nth(move[0]).click();await cells.nth(move[1]).click()
 await expect(page.getByText(/Moves remaining 19/)).toBeVisible()
})
