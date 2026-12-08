import { useEffect, useState } from 'react'
import { missionLimit, v11RecoveryLevels, recoveryLivesAt, starterBoosters, v11RecoveryPercent } from '../game/campaignRecovery'
import { playtestEnabled } from '../game/playtest'
import { boostRecovery, recoveryBoostFootprint, swapRecoveryBlocks, type RecoveryBoost } from '../game/recoveryPuzzle'
import { useGameStore } from '../game/store'
import { useCaseNavigation } from './CaseNavigation'
import { MasterTrace } from './MasterTrace'
import { RecoveryGrid } from './TraceRecoveryPreview'
import { usePhoneBack } from './usePhoneBack'
import './v11-trace.css'

export function V11Trace({onHome}:{onHome:()=>void}) {
 const save=useGameStore(s=>s.save)
 const act=useGameStore(s=>s.campaignRecoveryAction)
 const navigation=useCaseNavigation()
 const [selected,setSelected]=useState<RecoveryBoost['kind']>()
 const [target,setTarget]=useState<number>()
 const [animating,setAnimating]=useState(false)
 const campaign=save.traceCampaign
 const [clock,setClock]=useState(Date.now)
 useEffect(()=>{const timer=window.setInterval(()=>setClock(Date.now()),1000);return()=>window.clearInterval(timer)},[])
 useEffect(()=>{if(campaign?.flow==='v11'&&campaign.lives?.nextAt!==undefined&&clock>=campaign.lives.nextAt)act({type:'refresh-lives'})},[act,campaign?.flow,campaign?.lives?.nextAt,clock])
 const active=campaign?.active
 const [screen,setScreen]=useState<'dashboard'|'game'|'archive'>(()=>active&&active.puzzle.recovered<active.puzzle.target?'game':'dashboard')
 usePhoneBack(()=>setScreen('dashboard'),screen==='game')
 const unlocked=save.deliveredEvents.includes('TA-V11-RECOVERY-001')
 const progress=v11RecoveryPercent(save)
 if(!campaign)return null
 const won=!!active&&active.puzzle.recovered>=active.puzzle.target
 const lost=!!active&&!won&&active.puzzle.moves===0
 const status=active?.puzzle.technicalRecovery
 const lives=recoveryLivesAt(campaign.lives,clock)
 const remaining=lives.nextAt===undefined?0:Math.max(0,Math.ceil((lives.nextAt-clock)/1000))
 const lifeWait=`${Math.floor(remaining/60)}:${String(remaining%60).padStart(2,'0')}`
 const start=(level:number)=>{act({type:'open',level});setScreen('game')}
 const inventory=campaign.boosters??starterBoosters
 const applyBoost=(boost:RecoveryBoost)=>{
  if(!active||boostRecovery(active.puzzle,boost)===active.puzzle)return false
  act({type:'boost',boost,expected:active.puzzle})
  setSelected(undefined);setTarget(undefined)
  return true
 }
 const boostLabels={hammer:'Hammer',freeSwap:'Swap',shuffle:'Shuffle',charge:'Charge',moves:'+5 Moves'} as const
 const returnToConversation=()=>{
  const chapter=save.chapter5??save.chapter4??save.chapter3
  if(!chapter){navigation.openCharacter('unknown');return}
  const destination=chapter.queue[0]?.thread??chapter.lines.at(-1)?.thread??'unknown'
  navigation.openCallThread(destination)
 }
 if(screen==='archive')return <MasterTrace onHome={onHome} onBackToRecovery={()=>setScreen('dashboard')}/>
 const block=String(active?.level??1).padStart(3,'0')
 if(screen==='game'&&active) {
  if(won)return <section className="v11-trace v11-result" aria-label="Recovery result">
   <small>TRACE · DATA BLOCK {block}</small><h1>RECOVERY SUCCESSFUL</h1><p>Data block recovered · Archive fragment unlocked</p>
   <div role="progressbar" aria-label="Archive recovery" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{width:progress+'%'}}/></div><strong>{progress}% archive recovered</strong>
   <button onClick={returnToConversation}>RETURN TO CONVERSATION</button><button onClick={()=>setScreen('dashboard')}>BACK TO TRACE</button>
  </section>
  return <section className="v11-trace v11-game" aria-label="TRACE recovery gameplay">
   <div className="v11-game-header"><button aria-label="Pause recovery" onClick={()=>setScreen('dashboard')}>‹ TRACE</button><strong>TRACE RECOVERY</strong><span>BLOCK {block}</span></div>
   <div className="v11-game-stats" aria-label="Recovery objectives"><div><small>MOVES</small><strong>{active.puzzle.moves}</strong></div><div><small>DATA RECOVERED</small><strong>{Math.min(active.puzzle.target,active.puzzle.recovered)} / {active.puzzle.target}</strong></div><div><small>LIVES</small><strong>{lives.count} / 5</strong></div></div>
   <p className="v11-game-announcement" aria-live="polite">Moves remaining {active.puzzle.moves} · Data blocks recovered {Math.min(active.puzzle.target,active.puzzle.recovered)}/{active.puzzle.target}</p>
   <div className="v11-game-board"><RecoveryGrid onAnimatingChange={setAnimating} reduceMotion={save.settings.reduceMotion} key={active.level+':'+(campaign.failures??0)} mission={active.puzzle} targets={target!==undefined&&(selected==='hammer'||selected==='charge')?recoveryBoostFootprint(selected,target):undefined} freeSwap={selected==='freeSwap'} onTarget={selected==='hammer'||selected==='charge'?setTarget:undefined} onSwap={(from,to)=>{
    if(selected==='freeSwap')return applyBoost({kind:'freeSwap',from,to})
    const valid=swapRecoveryBlocks(active.puzzle,from,to)!==active.puzzle
    if(valid)act({type:'swap',from,to})
    return valid
   }}/></div>
   {!lost&&!status&&<div className="v11-boosters" aria-label="Recovery boosters">
    {(Object.keys(boostLabels) as (keyof typeof boostLabels)[]).map(kind=><button key={kind} aria-pressed={selected===kind} disabled={animating||!inventory[kind]||kind==='moves'&&active.puzzle.moves>21} onClick={()=>{
     if(kind==='shuffle'||kind==='moves'){applyBoost({kind});return}
     setSelected(selected===kind?undefined:kind);setTarget(undefined)
    }}>{boostLabels[kind]} ×{inventory[kind]}</button>)}
    {selected&&<div className="v11-boost-target">
     <span>{target!==undefined?`Row ${Math.floor(target/6)+1}, column ${target%6+1}`:selected==='freeSwap'?'Select adjacent tiles':'Select a target'}</span>
     {target!==undefined&&(selected==='hammer'||selected==='charge')&&<button disabled={animating} onClick={()=>applyBoost({kind:selected,cell:target})}>Confirm</button>}
     <button onClick={()=>{setSelected(undefined);setTarget(undefined)}}>Cancel</button>
    </div>}
   </div>}
   <div className="v11-game-controls">
    {status?<div role="alert"><span>Board unavailable. Restart without a penalty.</span><button onClick={()=>act({type:'technical-restart'})}>Restart level safely</button></div>
     :lost?<div role="status"><span>{lives.count===0?`No lives · next in ${lifeWait}`:'Out of moves.'}</span><button disabled={lives.count===0} onClick={()=>act({type:'retry',level:active.level})}>Retry</button>{campaign.failedLevel===active.level&&(campaign.failures??0)>=2&&<button onClick={()=>act({type:'assist',level:active.level})}>Retry with extra moves</button>}</div>
     :<span>Match three or more data fragments.</span>}
    {playtestEnabled&&lives.count<5&&<button onClick={()=>act({type:'restore-lives'})}>Restore lives · playtest</button>}
    {playtestEnabled&&!won&&!lost&&!status&&<button onClick={()=>act({type:'test-win'})}>Complete level · playtest</button>}
   </div>
  </section>
 }
 return <section className="v11-trace" aria-label="TRACE Archive Recovery Terminal">
  <header><button onClick={onHome}>‹ Phone</button><div><strong>TRACE</strong><small>ARCHIVE RECOVERY TERMINAL</small></div></header>
  <div className="v11-trace-body">
   {unlocked&&save.masterScene05?.packageStatus==='installed'&&<button onClick={()=>setScreen('archive')}>OPEN RECOVERED ARCHIVE</button>}
   <p className="v11-trace-label">TARGET ARCHIVE</p><h1>Daniel Mercer’s Phone Archive</h1>
   <p className="v11-trace-connected">● Secure connection established · {lives.count} / 5 lives{lives.count<5?` · next in ${lifeWait}`:''}</p>
   <section className="v11-trace-progress"><small>ARCHIVE RECOVERED</small><strong>{progress}%</strong><div role="progressbar" aria-label="Archive recovery" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{width:progress+'%'}}/></div><p>{100-progress}% remains encrypted</p></section>
   <section className="v11-trace-log"><small>SYSTEM TERMINAL</small><p>› Secure archive connection established.</p><p>› {unlocked?'First archive block recovered.':'Encrypted block detected. Recovery available.'}</p></section>
   <section className="v11-trace-log" aria-label="Recovery block status"><small>RECOVERY BLOCKS</small>{v11RecoveryLevels.map((_,i)=>i+1).map(level=>{
    const done=campaign.completed>=level
    const available=level<=missionLimit(save)
    return <p key={level}>DATA BLOCK {String(level).padStart(3,'0')} · {done?'COMPLETED':available?'AVAILABLE':'LOCKED'}</p>
   })}</section>
   <section className="v11-trace-missions" aria-label="Campaign recovery missions"><h2>Recovery missions</h2><nav aria-label="Recovery missions">{v11RecoveryLevels.slice(0,missionLimit(save)).map((_,i)=>{
    const level=i+1,resume=active?.level===level&&!won
    return <button key={level} disabled={i>campaign.completed||lives.count===0&&!resume} onClick={()=>start(level)}>{i<campaign.completed?'Replay level':resume?'RESUME RECOVERY · Level':'START RECOVERY · Level'} {level}</button>
   })}</nav></section>
   {unlocked&&<section className="v11-trace-success" role="status"><strong>RECOVERY SUCCESSFUL</strong><p>Data block recovered · Archive fragment unlocked</p><button onClick={returnToConversation}>RETURN TO CONVERSATION</button></section>}
  </div>
 </section>
}
