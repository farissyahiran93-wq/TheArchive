import { boostRecovery, type RecoveryBoost } from './recoveryPuzzle'
import { restartRecoveryAfterTechnicalFailure, startRecoveryMission, swapRecoveryBlocks, type RecoveryMission } from './recoveryPuzzle'
import type { GameSave } from './types'

export const recoveryLevels = [
  {target:30,moves:20},{target:35,moves:20},{target:40,moves:20},{target:45,moves:20},
  {target:45,moves:19},{target:50,moves:19},{target:55,moves:19},{target:60,moves:18},
]
export const v11RecoveryLevels = [...recoveryLevels,{target:60,moves:19},{target:65,moves:19}]
export type RecoveryLives = { count:number; nextAt?:number }
export const recoveryLifeInterval = 30 * 60 * 1000
export const recoveryMaxLives = 5
export function recoveryLivesAt(lives:RecoveryLives|undefined, now:number):RecoveryLives {
  if(!lives)return {count:recoveryMaxLives}
  if(lives.count>=recoveryMaxLives||lives.nextAt===undefined||now<lives.nextAt)return lives
  const restored=Math.min(recoveryMaxLives-lives.count,1+Math.floor((now-lives.nextAt)/recoveryLifeInterval))
  const count=lives.count+restored
  return count===recoveryMaxLives?{count}:{count,nextAt:lives.nextAt+restored*recoveryLifeInterval}
}
export const starterBoosters = { hammer:3, freeSwap:3, shuffle:2, charge:2, moves:2 }
export type CampaignRecovery = { flow?: 'v11'; lives?: RecoveryLives; boosters?: typeof starterBoosters; completed: number; active?: { level:number; puzzle:RecoveryMission }; failures?:number; failedLevel?:number }
export type CampaignRecoveryAction =
  | {type:'open'|'retry'|'assist';level:number}
  | {type:'boost'; boost:RecoveryBoost; expected:RecoveryMission}
  | {type:'restore-boosters'}
  | {type:'swap';from:number;to:number}
  | {type:'test-win'|'technical-restart'|'restore-lives'|'refresh-lives'}

export const v11LateMissions = [
 {level:5,scene:23,stage:'chapter3'},
 {level:6,scene:28,stage:'chapter3'},
 {level:7,scene:35,stage:'chapter4'},
 {level:8,scene:39,stage:'chapter4'},
 {level:9,scene:45,stage:'chapter5'},
 {level:10,scene:48,stage:'chapter5'},
] as const

