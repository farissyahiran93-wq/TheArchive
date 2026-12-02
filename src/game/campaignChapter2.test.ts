import { expect,it } from 'vitest'
import { finalActs } from '../content/chapter2FinalActs'
import { actNextDue, advanceChapter2Finale, audioId, finaleAction, finaleOptions, recordId, revisionId, type ActThread } from './chapter2Finale'
import { advanceChapter2Recovery, chapter2RecoveryAction, discrepancyId, recoveryOptions } from './chapter2Recovery'
import { campaignRecoveryAction, validateCampaignRecovery } from './campaignRecovery'
import { recoveryMove } from './recoveryPuzzle'
import { newGame,type GameSave } from './types'

it('processes campaign comparison, reconstruction, history, recording and locked revision through dialogue and puzzle wins',()=>{
 let now=10_000
 let save={...newGame(),deliveredEvents:['TA-S13-COMPLETE'],traceCampaign:{completed:4},masterScene04:{traceInstalled:true}} as GameSave
 const solve=(level:number)=>{
  save=campaignRecoveryAction(save,{type:'open',level})
  for(let i=0;i<26&&save.traceCampaign!.completed<level;i++){
   const [from,to]=recoveryMove(save.traceCampaign!.active!.puzzle.board)!
   save=campaignRecoveryAction(save,{type:'swap',from,to})
   save=JSON.parse(JSON.stringify(save));validateCampaignRecovery(save.traceCampaign)
  }
  expect(save.traceCampaign!.completed).toBe(level)
 }
 function settleRecovery(){
  for(let i=0;i<150;i++){
   now=Math.max(now,save.chapter2Recovery?.queue[0]?.dueAt??now)
   const next=advanceChapter2Recovery(save,now)
   if(next===save)return
   save=next
  }
  throw new Error('Chapter 2 recovery queue did not settle')
 }
 for(const scene of [14,15]){
  for(let turn=0;turn<10;turn++){
   settleRecovery()
   expect(save.chapter2Recovery?.scene).toBe(scene)
   if(scene===15&&turn===1){solve(5);solve(6);settleRecovery()}
   expect(recoveryOptions(save)).toHaveLength(3)
   save=chapter2RecoveryAction(chapter2RecoveryAction(save,{type:'draft',option:0},now),{type:'send'},now)
  }
  settleRecovery()
 }
 expect(save.evidence[discrepancyId]?.verified).toBe(false)
 function settleFinale(){
  for(let i=0;i<200;i++){
   const due=actNextDue(save)
   if(Number.isFinite(due))now=Math.max(now,due)
   const next=advanceChapter2Finale(save,now)
   if(next===save)return
   save=next
  }
  throw new Error('Chapter 2 finale queue did not settle')
 }
 for(const thread of ['maya','ana','noah','eli','introduction','nora','audio','group','final'] as ActThread[]){
  settleFinale()
  if(thread==='nora'){save=finaleAction(save,{type:'introduce'},now);settleFinale()}
  for(let turn=0;turn<finalActs[thread].turns.length;turn++){
   if(thread==='audio'&&turn===2){solve(7);solve(8);settleFinale()}
   expect(finaleOptions(save,thread),thread+' turn '+turn).toHaveLength(3)
   save=finaleAction(finaleAction(save,{type:'draft',thread,index:0},now),{type:'send',thread},now)
   settleFinale()
  }
 }
 expect(save.evidence[recordId]?.verified).toBe(false)
 expect(save.evidence[audioId]?.verified).toBe(false)
 expect(save.evidence[revisionId]?.verified).toBe(false)
 expect(save.deliveredEvents.filter(id=>id==='TA-CH03-ELIGIBLE')).toHaveLength(1)
 expect(save.unlockedEpisodes).toContain('chapter3')
 expect(advanceChapter2Finale(save,now)).toBe(save)
})
