import { expect,it } from 'vitest'
import { beginScene01 } from './scene01'
import { newGame,type GameSave } from './types'
import { masterScene04Action,masterScene04Dialogue } from './masterScene04'
import { advanceMasterContinuations } from './masterContinuations'
import { campaignRecoveryAction } from './campaignRecovery'
import { normalizeSave } from './engine'
import { recoveryMove } from './recoveryPuzzle'
import { masterScene05Action } from './masterScene05'
import { masterScene06Action } from './masterScene06'

const reload=(s:GameSave)=>normalizeSave(JSON.parse(JSON.stringify(s)))
it.each([0,1,2])('gates V11 clue until actual mission completion on choice %i',choice=>{
 let s:GameSave={...beginScene01({...newGame(),masterOpening:true},100),traceCampaign:{completed:0,flow:'v11'},
  masterScene04:{version:1,revision:'v10',opened:true,beat:0,status:'conversation',messages:[],inspected:false,complete:false,preview:false}}
 for(const [i,beat] of masterScene04Dialogue('v10','v11').entries()){
  const start=s.masterScene04!.messages.length
  s=masterScene04Action(masterScene04Action(s,{type:'draft',index:choice}),{type:'send'},1000+i*100000)
  while(s.masterScene04?.pending)s=masterScene04Action(s,{type:'tick'},s.masterScene04.pending.dueAt)
  const sent=s.masterScene04!.messages.slice(start)
  expect(sent.slice(0,1+beat.replies[choice].length).map(message=>message.text)).toEqual([beat.choices[choice],...beat.replies[choice]])
 }
 expect(s.masterScene04?.traceInstalled).toBe(true)
 s=advanceMasterContinuations(reload(s),2000000)
 expect(s.traceCampaign?.completed).toBe(0)
 expect(s.masterScene05).toBeUndefined()
 expect(s.evidence['TA-PH-MESSAGE-JUNE-01']).toBeUndefined()
 s=campaignRecoveryAction(s,{type:'open',level:1})
 expect(s.traceCampaign?.active?.puzzle.rules).toBe('special-v11')
 const initial=s
 expect(campaignRecoveryAction(s,{type:'test-win'})).toBe(s)
 for(let i=0;i<20&&s.traceCampaign!.completed<1;i++){
  const puzzle=s.traceCampaign!.active!.puzzle
  const move=recoveryMove(puzzle.board,'special-v11')!
  s=reload(campaignRecoveryAction(s,{type:'swap',from:move[0],to:move[1]},false,3000000+i))
  if(i===0){expect(s.masterScene05).toBeUndefined();expect(s.deliveredEvents).not.toContain('TA-V11-RECOVERY-001')}
 }
 expect(s.traceCampaign?.completed).toBe(1)
 expect(s.deliveredEvents.filter(id=>id==='TA-V11-RECOVERY-001')).toHaveLength(1)
 expect(s.evidence['TA-PH-MESSAGE-JUNE-01']).toBeDefined()
 s=advanceMasterContinuations(reload(s),4000000)
 expect(s.masterScene05?.pending).toBeDefined()
 while(s.masterScene05?.pending)s=masterScene05Action(reload(s),{type:'tick'},s.masterScene05.pending.dueAt)
 s=masterScene05Action(s,{type:'tick'},5000000)
 while(s.masterScene05?.pending)s=masterScene05Action(reload(s),{type:'tick'},s.masterScene05.pending.dueAt)
 expect(s.masterScene05?.recovered).toBe(true)
 expect(s.masterScene05?.messages.some(m=>m.text.includes('June Ellis said'))).toBe(true)
 expect(s.deliveredEvents.filter(id=>id==='TA-V11-RECOVERY-001')).toHaveLength(1)
 expect(initial.deliveredEvents).not.toContain('TA-V11-RECOVERY-001')
})
it('gives an authorized bypass the same receipt and evidence',()=>{
 let s={...beginScene01({...newGame(),masterOpening:true},100),traceCampaign:{completed:0,flow:'v11'},masterScene04:{version:1,revision:'v10',opened:false,beat:10,status:'accepted',messages:[],inspected:false,complete:true,preview:false,traceInstalled:true}} as GameSave
 s=campaignRecoveryAction(s,{type:'open',level:1})
 s=campaignRecoveryAction(s,{type:'test-win'},true,1234)
 expect(s.deliveredEvents).toContain('TA-V11-RECOVERY-001')
 expect(s.evidence['TA-PH-MESSAGE-JUNE-01']?.collectedAt).toBe(1234)
})

