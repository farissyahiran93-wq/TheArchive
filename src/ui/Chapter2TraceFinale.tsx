import { canStartChapter3 } from '../game/chapter3'
import { RecoveredAudioPlayer } from './RecoveredAudioPlayer'
import { useEffect, useState } from 'react'
import { flushGameWrites, useGameStore } from '../game/store'

const order = [
  ['02', 'Entry modification', 'Contact 007'],
  ['03', 'Updated export created', 'Contact 007 · ★ Your number'],
  ['01', 'Verification complete', 'Export batch'],
]
const blocks = [
  ['13.0–15.0', 'End marker and damaged tail'],
  ['0.0–5.1', 'Opening static and first surviving line'],
  ['5.1–13.0', 'Second voice and damaged middle'],
]
export function Chapter2TraceFinale({view,onHome}:{view:string;onHome:()=>void}) {
  const save=useGameStore(s=>s.save)
  const campaign=save.traceCampaign
  const p=useGameStore(s=>s.save.chapter2Finale),act=useGameStore(s=>s.chapter2FinaleAction)
  const [hint,setHint]=useState('')
  const [ending,setEnding]=useState(false)
  const [leaving,setLeaving]=useState(false)
  if(!p)return null
  const history = !campaign&&p.scene===17&&p.sessions.eli?.turn===4&&!p.sessions.eli.queue.length
  const audio = p.audioRead!==undefined || !campaign&&p.sessions.audio && p.sessions.audio.turn>=2 && !p.sessions.audio.queue.length
  const readyForRevision = !save.chapter3&&p.scene===20&&p.sessions.final?.complete
  const leave=async()=>{
    setLeaving(true)
    act({type:'close-ending'})
    await flushGameWrites()
    setLeaving(false)
    if(useGameStore.getState().recoveryRequired)return
    setEnding(false)
    onHome()
  }
  return <>
    {(view==='activity'||view==='home')&&(history||p.recordMatched)&&<section className="trace-module">
      <h2>Record history</h2>
      {p.recordMatched?<><strong>POST-VERIFICATION MODIFICATION DETECTED</strong>
        <p>Affected entry · starred contact</p><p>Operator · unavailable</p><p>Reason · unknown</p>
        <p>The recovered event concerns the export. The state of Daniel’s live contacts remains unknown.</p>
      </>:<>
        <p>Select each surviving event in its recorded order.</p>
        {order.map(([sequence,label,reference],i)=><button key={sequence} className="trace-action" disabled={p.recordOrder.includes(i)}
          onClick={()=>{setHint(i===[2,0,1][p.recordOrder.length]?'':'Use the surviving sequence numbers.');act({type:'record-step',index:i})}}>
          {sequence} · {label} · {reference}
        </button>)}
        {p.recordOrder.length===3&&<>
          <p>Which entry in the updated export has the same identifier as the modification?</p>
          <button className="trace-action" onClick={()=>setHint('Compare the Contact identifier on both events.')}>Contact 008</button>
          <button className="trace-action" onClick={()=>{setHint('');act({type:'match-entry'})}}>Contact 007 · ★ Your number</button>
        </>}
      </>}
      {hint&&<p role="status">{hint}</p>}
    </section>}
    {view==='audio'&&audio&&<section className="trace-module">
      <h2>Recovered Audio 003</h2>
      {p.audioReadyAt!==undefined?<AudioRecoveryProgress readyAt={p.audioReadyAt}/>:
        p.audioRead===undefined?<><p>Line up the surviving ranges in time order.</p>
          {blocks.map(([range,label],i)=><button className="trace-action" key={range} disabled={p.audioAligned.includes(i)}
            onClick={()=>{setHint(i===[1,2,0][p.audioAligned.length]?'':'Start from the earliest available time range.');act({type:'audio-align',index:i})}}>{range} s · {label}</button>)}
          {hint&&<p role="status">{hint}</p>}
          {p.audioAligned.length===3&&<button className="trace-action" onClick={()=>act({type:'reconstruct-audio'})}>Reconstruct audio fragment</button>}
        </>:<RecoveredAudioPlayer/>}
    </section>}
    {view==='home'&&readyForRevision&&<section className="trace-module">
      <h2>{p.revision?'Previous revision located':'Additional source reference detected'}</h2>
      {p.revision?<><p>SOURCE VERIFICATION REQUIRED</p><strong>ACCESS LOCKED</strong><p>Recovery · 40%</p>
        <button className="trace-action" onClick={()=>setEnding(true)}>View chapter ending</button></>:
        <button className="trace-action" onClick={()=>{act({type:'discover-revision'});setEnding(true)}}>Open revision reference</button>}
    </section>}
    {((!save.chapter3&&(ending||p.revision&&!p.endingSeen))||leaving)&&<div className="trace-recovery-overlay" role="dialog" aria-modal="true" aria-label="Chapter 2 complete">
      <div className="trace-recovery-panel"><small>GREYHAVEN</small><h1>Chapter 2 Complete</h1><h2>The Other Copy</h2>
        <p>TRACE RECOVERY · 40%</p><p>What if you weren’t found by accident?</p>
        <p>The Hidden Record is available from the phone.</p>{leaving&&<p role="status">Saving progress…</p>}
        {canStartChapter3(save)&&<button className="trace-action" disabled={leaving} onClick={()=>{useGameStore.getState().chapter3Action({type:'start'});void leave()}}>Continue to Chapter 3</button>}<button className="trace-action" disabled={leaving} onClick={()=>void leave()}>Return to phone</button>
      </div>
    </div>}
  </>
}

function AudioRecoveryProgress({readyAt}:{readyAt:number}) {
  const [now,setNow]=useState(Date.now)
  useEffect(()=>{
    const timer=window.setInterval(()=>setNow(Date.now()),200)
    return ()=>window.clearInterval(timer)
  },[])
  const percent=Math.min(39,Math.max(30,40-Math.ceil((readyAt-now)/550)))
  return <><p>Reconstructing surviving ranges</p><progress max={100} value={percent} aria-label="Audio reconstruction"/><p>{percent}% / 100%</p></>
}
