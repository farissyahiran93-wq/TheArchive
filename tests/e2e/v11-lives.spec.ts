import { expect,test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { startRecoveryMission } from '../../src/game/recoveryPuzzle'
import { readPrimarySave,seedScene } from './scene01-helper'
test.use({reducedMotion:'reduce',viewport:{width:320,height:568}})
test('zero lives blocks retry while leaving phone navigation available',async({page})=>{
 const puzzle={...startRecoveryMission(1,30,20,'special-v11'),moves:0}
 const save={...beginScene01({...newGame(),masterOpening:true},1000),traceCampaign:{completed:0,flow:'v11',lives:{count:0,nextAt:Date.parse('2099-01-01T00:00:00Z')},active:{level:1,puzzle},failures:1,failedLevel:1},deliveredEvents:['TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED'],masterScene04:{version:1,revision:'v10',opened:false,beat:10,status:'accepted',messages:[],inspected:false,complete:true,preview:false,traceInstalled:true}} as GameSave
 await seedScene(page,save)
 await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
 await expect(page.getByText(/No lives · next in/)).toBeVisible()
 await expect(page.getByRole('button',{name:'Retry',exact:true})).toBeDisabled()
 await page.getByRole('button',{name:'Go home'}).click()
 await expect(page.getByRole('button',{name:'Open Messages',exact:true}).first()).toBeVisible()
 expect((await readPrimarySave(page)).traceCampaign!.lives!.count).toBe(0)
})
