import { startRecoveryMission, swapRecoveryBlocks, type RecoveryMission } from './recoveryPuzzle'
import type { GameSave } from './types'

export const recoveryLevels = [
  {target:30,moves:20},{target:35,moves:20},{target:40,moves:20},{target:45,moves:20},
  {target:45,moves:19},{target:50,moves:19},{target:55,moves:19},{target:60,moves:18},
]
export type CampaignRecovery = { completed: number; active?: { level:number; puzzle:RecoveryMission }; failures?:number; failedLevel?:number }
export type CampaignRecoveryAction =
  | {type:'open'|'retry'|'assist';level:number}
  | {type:'swap';from:number;to:number}
  | {type:'test-win'}

export function missionLimit(save:GameSave) {
  if (!save.masterScene04?.traceInstalled&&!(save.masterScene04?.revision==='v10'&&save.deliveredEvents.includes('TA-S04-SCENE05-UNLOCKED'))) return 0
  if (save.chapter2Finale?.sessions.audio && save.chapter2Finale.sessions.audio.turn >= 2) return 8
  if (save.chapter2Recovery?.scene === 15 && save.chapter2Recovery.turn >= 1) return 6
  return save.masterScene05?.complete ? 4 : 2
}
export function migrateCampaignRecovery(save:GameSave):GameSave {
  if (save.traceCampaign || !save.prologue?.scene01?.openingV8) return save
  const completed = save.chapter2Finale?.audioRead !== undefined ? 8
    : save.chapter2Recovery?.recovered ? 6 : save.masterScene05?.recovered ? 4 : 0
  return {...save,traceCampaign:{completed},
    ...(save.masterScene05?.recoveryAnimation&&!save.masterScene05.recovered
      ?{masterScene05:{...save.masterScene05,recoveryAnimation:undefined}}:{}),
    ...(save.chapter2Recovery&&!save.chapter2Recovery.recovered?{chapter2Recovery:{...save.chapter2Recovery,readyAt:undefined}}:{}),
    ...(save.chapter2Finale?.audioReadyAt!==undefined?{chapter2Finale:{...save.chapter2Finale,audioReadyAt:undefined}}:{}),
  }
}
export function campaignRecoveryAction(save:GameSave, action:CampaignRecoveryAction, allowShortcut=false):GameSave {
  const progress=save.traceCampaign
  if (!progress) return save
  const active=progress.active
  const put=(next:CampaignRecovery)=>({...save,traceCampaign:next})
  if ('level' in action) {
    const level=action.level
    const config=recoveryLevels[level-1]
    if (!config || level>Math.min(missionLimit(save),progress.completed+1)) return save
    const same=active?.level===level
    if(action.type==='open'&&same&&active.puzzle.recovered<active.puzzle.target)return save
    if(action.type!=='open'&&(!same||active.puzzle.moves!==0||active.puzzle.recovered>=active.puzzle.target)) return save
    const assists=progress.failedLevel===level?(progress.failures??0):0
    if(action.type==='assist'&&assists<2)return save
    return put({...progress,active:{level,puzzle:startRecoveryMission(level,config.target,config.moves+(action.type==='assist'?6:0))}})
  }
  if (!active || active.level>missionLimit(save) || active.puzzle.recovered>=active.puzzle.target) return save
  const puzzle=action.type==='swap'?swapRecoveryBlocks(active.puzzle,action.from,action.to)
    :allowShortcut?{...active.puzzle,recovered:active.puzzle.target}:active.puzzle
  if (puzzle===active.puzzle)return save
  const won=puzzle.recovered>=puzzle.target
  return put({...progress,active:{...active,puzzle},completed:won?Math.max(progress.completed,active.level):progress.completed,
    ...(!won&&puzzle.moves===0?{failedLevel:active.level,failures:(progress.failedLevel===active.level?progress.failures??0:0)+1}:{})})
}

export function validateCampaignRecovery(value:unknown) {
  if(value===undefined)return
  const p=value as CampaignRecovery
  const integer=(value:number,min:number,max:number)=>Number.isInteger(value)&&value>=min&&value<=max
  const active=p?.active
  const puzzle=active?.puzzle
  if(!p||!integer(p.completed,0,8)||p.failures!==undefined&&!integer(p.failures,1,Number.MAX_SAFE_INTEGER)
    ||p.failedLevel!==undefined&&!integer(p.failedLevel,1,8)
    ||active!==undefined&&(!active||!integer(active.level,1,Math.min(8,p.completed+1))||!puzzle
      ||!integer(puzzle.seed,0,0xffffffff)||!integer(puzzle.moves,0,26)||!integer(puzzle.recovered,0,Number.MAX_SAFE_INTEGER)
      ||puzzle.target!==recoveryLevels[active.level-1].target||!Array.isArray(puzzle.board)||puzzle.board.length!==36
      ||!puzzle.board.every(block=>integer(block,0,4))))
    throw new Error('Invalid TRACE mission save')
}
