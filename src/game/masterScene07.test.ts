import { describe, expect, it } from 'vitest'
import { callTurns, legacyCallTurns } from '../content/masterScene07'
import { ver1CallTurns } from '../content/masterScene07Ver1'
import { masterScene07Action as act, validateMasterScene07 } from './masterScene07'
import { newGame, type GameSave } from './types'
import { beginScene01 } from './scene01'
import { selectMasterCaseFile } from './masterCaseFile'
import { masterRecoveryUnits } from './masterScene05'
const drainPrivacy=(save:GameSave):GameSave=>{while(save.masterScene07?.privacy?.pending)save=act(save,{type:'tick'},save.masterScene07.privacy.pending.dueAt);return save}
const finishPrivacy=(save:GameSave,index=0):GameSave=>{save=drainPrivacy(save);save=act(save,{type:'privacy-draft',index});return drainPrivacy(act(save,{type:'privacy-send'}))}
function ready():GameSave {return {...newGame(),masterScene06:{version:1,beat:10,messages:[],recovered:true,inspected:[],order:[],uncertainty:true,syncAcknowledged:true,gapAcknowledged:true,saved:true,reportReviewed:true,reportSent:true,complete:true},masterScene05:{version:1,beat:10,messages:[],packageStatus:'installed',inspected:true,risksRead:true,opened:true,selected:true,recovered:true,read:[],saved:[],complete:true},deliveredEvents:['TA-S06-SOPHIE-EXPORT','TA-S06-REPORT-SENT','TA-S06-COMPLETE']}}
// A pre-rework snapshot pins its existing call revision and any saved draft.
function pinnedCall(base=ready()):GameSave {
 const started=act(base,{type:'start'})
 return {...started,masterScene07:{...started.masterScene07!,chat:undefined,conversationRevision:'starred-v2',phase:'ringing'}}
}
describe('Scene 7 voice call',()=>{
 it('records a limited statement comparison without turning it into authenticated evidence',()=>{
  let s=act(pinnedCall(),{type:'answer'})
  for(let i=0;i<10;i++){s=act(s,{type:'clip-ended'});s=act(s,{type:'draft',index:0});s=act(s,{type:'send'})}
  s=act(s,{type:'clip-ended'})
  const record={type:'record-assessment',id:'remark-unreadable'} as const
  expect(act(s,record)).toBe(s)
  s=act(s,{type:'open'});expect(act(s,{type:'finish'})).toBe(s)
  s=act(s,record,42000)
  expect(s.evidence['TA-EX-STARRED-ENTRY']).toMatchObject({verified:false,collectedAt:42000})
  expect(s.masterScene07?.transferred).toBeUndefined()
  expect(selectMasterCaseFile(s)!.nodes.some(n=>n.id==='TA-EX-STARRED-ENTRY')).toBe(true)
  expect(act(s,record,43000)).toBe(s)
  expect(s.deliveredEvents).not.toContain('TA-S07-SCENE08-UNLOCKED')
  s=finishPrivacy(s)
  expect(s.masterScene07?.phase).toBe('complete')
  expect(s.deliveredEvents).toContain('TA-S07-SCENE08-UNLOCKED')
  expect(act(s,{type:'finish'})).toBe(s)
  expect(()=>validateMasterScene07(JSON.parse(JSON.stringify(s.masterScene07)))).not.toThrow()
 })
 it('Sophie privately decides for all three responses, with queued idempotent delivery and no group disclosure',()=>{
  for(let option=0;option<3;option++){
   let s=act(pinnedCall(),{type:'answer'})
   for(let i=0;i<10;i++){s=act(s,{type:'clip-ended'});s=act(s,{type:'draft',index:0});s=act(s,{type:'send'})}
   s=act(s,{type:'clip-ended'});s=act(s,{type:'open'});s=act(s,{type:'record-assessment',id:'star-visible'},20000)
   const pending=s.masterScene07!.privacy!.pending!;expect(act(s,{type:'tick'},pending.dueAt-1)).toBe(s)
   s=act(s,{type:'tick'},pending.dueAt);s=JSON.parse(JSON.stringify(s)) as GameSave
   expect(()=>validateMasterScene07(s.masterScene07)).not.toThrow()
   expect(s.masterScene07!.privacy!.messages).toHaveLength(1)
   s=drainPrivacy(s);expect(s.masterScene07!.privacy!.stage).toBe('choice')
   const before=s.messages.length;s=act(s,{type:'privacy-draft',index:option});expect(s.messages).toHaveLength(before)
   s=act(s,{type:'privacy-send'},40000);expect(s.masterScene07!.phase).toBe('attachment')
   expect(act(s,{type:'privacy-send'})).toBe(s)
   s=drainPrivacy(s);expect(s.masterScene07!.phase).toBe('complete')
   expect(s.masterScene07!.privacy!.messages.at(-1)?.text).toBe("If I decide Maya needs to know something, I'll tell her myself.")
   expect(s.messages.some(m=>m.id.startsWith('TA-S07-GROUP-SHARE'))).toBe(false)
   expect(s.deliveredEvents.filter(id=>id==='TA-S07-SCENE08-UNLOCKED')).toHaveLength(1)
  }
 })
 it('never repeats or sends historical player-sharing drafts',()=>{
  const old={...ready(),masterScene07:{version:1 as const,phase:'complete' as const,clip:10,lines:[],questioned:true,opened:true,metadata:false,entry:false,star:false,imported:false,analysis:true,hypothesis:0,saved:true,shareDraft:1,shareReviewed:true,shareSent:false,shareDeclined:false}}
  for(const action of [{type:'share-draft',index:0},{type:'review-share'},{type:'send-share'},{type:'decline-share'}] as const)expect(act(old,action)).toBe(old)
  expect(()=>validateMasterScene07(old.masterScene07)).not.toThrow()
 })
 it('shows an opened copy on the Board independently of its historical transfer receipt',()=>{
  let s=act(pinnedCall(),{type:'answer'})
  for(let i=0;i<10;i++){s=act(s,{type:'clip-ended'});s=act(s,{type:'draft',index:0});s=act(s,{type:'send'})}
  s=act(s,{type:'clip-ended'})
  expect(act(s,{type:'transfer'})).toBe(s)
  s=act(s,{type:'open'})
  const sources=(save:GameSave)=>selectMasterCaseFile(save)!.nodes.filter(node=>node.id==='TA-EX-STARRED-ENTRY')
  expect(sources(s)).toHaveLength(1)
  expect(s.masterScene07?.transferred).toBeUndefined()
  const recovery=masterRecoveryUnits(s.masterScene05!)
  const beforeEvents=s.deliveredEvents
  const next=act(s,{type:'transfer'},12345)
  expect(next.masterScene07).toMatchObject({transferred:true,transferredAt:12345})
  expect(sources(next)).toHaveLength(1)
  expect(sources(next)[0].source).toContain('unverified')
  expect(masterRecoveryUnits(next.masterScene05!)).toBe(recovery)
  expect(next.deliveredEvents).toEqual(beforeEvents)
  expect(act(next,{type:'transfer'},23456)).toBe(next)
  const reloaded=JSON.parse(JSON.stringify(next)) as GameSave
  expect(()=>validateMasterScene07(reloaded.masterScene07)).not.toThrow()
  expect(sources(reloaded)).toHaveLength(1)
 })
 it('preserves previously opened legacy exports without implicitly transferring unopened ones',()=>{
  let s=act(pinnedCall(),{type:'answer'})
  for(let i=0;i<10;i++){s=act(s,{type:'clip-ended'});s=act(s,{type:'draft',index:0});s=act(s,{type:'send'})}
  s=act(s,{type:'clip-ended'})
  const old={...s,masterScene07:{...s.masterScene07!,transferRevision:undefined}}
  const oldOpened={...old,masterScene07:{...old.masterScene07,opened:true}}
  expect(selectMasterCaseFile(oldOpened)!.nodes.some(n=>n.id==='TA-EX-STARRED-ENTRY')).toBe(true)
  const opened=act(old,{type:'open'})
  expect(opened.masterScene07?.transferRevision).toBe('manual-v1')
  expect(selectMasterCaseFile(opened)!.nodes.some(n=>n.id==='TA-EX-STARRED-ENTRY')).toBe(true)
  expect(opened.masterScene07?.transferred).toBeUndefined()
 })
 it('persists a single completed call record and leaves player choices in call state',()=>{
  const base=ready(), scene=beginScene01({...base,masterOpening:true,chapter1Edition:'ch01-v2-10'},0).prologue
  let s=act(pinnedCall({...base,prologue:scene}),{type:'answer'})
  for(let i=0;i<10;i++){s=act(s,{type:'clip-ended'});s=act(s,{type:'draft',index:i%3});s=act(s,{type:'send'})}
  expect(s.deliveredEvents).not.toContain('TA-S07-CALL-HISTORY')
  s=act(s,{type:'clip-ended'},12345)
  expect(s.prologue?.scene01?.messages.filter(m=>m.id==='TA-S07-CALL-HISTORY')).toHaveLength(1)
  s=JSON.parse(JSON.stringify(s)) as GameSave
  expect(()=>validateMasterScene07(s.masterScene07)).not.toThrow()
  expect(act(s,{type:'clip-ended'})).toBe(s)
  expect(s.prologue?.scene01?.messages.filter(m=>m.id==='TA-S07-CALL-HISTORY')).toHaveLength(1)
  expect(s.masterScene07?.lines.filter(l=>l.sender==='player')).toHaveLength(10)
 })
 it('checkpoints only the active clip and clears its offset at the next decision',()=>{
  let s=act(pinnedCall(),{type:'answer'})
  s=act(s,{type:'playback-checkpoint',clip:0,seconds:7.23})
  expect(s.masterScene07?.playbackSeconds).toBe(7.2)
  expect(act(s,{type:'playback-checkpoint',clip:1,seconds:9})).toBe(s)
  expect(act(s,{type:'playback-checkpoint',clip:0,seconds:Infinity})).toBe(s)
  s=JSON.parse(JSON.stringify(s)) as GameSave
  expect(()=>validateMasterScene07(s.masterScene07)).not.toThrow()
  s=act(s,{type:'clip-ended'});expect(s.masterScene07).toMatchObject({phase:'waiting',clip:0})
  expect(s.masterScene07?.playbackSeconds).toBeUndefined()
  expect(act(s,{type:'playback-checkpoint',clip:0,seconds:8})).toBe(s)
  s=act(act(s,{type:'draft',index:2}),{type:'send'})
  expect(s.masterScene07).toMatchObject({phase:'playing',clip:1})
  expect(s.masterScene07?.playbackSeconds).toBeUndefined()
 })
 it('honours the deferred export and lets the player request it later',()=>{
  let s=act(pinnedCall(),{type:'answer'})
  for(let i=0;i<10;i++){s=act(s,{type:'clip-ended'});s=act(s,{type:'draft',index:i===9?2:0});s=act(s,{type:'send'})}
  s=act(s,{type:'clip-ended'});expect(s.masterScene07?.exportStatus).toBe('deferred');expect(s.deliveredEvents).not.toContain('TA-S07-EXPORT-RECEIVED');expect(act(s,{type:'open'})).toBe(s)
  s=act(s,{type:'request-export'});expect(s.masterScene07?.exportStatus).toBe('accepted');expect(s.masterScene07?.opened).toBe(false);s=act(s,{type:'open'});expect(s.masterScene07?.opened).toBe(true)
 })
 it('pins existing call drafts to their original graph while new calls use the revised choices',()=>{
  let s=act(pinnedCall(),{type:'answer'})
  for(let n=0;n<2;n++){s=act(s,{type:'clip-ended'});s=act(s,{type:'draft',index:0});s=act(s,{type:'send'})}
  s=act(s,{type:'clip-ended'});s=act(s,{type:'draft',index:1})
  const old={...s,masterScene07:{...s.masterScene07!,conversationRevision:undefined}}
  expect(act(old,{type:'send'}).masterScene07!.lines.at(-1)?.text).toBe(legacyCallTurns[2].choices[1])
  expect(act({...s,masterScene07:{...s.masterScene07!,conversationRevision:'audio-v2'}},{type:'send'}).masterScene07!.lines.at(-1)?.text).toBe(callTurns[2].choices[1])
  expect(act(s,{type:'send'}).masterScene07!.lines.at(-1)?.text).toBe(ver1CallTurns[2].choices[1])
 })
 it('preserves all thirty choices and never advances on selection alone',()=>{
  for(let target=0;target<10;target++)for(let option=0;option<3;option++){
   let s=act(pinnedCall(),{type:'answer'})
   for(let beat=0;beat<=target;beat++){
    s=act(s,{type:'clip-ended'});const before=s.masterScene07!.lines.length,selected=beat===target?option:0
    s=act(s,{type:'draft',index:selected});expect(s.masterScene07!.phase).toBe('waiting');expect(s.masterScene07!.lines).toHaveLength(before)
    s=act(s,{type:'send'});expect(s.masterScene07!.lines.at(-1)?.text).toBe(ver1CallTurns[beat].choices[selected])
   }
  }
 })
 it('requires prior handoff and waits for an explicit response after every clip',()=>{
  const empty=newGame();expect(act(empty,{type:'start'})).toBe(empty)
  let s=pinnedCall();s=act(s,{type:'decline'});expect(s.masterScene07?.phase).toBe('missed');s=act(s,{type:'answer'})
  for(let i=0;i<10;i++){expect(s.masterScene07?.phase).toBe('playing');expect(act(s,{type:'send'})).toBe(s);s=act(s,{type:'clip-ended'});expect(s.masterScene07?.phase).toBe('waiting');expect(s.masterScene07?.lines.at(-1)?.text).toBe(ver1CallTurns[i].sophie);s=act(s,{type:'draft',index:i===9?0:i%3});s=act(s,{type:'send'})}
  s=act(s,{type:'clip-ended'});expect(s.masterScene07?.phase).toBe('attachment');expect(s.masterScene07?.opened).toBe(false)
  s=act(s,{type:'question-draft',index:1});s=act(s,{type:'send-question'});expect(s.masterScene07?.questioned).toBe(true)
  s=act(s,{type:'open'});expect(s.evidence['TA-EX-STARRED-ENTRY']).toBeUndefined();s=act(s,{type:'record-assessment',id:'star-visible'});expect(s.evidence['TA-EX-STARRED-ENTRY'].verified).toBe(false)
  s=finishPrivacy(s);expect(s.deliveredEvents).toContain('TA-S07-SCENE08-UNLOCKED');expect(s.masterScene07?.phase).toBe('complete');expect(act(s,{type:'finish'})).toBe(s)
 })
 it('lets a historical call resume without retaking inspection steps',()=>{
  let s=act(pinnedCall(),{type:'answer'})
  s={...s,masterScene07:{...s.masterScene07!,conversationRevision:'audio-v2'}}
  for(let i=0;i<10;i++){s=act(s,{type:'clip-ended'});s=act(s,{type:'draft',index:0});s=act(s,{type:'send'})}
  s=act(s,{type:'clip-ended'});s=act(s,{type:'open'})
  const save={type:'record-legacy-conclusion',index:1} as const
  expect(act(s,save)).toBe(s)
  s=act(s,{type:'question-draft',index:0});s=act(s,{type:'send-question'})
  s=act(s,save,42000)
  expect(s.masterScene07).toMatchObject({phase:'complete',metadata:false,entry:false,star:false,imported:false,analysis:false})
  expect(s.evidence['TA-EX-STARRED-ENTRY']).toMatchObject({verified:false,collectedAt:42000})
  expect(()=>validateMasterScene07(JSON.parse(JSON.stringify(s.masterScene07)))).not.toThrow()
  const unfinished={...s,masterScene07:{...s.masterScene07!,phase:'attachment' as const}}
  const resumed=act(unfinished,{type:'finish'},43000)
  expect(resumed.masterScene07?.phase).toBe('complete')
  expect(resumed.evidence['TA-EX-STARRED-ENTRY'].collectedAt).toBe(42000)
 })
})

