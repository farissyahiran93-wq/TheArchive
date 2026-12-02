import { expect,it } from 'vitest'
import { chapter4Screenplay } from '../content/chapter4Screenplay'
import { adrianRevealed, campaignChatRecovery, campaignContactName, canStartChapter4, chapter3Due, chapter3Options, chapter4Action, chapter4Evidence } from './chapter3'
import { normalizeSave } from './engine'
import { newGame, type GameSave } from './types'

const reload=(save:GameSave)=>normalizeSave(JSON.parse(JSON.stringify(save)))
const completedChapter3=():GameSave=>({
  ...newGame(),player:{name:'Alex',pronouns:'they/them'},
  chapter3:{scene:30,turn:10,queue:[],complete:true,lines:[
    {id:'TA-S30-TEST-OLD',thread:'unknown',sender:'unknown',text:'Keep the earlier conversation.',at:300},
    {id:'TA-S30-C10-REPLY-4',thread:'unknown-number',sender:'unknown-number',text:"I'm still here.",at:400},
  ]},
  deliveredEvents:['TA-CH03-COMPLETE','TA-CH04-ELIGIBLE'],
  unlockedEpisodes:['chapter4'],
})

it('requires a completed Chapter 3 and its receipts',()=>{
  const eligible=completedChapter3()
  expect(canStartChapter4(eligible)).toBe(true)
  expect(canStartChapter4({...eligible,deliveredEvents:['TA-CH04-ELIGIBLE']})).toBe(false)
  expect(canStartChapter4({...eligible,chapter3:undefined})).toBe(false)
  expect(chapter4Action(eligible,{type:'start'},1000).chapter3).toBe(eligible.chapter3)
})

it.each([0,1,2])('plays all Chapter 4 scenes on response %i with saved queues and drafts',index=>{
 const prior=completedChapter3()
 let save=chapter4Action(prior,{type:'start'},1000)
 let now=1000
 const drain=()=>{
  for(let i=0;i<100&&Number.isFinite(chapter3Due(save));i++){
   now=chapter3Due(save)
   save=chapter4Action(reload(save),{type:'tick'},now)
  }
 }
 expect(campaignChatRecovery(save)).toBe(60)
 expect(campaignContactName(save,'unknown')).toBe('Unknown Sender')
 for(const [scene,turns] of chapter4Screenplay){
  expect(turns).toHaveLength(10)
  for(const [turn,[thread,,authored]] of turns.entries()){
   drain()
   expect(save.chapter4?.scene).toBe(scene)
   expect(chapter3Options(save.chapter4,thread)).toEqual(authored)
   expect(new Set(authored.map(([,replies])=>JSON.stringify(replies))).size).toBe(3)
   expect(authored.every(([,replies])=>replies.length>0)).toBe(true)
   const before=save.chapter4!.lines.length
   const draft=chapter4Action(save,{type:'draft',thread,index},now)
   expect(draft.chapter4?.lines).toHaveLength(before)
   save=chapter4Action(reload(draft),{type:'send',thread},now)
   expect(save.chapter4?.lines.at(-1)?.text).toBe(authored[index][0])
   expect(chapter4Action(save,{type:'send',thread},now)).toBe(save)
   if(scene===35&&turn===4||scene===39&&turn===4){
    expect(campaignChatRecovery(save)).toBe(scene===35?60:70)
    drain()
    expect(campaignChatRecovery(reload(save))).toBe(scene===35?70:80)
   }
   if(scene===37&&turn===2){
    expect(adrianRevealed(save)).toBe(false)
    drain()
    expect(campaignContactName(reload(save),'unknown')).toBe('Adrian Ellis')
    expect(campaignContactName(save,'unknown-number')).toBe('Unknown Number')
   }
  }
  drain()
 }
 const restored=reload(save)
 const lines=restored.chapter4!.lines
 expect(restored.chapter3).toEqual(prior.chapter3)
 expect(restored.player).toEqual(prior.player)
 expect(restored.chapter4?.complete).toBe(true)
 expect(lines.filter(line=>line.sender==='player')).toHaveLength(100)
 expect(lines.filter(line=>line.thread==='group').every(line=>!['lucas','unknown','hayes','nora','unknown-number'].includes(line.sender))).toBe(true)
 expect(lines.filter(line=>line.text==='The Blue Boat.')).toHaveLength(1)
 expect(lines.at(-1)).toMatchObject({thread:'unknown-number',text:'Find the original before we do.'})
 expect(new Set(lines.map(line=>line.id)).size).toBe(lines.length)
 for(const [scene,entries] of Object.entries(chapter4Evidence))
  for(const [key] of entries)expect(restored.evidence['TA-S'+scene+'-'+key]).toBeDefined()
 for(const event of ['TA-S35-RECOVERY','TA-S37-IDENTITY','TA-S39-RECOVERY','TA-CH04-COMPLETE','TA-CH05-ELIGIBLE'])
  expect(restored.deliveredEvents.filter(id=>id===event)).toHaveLength(1)
 expect(restored.unlockedEpisodes).toContain('chapter5')
 expect(chapter4Action(restored,{type:'start'},now)).toBe(restored)
})
