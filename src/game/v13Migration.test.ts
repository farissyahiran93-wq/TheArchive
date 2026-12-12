import { describe, expect, it } from 'vitest'
import { beginScene01 } from './scene01'
import { newGame, type GameSave } from './types'
import { normalizeSave } from './engine'
import { selectMasterCaseFile } from './masterCaseFile'
import { masterScene04Action } from './masterScene04'
import { masterScene05Action } from './masterScene05'
import { masterScene06Action } from './masterScene06'
import { advanceMasterContinuations } from './masterContinuations'
import { migrateV13BeforeCipher } from './v13Migration'

function before():GameSave {return beginScene01({...newGame(),masterOpening:true,chapter1Edition:'ch01-v2-10'},1000)}
const line={id:'TA-S04-FIRST',sender:'unknown' as const,text:'A previously delivered message.',at:1200}
const oldFour={version:1 as const,revision:'v10' as const,opened:true,beat:1,draft:2,messages:[line],status:'conversation' as const,inspected:false,complete:false,preview:false}
const reload=(s:GameSave)=>normalizeSave(JSON.parse(JSON.stringify(s)))

describe('V13 historical migration',()=>{
 it('selects V13 before Cipher exactly once and preserves current campaign',()=>{
  const base=before(), migrated=migrateV13BeforeCipher(base)
  expect(migrated.deliveredEvents).toContain('TA-V13-CAMPAIGN')
  expect(migrated.prologue).toEqual(base.prologue)
  expect(migrated.relationships).toEqual(base.relationships)
  expect(migrated.evidence).toEqual(base.evidence)
  expect(migrateV13BeforeCipher(migrated)).toBe(migrated)
  const loaded=reload(migrated);expect(migrateV13BeforeCipher(loaded)).toBe(loaded)
 })
 it('preserves an active Scene 04 transcript, draft and old metadata while continuing with V13',()=>{
  const base={...before(),choices:{'TA-S04-C01':'2'},masterScene04:oldFour,deliveredEvents:['TA-S04-FIRST','TA-S04-C01-PLAYER-0']}
  let s=reload(migrateV13BeforeCipher(base))
  expect(s.masterScene04?.messages).toEqual([line])
  expect(s.v13MigrationHistory?.scene04?.draft).toBe(2)
  expect(s.v13MigrationHistory?.scene04).not.toHaveProperty('messages')
  expect(s.masterScene04?.complete).toBe(false)
  expect(migrateV13BeforeCipher(s)).toBe(s)
  s=masterScene04Action(s,{type:'tick'},s.masterScene04!.pending!.dueAt)
  s=masterScene04Action(s,{type:'draft',index:0})
  s=masterScene04Action(s,{type:'send'},2000)
  expect(s.masterScene04?.messages.at(-1)?.id).toBe('TA-V13-MIGRATED-S04-PLAYER-0')
  expect(s.choices['TA-S04-C01']).toBe('2')
  expect(s.choices['TA-V13-MIGRATED-S04-C01']).toBe('0')
  while(s.masterScene04?.pending)s=masterScene04Action(s,{type:'tick'},s.masterScene04.pending.dueAt)
  expect(reload(s).masterScene04?.complete).toBe(true)
  expect(s.deliveredEvents.filter(id=>id==='TA-S04-SCENE05-UNLOCKED')).toHaveLength(1)
  expect(s.deliveredEvents).not.toContain('TA-V11-RECOVERY-001')
 })
 it('preserves an unfinished Recovery 01 state and delivers Notes only on the V13 event',()=>{
  const doneFour={...oldFour,beat:10,draft:undefined,status:'accepted' as const,complete:true,traceInstalled:true}
  const oldFive={version:1 as const,campaignV9:true as const,campaignV10:true as const,beat:0,messages:[{id:'OLD-S05',sender:'unknown' as const,text:'Previously delivered archive line.',at:1500}],packageStatus:'installed' as const,inspected:false,risksRead:false,opened:true,selected:true,recovered:false,read:[],saved:[],complete:false}
  const base={...before(),masterScene04:doneFour,masterScene05:oldFive,traceCampaign:{completed:0,flow:'v11' as const},deliveredEvents:['TA-S04-FIRST','TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED']}
  let s=reload(migrateV13BeforeCipher(base))
  expect(s.masterScene05?.messages).toEqual(oldFive.messages)
  expect(s.v13MigrationHistory?.scene05).not.toHaveProperty('messages')
  expect(s.v13MigrationHistory?.scene05?.packageStatus).toBe('installed')
  expect(s.evidence['TA-V13-DANIEL-NOTES']).toBeUndefined()
  expect(s.traceCampaign).toEqual(base.traceCampaign)
  s=masterScene05Action(s,{type:'tick'},s.masterScene05!.pending!.dueAt)
  expect(s.evidence['TA-V13-DANIEL-NOTES']).toBeDefined()
  expect(s.masterScene05?.messages.filter(m=>m.id==='TA-V13-S05-NOTES-DELIVERED')).toHaveLength(1)
  expect(migrateV13BeforeCipher(reload(s)).evidence).toEqual(s.evidence)
  expect(s.deliveredEvents).not.toContain('TA-V11-RECOVERY-001')
  while(s.masterScene05?.pending)s=masterScene05Action(s,{type:'tick'},s.masterScene05.pending.dueAt)
  s=masterScene05Action(s,{type:'draft',index:0})
  s=masterScene05Action(s,{type:'send'},3000)
  while(s.masterScene05?.pending)s=masterScene05Action(s,{type:'tick'},s.masterScene05.pending.dueAt)
  s=advanceMasterContinuations(reload(s),5000)
  expect(s.masterScene06?.conversationRevision).toBe('v13')
  expect(s.traceCampaign?.completed).toBe(0)
  expect(s.deliveredEvents).not.toContain('TA-V11-RECOVERY-001')
 })
 it('leaves ambiguous, recovered, later and legacy states untouched',()=>{
  const base=before()
  const partial={...base,deliveredEvents:[...base.deliveredEvents,'TA-S04-COMPLETE']}
  expect(migrateV13BeforeCipher(partial)).toBe(partial)
  expect(migrateV13BeforeCipher(newGame())).toEqual(newGame())
  const completed={...base,masterScene04:{...oldFour,beat:10,draft:undefined,status:'accepted' as const,complete:true},deliveredEvents:['TA-S04-SCENE05-UNLOCKED'],traceCampaign:{flow:'v11' as const,completed:1}}
  const five={version:1 as const,campaignV9:true as const,beat:0,messages:[],packageStatus:'installed' as const,inspected:false,risksRead:false,opened:true,selected:true,recovered:false,read:[],saved:[],complete:false}
  const ambiguous={...completed,masterScene05:five}
  expect(migrateV13BeforeCipher(ambiguous)).toBe(ambiguous)
 })
})