function settleChat(s:GameSave):GameSave{
 while(s.masterScene07?.chat?.pending){
  const pending=s.masterScene07.chat.pending
  expect(act(s,{type:'tick'},pending.dueAt-1)).toBe(s)
  s=act(s,{type:'tick'},pending.dueAt)
  validateMasterScene07(s.masterScene07)
 }
 return s
}
function sendChat(s:GameSave,index:number):GameSave{
 const selected=act(settleChat(s),{type:'chat-draft',index})
 const count=selected.messages.length
 const reload=JSON.parse(JSON.stringify(selected)) as GameSave
 validateMasterScene07(reload.masterScene07)
 expect(reload.masterScene07?.chat?.draft).toBe(index)
 const sent=act(reload,{type:'chat-send'})
 expect(sent.messages).toHaveLength(count+1)
 expect(act(sent,{type:'chat-send'})).toBe(sent)
 return settleChat(sent)
}
describe('conversation-first Sophie call',()=>{
 for(const index of [0,1,2])it('delivers each private exchange once with reply '+index,()=>{
  let s=act(ready(),{type:'start'},1000)
  expect(s.masterScene07?.phase).toBe('chat')
  expect(act(s,{type:'answer'})).toBe(s)
  s=sendChat(s,index)
  expect(s.masterScene07?.phase).toBe('ringing')
  expect(s.messages.at(-1)?.text).toBe('Can I call you?')
  s=act(s,{type:'answer'})
  for(let n=0;n<10;n++){s=act(s,{type:'clip-ended'});s=act(s,{type:'draft',index});s=act(s,{type:'send'})}
  s=settleChat(act(s,{type:'clip-ended'}))
  if(index===2){
   expect(s.masterScene07?.chat?.stage).toBe('deferred')
   expect(act(s,{type:'open'})).toBe(s)
   expect(s.deliveredEvents).not.toContain('TA-S07-EXPORT-RECEIVED')
   s=sendChat(s,0)
  }
  expect(s.deliveredEvents.filter(id=>id==='TA-S07-EXPORT-RECEIVED')).toHaveLength(1)
  expect(act(s,{type:'analyse-fragment'})).toBe(s)
  s=act(s,{type:'open'})
  expect(s.masterScene07?.fragmentAnalysedAt).toBeUndefined()
  if(index===1){
   const analysed=act(s,{type:'analyse-fragment'},42)
   expect(analysed.masterScene07?.fragmentAnalysedAt).toBe(42)
   expect(analysed.masterScene07?.transferred).toBeUndefined()
   expect(analysed.masterScene05).toBe(s.masterScene05)
   expect(act(analysed,{type:'analyse-fragment'},55)).toBe(analysed)
   s=analysed
  }
  s=sendChat(s,index)
  expect(s.messages.some(m=>m.text==="I'll keep this between us.")).toBe(true)
  expect(s.messages.some(m=>m.text==="Those last few weeks, he'd text instead.")).toBe(true)
  expect(s.masterScene07?.phase).toBe('attachment')
  s=sendChat(s,index)
  expect(s.messages.find(m=>m.id==='TA-S07-TEXT-relay-0')?.text).toContain(['Pasta','Thanks','I hope so'][index])
  expect(s.masterScene07).toMatchObject({phase:'complete',questioned:true,saved:false,shareSent:false})
  expect(s.deliveredEvents.filter(id=>id==='TA-S07-SCENE08-UNLOCKED')).toHaveLength(1)
  expect(s.knowledge.characters.sophie).toContain('TA-S07-RELAY-MAYA-SOPHIE')
  expect(s.knowledge.characters.maya).toContain('TA-S07-RELAY-SOPHIE-MAYA')
  expect(s.messages.filter(m=>m.recipient==='eli')).toHaveLength(0)
  expect(new Set(s.messages.map(m=>m.id)).size).toBe(s.messages.length)
 })
 it('lets a historical opened export continue without changing earlier messages or inventing an assessment',()=>{
  let s=pinnedCall()
  s={...s,masterScene07:{...s.masterScene07!,phase:'attachment',clip:10,opened:true,exportStatus:'accepted',questioned:true}}
  s=act(s,{type:'resume-chat'})
  validateMasterScene07(s.masterScene07)
  s=sendChat(sendChat(s,1),0)
  expect(s.masterScene07).toMatchObject({conversationRevision:'starred-v2',saved:false,phase:'complete'})
 })
})

