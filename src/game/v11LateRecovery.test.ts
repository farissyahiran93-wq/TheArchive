import { expect,it } from 'vitest'
import { campaignRecoveryAction,missionLimit,v11LateMissions,v11RecoveryPercent,v11RecoveryReceipt } from './campaignRecovery'
import { resumeV11RecoveryStory,validateChapter3 } from './chapter3'
import { recoveryMove } from './recoveryPuzzle'
import { newGame,type GameSave } from './types'

it.each(v11LateMissions)('holds Scene $scene until genuine recovery',({level,scene,stage})=>{
 let save={...newGame(),traceCampaign:{flow:'v11',completed:level-1},masterScene04:{traceInstalled:true},
  deliveredEvents:v11LateMissions.filter(mission=>mission.level<level).map(mission=>v11RecoveryReceipt(mission.level)),
  [stage]:{scene:scene-1,turn:10,lines:[],queue:[],complete:false}} as GameSave
 const checkpoint=JSON.parse(JSON.stringify(save[stage]))
 expect(()=>validateChapter3(checkpoint,stage,true)).not.toThrow()
 expect(()=>validateChapter3(checkpoint,stage)).toThrow('Invalid')
 expect(missionLimit(save)).toBe(level)
 expect(resumeV11RecoveryStory(save,100)).toBe(save)
 save=campaignRecoveryAction(save,{type:'open',level})
 for(let i=0;i<20&&save.traceCampaign!.completed<level;i++){
  const puzzle=save.traceCampaign!.active!.puzzle
  const [from,to]=recoveryMove(puzzle.board,'special-v11')!
  save=campaignRecoveryAction(save,{type:'swap',from,to})
 }
 expect(save.deliveredEvents.filter(id=>id===v11RecoveryReceipt(level))).toHaveLength(1)
 expect(v11RecoveryPercent(save)).toBe(level*10)
 const resumed=resumeV11RecoveryStory(save,200)
 expect(resumed[stage]?.scene).toBe(scene)
 expect(resumeV11RecoveryStory(resumed,300)).toBe(resumed)
})
