import { expect,it } from 'vitest'
import { chapter3Screenplay } from '../content/chapter3Screenplay'
import { chapter3Action,chapter3Due,chapter3Options,chapter3Recovery,canStartChapter3 } from './chapter3'
import { normalizeSave } from './engine'
import { newGame,type GameSave } from './types'

const fixture=():GameSave=>({...newGame(),traceCampaign:{completed:8},player:{name:'Alex',pronouns:'they/them'},
  deliveredEvents:['TA-CH02-COMPLETE','TA-CH03-ELIGIBLE'],chapter2Finale:{
    scene:20,sessions:{},recordOrder:[],audioAligned:[],audioSeconds:0,audioRead:true,revision:true,disclosures:{},draftEvidence:{},
  }})
const reload=(save:GameSave)=>normalizeSave(JSON.parse(JSON.stringify(save)))
it('only opens Chapter 3 from a valid Chapter 2 ending',()=>{
 const base=newGame()
 expect(chapter3Action(base,{type:'start'})).toBe(base)
 expect(canStartChapter3(fixture())).toBe(true)
 expect(chapter3Recovery(chapter3Action(fixture(),{type:'start'},1000))).toBe(40)
})
it.each([0,1,2])('plays all 100 decisions on branch %i with save restoration',index=>{
 let save=chapter3Action(fixture(),{type:'start'},1000)
 let now=1000
 const drain=()=>{
  for(let i=0;i<100&&Number.isFinite(chapter3Due(save));i++){
   now=chapter3Due(save)
   save=chapter3Action(reload(save),{type:'tick'},now)
  }
 }
 for(const [scene,turns] of chapter3Screenplay){
  expect(turns).toHaveLength(10)
  expect(chapter3Recovery(save)).toBe(scene<23?40:scene<28?50:60)
  for(const [thread,,authored] of turns){
   drain()
   expect(save.chapter3?.scene).toBe(scene)
   expect(chapter3Options(save.chapter3,thread)).toHaveLength(3)
   const draft=chapter3Action(save,{type:'draft',thread,index},now)
   expect(draft.chapter3?.lines).toEqual(save.chapter3?.lines)
   save=chapter3Action(reload(draft),{type:'send',thread},now)
   expect(save.chapter3?.lines.at(-1)?.text).toBe(authored[index][0])
  }
  drain()
 }
 const p=reload(save).chapter3!
 expect(p.complete).toBe(true)
 expect(p.lines.filter(l=>l.sender==='player')).toHaveLength(100)
 expect(new Set(p.lines.map(l=>l.id)).size).toBe(p.lines.length)
 expect(p.lines.filter(l=>l.thread==='group').some(l=>l.sender==='lucas')).toBe(false)
 expect(p.lines.at(-1)).toMatchObject({thread:'unknown-number',text:"I'm still here."})
 expect(save.deliveredEvents).toContain('TA-CH04-ELIGIBLE')
 expect(save.unlockedEpisodes).toContain('chapter4')
 expect(chapter3Action(save,{type:'start'},now)).toBe(save)
})
