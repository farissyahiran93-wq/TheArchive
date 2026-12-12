import { describe, expect, it } from 'vitest'
import { masterScene05Action as act, validateMasterScene05 } from './masterScene05'
import { selectMasterCaseFile } from './masterCaseFile'
import { newGame, type GameSave } from './types'

function before():GameSave {return {...newGame(),masterScene04:{version:1,revision:'v13',opened:true,beat:1,messages:[],status:'accepted',inspected:false,complete:true,preview:false},deliveredEvents:['TA-S04-SCENE05-UNLOCKED']}}
function drain(s:GameSave){while(s.masterScene05?.pending){s=act(s,{type:'tick'},s.masterScene05.pending.dueAt);validateMasterScene05(JSON.parse(JSON.stringify(s.masterScene05)))}return s}
describe('V13 notes delivery',()=>{
 it('does not start before the Scene 04 unlock receipt',()=>{const save={...before(),deliveredEvents:[]};expect(act(save,{type:'start'},100)).toBe(save)})
 for(let option=0;option<3;option++)it(`delivers notes and branch ${option+1} without recovery`,()=>{
  let s=act(before(),{type:'start'},100)
  expect(s.evidence['TA-V13-DANIEL-NOTES']).toBeUndefined()
  s=drain(s)
  expect(s.evidence['TA-V13-DANIEL-NOTES']).toBeDefined()
  expect(s.masterScene05?.messages.filter(m=>m.id==='TA-V13-S05-NOTES-DELIVERED')).toHaveLength(1)
  expect(selectMasterCaseFile(s)?.nodes.some(n=>n.id==='TA-V13-DANIEL-NOTES')).toBe(true)
  s=act(s,{type:'draft',index:option});s=drain(act(s,{type:'send'},100000))
  expect(s.masterScene05?.complete).toBe(true)
  expect(s.deliveredEvents).toContain('TA-S05-SCENE06-UNLOCKED')
  expect(s.masterScene05?.recovered).toBe(false)
  expect(s.masterScene05?.packageStatus).toBe('conversation')
  expect(act(s,{type:'tick'},200000)).toBe(s)
 })
})
