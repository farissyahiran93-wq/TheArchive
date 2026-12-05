import { expect, it } from 'vitest'
import { newGame, type GameSave } from './types'
import { chapter3Action } from './chapter3'
import { normalizeSave } from './engine'
import { phoneHistory } from './phoneHistory'

function fixture():GameSave {
 const base=newGame()
 return {...base,chapter3:{scene:30,turn:6,complete:false,voiceRevision:true,voicePolish:true,queue:[],lines:[
  {id:'TA-S21-C9-NEXT-0',thread:'sophie',sender:'sophie',text:'Call?',at:100},
  {id:'TA-S25-C9-NEXT-0',thread:'nora',sender:'nora',text:'Call?',at:200},
  {id:'TA-S30-C5-NEXT-1',thread:'sophie',sender:'sophie',text:'Voicemail',at:300},
 ]}}
}
it('derives delivered calls and voicemail without duplicating or fabricating records',()=>{
 let save=fixture()
 expect(phoneHistory(save).map(x=>x.label)).toEqual(['Voicemail shared by Sophie','Incoming call','Incoming call'])
 save=chapter3Action(save,{type:'voice-call',id:'sophie',response:'declined'},110)
 save=chapter3Action(save,{type:'voice-call',id:'nora',response:'answered'},210)
 const restored=normalizeSave(JSON.parse(JSON.stringify(save)))
 const history=phoneHistory(restored)
 expect(history).toHaveLength(3)
 expect(history.find(x=>x.character==='sophie')?.label).toBe('Declined incoming call')
 expect(history.find(x=>x.character==='nora')?.label).toBe('Answered incoming call')
 expect(phoneHistory(newGame())).toEqual([])
})
it('preserves legacy missed outcomes and excludes recordings for legacy dialogue saves',()=>{
 const save=fixture()
 save.chapter3!.voiceCalls={sophie:{outcome:'missed',at:110}}
 expect(phoneHistory(save).find(x=>x.character==='sophie')?.label).toBe('Missed or declined incoming call')
 save.chapter3!.voiceRevision=undefined
 save.chapter3!.voicePolish=undefined
 expect(phoneHistory(save)).toEqual([])
})
it('keeps Unknown Number anonymous until its saved reveal and never invents a call',()=>{
 const save=fixture()
 save.chapter4={scene:40,turn:6,complete:false,queue:[],lines:[{id:'TA-S40-C5-NEXT-0',thread:'unknown-number',sender:'unknown-number',text:'Call',at:400}]}
 expect(phoneHistory(save).find(x=>x.id==='TA-S40-CALL')?.name).toBe('Unknown Number')
 save.chapter4!.turn=4
 save.chapter4!.lines[0].id='TA-S40-C4-NEXT-0'
 expect(phoneHistory(save).find(x=>x.id==='TA-S40-CALL')?.label).toBe('Incoming call')
 expect(phoneHistory(save).some(x=>x.character==='daniel'&&x.scene.includes('Chapter 5'))).toBe(false)
})
it('uses an older saved Sophie call receipt when no inbox copy exists',()=>{
 const save=newGame()
 save.masterScene07={phase:'complete',lines:[{id:'TA-S07-CALL-S11',sender:'sophie',text:'Goodbye',at:123}]} as GameSave['masterScene07']
 expect(phoneHistory(save)).toEqual([])
 save.deliveredEvents=['TA-S07-CALL-HISTORY']
 expect(phoneHistory(save)).toMatchObject([{id:'TA-S07-CALL-HISTORY',at:123,label:'Voice call'}])
})
it('does not show a completed legacy Daniel call as incoming after the next scene',()=>{
 const save=fixture()
 save.chapter5={scene:50,turn:0,complete:false,queue:[],lines:[
  {id:'TA-S49-C2-NEXT-0',thread:'daniel',sender:'daniel',text:'Can we talk?',at:400},
  {id:'TA-S49-C3-PLAYER',thread:'daniel',sender:'player',text:'Continue through messages.',at:410},
 ]}
 expect(phoneHistory(save).find(x=>x.id==='TA-S49-LEGACY-CALL')?.label).toBe('Call offer · continued in Messages')
})
