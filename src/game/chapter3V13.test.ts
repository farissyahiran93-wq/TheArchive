import { expect,it } from 'vitest'
import { campaignContactName,chapter3Action,chapter3Due,chapter3Options,chapter3Recovery,canStartChapter3,chapter4Action,chapter5Action,canStartV13Episode5,validateChapter3 } from './chapter3'
import { chapter3V13Screenplay,chapter4V13Screenplay,chapter4V13DecisionIds,chapter4V13OriginalScreenplay,chapter5V13Deliveries,chapter5V13Screenplay } from './chapterContentRegistry'
import { newGame,type GameSave } from './types'
import { normalizeSave } from './engine'
const base=():GameSave=>({...newGame(),traceCampaign:{completed:0,flow:'v11'},player:{name:'Alex',pronouns:'they/them'},deliveredEvents:['TA-V13-CAMPAIGN','TA-CH02-COMPLETE','TA-CH03-ELIGIBLE','TA-V13-S20-REFERENCE-DELIVERED','TA-V13-EP03-PRIVATE-START'],chapter2Finale:{scene:20,sessions:{},recordOrder:[],audioAligned:[],audioSeconds:0,revision:true,disclosures:{},draftEvidence:{}}})
it('keeps the Episode 04 V13 scenes and direct-delivery lines in their canonical positions',()=>{
 expect(chapter4V13Screenplay.map(scene=>scene[0])).toEqual([31,32,33,34,35,36,37,38,39,40])
 for(const [scene,title] of [[35,'References to the older material'],[39,'Linked records']] as const){
  const index=chapter4V13DecisionIds[scene].indexOf(5)
  expect(chapter4V13Screenplay[scene-31][1][index][3].at(-1)?.[1]).toBe(title)
 }
 expect(JSON.stringify(chapter4V13Screenplay)).not.toMatch(/\bTRACE\b/)
})
it.each([0,1,2])('V13 scene 21–30 branch %i uses no recovery gates and retains sourced documents after reload',index=>{
 let s=base(),now=1000;s=chapter3Action(s,{type:'start'},now)
 const drain=()=>{for(let i=0;i<100&&Number.isFinite(chapter3Due(s));i++){now=chapter3Due(s);s=chapter3Action(s,{type:'tick'},now)}}
 for(const [number,turns] of chapter3V13Screenplay){
  for(const [thread] of turns){drain();expect(s.chapter3?.scene).toBe(number);expect(chapter3Options(s.chapter3,thread)).toHaveLength(3);s=chapter3Action(s,{type:'draft',thread,index});s=chapter3Action(s,{type:'send',thread},now)}
  drain();s=normalizeSave(JSON.parse(JSON.stringify(s)))
  expect(chapter3Recovery(s)).toBeUndefined()
 }
 expect(s.chapter3?.complete).toBe(true)
 expect(s.evidence['TA-S23-verification']).toBeDefined()
 expect(s.evidence['TA-S28-revisions']).toBeDefined()
 expect(s.traceCampaign?.completed).toBe(0)
 expect(s.deliveredEvents.some(id=>/^TA-V11-RECOVERY-00[56]$/.test(id))).toBe(false)
 expect(s.unlockedEpisodes).not.toContain('chapter4')
 expect(s.notifications.some(n=>n.text.startsWith('Recovery:'))).toBe(false)
 const started=chapter4Action(s,{type:'start-private-v13'},now)
 expect(started.chapter4?.scene).toBe(31)
 expect(started.chapter4?.narrativeV13).toBe(true)
 expect(started.chapter4?.episode4Polished).toBe(true)
 expect(started.deliveredEvents).toContain('TA-V13-EP04-PRIVATE-START')
 expect(started.unlockedEpisodes).not.toContain('chapter4')
 let four=started
 const drain4=()=>{for(let i=0;i<100&&Number.isFinite(chapter3Due(four));i++){now=chapter3Due(four);four=chapter4Action(four,{type:'tick'},now)}}
 for(const [number,turns] of chapter4V13Screenplay){
  for(const [turn,[thread,,choices]] of turns.entries()){
   drain4()
   expect(four.chapter4?.scene).toBe(number)
   if(number===40&&turn===1){
    expect(chapter3Options(four.chapter4,thread)).toHaveLength(0)
    four=chapter4Action(four,{type:'answer-daniel'},now)
    continue
   }
   while(four.chapter4?.danielClip){
    const clip=four.chapter4.danielClip
    expect(chapter3Options(four.chapter4,thread)).toHaveLength(0)
    four=normalizeSave(JSON.parse(JSON.stringify(four)))
    four=chapter4Action(four,{type:'finish-clip',clip},now)
    expect(chapter4Action(four,{type:'finish-clip',clip},now)).toBe(four)
   }
   drain4()
   expect(chapter3Options(four.chapter4,thread)).toHaveLength(3)
   if(number===37&&turn<2){
    four=normalizeSave(JSON.parse(JSON.stringify(four)))
    expect(campaignContactName(four,'unknown')).toBe(turn===0?'Cipher':'Adrian Ellis')
    expect(campaignContactName(four,'unknown-number')).toBe('Unknown Number')
   }
   four=chapter4Action(four,{type:'draft',thread,index})
   four=chapter4Action(four,{type:'send',thread},now)
   if(number===37&&turn===1){
    drain4()
    expect(four.chapter4?.lines.find(line=>line.id==='TA-S37-C4-REPLY-0')?.text).toBe(choices[index][1][0][1])
    expect(four.chapter4?.lines.some(line=>line.id==='TA-S37-C3-REPLY-2')).toBe(true)
   }
  }
  drain4();four=normalizeSave(JSON.parse(JSON.stringify(four)))
 }
 expect(four.chapter4?.complete).toBe(true)
 expect(four.chapter4?.lines.at(-1)).toMatchObject({thread:'sophie',text:'I get to be his little sister again.'})
 expect(four.deliveredEvents).toContain('TA-S37-IDENTITY')
 expect(four.deliveredEvents).toContain('TA-V13-S35-EVIDENCE-DELIVERED')
 expect(four.deliveredEvents).toContain('TA-V13-S39-EVIDENCE-DELIVERED')
 expect(four.chapter4?.lines.find(line=>line.id==='TA-S35-C5-REPLY-3')?.text).toBe('References to the older material')
 expect(four.chapter4?.lines.find(line=>line.id==='TA-S39-C5-REPLY-2')?.text).toBe('Linked records')
 expect(four.deliveredEvents).not.toContain('TA-S35-RECOVERY')
 expect(four.deliveredEvents).not.toContain('TA-S39-RECOVERY')
 expect(four.traceCampaign?.completed).toBe(0)
 expect(four.unlockedEpisodes).not.toContain('chapter5')
 expect(canStartV13Episode5(four)).toBe(true)
 const withoutReceipt={...four,deliveredEvents:four.deliveredEvents.filter(id=>id!=='TA-S40-COMPLETE')}
 expect(chapter5Action(withoutReceipt,{type:'start-private-v13'},now)).toBe(withoutReceipt)
 expect(chapter5Action(four,{type:'start'},now)).toBe(four)
 let five=chapter5Action(four,{type:'start-private-v13'},now)
 const drain5=()=>{
  for(let i=0;i<100&&Number.isFinite(chapter3Due(five));i++){
   now=chapter3Due(five)
   five=chapter5Action(five,{type:'tick'},now)
  }
 }
 for(const [number,turns] of chapter5V13Screenplay){
  for(const [turn,[thread]] of turns.entries()){
   drain5()
   expect(five.chapter5?.scene).toBe(number)
   expect(five.chapter5?.narrativeV13).toBe(true)
   if(number===44&&turn===0){
    expect(campaignContactName(five,'unknown-number')).toBe('Unknown Number')
    expect(five.evidence['TA-S44-number-identification']).toBeUndefined()
   }
   const report=number===41&&turn===2
   expect(chapter3Options(five.chapter5,thread)).toHaveLength(report?1:3)
   five=chapter5Action(five,{type:'draft',thread,index:report?0:index})
   five=chapter5Action(five,{type:'send',thread},now)
   if(number===44&&turn===0){
    drain5()
    expect(campaignContactName(five,'unknown-number')).toBe('Rowan Bell')
    expect(campaignContactName(five,'unknown')).toBe('Adrian Ellis')
   }
  }
  drain5()
  five=normalizeSave(JSON.parse(JSON.stringify(five)))
 }
 for(const [lineId,evidenceId] of Object.entries(chapter5V13Deliveries)){
  expect(five.chapter5?.lines.filter(line=>line.id===lineId)).toHaveLength(1)
  expect(five.evidence[evidenceId]).toBeDefined()
 }
 expect(five.chapter5?.complete).toBe(true)
 expect(five.deliveredEvents).toEqual(expect.arrayContaining(['TA-S50-COMPLETE','TA-CH05-COMPLETE','TA-CAMPAIGN-COMPLETE']))
 expect(five.deliveredEvents.filter(id=>/^TA-S(?:45|48)-RECOVERY$|^TA-V11-RECOVERY-0(?:09|10)$/.test(id))).toEqual([])
 expect(five.traceCampaign?.completed).toBe(0)
 expect(five.unlockedEpisodes).toEqual(four.unlockedEpisodes)
})
it('retains the earlier V13 screenplay and a pending draft after reload',()=>{
 const original:GameSave={...base(),chapter4:{scene:39,turn:5,draft:2,narrativeV13:true,complete:false,queue:[],lines:[]}}
 const restored=normalizeSave(JSON.parse(JSON.stringify(original)))
 expect(chapter3Options(restored.chapter4,'nora')).toEqual(chapter4V13OriginalScreenplay[8][1][5][2])
 const sent=chapter4Action(restored,{type:'send',thread:'nora'},1000)
 expect(sent.chapter4?.lines.at(-1)).toMatchObject({id:'TA-S39-C6-PLAYER'})
 expect(sent.chapter4?.episode4Polished).toBeUndefined()
})
it('does not start V13 Episode 03 without its private QA receipt',()=>{
 const s=base(),without={...s,deliveredEvents:s.deliveredEvents.filter(id=>id!=='TA-V13-EP03-PRIVATE-START')}
 expect(canStartChapter3(without)).toBe(false)
 expect(chapter3Action(without,{type:'start'})).toBe(without)
})
it('private QA entry requires the Episode 02 finish and source delivery without granting ownership',()=>{
 const s=base(),unstarted={...s,deliveredEvents:s.deliveredEvents.filter(id=>id!=='TA-V13-EP03-PRIVATE-START')}
 const noReference={...unstarted,deliveredEvents:unstarted.deliveredEvents.filter(id=>id!=='TA-V13-S20-REFERENCE-DELIVERED')}
 expect(chapter3Action(noReference,{type:'start-private-v13'})).toBe(noReference)
 const started=chapter3Action(unstarted,{type:'start-private-v13'},1000)
 expect(started.chapter3?.scene).toBe(21)
 expect(started.chapter3?.narrativeV13).toBe(true)
 expect(started.unlockedEpisodes).toEqual(unstarted.unlockedEpisodes)
 expect(chapter3Action(started,{type:'start-private-v13'})).toBe(started)
})
it('registers a V13 late-scene delivery without a recovery receipt or notification',()=>{
 const initial:GameSave={...base(),chapter4:{narrativeV13:true,scene:35,turn:5,complete:false,lines:[],queue:[{id:'TA-S35-C5-REPLY-3',thread:'unknown',sender:'unknown',text:'References to the older material',dueAt:1000}]}}
 expect(()=>validateChapter3(initial.chapter4,'chapter4',true)).not.toThrow()
 const delivered=chapter4Action(initial,{type:'tick'},1000)
 expect(delivered.deliveredEvents).toContain('TA-V13-S35-EVIDENCE-DELIVERED')
 expect(delivered.deliveredEvents).not.toContain('TA-S35-RECOVERY')
 expect(delivered.notifications.some(n=>n.text.startsWith('Recovery:'))).toBe(false)
 expect(Object.keys(delivered.evidence).some(id=>id.startsWith('TA-S35-'))).toBe(true)
 expect(chapter4Action(delivered,{type:'tick'},1000)).toBe(delivered)
 expect(()=>validateChapter3(JSON.parse(JSON.stringify(delivered.chapter4)),'chapter4',true)).not.toThrow()
})