it('migrates a recovered but unfinished first-block conversation without forging its completion',()=>{
 const four={...oldFour,beat:10,draft:undefined,status:'accepted' as const,complete:true,traceInstalled:true}
 const oldFive={version:1 as const,campaignV9:true as const,campaignV10:true as const,beat:0,messages:[{id:'OLD-RECOVERED',sender:'unknown' as const,text:'A recovered line.',at:1600}],packageStatus:'installed' as const,inspected:false,risksRead:false,opened:true,selected:true,recovered:true,read:[],saved:[],complete:false}
 const oldEvidence={id:'TA-PH-MESSAGE-JUNE-01',source:'Old receipt',collectedAt:1500,verified:false}
 const original={...before(),masterScene04:four,masterScene05:oldFive,traceCampaign:{flow:'v11' as const,completed:1},evidence:{[oldEvidence.id]:oldEvidence},deliveredEvents:['TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED','TA-V11-RECOVERY-001']}
 const s=reload(migrateV13BeforeCipher(original))
 expect(s.masterScene05?.messages).toEqual(oldFive.messages)
 expect(s.masterScene05?.complete).toBe(false)
 expect(s.v13MigrationHistory?.scene05?.recovered).toBe(true)
 expect(s.evidence).toEqual(original.evidence)
 const preserved=selectMasterCaseFile(s)?.nodes.filter(node=>node.id===oldEvidence.id)
 expect(preserved).toHaveLength(1)
 expect(preserved?.[0].source).toBe('Old receipt')
 expect(selectMasterCaseFile(s)?.nodes.some(node=>node.id==='TA-PH-NOTE-RECORDS-01')).toBe(false)
 expect(s.deliveredEvents).not.toContain('TA-S05-COMPLETE')
 expect(migrateV13BeforeCipher(s)).toBe(s)
})

