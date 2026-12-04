import { expect,it } from 'vitest'
import { chapter3Screenplay } from '../content/chapter3Screenplay'
import { chapter3PolishedScenes } from '../content/chapter3VoiceScreenplay'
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
 for(const [scene,turns] of chapter3Screenplay.map(scene=>chapter3PolishedScenes[scene[0]]??scene)){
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
it('keeps old Scene 30 choices for saves without the voice revision',()=>{
 const base=chapter3Action(fixture(),{type:'start'},1000)
 const old={...base.chapter3!,scene:30,turn:5,queue:[],voiceRevision:undefined,voicePolish:undefined}
 expect(chapter3Options(old,'sophie')[0][0]).toBe('Sometimes those are the hardest things to hear.')
 expect(chapter3Options({...old,voiceRevision:true},'sophie')[0][0]).toBe('Thank you for sharing it.')
})
it('persists a single missed call without changing progress or duplicating history',()=>{
 let save=chapter3Action(fixture(),{type:'start'},1000)
 save={...save,chapter3:{...save.chapter3!,lines:[{id:'TA-S21-C9-NEXT-0',thread:'sophie',sender:'sophie',text:'Can I call?',at:1200}]}}
 const missed=chapter3Action(save,{type:'voice-call',id:'sophie',response:'missed'},1300)
 expect(missed.chapter3?.voiceCalls?.sophie).toEqual({outcome:'missed',at:1300})
 const restored=reload(missed)
 expect(restored.chapter3?.voiceCalls).toEqual(missed.chapter3?.voiceCalls)
 expect(chapter3Action(restored,{type:'voice-call',id:'sophie',response:'missed'},1400)).toBe(restored)
 expect(restored.chapter3?.turn).toBe(save.chapter3?.turn)
})
it('records an answered call once and saves its end time without accepting nonexistent calls',()=>{
 const start=chapter3Action(fixture(),{type:'start'},1000)
 expect(chapter3Action(start,{type:'voice-call',id:'nora',response:'answered'},1100)).toBe(start)
 const offered={...start,chapter3:{...start.chapter3!,lines:[{id:'TA-S21-C9-NEXT-0',thread:'sophie' as const,sender:'sophie' as const,text:'Call?',at:1100}]}}
 const answer=chapter3Action(offered,{type:'voice-call',id:'sophie',response:'answered'},1200)
 const ended=chapter3Action(reload(answer),{type:'voice-call',id:'sophie',response:'ended'},1500)
 expect(reload(ended).chapter3?.voiceCalls?.sophie).toEqual({outcome:'answered',at:1200,endedAt:1500})
 expect(chapter3Action(ended,{type:'voice-call',id:'sophie',response:'answered'},1600)).toBe(ended)
})
