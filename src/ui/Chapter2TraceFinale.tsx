import { useEffect, useState } from 'react'
import { useGameStore } from '../game/store'

const order = [
  ['02', 'Entry modification', 'Contact 007'],
  ['03', 'Updated export created', 'Contact 007 · ★ Your number'],
  ['01', 'Verification complete', 'Export batch'],
]
const blocks = [
  ['12.6–18.0', 'End marker and damaged tail'],
  ['0.0–5.2', 'Opening static and first surviving line'],
  ['5.2–12.6', 'Second voice and damaged middle'],
]
const transcript = [
  [0, '[Static]'],
  [1.4, 'Unknown voice 01 · “No. Leave the verified copy where it is.”'],
  [5.2, 'Unknown voice 02 · “What about the other one?”'],
  [7.4, '[Corrupted audio]'],
  [10.0, 'Unknown voice 01 · “Daniel wasn’t supposed to see it.”'],
  [14.0, '[Static]'],
  [17.0, '[Recording interrupted]'],
] as const

export function Chapter2TraceFinale({view,onHome}:{view:string;onHome:()=>void}) {
  const p=useGameStore(s=>s.save.chapter2Finale),act=useGameStore(s=>s.chapter2FinaleAction)
  const [hint,setHint]=useState('')
  const [ending,setEnding]=useState(false)
  if(!p)return null
  const history = p.scene===17&&p.sessions.eli?.turn===4&&!p.sessions.eli.queue.length
  const audio = p.audioRead!==undefined || p.sessions.audio && p.sessions.audio.turn>=2 && !p.sessions.audio.queue.length
  const readyForRevision = p.scene===20&&p.sessions.final?.complete
  const leave=()=>{act({type:'close-ending'});setEnding(false);onHome()}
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
      <h2>Recovered audio</h2>
      {p.audioReadyAt!==undefined?<AudioRecoveryProgress readyAt={p.audioReadyAt}/>:
        p.audioRead===undefined?<><p>Line up the surviving ranges in time order.</p>
          {blocks.map(([range,label],i)=><button className="trace-action" key={range} disabled={p.audioAligned.includes(i)}
            onClick={()=>{setHint(i===[1,2,0][p.audioAligned.length]?'':'Start from the earliest available time range.');act({type:'audio-align',index:i})}}>{range} s · {label}</button>)}
          {hint&&<p role="status">{hint}</p>}
          {p.audioAligned.length===3&&<button className="trace-action" onClick={()=>act({type:'reconstruct-audio'})}>Reconstruct audio fragment</button>}
        </>:<><strong>PARTIAL RECONSTRUCTION COMPLETE</strong><p>FURTHER RECOVERY UNAVAILABLE</p><AudioTranscript/></>}
    </section>}
    {view==='home'&&readyForRevision&&<section className="trace-module">
      <h2>{p.revision?'Previous revision located':'Additional source reference detected'}</h2>
      {p.revision?<><p>SOURCE VERIFICATION REQUIRED</p><strong>ACCESS LOCKED</strong><p>Recovery · 40%</p>
        <button className="trace-action" onClick={()=>setEnding(true)}>View chapter ending</button></>:
        <button className="trace-action" onClick={()=>{act({type:'discover-revision'});setEnding(true)}}>Open revision reference</button>}
    </section>}
    {(ending||p.revision&&!p.endingSeen)&&<div className="trace-recovery-overlay" role="dialog" aria-modal="true" aria-label="Chapter 2 complete">
      <div className="trace-recovery-panel"><small>GREYHAVEN</small><h1>Chapter 2 Complete</h1><h2>The Other Copy</h2>
        <p>TRACE RECOVERY · 40%</p><p>What if you weren’t found by accident?</p>
        <p>Chapter 3 · Coming soon</p><button className="trace-action" onClick={leave}>Return to phone</button>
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

function AudioTranscript() {
  const p=useGameStore(s=>s.save.chapter2Finale)!,act=useGameStore(s=>s.chapter2FinaleAction)
  const [playing,setPlaying]=useState(false)
  useEffect(()=>{
    if(!playing)return
    const timer=window.setInterval(()=>{
      const seconds=(useGameStore.getState().save.chapter2Finale?.audioSeconds??0)+1
      act({type:'seek',seconds})
      if(seconds>=18)setPlaying(false)
    },1000)
    return ()=>window.clearInterval(timer)
  },[act,playing])
  const cue=transcript.filter(([at])=>at<=p.audioSeconds).at(-1)
  return <>
    <p>Transcript preview · voice recording unavailable</p>
    <div role="img" aria-label="Audio availability by second. The center is corrupted." style={{display:'flex',alignItems:'center',gap:'3px',height:'32px'}}>
      {Array.from({length:36},(_,i)=><span key={i} style={{flex:1,height:i>=15&&i<20?4:12+i%3*7,
        opacity:i/2<=p.audioSeconds?1:0.35,background:i>=15&&i<20?'#b78364':'#71d9ac'}}/>)}
    </div>
    <div aria-label="Reconstructed and corrupted time ranges"><span>0–7.4 s · partial</span> <span>7.4–10 s · corrupted</span> <span>10–18 s · partial</span></div>
    <label>Transcript position <input type="range" min={0} max={18} step={1} value={p.audioSeconds}
      onChange={e=>act({type:'seek',seconds:Number(e.currentTarget.value)})}/></label>
    <p aria-live="polite">{cue?.[1]}</p>
    <button className="trace-action" onClick={()=>{act({type:'read-audio'});if(p.audioSeconds>=18)act({type:'seek',seconds:0});setPlaying(!playing)}}>{playing?'Pause transcript':'Play transcript'}</button>
    <button className="trace-action" onClick={()=>{act({type:'seek',seconds:0});setPlaying(false)}}>Replay from start</button>
    <details onToggle={e=>{if(e.currentTarget.open)act({type:'read-audio'})}}><summary>Full transcript</summary>
      <ol>{transcript.map(([at,text])=><li key={at}>{at} s · {text}</li>)}</ol>
    </details>
  </>
}
