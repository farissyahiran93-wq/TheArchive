import { useState } from 'react'
import { canStartChapter3, chapter3Recovery } from '../game/chapter3'
import { useGameStore } from '../game/store'

const revisions=[
  ['Earlier Revision','The earliest available version of June Ellis’s statement includes an additional individual. The fragment preserves the reference; identity remains unavailable.'],
  ['Later Revision','The same passage omits that reference. Neither the operator nor the reason for the change is established.'],
] as const

export function Chapter3TraceRecords() {
  const save=useGameStore(s=>s.save)
  const recovery=chapter3Recovery(save)
  if(recovery===undefined)return null
  return <section className="trace-module" aria-label="Chapter 3 recovered documents">
    <h2>Recovered documents</h2>
    {save.evidence['TA-S23-verification']&&<details><summary>Axiom Recovery verification record</summary><p>{save.evidence['TA-S23-verification'].source}</p></details>}
    <h3>Previous Revision</h3>
    {recovery<60?<p>Access locked</p>:revisions.map(([title,description])=><details key={title}><summary>{title}</summary><p>{description}</p></details>)}
  </section>
}

export function Chapter3HomeActions({openMessages}:{openMessages:()=>void}) {
  const save=useGameStore(s=>s.save)
  const act=useGameStore(s=>s.chapter3Action)
  const [ending,setEnding]=useState(false)
  const complete=save.chapter3?.complete
  if(complete)return <>
    <button className="story-home-alert" onClick={()=>setEnding(true)}>Chapter 3 complete · View ending</button>
    {ending&&<Chapter3Ending close={()=>setEnding(false)}/>}
  </>
  if(!canStartChapter3(save))return null
  return <button className="story-home-alert" onClick={()=>{act({type:'start'});openMessages()}}>Continue to Chapter 3</button>
}

export function Chapter3Ending({close}:{close:()=>void}) {
  return <div className="trace-recovery-overlay" role="dialog" aria-modal="true" aria-label="Chapter 3 complete">
      <div className="trace-recovery-panel chapter3-ending-panel">
        <small>GREYHAVEN</small><h1>Chapter 3 Complete</h1><h2>The Hidden Record</h2>
        <p>TRACE recovery · 60%</p><p>Chapter 4 unlocked · The Silent Witness</p>
        <p>Some people disappear because they have something to hide. Others disappear because they know too much.</p>
        <button className="trace-action" onClick={close}>Return to phone</button>
      </div>
    </div>
}
