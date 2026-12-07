import { expect, test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame, type GameSave } from '../../src/game/types'
import { recoveryMove, startRecoveryMission } from '../../src/game/recoveryPuzzle'
import { readPrimarySave, seedScene } from './scene01-helper'

test.use({reducedMotion:'reduce',viewport:{width:390,height:844}})
for(const level of [3,4]){
 test('V11 Chapter 2 recovery block '+level+' delivers its evidence in Messages',async({page})=>{
  const target=level===3?40:45
  const evidence=level===3?'TA-S15-RECORD-FRAGMENTS':'TA-S19-RECOVERED-AUDIO'
  const save={...beginScene01({...newGame(),masterOpening:true},1000),
   traceCampaign:{flow:'v11',completed:level-1,active:{level,puzzle:startRecoveryMission(level,target,20,'special-v11')}},
   deliveredEvents:['TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED','TA-V11-RECOVERY-001','TA-V11-RECOVERY-002','TA-S13-COMPLETE',...(level===4?['TA-V11-RECOVERY-003','TA-S15-COMPLETE']:[])],
   masterScene04:{version:1,revision:'v10',opened:false,beat:10,status:'accepted',messages:[],inspected:false,complete:true,preview:false,traceInstalled:true},
   chapter2Recovery:{scene:15,campaignDialogue:true,turn:level===3?1:10,sent:Array(level===3?1:10).fill(0),history:Array(10).fill(0),lines:[],queue:[],opened:true,transferred:true,compared:true,fragments:[],recovered:level===4},
   ...(level===4?{chapter2Finale:{scene:19,sessions:{audio:{turn:2,sent:[0,0],messages:[],queue:[]}},recordOrder:[],audioAligned:[],audioSeconds:0,disclosures:{},draftEvidence:{}}}:{})
  } as GameSave
  await seedScene(page,save)
  await page.getByRole('button',{name:'Open TRACE',exact:true}).click()
  const cells=page.getByLabel('Recovery blocks',{exact:true}).getByRole('button')
  for(let i=0;i<20;i++){
   const current=await readPrimarySave(page)
   if(current.traceCampaign!.completed===level)break
   expect(current.evidence[evidence]).toBeUndefined()
   const [from,to]=recoveryMove(current.traceCampaign!.active!.puzzle.board,'special-v11')!
   await cells.nth(from).click()
   await cells.nth(to).click()
  }
  await expect(page.getByRole('progressbar',{name:'Archive recovery'})).toHaveAttribute('aria-valuenow',String(level*10))
  const after=await readPrimarySave(page)
  expect(after.evidence[evidence]).toBeDefined()
  expect(after.deliveredEvents.filter(id=>id==='TA-V11-RECOVERY-00'+level)).toHaveLength(1)
  await page.getByRole('button',{name:'RETURN TO CONVERSATION'}).click()
  await page.clock.runFor(45000)
  await expect(page.getByText(level===3?/TRACE has recovered partial messages/:/TRACE recovered part of the recording/)).toBeVisible()
 })
}