it('retains a completed Scene 05 and migrates an unfinished recovery-two conversation without replaying it',()=>{
 const four={...oldFour,beat:10,draft:undefined,status:'accepted' as const,complete:true,traceInstalled:true}
 const five={version:1 as const,campaignV9:true as const,campaignV10:true as const,beat:10,messages:[{id:'OLD-S05-END',sender:'unknown' as const,text:'A prior conclusion.',at:1800}],packageStatus:'installed' as const,inspected:false,risksRead:false,opened:true,selected:true,recovered:true,read:[],saved:[],complete:true}
 const six={version:1 as const,campaignV9:true as const,campaignV10:true as const,revision:'investigation' as const,beat:2,draft:1,messages:[{id:'OLD-S06-LINE',sender:'unknown' as const,text:'An earlier activity message.',at:2000}],recovered:true,inspected:[],order:[],uncertainty:false,syncAcknowledged:false,gapAcknowledged:false,saved:false,reportReviewed:false,reportSent:false,complete:false}
 const original={...before(),masterScene04:four,masterScene05:five,masterScene06:six,traceCampaign:{flow:'v11' as const,completed:2},deliveredEvents:['TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED','TA-V11-RECOVERY-001','TA-V11-RECOVERY-002','TA-S05-COMPLETE','TA-S05-SCENE06-UNLOCKED']}
 let s=reload(migrateV13BeforeCipher(original))
 expect(s.masterScene05?.messages).toEqual(five.messages)
 expect(s.masterScene05?.complete).toBe(true)
 expect(s.masterScene06?.messages).toEqual(six.messages)
 expect(s.v13MigrationHistory?.scene06?.draft).toBe(1)
 expect(s.v13MigrationHistory?.scene06?.recovered).toBe(true)
 expect(s.evidence).toEqual(original.evidence)
 expect(s.deliveredEvents).not.toContain('TA-V13-S06-CONVERSATION-COMPLETE')
 expect(migrateV13BeforeCipher(s)).toBe(s)
 s=advanceMasterContinuations(s,2500)
 expect(s.masterScene07).toBeUndefined()
 while(s.masterScene06?.pending)s=masterScene06Action(reload(s),{type:'tick'},s.masterScene06.pending.dueAt)
 expect(s.evidence['TA-V13-S06-TIMELINE-DELIVERED']).toBeDefined()
 s=masterScene06Action(s,{type:'draft',index:1})
 s=masterScene06Action(s,{type:'send'},5000)
 while(s.masterScene06?.pending)s=masterScene06Action(reload(s),{type:'tick'},s.masterScene06.pending.dueAt)
 s=advanceMasterContinuations(s,15000)
 expect(s.deliveredEvents).toContain('TA-V13-S06-CONVERSATION-COMPLETE')
 expect(s.masterScene07?.phase).toBe('chat')
 expect(s.traceCampaign?.completed).toBe(2)
})
import { missingHourSources } from '../content/masterScene06'
import { masterScene08Action } from './masterScene08'
import { masterScene10Action } from './masterScene10'

function lateBase():GameSave {
 const four={...oldFour,beat:10,draft:undefined,status:'accepted' as const,complete:true,traceInstalled:true}
 const five={version:1 as const,campaignV9:true as const,campaignV10:true as const,beat:10,messages:[],packageStatus:'installed' as const,inspected:false,risksRead:false,opened:true,selected:true,recovered:true,read:[],saved:[],complete:true}
 const six={version:1 as const,campaignV9:true as const,campaignV10:true as const,revision:'investigation' as const,beat:10,messages:[],recovered:true,inspected:[...missingHourSources],order:[],uncertainty:false,syncAcknowledged:false,gapAcknowledged:false,saved:true,reportReviewed:false,reportSent:false,complete:true}
 return {...before(),masterScene04:four,masterScene05:five,masterScene06:six,traceCampaign:{flow:'v11',completed:2},deliveredEvents:['TA-S04-COMPLETE','TA-S04-SCENE05-UNLOCKED','TA-S05-COMPLETE','TA-S05-SCENE06-UNLOCKED','TA-S06-COMPLETE','TA-S06-SOPHIE-EXPORT']}
}

it('retains actual Scene 06 completion and starts Sophie without manufacturing V13 receipts',()=>{
 const original=lateBase();const migrated=reload(migrateV13BeforeCipher(original))
 expect(migrated.masterScene06).toEqual(original.masterScene06)
 expect(migrated.evidence).toEqual(original.evidence)
 expect(migrated.deliveredEvents).not.toContain('TA-V13-S06-CONVERSATION-COMPLETE')
 const next=advanceMasterContinuations(migrated,3000)
 expect(next.masterScene07?.phase).toBe('chat')
 expect(migrateV13BeforeCipher(reload(next))).toEqual(reload(next))
})

