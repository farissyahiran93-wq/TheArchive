import { expect,it } from 'vitest'
import { chapter5Screenplay, chapter5V11Finale } from '../content/chapter5Screenplay'
import { campaignChatRecovery,campaignContactName,canStartChapter5,chapter3Due,chapter3Options,chapter5Action,cinematicCallOffers } from './chapter3'
import { normalizeSave } from './engine'
import { newGame,type GameSave } from './types'
const fixture=():GameSave=>({...newGame(),
 chapter4:{scene:40,turn:10,complete:true,queue:[],lines:[]},
 deliveredEvents:['TA-CH04-COMPLETE','TA-CH05-ELIGIBLE','TA-S39-RECOVERY','TA-S37-IDENTITY'],
})
const reload=(s:GameSave)=>normalizeSave(JSON.parse(JSON.stringify(s)))
it.each([0,1,2])('completes all Chapter 5 decisions using branch %i, including saved drafts and queues',branch=>{
 const original=fixture()
 let now=1000
 let save=chapter5Action(original,{type:'start'},now)
 const drain=()=>{
  while(Number.isFinite(chapter3Due(save))){
   now=chapter3Due(save)
   save=chapter5Action(reload(save),{type:'tick'},now)
  }
 }
 expect(canStartChapter5(newGame())).toBe(false)
 expect(campaignChatRecovery(save)).toBe(80)
 for(const [scene,decisions] of chapter5Screenplay){
  expect(decisions).toHaveLength(10)
  for(const [thread,,choices] of decisions){
   drain()
   expect(save.chapter5?.scene).toBe(scene)
   expect(campaignContactName(save,'unknown-number')).toBe(scene<44||scene===44&&save.chapter5!.turn<3?'Unknown Number':'Rowan Bell')
   expect(chapter3Options(save.chapter5,thread)).toEqual(choices)
   expect(choices).toHaveLength(3)
   expect(new Set(choices.map(([,replies])=>JSON.stringify(replies))).size).toBe(3)
   const selected=chapter5Action(save,{type:'draft',thread,index:branch},now)
   expect(selected.chapter5?.lines).toBe(save.chapter5?.lines)
   save=chapter5Action(reload(selected),{type:'send',thread},now)
   expect(chapter5Action(save,{type:'send',thread},now)).toBe(save)
  }
  drain()
  expect(campaignChatRecovery(save)).toBe(scene>=48?100:scene>=45?90:80)
 }
 expect(save.chapter4).toEqual(original.chapter4)
 expect(save.chapter5?.complete).toBe(true)
 expect(save.chapter5?.lines.filter(line=>line.sender==='player')).toHaveLength(100)
 expect(save.chapter5?.lines.some(l=>l.thread==='group'&&l.sender==='lucas')).toBe(false)
 expect(save.chapter5?.lines.at(-1)).toMatchObject({sender:'sophie',text:'Take care, detective.'})
 expect(save.deliveredEvents).toContain('TA-CAMPAIGN-COMPLETE')
 expect(reload(chapter5Action(save,{type:'dismiss-ending'},now)).chapter5?.endingSeen).toBe(true)
 expect(campaignContactName(save,'unknown')).toBe('Adrian Ellis')
 expect(save.evidence['TA-S45-property']).toBeDefined()
 expect(save.evidence['TA-S47-cctv-identification']).toBeDefined()
 expect(save.evidence['TA-S46-cctv-identification']).toBeUndefined()
 for(const id of cinematicCallOffers){
  const declined=reload(chapter5Action(save,{type:'cinematic-call',id,response:'declined'}))
  expect(declined.chapter5?.cinematicCalls?.[id]).toBe('declined')
  expect(chapter5Action(declined,{type:'cinematic-call',id,response:'accepted'})).toBe(declined)
 }
})

it.each(chapter5V11Finale.map(([scene])=>scene))('resumes an in-progress V11 Scene %i without replacing its draft or delivered text',scene=>{
 const [thread,,options]=chapter5V11Finale[scene-45][1][0]
 const lines=[{id:'TA-S44-C3-REPLY-1',sender:'hayes' as const,thread:'hayes' as const,at:90,text:'Existing V11 message'}]
 const save=reload({...fixture(),chapter5:{scene,turn:0,draft:1,lines,queue:[],complete:false}})
 expect(chapter3Options(save.chapter5,thread)).toEqual(options)
 let next=chapter5Action(save,{type:'send',thread},100)
 expect(next.chapter5?.lines[0]).toEqual(lines[0])
 expect(next.chapter5?.lines.at(-1)?.text).toBe(options[1][0])
 for(let i=0;i<400&&next.chapter5?.scene===scene;i++){
  const state=next.chapter5!
  const due=chapter3Due(next)
  if(Number.isFinite(due)){next=chapter5Action(reload(next),{type:'tick'},due);continue}
  const [nextThread]=chapter5V11Finale[scene-45][1][state.turn]
  next=chapter5Action(chapter5Action(next,{type:'draft',thread:nextThread,index:0}),{type:'send',thread:nextThread})
 }
 expect(next.chapter5?.scene).toBe(scene+1)
 expect(next.chapter5?.cinematicRescue).toBeUndefined()
})