export function missionLimit(save:GameSave) {
  if(save.deliveredEvents.includes('TA-V13-CAMPAIGN'))return 0
  if (import.meta.env.MODE==='public-soft-launch') {
    if (!save.masterScene04?.traceInstalled && !(save.masterScene04?.revision==='v10' && save.deliveredEvents.includes('TA-S04-SCENE05-UNLOCKED'))) return 0
    return save.traceCampaign?.flow==='v11' ? (save.masterScene05?.complete ? 2 : 1) : (save.masterScene05?.complete ? 4 : 2)
  }
  if (save.traceCampaign?.flow==='v11') {
    if (!save.masterScene04?.traceInstalled) return 0
    const upcoming=v11LateMissions.find(mission=>{
      const stage=save[mission.stage]
      return stage?.scene===mission.scene-1&&stage.turn===10&&!stage.queue.length
    })
    if(upcoming)return upcoming.level
    if(save.chapter3)return Math.max(4,save.traceCampaign.completed)
    if ((save.chapter2Finale?.sessions.audio?.turn??0)>=2) return 4
    if (save.chapter2Recovery?.scene===15&&save.chapter2Recovery.turn>=1) return 3
    return Math.max(Math.min(save.traceCampaign.completed,4),save.masterScene05?.complete?2:1)
  }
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
export function campaignRecoveryAction(save:GameSave, action:CampaignRecoveryAction, allowShortcut=false, now=Date.now()):GameSave {
  if(save.deliveredEvents.includes('TA-V13-CAMPAIGN'))return save
  const progress=save.traceCampaign
  if (!progress) return save
  const active=progress.active
  const lives=progress.flow==='v11'?recoveryLivesAt(progress.lives,now):undefined
  const put=(next:CampaignRecovery)=>({...save,traceCampaign:next})
  if(action.type==='refresh-lives')return progress.flow==='v11'&&progress.lives&&lives!==progress.lives?put({...progress,lives}):save
  if(action.type==='restore-lives')return progress.flow==='v11'&&allowShortcut&&lives?.count!==recoveryMaxLives?put({...progress,lives:{count:recoveryMaxLives}}):save
  if(action.type==='restore-boosters')return progress.flow==='v11'&&allowShortcut?put({...progress,boosters:{...starterBoosters}}):save
  if ('level' in action) {
    const level=action.level
    const config=(progress.flow==='v11'?v11RecoveryLevels:recoveryLevels)[level-1]
    if (!config || level>Math.min(missionLimit(save),progress.completed+1)) return save
    const same=active?.level===level
    if(progress.flow==='v11'&&lives?.count===0&&!(action.type==='open'&&same&&active.puzzle.moves>0&&!active.puzzle.technicalRecovery))return lives!==progress.lives?put({...progress,lives}):save
    if(action.type==='open'&&same&&active.puzzle.recovered<active.puzzle.target)return save
    if(action.type!=='open'&&(!same||active.puzzle.moves!==0||active.puzzle.recovered>=active.puzzle.target)) return save
    const assists=progress.failedLevel===level?(progress.failures??0):0
    if(action.type==='assist'&&assists<2)return save
    return put({...progress,...(lives?{lives}:{}),active:{level,puzzle:startRecoveryMission(level,config.target,config.moves+(action.type==='assist'?6:0),progress.flow==='v11'?'special-v11':undefined)}})
  }
  if(action.type==='technical-restart'){
    if(!active||progress.flow!=='v11'||!active.puzzle.technicalRecovery)return save
    return put({...progress,active:{...active,puzzle:restartRecoveryAfterTechnicalFailure(active.puzzle,v11RecoveryLevels[active.level-1].moves)}})
  }
  if (!active || active.level>missionLimit(save) || active.puzzle.recovered>=active.puzzle.target) return save
  const inventory=progress.boosters??starterBoosters
  if(action.type==='boost'&&(progress.flow!=='v11'||action.expected!==active.puzzle||!(inventory[action.boost.kind]>0)))return save
  const puzzle=action.type==='boost'?boostRecovery(active.puzzle,action.boost):action.type==='swap'?swapRecoveryBlocks(active.puzzle,action.from,action.to)
    :allowShortcut?{...active.puzzle,recovered:active.puzzle.target}:active.puzzle
  if (puzzle===active.puzzle)return save
  const won=puzzle.recovered>=puzzle.target
  const failed=!won&&puzzle.moves===0&&!puzzle.technicalRecovery
  const nextLives=failed&&lives?{count:Math.max(0,lives.count-1),nextAt:lives.nextAt??now+recoveryLifeInterval}:lives
  const next=put({...progress,...(action.type==='boost'?{boosters:{...inventory,[action.boost.kind]:inventory[action.boost.kind]-1}}:{}),...(nextLives?{lives:nextLives}:{}),active:{...active,puzzle},completed:won?Math.max(progress.completed,active.level):progress.completed,
    ...(failed?{failedLevel:active.level,failures:(progress.failedLevel===active.level?progress.failures??0:0)+1}:{})})
  const receipt=v11RecoveryReceipt(active.level)
  if(!won||progress.flow!=='v11'||save.deliveredEvents.includes(receipt))return next
  return {...next,deliveredEvents:[...next.deliveredEvents,receipt],...(active.level===1?{evidence:{...next.evidence,'TA-PH-MESSAGE-JUNE-01':next.evidence['TA-PH-MESSAGE-JUNE-01']??{id:'TA-PH-MESSAGE-JUNE-01',source:'Partial recovered message · recipient and provenance unverified',collectedAt:now,verified:false}}}:{})}

}

export function validateCampaignRecovery(value:unknown) {
  if(value===undefined)return
  const p=value as CampaignRecovery
  const integer=(value:number,min:number,max:number)=>Number.isInteger(value)&&value>=min&&value<=max
  const active=p?.active
  const puzzle=active?.puzzle
  if(!p||p.boosters!==undefined&&(p.flow!=='v11'||!p.boosters||Object.entries(starterBoosters).some(([key,max])=>!integer(p.boosters![key as keyof typeof starterBoosters],0,max)))||p.flow!==undefined&&p.flow!=='v11'||p.lives!==undefined&&(p.flow!=='v11'||!p.lives||!integer(p.lives.count,0,recoveryMaxLives)||p.lives.count<recoveryMaxLives&&(!Number.isFinite(p.lives.nextAt)||p.lives.nextAt!<0)||p.lives.count===recoveryMaxLives&&p.lives.nextAt!==undefined)||!integer(p.completed,0,p.flow==='v11'?10:8)||p.failures!==undefined&&!integer(p.failures,1,Number.MAX_SAFE_INTEGER)
    ||p.failedLevel!==undefined&&!integer(p.failedLevel,1,p.flow==='v11'?10:8)
    ||active!==undefined&&(!active||!integer(active.level,1,Math.min(p.flow==='v11'?10:8,p.completed+1))||!puzzle
      ||!integer(puzzle.seed,0,0xffffffff)||!integer(puzzle.moves,0,26)||!integer(puzzle.recovered,0,Number.MAX_SAFE_INTEGER)
      ||puzzle.target!==(p.flow==='v11'?v11RecoveryLevels:recoveryLevels)[active.level-1].target||!Array.isArray(puzzle.board)||puzzle.board.length!==36
      ||puzzle.rules!==undefined&&puzzle.rules!=='special-v11'||puzzle.rules==='special-v11'&&p.flow!=='v11'
      ||puzzle.technicalRecovery!==undefined&&(puzzle.technicalRecovery!==true||puzzle.rules!=='special-v11')
      ||!puzzle.board.every(block=>integer(block,0,puzzle.rules==='special-v11'?29:4))))
    throw new Error('Invalid TRACE mission save')
}

export const v11RecoveryReceipt=(level:number)=>'TA-V11-RECOVERY-'+String(level).padStart(3,'0')
export function v11RecoveryPercent(save:GameSave) {
  for(let level=import.meta.env.MODE==='public-soft-launch'?2:v11RecoveryLevels.length;level>=1;level--)if(save.deliveredEvents.includes(v11RecoveryReceipt(level)))return level*10
  return 0
}