it('does not grant a clue on failure and does not duplicate the reward on replay',()=>{
 let s={...beginScene01({...newGame(),masterOpening:true},100),traceCampaign:{completed:0,flow:'v11'},masterScene04:{version:1,revision:'v10',opened:false,beat:10,status:'accepted',messages:[],inspected:false,complete:true,preview:false,traceInstalled:true}} as GameSave
 s=campaignRecoveryAction(s,{type:'open',level:1})
 const active=s.traceCampaign!.active!
 s={...s,traceCampaign:{...s.traceCampaign!,active:{...active,puzzle:{...active.puzzle,moves:1}}}}
 const move=recoveryMove(s.traceCampaign!.active!.puzzle.board,'special-v11')!
 s=campaignRecoveryAction(s,{type:'swap',from:move[0],to:move[1]})
 expect(s.traceCampaign?.active?.puzzle.moves).toBe(0)
 expect(s.traceCampaign?.completed).toBe(0)
 expect(s.deliveredEvents).not.toContain('TA-V11-RECOVERY-001')
 expect(s.evidence['TA-PH-MESSAGE-JUNE-01']).toBeUndefined()
 s=campaignRecoveryAction(reload(s),{type:'retry',level:1})
 s=campaignRecoveryAction(s,{type:'test-win'},true,1234)
 const evidence=s.evidence['TA-PH-MESSAGE-JUNE-01']
 s=campaignRecoveryAction(s,{type:'open',level:1})
 s=campaignRecoveryAction(s,{type:'test-win'},true,5678)
 expect(s.deliveredEvents.filter(id=>id==='TA-V11-RECOVERY-001')).toHaveLength(1)
 expect(s.evidence['TA-PH-MESSAGE-JUNE-01']).toEqual(evidence)
 expect(s.traceCampaign?.completed).toBe(1)
})

it('gates the missing-hour conversation on the second V11 mission',()=>{
 let s={...beginScene01({...newGame(),masterOpening:true},100),traceCampaign:{completed:1,flow:'v11'},
  deliveredEvents:['TA-V11-RECOVERY-001','TA-S05-FINDINGS-SENT'],
  masterScene04:{version:1,revision:'v10',opened:false,beat:10,status:'accepted',messages:[],inspected:false,complete:true,preview:false,traceInstalled:true},
  masterScene05:{version:1,campaignV9:true,campaignV10:true,packageStatus:'installed',beat:10,messages:[],inspected:false,risksRead:false,opened:true,selected:true,recovered:true,read:[],saved:[],complete:true}} as GameSave
 s=masterScene06Action(s,{type:'start'},1000)
 expect(s.masterScene06?.recovered).toBe(false)
 expect(masterScene06Action(s,{type:'tick'},2000).masterScene06?.recovered).toBe(false)
 s=campaignRecoveryAction(s,{type:'open',level:2})
 s=campaignRecoveryAction(s,{type:'test-win'},true,3000)
 expect(s.deliveredEvents).toContain('TA-V11-RECOVERY-002')
 s=masterScene06Action(s,{type:'tick'},4000)
 expect(s.masterScene06?.recovered).toBe(true)
 expect(s.masterScene06?.pending?.id).toBe('TA-S06-V9-RECOVERED')
})