it('resumes a Scene 08 screenshot checkpoint without granting an open receipt',()=>{
 const base=lateBase()
 const seven={version:1 as const,phase:'complete' as const,clip:10,lines:[],questioned:true,opened:true,metadata:false,entry:false,star:false,imported:false,analysis:true,hypothesis:0,saved:true,shareReviewed:false,shareSent:false,shareDeclined:false}
 const eight={version:1 as const,conversationRevision:'conversation-v3' as const,beat:3,messages:[],received:true,opened:false,inspected:[],imported:false,analysis:false,compared:false,reviewed:false,saved:false,complete:false}
 const original={...base,masterScene07:seven,masterScene08:eight,deliveredEvents:[...base.deliveredEvents,'TA-S07-SCENE08-UNLOCKED','TA-S08-CAPTURE-RECEIVED']}
 let migrated=reload(migrateV13BeforeCipher(original))
 expect(migrated.masterScene08?.opened).toBe(false)
 expect(migrated.masterScene08?.pending?.length).toBeGreaterThan(0)
 while(migrated.masterScene08?.pending?.length)migrated=masterScene08Action(migrated,{type:'tick'},migrated.masterScene08.pending[0].dueAt)
 expect(migrated.masterScene08?.opened).toBe(false)
 expect(migrated.masterScene08?.messages.filter(x=>x.id==='TA-S08V3-OPEN-1')).toHaveLength(1)
 const next=masterScene08Action(migrated,{type:'draft',index:0})
 expect(next.masterScene08?.draft).toBe(0)
 expect(migrateV13BeforeCipher(reload(migrated))).toEqual(reload(migrated))
})

it('preserves an existing Scene 10 call and bridges the completed Scene 09 checkpoint',()=>{
 const base=lateBase()
 const seven={version:1 as const,phase:'complete' as const,clip:10,lines:[],questioned:true,opened:true,metadata:false,entry:false,star:false,imported:false,analysis:true,hypothesis:0,saved:true,shareReviewed:false,shareSent:false,shareDeclined:false}
 const eight={version:1 as const,conversationRevision:'conversation-v3' as const,beat:5,messages:[],received:true,opened:true,inspected:[],imported:false,analysis:false,compared:false,reviewed:false,saved:false,complete:true}
 const nine={version:1 as const,conversationRevision:'conversation-v3' as const,beat:5,messages:[],received:true,opened:false,inspected:[],imported:false,analysis:false,comparisons:[],reviewed:false,saved:false,complete:true}
 const events=[...base.deliveredEvents,'TA-S07-SCENE08-UNLOCKED','TA-S08-SCENE09-UNLOCKED','TA-S09-SCENE10-UNLOCKED']
 const ambiguous={...base,masterScene07:seven,masterScene08:eight,masterScene09:nine,deliveredEvents:events}
 const bridged=reload(migrateV13BeforeCipher(ambiguous))
 expect(bridged.masterScene09?.v13IndexBridge).toBe(true)
 expect(bridged.evidence['TA-S10-PUBLIC-INDEX']).toBeUndefined()
 expect(masterScene10Action(bridged,{type:'start'})).toBe(bridged)
 const ten={version:1 as const,investigationRevision:'public-index' as const,query:'GH-DSC-03-A',searched:true,matched:true,metadata:false,limitations:false,compared:false,saved:false,phase:'call' as const,beat:0,lines:[],warning:false,media:{revision:1 as const,stage:'waiting' as const,clip:4,videoConsent:false,responses:[]}}
 const original={...ambiguous,masterScene10:ten}
 const migrated=reload(migrateV13BeforeCipher(original))
 expect(migrated.masterScene10).toEqual(ten)
 expect(masterScene10Action(migrated,{type:'start'})).toBe(migrated)
 expect(migrated.deliveredEvents).not.toContain('TA-V13-S09-PUBLIC-INDEX')
 expect(migrateV13BeforeCipher(migrated)).toBe(migrated)
})
import { masterScene09Action } from './masterScene09'

