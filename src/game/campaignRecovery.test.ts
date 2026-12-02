import { expect,it } from 'vitest'
import { campaignRecoveryAction, migrateCampaignRecovery, recoveryLevels, validateCampaignRecovery } from './campaignRecovery'
import { recoveryMove } from './recoveryPuzzle'
import { newGame,type GameSave } from './types'

const installed=()=>({...newGame(),traceCampaign:{completed:0},masterScene04:{traceInstalled:true}} as GameSave)

it('plays every mission with actual swaps and rejects future levels',()=>{
 let save=installed()
 expect(campaignRecoveryAction(save,{type:'open',level:2})).toBe(save)
 for(const [index] of recoveryLevels.entries()){
  const level=index+1
  if(level===3)save={...save,masterScene05:{complete:true}} as GameSave
  if(level===5)save={...save,chapter2Recovery:{scene:15,turn:1}} as GameSave
  if(level===7)save={...save,chapter2Finale:{sessions:{audio:{turn:2}}}} as GameSave
  save=campaignRecoveryAction(save,{type:'open',level})
  expect(campaignRecoveryAction(save,{type:'test-win'})).toBe(save)
  for(let move=0;move<26 && save.traceCampaign!.completed<level;move++){
   const active=save.traceCampaign!.active!
   const [from,to]=recoveryMove(active.puzzle.board)!
   save=campaignRecoveryAction(save,{type:'swap',from,to})
   if(move===0){save=JSON.parse(JSON.stringify(save));validateCampaignRecovery(save.traceCampaign)}
  }
  expect(save.traceCampaign!.completed).toBe(level)
  expect(campaignRecoveryAction(save,{type:'swap',from:0,to:1})).toBe(save)
 }
 save=campaignRecoveryAction(save,{type:'open',level:1})
 while(save.traceCampaign!.active!.puzzle.recovered<30){
  const [from,to]=recoveryMove(save.traceCampaign!.active!.puzzle.board)!
  save=campaignRecoveryAction(save,{type:'swap',from,to})
 }
 expect(save.traceCampaign!.completed).toBe(8)
})

it.each([0,4,6,8])('credits only available historical recovery at %i missions',completed=>{
 const save={...installed(),traceCampaign:undefined,prologue:{scene01:{openingV8:true}},storyDate:{start:'2026-12-01',timeZone:'Asia/Kuala_Lumpur'},
  ...(completed>=4?{masterScene05:{recovered:true}}:{}),...(completed>=6?{chapter2Recovery:{recovered:true}}:{}),
  ...(completed===8?{chapter2Finale:{audioRead:false}}:{})} as GameSave
 const migrated=migrateCampaignRecovery(save)
 expect(migrated.traceCampaign?.completed).toBe(completed)
 expect(migrated.storyDate).toBe(save.storyDate)
 expect(migrated.deliveredEvents).toBe(save.deliveredEvents)
 expect(migrateCampaignRecovery(migrated)).toBe(migrated)
})

it('keeps prior credit when a mission runs out of moves and starts free or assisted retries',()=>{
 let save:GameSave={...installed(),traceCampaign:{completed:1}}
 save=campaignRecoveryAction(save,{type:'open',level:2})
 for(let attempt=0;attempt<2;attempt++){
  const active=save.traceCampaign!.active!
  save={...save,traceCampaign:{...save.traceCampaign!,active:{...active,puzzle:{...active.puzzle,moves:1}}}}
  const [from,to]=recoveryMove(active.puzzle.board)!
  save=campaignRecoveryAction(save,{type:'swap',from,to})
  expect(save.traceCampaign!.completed).toBe(1)
  expect(save.traceCampaign!.active?.puzzle.moves).toBe(0)
  save=campaignRecoveryAction(save,{type:attempt===0?'retry':'assist',level:2})
  expect(save.traceCampaign!.active?.puzzle.moves).toBe(attempt===0?20:26)
 }
})
