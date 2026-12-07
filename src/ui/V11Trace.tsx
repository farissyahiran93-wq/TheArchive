import { useCaseNavigation } from './CaseNavigation'
import { useGameStore } from '../game/store'
import { CampaignRecoveryMissions } from './CampaignRecoveryMissions'
import './v11-trace.css'

export function V11Trace({onHome}:{onHome:()=>void}) {
 const save=useGameStore(s=>s.save)
 const navigation=useCaseNavigation()
 const unlocked=save.deliveredEvents.includes('TA-V11-RECOVERY-001')
 const progress=save.deliveredEvents.includes('TA-V11-RECOVERY-002')?20:unlocked?10:0
 return <section className="v11-trace" aria-label="TRACE Archive Recovery Terminal">
  <header><button onClick={onHome}>‹ Phone</button><div><strong>TRACE</strong><small>ARCHIVE RECOVERY TERMINAL</small></div></header>
  <div className="v11-trace-body">
   <p className="v11-trace-label">TARGET ARCHIVE</p><h1>Daniel Mercer’s Phone Archive</h1>
   <p className="v11-trace-connected">● Secure connection established</p>
   <section className="v11-trace-progress"><small>ARCHIVE RECOVERED</small><strong>{progress}%</strong><div role="progressbar" aria-label="Archive recovery" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{width:progress+'%'}}/></div><p>{100-progress}% remains encrypted</p></section>
   <section className="v11-trace-log"><small>SYSTEM TERMINAL</small><p>› Secure archive connection established.</p><p>› {unlocked?'First archive block recovered.':'Encrypted block detected. Recovery available.'}</p></section>
   <section className="v11-trace-log" aria-label="Recovery block status"><small>RECOVERY BLOCKS</small>{[1,2,3].map(level=>{
    const done=(save.traceCampaign?.completed??0)>=level
    const available=level===1||level===2&&!!save.masterScene05?.complete
    return <p key={level}>DATA BLOCK {String(level).padStart(3,'0')} · {done?'COMPLETED':available?'AVAILABLE':'LOCKED'}</p>
   })}</section>
   <CampaignRecoveryMissions/>
   {unlocked&&<section className="v11-trace-success" role="status"><strong>RECOVERY SUCCESSFUL</strong><p>Data block recovered · Archive fragment unlocked</p><button onClick={()=>navigation.openCharacter('unknown')}>RETURN TO CONVERSATION</button></section>}
  </div>
 </section>
}

