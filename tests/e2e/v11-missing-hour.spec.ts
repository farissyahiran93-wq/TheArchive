import { expect, test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame, type GameSave } from '../../src/game/types'
import { recoveryMove, startRecoveryMission } from '../../src/game/recoveryPuzzle'
import { readPrimarySave, seedScene } from './scene01-helper'

test.use({reducedMotion:'reduce',viewport:{width:390,height:844}})
test('Missing Hour recovery opens the existing Cipher discussion at 20 percent',async({page})=>{
 const puzzle=startRecoveryMission(2,35,20,'special-v11')
 const save={...beginScene01({...newGame(),masterOpening:true},1000),
  traceCampaign:{flow:'v11',completed:1,active:{level:2,puzzle}},
  deliveredEvents:['TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED','TA-V11-RECOVERY-001','TA-S05-FINDINGS-SENT'],
  masterScene04:{version:1,revision:'v10',opened:false,beat:10,status:'accepted',messages:[],inspected:false,complete:true,preview:false,traceInstalled:true},
  masterScene05:{version:1,campaignV9:true,campaignV10:true,packageStatus:'installed',beat:10,messages:[],inspected:false,risksRead:false,opened:true,selected:true,recovered:true,read:[],saved:[],complete:true}
 } as GameSave
 await seedScene(page,save)
 await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
 const cells=page.getByLabel('Recovery blocks',{exact:true}).getByRole('button')
 for(let i=0;i<20;i++){
  const current=await readPrimarySave(page)
  if(current.traceCampaign!.completed===2)break
  expect(current.masterScene06?.recovered).toBe(false)
  const [from,to]=recoveryMove(current.traceCampaign!.active!.puzzle.board,'special-v11')!
  await cells.nth(from).click()
  await cells.nth(to).click()
 }
 await expect(page.getByRole('progressbar',{name:'Archive recovery'})).toHaveAttribute('aria-valuenow','20')
 const after=await readPrimarySave(page)
 expect(after.deliveredEvents.filter(id=>id==='TA-V11-RECOVERY-002')).toHaveLength(1)
 expect(after.masterScene06?.recovered).toBe(true)
 await page.getByRole('button',{name:'RETURN TO CONVERSATION'}).click()
 await page.clock.runFor(45000)
 await expect(page.getByText(/file access logged at 19:00/)).toBeVisible()
})
