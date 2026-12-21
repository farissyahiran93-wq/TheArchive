import { showAccess } from '../platform/episode'
import { useEffect, useState } from 'react'
import { canStartChapter3, canStartChapter4, canStartChapter5, canStartV13Episode5, chapter3Recovery } from '../game/chapter3'
import { flushGameWrites, useGameStore } from '../game/store'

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

export function Chapter3HomeActions({openMessages,openMemories,openFiles,onMenu}:{openMessages:()=>void;openMemories:()=>void;openFiles?:()=>void;onMenu?:()=>void}) {
  const save=useGameStore(s=>s.save)
  const start3=useGameStore(s=>s.chapter3Action)
  const start4=useGameStore(s=>s.chapter4Action)
  const start5=useGameStore(s=>s.chapter5Action)
  const [ending,setEnding]=useState<3|4|5>()
  const v13=!!save.chapter3?.narrativeV13
  const begin5=canStartV13Episode5(save)||canStartChapter5(save)?()=>{
    start5({type:v13?'start-private-v13':'start'})
    if(useGameStore.getState().save.chapter5){setEnding(undefined);openMessages()}
  }:undefined
  const begin4=v13&&import.meta.env.MODE!=='public-soft-launch'&&!save.chapter4&&save.chapter3?.complete&&['TA-V13-CAMPAIGN','TA-V13-EP03-PRIVATE-START','TA-V13-S20-REFERENCE-DELIVERED','TA-S30-COMPLETE','TA-CH03-COMPLETE','TA-CH04-ELIGIBLE'].every(id=>save.deliveredEvents.includes(id))
    ?()=>{start4({type:'start-private-v13'});if(useGameStore.getState().save.chapter4){setEnding(undefined);openMessages()}}:
    !v13&&canStartChapter4(save)?()=>{start4({type:'start'});setEnding(undefined);openMessages()}:undefined
  if(import.meta.env.MODE==='public-soft-launch' && save.chapter2Finale?.revision && !save.chapter5){
    const next=save.chapter4?.complete?5:save.chapter3?.complete&&!save.chapter4?4:!save.chapter3?3:0
    if(next)return <button className="story-home-alert" onClick={()=>showAccess(next)}>Continue to Episode 0{next}</button>
  }
  if(save.chapter3?.complete)return <>
    {begin5&&<button className="story-home-alert" onClick={begin5}>{v13?'Continue to Episode 05':'Continue to Chapter 5'}</button>}
    {save.chapter5?.complete&&<button className="story-home-alert" onClick={()=>setEnding(5)}>Story complete · View ending</button>}
    {begin4&&<button className="story-home-alert" onClick={begin4}>{v13?'Continue to Episode 04':'Continue to Chapter 4'}</button>}
    {save.chapter4?.complete&&<button className="story-home-alert" onClick={()=>setEnding(4)}>Chapter 4 complete · View ending</button>}
    <button className="story-home-alert" onClick={()=>setEnding(3)}>{v13?'Episode 3 complete · View ending':'Chapter 3 complete · View ending'}</button>
    {ending===3&&<Chapter3Ending close={()=>setEnding(undefined)} begin4={begin4}/>}
    {ending===4&&<Chapter4Ending close={()=>setEnding(undefined)} begin5={begin5}/>}
    {ending===5&&<Chapter5Ending close={()=>setEnding(undefined)} messages={openMessages} files={openFiles} memories={openMemories} onMenu={onMenu}/> }
  </>
  if(import.meta.env.MODE!=='public-soft-launch'&&save.deliveredEvents.includes('TA-V13-CAMPAIGN')&&!save.chapter3&&save.deliveredEvents.includes('TA-CH02-COMPLETE')&&save.deliveredEvents.includes('TA-CH03-ELIGIBLE')&&save.deliveredEvents.includes('TA-V13-S20-REFERENCE-DELIVERED')&&save.chapter2Finale?.revision)return <button className="story-home-alert" onClick={()=>{start3({type:'start-private-v13'});if(useGameStore.getState().save.chapter3)openMessages()}}>Start Episode 03 · Private QA</button>
  if(!canStartChapter3(save))return null
  return <button className="story-home-alert" onClick={()=>{start3({type:'start'});openMessages()}}>Continue to Chapter 3</button>
}

export function Chapter3Ending({close,begin4}:{close:()=>void;begin4?:()=>void}) {
  const v13=useGameStore(s=>!!s.save.chapter3?.narrativeV13)
  if(v13)return <div className="trace-recovery-overlay" role="dialog" aria-modal="true" aria-label="Episode 3 complete"><div className="trace-recovery-panel chapter3-ending-panel"><small>THE ARCHIVE</small><h1>Episode 03 Complete</h1><h2>The Hidden Record</h2><p>Some people disappear because they have something to hide. Others disappear because they know too much.</p>{begin4&&<button className="trace-action" onClick={begin4}>Continue to Episode 04</button>}<button className="trace-action" onClick={close}>Return to phone</button></div></div>
  return <div className="trace-recovery-overlay" role="dialog" aria-modal="true" aria-label="Chapter 3 complete">
      <div className="trace-recovery-panel chapter3-ending-panel">
        <small>GREYHAVEN</small><h1>Chapter 3 Complete</h1><h2>The Hidden Record</h2>
        <p>TRACE recovery · 60%</p><p>Chapter 4 unlocked · The Buried Truth</p>
        <p>Some people disappear because they have something to hide. Others disappear because they know too much.</p>
    {begin4&&<button className="trace-action" onClick={begin4}>Continue to Chapter 4</button>}
        <button className="trace-action" onClick={close}>Return to phone</button>
      </div>
    </div>
}

