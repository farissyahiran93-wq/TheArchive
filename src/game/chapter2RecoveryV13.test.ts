import { describe, expect, it } from 'vitest'
import { advanceChapter2Recovery, chapter2RecoveryAction, validateChapter2Recovery, earlierExportId, discrepancyId, reconstructionId } from './chapter2Recovery'
import { selectMasterCaseFile } from './masterCaseFile'
import { newGame, type GameSave } from './types'

function drain(s:GameSave):GameSave {
 for(let i=0;i<30&&s.chapter2Recovery?.queue.length;i++){
  const p=s.chapter2Recovery; s=advanceChapter2Recovery(s,p.queue[0].dueAt)
  validateChapter2Recovery(JSON.parse(JSON.stringify(s.chapter2Recovery)))
 }
 return s
}
function choose(s:GameSave,option:number):GameSave {
 const old=s.chapter2Recovery!.lines.length
 s=chapter2RecoveryAction(s,{type:'draft',option})
 expect(s.chapter2Recovery!.lines.length).toBe(old)
 s=chapter2RecoveryAction(s,{type:'send'},Date.now())
 return drain(s)
}
describe('V13 Scene 14 and 15',()=>{
 for(let option=0;option<3;option++)it(`delivers evidence and advances on branch ${option+1} without recovery`,()=>{
  let s:GameSave={...newGame(),deliveredEvents:['TA-V13-CAMPAIGN','TA-S13-COMPLETE'],traceCampaign:{flow:'v11',completed:0},evidence:{'TA-V13-DANIEL-NOTES':{id:'TA-V13-DANIEL-NOTES',source:'Cipher',collectedAt:1,verified:false}}}
  s=drain(advanceChapter2Recovery(s,1000))
  expect(s.chapter2Recovery?.scene).toBe(14)
  expect(s.evidence[earlierExportId]).toBeDefined();expect(s.evidence[discrepancyId]).toBeDefined()
  expect(selectMasterCaseFile(s)?.nodes.some(node=>node.id===earlierExportId)).toBe(true)
  expect(s.chapter2Recovery?.transferred).toBe(false);expect(s.chapter2Recovery?.compared).toBe(false)
  s=choose(s,option)
  expect(s.deliveredEvents).toContain('TA-S14-COMPLETE')
  expect(s.chapter2Recovery?.scene).toBe(15);expect(s.evidence[reconstructionId]).toBeDefined()
  expect(selectMasterCaseFile(s)?.nodes.some(node=>node.id===reconstructionId)).toBe(true)
  s=choose(s,option)
  expect(s.deliveredEvents).toContain('TA-S15-COMPLETE')
  expect(s.chapter2Recovery?.recovered).toBe(false)
  expect(s.traceCampaign?.completed).toBe(0)
  expect(advanceChapter2Recovery(s,Date.now())).toBe(s)
  expect(s.deliveredEvents.filter(x=>x==='TA-S15-COMPLETE')).toHaveLength(1)
 })
})