it('migrates an unfinished Scene 09 and delivers the listing only after the last real choice',()=>{
 const base=lateBase()
 const seven={version:1 as const,phase:'complete' as const,clip:10,lines:[],questioned:true,opened:true,metadata:false,entry:false,star:false,imported:false,analysis:true,hypothesis:0,saved:true,shareReviewed:false,shareSent:false,shareDeclined:false}
 const eight={version:1 as const,conversationRevision:'conversation-v3' as const,beat:5,messages:[],received:true,opened:true,inspected:[],imported:false,analysis:false,compared:false,reviewed:false,saved:false,complete:true}
 const nine={version:1 as const,conversationRevision:'conversation-v3' as const,beat:4,messages:[],received:true,opened:false,inspected:[],imported:false,analysis:false,comparisons:[],reviewed:false,saved:false,complete:false}
 const original={...base,masterScene07:seven,masterScene08:eight,masterScene09:nine,deliveredEvents:[...base.deliveredEvents,'TA-S07-SCENE08-UNLOCKED','TA-S08-SCENE09-UNLOCKED']}
 let s=reload(migrateV13BeforeCipher(original))
 expect(s.evidence['TA-S10-PUBLIC-INDEX']).toBeUndefined()
 s=masterScene09Action(s,{type:'draft',index:0});s=masterScene09Action(s,{type:'send'},5000)
 while(s.masterScene09?.pending?.length)s=masterScene09Action(s,{type:'tick'},s.masterScene09.pending[0].dueAt)
 expect(s.evidence['TA-S10-PUBLIC-INDEX']).toBeDefined()
 expect(s.deliveredEvents.filter(id=>id==='TA-V13-S09-PUBLIC-INDEX')).toHaveLength(1)
 expect(masterScene10Action(s,{type:'start'}).masterScene10?.phase).toBe('ringing')
})

for(const phase of ['none','inventory','return'] as const)it(`bridges a completed legacy Scene 09 and ${phase} Scene 10 without a fabricated search`,()=>{
 const base=lateBase()
 const seven={version:1 as const,phase:'complete' as const,clip:10,lines:[],questioned:true,opened:true,metadata:false,entry:false,star:false,imported:false,analysis:true,hypothesis:0,saved:true,shareReviewed:false,shareSent:false,shareDeclined:false}
 const eight={version:1 as const,conversationRevision:'conversation-v3' as const,beat:5,messages:[],received:true,opened:true,inspected:[],imported:false,analysis:false,compared:false,reviewed:false,saved:false,complete:true}
 const nine={version:1 as const,conversationRevision:'conversation-v3' as const,beat:5,messages:[{id:'LAST',sender:'maya' as const,text:'Earlier line',at:50}],received:true,opened:false,inspected:[],imported:false,analysis:false,comparisons:[],reviewed:false,saved:false,complete:true}
 const matched=phase==='return'
 const ten=phase==='none'?undefined:{version:1 as const,investigationRevision:'public-index' as const,query:matched?'GH-DSC-03-A':'GH',searched:matched,matched,metadata:false,limitations:false,compared:false,saved:false,phase:phase as 'inventory'|'return',beat:0,lines:[],warning:false,media:{revision:1 as const,stage:'ready' as const,clip:0,videoConsent:false,responses:[]}}
 const prior:GameSave['evidence']=matched?{'TA-S10-PUBLIC-INDEX':{id:'TA-S10-PUBLIC-INDEX',source:'Earlier genuine search',collectedAt:40,verified:false}}:{}
 const original={...base,masterScene07:seven,masterScene08:eight,masterScene09:nine,masterScene10:ten,evidence:prior,deliveredEvents:[...base.deliveredEvents,'TA-S07-SCENE08-UNLOCKED','TA-S08-SCENE09-UNLOCKED','TA-S09-SCENE10-UNLOCKED']}
 let s=reload(migrateV13BeforeCipher(original))
 expect(s.masterScene09?.complete).toBe(true)
 expect(s.masterScene10).toEqual(ten)
 expect(s.evidence).toEqual(prior)
 expect(masterScene10Action(s,{type:'start'})).toBe(s)
 expect(migrateV13BeforeCipher(s)).toBe(s)
 s=masterScene09Action(s,{type:'tick'},s.masterScene09!.pending![0].dueAt)
 expect(s.deliveredEvents.filter(id=>id==='TA-V13-S09-PUBLIC-INDEX')).toHaveLength(1)
 expect(s.evidence['TA-S10-PUBLIC-INDEX'].source).toBe(matched?'Earlier genuine search':'Maya shared the public inventory listing; reference match only, underlying record unavailable')
 s=advanceMasterContinuations(reload(s),1000)
 expect(s.masterScene10?.phase).toBe('ringing')
 expect(s.masterScene10?.searched).toBe(false)
 if(ten)expect(s.v13MigrationHistory?.scene10).toEqual(ten)
 const reloaded=reload(s)
 expect(migrateV13BeforeCipher(reloaded)).toBe(reloaded)
 expect(reloaded.masterScene09?.messages.filter(line=>line.id==='TA-V13-S09-PUBLIC-INDEX')).toHaveLength(1)
})