export function Chapter4Ending({close,begin5}:{close:()=>void;begin5?:()=>void}) {
  const v13=useGameStore(s=>!!s.save.chapter4?.narrativeV13)
  const revised=useGameStore(s=>s.save.chapter4?.blueBoat)
  if(v13)return <div className="trace-recovery-overlay chapter4-ending" role="dialog" aria-modal="true" aria-label="Episode 4 complete"><div className="trace-recovery-panel chapter3-ending-panel"><small>THE ARCHIVE</small><h1>EPISODE 04 COMPLETE</h1><h2>The Buried Truth</h2>{!revised&&<p>The past was never buried. It was waiting.</p>}<p>Progress saved.</p><p>Episode 05 · The Final Connection</p>{begin5&&<button className="trace-action" onClick={begin5}>Continue to Episode 05</button>}<button className="trace-action" onClick={close}>Return to phone</button></div></div>
  return <div className="trace-recovery-overlay chapter4-ending" role="dialog" aria-modal="true" aria-label="Chapter 4 complete">
    <div className="trace-recovery-panel chapter3-ending-panel">
      <small>GREYHAVEN</small><h1>Chapter 4 Complete</h1><h2>The Buried Truth</h2>
      <p>The past was never buried. It was waiting.</p>
      <p>TRACE recovery · 80%</p><p>Chapter 5 unlocked · The Final Connection</p>
      {begin5&&<button className="trace-action" onClick={begin5}>Continue to Chapter 5</button>}
      <button className="trace-action" onClick={close}>Return to phone</button>
    </div>
  </div>
}

export function Chapter5Ending({close,messages,files,memories,onMenu}:{close:()=>void;messages:()=>void;files?:()=>void;memories?:()=>void;onMenu?:()=>void}) {
  const [credits,setCredits]=useState(false)
  const [library,setLibrary]=useState(false)
  const [saved,setSaved]=useState(false)
  const v13=useGameStore(s=>!!s.save.chapter5?.narrativeV13)
  useEffect(()=>{
    if(!v13)return
    let active=true
    void flushGameWrites().then(()=>{if(active&&!useGameStore.getState().recoveryRequired)setSaved(true)})
    return()=>{active=false}
  },[v13])
  if(v13)return <div className="trace-recovery-overlay chapter4-ending" role="dialog" aria-modal="true" aria-label={library?'Episode Library':'Story complete'}>
    <div className="trace-recovery-panel chapter3-ending-panel" style={{maxHeight:'100%',overflowY:'auto'}}>
      <small>THE ARCHIVE</small>
      {library?<><h1>Episode Library</h1><ol>{['The First Trace','The Other Copy','The Hidden Record','The Buried Truth','The Final Connection'].map(title=><li key={title}>{title} · Complete</li>)}</ol></>:
        <><h1>EPISODE 05 COMPLETE</h1><h2>The Final Connection</h2><p>STORY COMPLETE</p><p>Thank you for being part of the investigation.</p><p role="status">{saved?'Your progress has been saved.':'Saving progress…'}</p><button className="trace-action" disabled={!saved} onClick={()=>setLibrary(true)}>Return to Episode Library</button></>}
      <button className="trace-action" onClick={()=>{close();messages()}}>Review Messages</button>
      {files&&<button className="trace-action" onClick={()=>{close();files()}}>Review Case Files</button>}
      <button className="trace-action" onClick={close}>Return to phone</button>
    </div>
  </div>
  return <div className="trace-recovery-overlay chapter4-ending" role="dialog" aria-modal="true" aria-label="Greyhaven story complete">
    <div className="trace-recovery-panel chapter3-ending-panel" style={{maxHeight:'100%',overflowY:'auto'}}>
      <small>GREYHAVEN · CHAPTER FIVE</small><h1>The Final Connection</h1><h2>Story complete</h2>
      <p>TRACE recovery · 100%</p><p>Daniel Mercer · Found alive</p><p>Investigation · Complete</p><p>Legal proceedings · Ongoing</p>
      <p>You were never supposed to be part of their story.</p>
      <p>But you became the reason it didn't end in silence.</p><p>Thank you for being there.</p>
      <button className="trace-action" onClick={()=>{close();messages()}}>View Messages</button>
      {memories&&<button className="trace-action" onClick={()=>{close();memories()}}>View Memories</button>}
      <button className="trace-action" aria-expanded={credits} onClick={()=>setCredits(!credits)}>Credits</button>
      {credits&&<p>Greyhaven · TheArchive</p>}
      {onMenu&&<button className="trace-action" onClick={()=>{close();onMenu()}}>Return to Main Menu</button>}
      <button className="trace-action" onClick={close}>Close</button>
    </div>
  </div>
}
