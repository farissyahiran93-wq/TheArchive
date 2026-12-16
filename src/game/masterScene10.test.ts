import { describe, expect, it } from 'vitest'
import { finaleLast, finaleTurns, finaleWarning } from '../content/masterScene10'
import { scene10ChoiceReplies } from '../content/masterScene10Media'
import { masterScene10Action as act } from './masterScene10'
import { newGame, type GameSave } from './types'
import { normalizeSave } from './engine'
import { referenceCardId } from '../content/masterScene09'

function ready():GameSave{return {...newGame(),masterScene09:{complete:true,saved:true} as GameSave['masterScene09'],deliveredEvents:['TA-S09-SCENE10-UNLOCKED']}}
function legacyStart():GameSave{const s=act(ready(),{type:'start'});return {...s,masterScene10:{...s.masterScene10!,media:undefined}}}
describe('Scene 10 finale',()=>{
 it('plays the four-part recorded call and waits for the final Send before completion',()=>{
  const started=act(ready(),{type:'start'})
  let s:GameSave={...newGame(),masterScene10:{...started.masterScene10!,investigationRevision:'narrative-v13',phase:'ringing'}}
  s=act(act(s,{type:'answer'}),{type:'media-play'})
  for(let clip=0;clip<4;clip++){
   expect(s.masterScene10?.media).toMatchObject({recordedVoice:true,clip,stage:'playing',videoConsent:false})
   s=act(s,{type:'media-ended'})
   expect(s.deliveredEvents).not.toContain('TA-CH01-COMPLETE')
   s=normalizeSave(JSON.parse(JSON.stringify(s)))
   s=act(act(s,{type:'media-draft',index:2}),{type:'media-send'})
  }
  expect(s.evidence['TA-S10-WARNING-CARD']).toBeDefined()
  expect(s.masterScene10?.media?.responses).toHaveLength(4)
  s=act(act(s,{type:'media-fade'}),{type:'media-finish'})
  expect(s.deliveredEvents).toContain('TA-CH01-COMPLETE')
 })
 it('keeps the V13 call on voice and delivers card clues without inspecting evidence',()=>{
  const before=act(ready(),{type:'start'})
  for(const choice of [0,1,2]){
   let s:GameSave={...newGame(),masterScene10:{...before.masterScene10!,investigationRevision:'narrative-v13',phase:'call',media:{...before.masterScene10!.media!,clip:5,stage:'playing'}}}
   for(let n=5;n<10;n++){
    s=act(s,{type:'media-ended'})
    s=act(act(s,{type:'media-draft',index:choice}),{type:'media-send'})
    expect(s.masterScene10!.media).toMatchObject({clip:n+1,stage:'playing',videoConsent:false})
   }
   expect(s.masterScene10!.lines.some(line=>line.text.includes('GH-DSC-03-A')&&line.text.includes('ending in 09'))).toBe(true)
   s=normalizeSave(JSON.parse(JSON.stringify(s)))
   s=act(s,{type:'media-ended'})
   expect(s.evidence['TA-S10-WARNING-CARD']).toBeDefined()
   s=act(act(act(s,{type:'media-ended'}),{type:'media-fade'}),{type:'media-finish'})
   expect(s.deliveredEvents).toContain('TA-CH01-COMPLETE')
  }
 })
 it('records the matching private Sophie reply only after Send and retains it on reload',()=>{
  for(let beat=0;beat<10;beat++)for(let choice=0;choice<3;choice++){
   const started=act(ready(),{type:'start'})
   let s:GameSave={...started,masterScene10:{...started.masterScene10!,phase:'call',media:{...started.masterScene10!.media!,stage:'waiting',clip:beat,videoConsent:beat>=6}}}
   const drafted=act(s,{type:'media-draft',index:choice})
   expect(drafted.masterScene10!.lines).toEqual([])
   s=act(drafted,{type:'media-send'},123)
   const reply=s.masterScene10!.lines.at(-1)!
   expect(reply).toMatchObject({sender:'sophie',text:scene10ChoiceReplies[beat][choice]})
   expect(s.deliveredEvents).toContain(reply.id)
   expect(normalizeSave(JSON.parse(JSON.stringify({...s,masterScene09:undefined}))).masterScene10!.lines).toContainEqual(reply)
   if(beat===5&&choice!==0)expect(s.masterScene10!.media).toMatchObject({stage:'waiting',videoConsent:false,clip:5})
  }
 })
 it('compares the actual reference and saves or revises a private evidence-backed theory before the call',()=>{
  let s=act({
   ...ready(),
   masterScene05:{version:1,beat:8,messages:[],packageStatus:'installed',inspected:true,risksRead:true,opened:true,selected:true,recovered:true,read:[],saved:[],complete:false},
   masterScene09:{version:1,beat:10,messages:[],received:true,opened:true,inspected:[],imported:false,analysis:true,comparisons:['contact','capture'],hypothesis:0,reviewed:true,saved:true,complete:true},
  },{type:'start'})
  expect(s.masterScene10?.investigationRevision).toBe('theory-v1')
  s=act(s,{type:'query',value:'GH-DSC-O3-A'})
  s=act(s,{type:'search'})
  expect(act(s,{type:'compare'})).toBe(s)
  s=act(s,{type:'query',value:' gh-dsc-03-a '})
  s=act(s,{type:'search'})
  s=act(s,{type:'compare'})
  expect(s.masterScene10).toMatchObject({ matched:true, compared:true, metadata:false, limitations:false })
  expect(act(s,{type:'home'})).toBe(s)
  expect(act(s,{type:'save'})).toBe(s)
  expect(act(s,{type:'theory-evidence',id:'TA-S10-WARNING-CARD',use:'support'})).toBe(s)
  s=act(s,{type:'theory-question',questionId:'disappearance'})
  s=act(s,{type:'theory-text',field:'hypothesis',value:'The reference may help find another record.'})
  s=act(s,{type:'theory-text',field:'alternative',value:'The record could concern a separate investigation.'})
  s=act(s,{type:'theory-text',field:'outstanding',value:'Who can verify the contents of the record?'})
  expect(act(s,{type:'save-theory'})).toBe(s)
  s=act(s,{type:'theory-evidence',id:referenceCardId,use:'support'})
  s=act(s,{type:'theory-evidence',id:'TA-S10-PUBLIC-INDEX',use:'challenge'})
  s=act(s,{type:'save-theory'},123)
  expect(s.masterScene10).toMatchObject({phase:'return',theory:{questionId:'disappearance',supportingIds:[referenceCardId],contradictingIds:['TA-S10-PUBLIC-INDEX']}})
  expect(s.evidence['TA-S10-PUBLIC-INDEX']).toMatchObject({verified:false,collectedAt:123})
  expect(s.evidence['TA-S10-WARNING-CARD']).toBeUndefined()
  expect(s.messages).toEqual([])
  s=normalizeSave(JSON.parse(JSON.stringify(s)))
  s=act(s,{type:'theory-text',field:'hypothesis',value:''})
  expect(act(s,{type:'home'})).toBe(s)
  s=act(s,{type:'discard-theory-draft'})
  expect(s.masterScene10?.theory?.hypothesis).toBe('The reference may help find another record.')
  s=act(s,{type:'theory-text',field:'hypothesis',value:'The reference has a match, but its relevance is unknown.'})
  s=act(s,{type:'save-theory'},456)
  expect(s.masterScene10?.theory?.hypothesis).toBe('The reference has a match, but its relevance is unknown.')
  expect(s.evidence['TA-S10-PUBLIC-INDEX'].collectedAt).toBe(123)
  s=act(s,{type:'home'})
  expect(s.masterScene10?.phase).toBe('ringing')
 })
 it('requires a matched reference comparison, private conclusion, return home and a manual answer',()=>{
  const empty=newGame();expect(act(empty,{type:'start'})).toBe(empty)
  let s=legacyStart();expect(s.masterScene10!.searched).toBe(false)
  s=act(s,{type:'query',value:'GH-DSC-O3-A'});s=act(s,{type:'search'});expect(s.masterScene10!.matched).toBe(false)
  s=act(s,{type:'query',value:'GH-DSC-03-A'});expect(s.masterScene10!.matched).toBe(false);s=act(s,{type:'search'})
  expect(act(s,{type:'save'})).toBe(s);s=act(s,{type:'compare'});s=act(s,{type:'conclusion',index:1});expect(s.masterScene10!.saved).toBe(false);s=act(s,{type:'save'})
  expect(s.masterScene10!.phase).toBe('return');expect(s.messages).toHaveLength(0);expect(s.deliveredEvents).not.toContain('TA-CH02-UNLOCKED')
  s=act(s,{type:'home'});expect(s.masterScene10!.phase).toBe('ringing');s=act(s,{type:'decline'});expect(s.masterScene10!.phase).toBe('missed');s=act(s,{type:'answer'})
  for(let i=0;i<8;i++){const n=i%3,count=s.masterScene10!.lines.length;s=act(s,{type:'draft',index:n});expect(s.masterScene10!.lines).toHaveLength(count);s=act(s,{type:'send'});expect(s.masterScene10!.lines.some(x=>x.text===finaleTurns[i].choices[n])).toBe(true)}
  expect(s.masterScene10!.phase).toBe('warning');expect(s.masterScene10!.lines.at(-1)!.text).toBe(finaleWarning);expect(s.deliveredEvents).not.toContain('TA-CH02-UNLOCKED')
  s=act(s,{type:'reveal-final'});expect(s.masterScene10!.lines.at(-1)!.text).toBe(finaleLast);s=act(s,{type:'finish'});expect(s.masterScene10!.phase).toBe('complete');expect(s.deliveredEvents).toContain('TA-CH02-UNLOCKED');expect(act(s,{type:'finish'})).toBe(s)
 })
 it('round-trips valid save state without fabricating notifications or early progression',()=>{
  const s=act(ready(),{type:'start'});const onlyScene={...newGame(),masterScene10:s.masterScene10};expect(normalizeSave(JSON.parse(JSON.stringify(onlyScene))).masterScene10).toEqual(s.masterScene10)
 })
 it('delivers the matching Sophie response for every choice without sending drafts',()=>{
  for(let beat=0;beat<8;beat++)for(let option=0;option<3;option++){
   let s=legacyStart();s=act(s,{type:'query',value:'GH-DSC-03-A'});s=act(s,{type:'search'});s=act(s,{type:'compare'});s=act(s,{type:'conclusion',index:0});s=act(s,{type:'save'});s=act(s,{type:'home'});s=act(s,{type:'answer'})
   for(let n=0;n<=beat;n++){const choice=n===beat?option:0,before=s.messages.length;s=act(s,{type:'draft',index:choice});expect(s.messages).toHaveLength(before);s=act(s,{type:'send'});expect(s.masterScene10!.lines.some(l=>l.text===finaleTurns[n].replies[choice])).toBe(true)}
  }
 })
 it('waits for each recording, enforces video consent, then finishes without another choice',()=>{
  let s=act(ready(),{type:'start'});s=act(s,{type:'query',value:'GH-DSC-03-A'});s=act(s,{type:'search'});s=act(s,{type:'compare'});s=act(s,{type:'conclusion',index:0});s=act(s,{type:'save'});s=act(s,{type:'home'});s=act(s,{type:'answer'});s=act(s,{type:'media-play'})
  for(let n=0;n<10;n++){
   expect(s.masterScene10!.media!.clip).toBe(n);s=act(s,{type:'media-ended'});expect(s.masterScene10!.media!.stage).toBe('waiting')
   if(n===5){s=act(s,{type:'media-draft',index:2});s=act(s,{type:'media-send'});expect(s.masterScene10!.media!.videoConsent).toBe(false);expect(s.masterScene10!.media!.clip).toBe(5)}
   s=act(s,{type:'media-draft',index:0});s=act(s,{type:'media-send'});if(n===5){expect(s.masterScene10!.media!.stage).toBe('connecting');s=act(s,{type:'media-connect'})}
   s=normalizeSave(JSON.parse(JSON.stringify({...s,masterScene09:undefined})))
  }
  expect(s.evidence['TA-S10-WARNING-CARD']).toBeUndefined();s=act(s,{type:'media-ended'});expect(s.evidence['TA-S10-WARNING-CARD'].verified).toBe(false);expect(s.masterScene10!.media!.clip).toBe(11);s=act(s,{type:'media-ended'});expect(s.masterScene10!.lines.at(-1)!.text).toContain(finaleLast);expect(s.masterScene10!.media!.stage).toBe('hold');s=act(s,{type:'media-fade'});s=act(s,{type:'media-finish'});expect(s.masterScene10!.phase).toBe('complete')
 })
})
