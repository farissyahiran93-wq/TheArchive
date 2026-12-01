import { useEffect, useState } from 'react'
import { useGameStore } from '../game/store'
import { recoveryPercent } from '../game/chapter2Recovery'

const fragments = [
  { label: 'Message', start: 'That’s not the version', matches: ['was updated later', 'I checked', 'operator unavailable'], correct: 1 },
  { label: 'Note', start: 'The newest copy isn’t necessarily', matches: ['the correct one', 'the first event', 'the number'], correct: 0 },
  { label: 'Activity', start: 'Record modification', matches: ['was verified', 'complete', 'affected entry unresolved'], correct: 2 },
]

export function Chapter2TraceRecovery() {
  const p = useGameStore(s => s.save.chapter2Recovery)
  const act = useGameStore(s => s.chapter2RecoveryAction)
  const [hint, setHint] = useState(false)
  if (!p?.transferred) return null
  const fragment = fragments[p.fragments.length]
  const aligned = p.comparisonRows ?? []
  return <section className="trace-module" aria-label="Further archive recovery">
    <details open={p.turn >= 3}>
      <summary>Document comparison</summary>
      <h2>Matching readable region</h2>
      <table>
        <thead><tr><th scope="col">Copy A · Sophie’s later export</th><th scope="col">Copy B · Earlier fragment</th></tr></thead>
        <tbody>
          {[['Contact 006', 'Contact 006'], ['Contact 007 · ★ Your number', 'No matching player entry'], ['Contact 008', 'Contact 008']].map(([a,b],i)=>
            <tr key={a}><td>{a}</td><td><button className="trace-action" aria-pressed={aligned.includes(i)} disabled={p.compared||p.turn<3||!!p.queue.length}
              onClick={()=>act({type:'align',option:i})}>{b}</button></td></tr>)}
          <tr><td>Outside comparison region</td><td>Damaged · unreadable</td></tr>
        </tbody>
      </table>
      <p>Compare the two surrounding records and the entry between them.</p>
      {p.compared?<p>Starred entry discrepancy saved.</p>:<button className="trace-action"
        disabled={aligned.length!==3||p.turn<3||!!p.queue.length} onClick={()=>act({type:'compare'})}>Record discrepancy</button>}
    </details>
    {p.scene===15&&p.turn>=1&&<div>
      <h2>Additional reference detected</h2>
      {p.recovered?<><strong>PARTIAL RECOVERY</strong><p>ADDITIONAL DATA REQUIRED</p></>
        :p.readyAt!==undefined?<Chapter2RecoveryProgress readyAt={p.readyAt}/>
        :fragment?<><p>{fragment.label} · {fragment.start} …</p>
          {fragment.matches.map((match,i)=><button key={match} className="trace-action" disabled={!!p.queue.length} onClick={()=>{
            setHint(i!==fragment.correct)
            act({type:'match',option:i})
          }}>{match}</button>)}
          {hint&&<p role="status">Try the ending that continues the readable words and belongs to this record type.</p>}
        </>:<button className="trace-action" disabled={!!p.queue.length} onClick={()=>act({type:'recover'})}>Start reconstruction</button>}
    </div>}
  </section>
}

function Chapter2RecoveryProgress({readyAt}:{readyAt:number}) {
  const [now, setNow] = useState(Date.now)
  const save = useGameStore(s => s.save)
  useEffect(()=>{
    const timer=window.setInterval(()=>setNow(Date.now()),200)
    return ()=>window.clearInterval(timer)
  },[readyAt])
  const percent = recoveryPercent(save,now) ?? 20
  return <><progress max={100} value={percent} aria-label="TRACE reconstruction"/><p>{percent}% / 100%</p></>
}

export function Chapter2RecoveredContent({view}:{view:string}) {
  const recovered = useGameStore(s => s.save.chapter2Recovery?.recovered)
  if (!recovered) return null
  if (view==='messages') return <details className="trace-module"><summary>Daniel · unidentified participant</summary>
    <p className="opening-bubble player">That’s not the version I checked.</p><p className="opening-bubble sophie">[Data unavailable]</p>
    <p className="opening-bubble player">Then someone needs to explain what changed.</p></details>
  if (view==='notes') return <details className="trace-module"><summary>Daniel’s note · version check</summary>
    <p>The newest copy isn’t necessarily the correct one.</p><p>Check what was there before it changed.</p></details>
  if (view==='activity') return <details className="trace-module"><summary>Recovered verification and modification records</summary>
    <ul><li>Verification event · recovered</li><li>Record modification · partial</li><li>Affected entry · unresolved</li><li>Operator · data lost</li></ul>
    <p>Audio fragment detected · insufficient data for playback.</p></details>
  return null
}
