import { expect, it } from 'vitest'
import { chapter3Options, chapter4Action, chapter4Typing, chapter5Action, validateChapter3 } from './chapter3'
import { chapter4PreviousCall, chapter5PreviousMorning } from './chapterContentRegistry'
import { newGame, type GameSave } from './types'
import { phoneHistory } from './phoneHistory'

const start = ():GameSave=>({
  ...newGame(), deliveredEvents:['TA-V13-CAMPAIGN','TA-V13-EP04-PRIVATE-START'],
  chapter4:{scene:40,narrativeV13:true,episode4Polished:true,blueBoat:true,turn:0,lines:[],queue:[],complete:false},
})

it.each([0,1,2])('holds the call until playback, then gives Sophie the last word on branch %i',index=>{
  let save=start(),now=100
  const state=()=>save.chapter4!
  function step(action:Parameters<typeof chapter4Action>[1]){
    save=JSON.parse(JSON.stringify(chapter4Action(save,action,now)))
    validateChapter3(state(),'chapter4')
  }
  function tick(delay?:number){
    const due=state().queue[0].dueAt
    if(delay!==undefined)expect(due-now).toBe(delay)
    expect(chapter4Action(save,{type:'tick'},due-1)).toBe(save)
    now=due
    step({type:'tick'})
  }
  function send(thread:'sophie'|'unknown-number'){
    expect(chapter3Options(state(),thread)).toHaveLength(3)
    expect(chapter4Action(save,{type:'send',thread},now)).toBe(save)
    step({type:'draft',thread,index})
    step({type:'send',thread})
  }
  send('sophie')
  while(state().queue.length)tick()
  expect(phoneHistory(save).find(x=>x.id==='TA-S40-CALL')?.label).toBe('Incoming call')
  step({type:'answer-daniel'})
  for(const clip of [1,2,3,4] as const){
    expect(state().danielClip).toBe(clip)
    expect(state().queue).toHaveLength(0)
    expect(chapter3Options(state(),'unknown-number')).toHaveLength(0)
    expect(chapter3Options(state(),'sophie')).toHaveLength(0)
    now+=10000
    step({type:'finish-clip',clip})
    if(clip===1||clip===2)send('unknown-number')
  }
  expect(state().lines.at(-1)?.text).toBe('Call ended.')
  expect(state().lines.filter(l=>l.text==='The Blue Boat.')).toHaveLength(1)
  expect(chapter4Typing(state())).toBe(false)
  tick(3000)
  expect(state().lines.at(-1)?.text).toBe('Well?')
  tick()
  send('sophie')
  tick()
  expect(state().lines.at(-1)?.text).toBe(['Oh my God.','He remembered…','He laughed?'][index])
  expect(chapter4Typing(state())).toBe(true)
  tick(1600)
  expect(chapter4Typing(state())).toBe(false)
  tick(4000)
  expect(state().lines.at(-1)?.text).toBe("That's my brother.")
  tick(1300)
  expect(state().lines.at(-1)?.text).toBe("He's alive.")
  expect(chapter4Typing(state())).toBe(false)
  tick(5000)
  expect(state().lines.at(-1)?.text).toBe('I get to be his little sister again.')
  expect(state().complete).toBe(false)
  tick(4500)
  expect(state().complete).toBe(true)
  expect(state().lines.some(l=>l.id.includes('C10')||l.thread==='group')).toBe(false)
  expect(save.deliveredEvents.filter(id=>id==='TA-S40-COMPLETE')).toHaveLength(1)
  expect(chapter5Action(save,{type:'start-private-v13'},now).chapter5?.queue[0].text).toBe('There was a call last night.')
})

it('pins in-progress pre-revision saves to their former choices and private drafts',()=>{
  const old={...start().chapter4!,blueBoat:undefined,turn:7,draft:2}
  validateChapter3(old,'chapter4')
  expect(chapter3Options(old,'unknown-number')).toEqual(chapter4PreviousCall[1][7][2])
  const morning={...old,episode4Polished:undefined,scene:41,turn:2}
  validateChapter3(morning,'chapter5')
  expect(chapter3Options(morning,'hayes')).toEqual(chapter5PreviousMorning[1][2][2])
})