it('allows the future V13 Scene 6 narrative receipt without forging recovery',()=>{
 const base=ready()
 const pending={...base,masterScene05:undefined,masterScene06:{...base.masterScene06!,recovered:false,saved:false}}
 expect(act(pending,{type:'start'})).toBe(pending)
 const narrative={...pending,deliveredEvents:[...pending.deliveredEvents,'TA-V13-S06-CONVERSATION-COMPLETE']}
 const started=act(narrative,{type:'start'},100)
 expect(started.masterScene07?.phase).toBe('chat')
 expect(started.masterScene06?.recovered).toBe(false)
 expect(started.traceCampaign).toBeUndefined()
 expect(act(started,{type:'start'})).toBe(started)
 const missingCompletion={...narrative,deliveredEvents:narrative.deliveredEvents.filter(id=>id!=='TA-S06-COMPLETE')}
 expect(act(missingCompletion,{type:'start'})).toBe(missingCompletion)
})

import { r2Turns, r2Choices, r2Dinner } from '../content/scene07R2'
import r2Cues from '../content/scene07R2Cues.json'
import { sophieChatChoices } from './sophieScene07Chat'

describe('V13 Sophie recording R2',()=>{
 it('covers every spoken word in ordered, non-overlapping subtitles',()=>{
  expect(r2Cues).toHaveLength(11)
  expect(r2Turns.flatMap(turn=>[...turn.choices])).toHaveLength(30)
  expect(r2Turns.filter(t=>/starred/i.test(t.sophie))).toEqual([r2Turns[2]])
  r2Cues.forEach((clip,i)=>{
   expect(clip.map(c=>c.text).join(' ')).toBe(r2Turns[i].sophie)
   clip.forEach((c,j)=>{
    expect(c.start).toBeGreaterThanOrEqual(clip[j-1]?.end??0)
    expect(c.end).toBeGreaterThan(c.start)
   })
  })
 })
 for(const index of [0,1,2])it('restores drafts and completes R2 branch '+index,()=>{
  const base=ready()
  let s=settleChat(act({...base,deliveredEvents:[...base.deliveredEvents,'TA-V13-S06-CONVERSATION-COMPLETE']},{type:'start'}))
  expect(s.masterScene07?.recording).toBe('r2')
  const reply=(stage:keyof typeof r2Choices)=>{
   expect(sophieChatChoices(s.masterScene07!.chat!,s.masterScene07!.recording)).toEqual(r2Choices[stage])
   s=sendChat(s,index)
   expect(s.messages.find(m=>m.id==='TA-S07-TEXT-'+stage+'-P-'+index)?.text).toBe(r2Choices[stage][index])
  }
  reply('intro')
  s=act(act(s,{type:'decline'}),{type:'answer'})
  for(const [clip,turn] of r2Turns.entries()){
   expect(s.masterScene07).toMatchObject({phase:'playing',clip})
   expect(act(s,{type:'send'})).toBe(s)
   s=JSON.parse(JSON.stringify(act(s,{type:'playback-checkpoint',clip,seconds:2.5})))
   validateMasterScene07(s.masterScene07)
   expect(s.masterScene07?.playbackSeconds).toBe(2.5)
   s=act(s,{type:'clip-ended'})
   expect(s.masterScene07?.lines.at(-1)?.text).toBe(turn.sophie)
   if(clip===10)break
   expect(act(s,{type:'send'})).toBe(s)
   s=JSON.parse(JSON.stringify(act(s,{type:'draft',index})))
   validateMasterScene07(s.masterScene07)
   s=act(s,{type:'send'})
   expect(s.masterScene07?.lines.at(-1)?.text).toBe(turn.choices[index])
  }
  if(index===2){
   expect(s.masterScene07?.chat?.stage).toBe('deferred')
   expect(s.deliveredEvents).not.toContain('TA-S07-EXPORT-RECEIVED')
   s=sendChat(s,0)
  }
  s=settleChat(s)
  expect(s.deliveredEvents.filter(x=>x==='TA-S07-EXPORT-RECEIVED')).toHaveLength(1)
  s=settleChat(act(s,{type:'open'}))
  reply('opened')
  reply('privacy')
  expect(s.messages.find(m=>m.id==='TA-S07-TEXT-relay-0')?.text).toBe(r2Dinner[index])
  expect(s.masterScene07?.phase).toBe('complete')
  expect(s.deliveredEvents.filter(x=>x==='TA-S07-SCENE08-UNLOCKED')).toHaveLength(1)
 })
})
