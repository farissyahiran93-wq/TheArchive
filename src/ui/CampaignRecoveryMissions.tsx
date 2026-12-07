import { useState } from 'react'
import { missionLimit, recoveryLevels } from '../game/campaignRecovery'
import { swapRecoveryBlocks } from '../game/recoveryPuzzle'
import { playtestEnabled } from '../game/playtest'
import { useGameStore } from '../game/store'
import { RecoveryGrid } from './TraceRecoveryPreview'

export function CampaignRecoveryMissions() {
  const save=useGameStore(s=>s.save)
  const act=useGameStore(s=>s.campaignRecoveryAction)
  const [visible,setVisible]=useState(true)
  const campaign=save.traceCampaign
  if(!campaign)return null
  const limit=missionLimit(save)
  const active=campaign.active
  const won=!!active&&active.puzzle.recovered>=active.puzzle.target
  const lost=!!active&&!won&&!active.puzzle.moves
  return <section className="trace-module trace-puzzle-preview" aria-label="Campaign recovery missions">
    <h2>{campaign.flow==='v11'?`DATA BLOCK ${String(active?.level??Math.min(campaign.completed+1,2)).padStart(3,'0')}`:'Recovery missions'}</h2>
    <nav aria-label="Recovery missions">{recoveryLevels.slice(0,limit).map((_,i)=>
      <button key={i} disabled={i>campaign.completed} aria-current={visible&&active?.level===i+1?'step':undefined}
        onClick={()=>{setVisible(true);act({type:'open',level:i+1})}}>{i<campaign.completed?'Replay level':campaign.flow==='v11'?(active?.level===i+1&&active.puzzle.recovered<active.puzzle.target?'RESUME RECOVERY · Level':'START RECOVERY · Level'):'Level'} {i+1}</button>)}</nav>
    {active&&visible&&<div>
      <h3>Level {active.level}</h3>
      <p aria-live="polite">Moves remaining {active.puzzle.moves} · Data blocks recovered {Math.min(active.puzzle.target,active.puzzle.recovered)}/{active.puzzle.target}</p>
      <RecoveryGrid reduceMotion={save.settings.reduceMotion} key={active.level+':'+(campaign.failures??0)} mission={active.puzzle} onSwap={(from,to)=>{
        const valid=swapRecoveryBlocks(active.puzzle,from,to)!==active.puzzle
        if(valid)act({type:'swap',from,to})
        return valid
      }}/>
      {won&&<p role="status">Mission complete.</p>}
      {active.puzzle.technicalRecovery&&campaign.flow==='v11'&&<div role="alert"><p>This board cannot continue safely. Restart without a penalty.</p><button onClick={()=>act({type:'technical-restart'})}>Restart level safely</button></div>}
      {lost&&<><p role="status">Out of moves. You can retry for free.</p>
        <button onClick={()=>act({type:'retry',level:active.level})}>Retry</button>
        {campaign.failedLevel===active.level&&(campaign.failures??0)>=2&&<button onClick={()=>act({type:'assist',level:active.level})}>Retry with 6 extra moves</button>}</>}
      {playtestEnabled&&!won&&!lost&&<button onClick={()=>act({type:'test-win'})}>Complete level · playtest</button>}
      <button onClick={()=>setVisible(false)}>Close mission</button>
    </div>}
  </section>
}
