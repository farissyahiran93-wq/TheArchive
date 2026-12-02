import { expect,it } from 'vitest'
import { chapter5Screenplay } from '../content/chapter5Screenplay'
import { campaignChatRecovery,campaignContactName,canStartChapter5,chapter3Due,chapter3Options,chapter5Action } from './chapter3'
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
})
