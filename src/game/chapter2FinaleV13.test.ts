import { describe, expect, it } from 'vitest'
import { beginScene01 } from './scene01'
import { newGame, type GameSave } from './types'
import { normalizeSave } from './engine'
import { advanceChapter2Finale, actNextDue, finaleAction, finaleOptions, audioId, recordId, revisionId, type ActThread } from './chapter2Finale'

function start():GameSave {
 const base=beginScene01({...newGame(),masterOpening:true,player:{name:'Alex',pronouns:'they/them'}},1000)
 return {...base,traceCampaign:{flow:'v11',completed:0},deliveredEvents:[...base.deliveredEvents,'TA-V13-CAMPAIGN','TA-S15-COMPLETE'],masterScene04:{version:1,revision:'v13',opened:false,beat:1,messages:[],status:'accepted',inspected:false,complete:true,preview:false},prologue:{...base.prologue!,scene01:{...base.prologue!.scene01!,groupMembers:{sophie:true,maya:true,ana:true,noah:true,eli:true,lucas:false,daniel:true}}}}
}
const reload=(s:GameSave)=>normalizeSave(JSON.parse(JSON.stringify(s)))
describe('V13 episode 2 finale',()=>{
 it.each([0,1,2])('delivers sources and completes on branch %i without recovery or evidence sharing',branch=>{
  let now=10000,s=advanceChapter2Finale(start(),now), eliRecordChoiceSeen=false
  const drain=()=>{
   for(let i=0;i<200;i++){
    const due=actNextDue(s)
    if(!Number.isFinite(due))return
    now=Math.max(now,due);s=advanceChapter2Finale(reload(s),now)
   }
   throw Error('Queue did not settle')
  }
  const play=(thread:ActThread)=>{
   for(let i=0;i<25;i++){
    drain();const session=s.chapter2Finale?.sessions[thread]
    if(session?.complete)return
    const options=finaleOptions(s,thread)
    expect(options.length,thread+' turn '+session?.turn).toBeGreaterThan(0)
    const selection=Math.min(branch,options.length-1)
    const eliFacts=['TA-V13-S17-POST-VERIFICATION','TA-V13-S17-ENTRY-MATCH','TA-V13-S17-OPERATOR-UNKNOWN']
    const isEliRecord=thread==='eli'&&options[0].text==='The change happened after verification.'
    if(isEliRecord){eliRecordChoiceSeen=true;expect(s.knowledge.characters.eli).not.toContain(eliFacts[selection])}
    s=finaleAction(s,{type:'draft',thread,index:selection},now)
    if(isEliRecord)expect(s.knowledge.characters.eli).not.toContain(eliFacts[selection])
    s=finaleAction(reload(s),{type:'send',thread},now)
    if(isEliRecord){
     expect(s.knowledge.characters.eli).toContain(eliFacts[selection])
     expect(s.messages.some(m=>m.recipient==='eli'&&m.disclosedFactIds?.includes(eliFacts[selection]))).toBe(true)
     expect(s.knowledge.characters.maya).not.toContain(eliFacts[selection])
    }
   }
   throw Error('Conversation did not complete: '+thread)
  }
  for(const thread of ['ana','noah','maya','eli','introduction'] as const)play(thread)
  s=finaleAction(s,{type:'introduce'},now);play('nora');play('audio');play('group');play('final');drain()
  expect(eliRecordChoiceSeen).toBe(true)
  expect(s.deliveredEvents).toContain('TA-V13-S17-RECORD-DELIVERED')
  expect(s.deliveredEvents).toContain('TA-V13-S19-AUDIO-DELIVERED')
  expect(s.deliveredEvents).toContain('TA-V13-S20-REFERENCE-DELIVERED')
  expect(s.deliveredEvents).toContain('TA-CH02-COMPLETE')
  expect(s.evidence[recordId]).toBeDefined();expect(s.evidence[audioId]).toBeDefined();expect(s.evidence[revisionId]).toBeDefined()
  expect(s.traceCampaign?.completed).toBe(0)
  expect(s.unlockedEpisodes).not.toContain('chapter3')
  expect(s.deliveredEvents.some(id=>id.startsWith('TA-V11-RECOVERY'))).toBe(false)
  expect(Object.values(s.chapter2Finale!.disclosures)).toHaveLength(0)
  const restored=reload(s);expect(advanceChapter2Finale(restored,now+1000)).toEqual(restored)
 })
})
import { v13FinalActs } from '../content/chapter2FinalActsV13'
it('does not include obsolete TRACE app or recovery-percentage prompts in V13 finale',()=>{
 const text=JSON.stringify(v13FinalActs)
 expect(text).not.toMatch(/\bTRACE\b|forty percent|reconstruct part of it/)
})
