import { V8PrivateComposer, V8PrivateHistory } from './V8PrivateChat'
import { anaMemoryPhoto, noahChapter2Photos } from '../content/laterStoryPhotos'
import { NpcPhotoMessage } from './NpcPhotoMessage'
import { ArrowLeft, Send } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { activeAct, finaleOptions, shareableFinaleEvidence, type ActContact, type ActThread } from '../game/chapter2Finale'
import { flushGameWrites, useGameStore } from '../game/store'
import { CharacterAvatar } from './CharacterAvatar'
import { RecoveredAudioPlayer } from './RecoveredAudioPlayer'
import { Episode2DocumentViewer } from './Episode2DocumentViewer'
import { PrivateChatTimeline } from './PrivateChatTimeline'

const displayName = (contact:string) => contact[0].toUpperCase()+contact.slice(1)

export function Chapter2ActLines({contact}:{contact:ActContact}) {
  const save=useGameStore(s=>s.save),act=useGameStore(s=>s.chapter2FinaleAction)
  const [referenceOpen,setReferenceOpen]=useState(false)
  const current=activeAct(save,contact)
  const matching=contact==='maya'?['maya','introduction'] as const:contact==='unknown'?['audio','final'] as const:current?[current]:[]
  const lines=matching.flatMap(key=>save.chapter2Finale?.sessions[key]?.messages??[])
  const typing=current&&save.chapter2Finale?.sessions[current]?.queue.length
  useEffect(()=>{if(lines.length)act({type:'read',contact})},[act,contact,lines.length])
  const photo=contact==='ana'?anaMemoryPhoto:contact==='noah'?noahChapter2Photos.dinner:undefined
  return <><PrivateChatTimeline character={contact} lines={lines} typing={!!typing} renderContent={line=>{
    if(contact==='unknown'&&(save.traceCampaign&&line.text==='TRACE recovered part of the recording. I can’t identify the speakers.'||save.deliveredEvents.includes('TA-V13-S19-AUDIO-DELIVERED')&&line.text==="I've found part of a recording in Daniel's shared material. I can't identify the speakers."))
      return <><div className="opening-bubble sophie">{line.text}</div><details><summary>Recovered Audio 003</summary><RecoveredAudioPlayer/></details></>
    if(contact==='unknown'&&save.deliveredEvents.includes('TA-V13-S20-REFERENCE-DELIVERED')&&line.text==='I found a reference to an earlier revision among the records Daniel shared. I cannot verify the source yet.')return <><div className="opening-bubble sophie">{line.text}</div><button className="opening-choice" onClick={()=>setReferenceOpen(true)}>Open revision reference</button></>
    if(!photo||line.sender!==contact||line.id!==photo.id)return undefined
    return <>
      <NpcPhotoMessage src={photo.src} alt={photo.alt} sender={displayName(contact)}/>
      <div className="opening-bubble sophie">{line.text}</div>
    </>
  }}/>{referenceOpen&&<Episode2DocumentViewer id="TA-S20-LOCKED-REVISION" onClose={()=>setReferenceOpen(false)}/>}</>
}

export function Chapter2ActComposer({thread}:{thread?:ActThread}) {
  const save=useGameStore(s=>s.save),act=useGameStore(s=>s.chapter2FinaleAction)
  const p=save.chapter2Finale, session=thread&&p?.sessions[thread]
  if(!thread||!p||!session)return null
  const options=finaleOptions(save,thread)
  const sharing=!save.deliveredEvents.includes('TA-V13-CAMPAIGN')&&(thread==='group'&&session.turn===2&&session.sent[1]!==2||thread==='nora'&&session.turn>=2&&session.turn<=4||thread==='eli'&&session.turn===4)&&!session.queue.length
  return <>
    {thread==='introduction'&&session.complete&&!p.introduced&&<div className="opening-actions">
      <button className="opening-primary" onClick={()=>act({type:'introduce'})}><Send size={17}/> Send introduction request</button>
    </div>}
    {sharing&&(thread==='group'||thread==='nora'||thread==='eli')&&<details className="opening-actions">
      <summary>Share evidence</summary>
      {shareableFinaleEvidence(save).filter(([id])=>!p.disclosures[thread]?.includes(id)).map(([id,text])=>
        <label key={id}><input type="checkbox" checked={p.draftEvidence[thread]?.includes(id)??false}
          onChange={()=>act({type:'toggle-evidence',thread,id})}/>{text}</label>)}
      <button className="opening-primary" disabled={!p.draftEvidence[thread]?.length} onClick={()=>act({type:'share',thread})}>Send selected evidence</button>
    </details>}
    {thread==='final'&&save.deliveredEvents.includes('TA-V13-CAMPAIGN')&&<V13EpisodeTwoEnding/>}
    {options.length>0&&<div className="opening-actions opening-v4-composer">
      <div className="scene01-options">{options.map((option,index)=><button key={option.text}
        className={`opening-choice ${session.draft===index?'selected':''}`} aria-pressed={session.draft===index}
        onClick={()=>act({type:'draft',thread,index})}>{option.text}</button>)}</div>
      <button className="opening-primary" disabled={session.draft===undefined} onClick={()=>act({type:'send',thread})}><Send size={17}/> Send</button>
    </div>}
  </>
}


function V13EpisodeTwoEnding(){
 const p=useGameStore(s=>s.save.chapter2Finale),act=useGameStore(s=>s.chapter2FinaleAction)
 const [leaving,setLeaving]=useState(false)
 if(!p?.revision||p.endingSeen&&!leaving)return null
 const close=async()=>{setLeaving(true);act({type:'close-ending'});await flushGameWrites();if(!useGameStore.getState().recoveryRequired)setLeaving(false)}
 return <div className="trace-recovery-overlay" role="dialog" aria-modal="true" aria-label="Episode 2 complete"><div className="trace-recovery-panel"><small>THE ARCHIVE</small><h1>Episode 02 Complete</h1><h2>The Other Copy</h2><p>What if you weren’t found by accident?</p><p>Episode 03 — The Hidden Record</p><p>Coming soon</p>{leaving&&<p role="status">Saving progress…</p>}<button className="opening-primary" disabled={leaving} onClick={()=>void close()}>Return to conversation</button></div></div>
}

export function Chapter2ActChat({contact,onBack}:{contact:ActContact;onBack:()=>void}) {
  const save=useGameStore(s=>s.save)
  const thread=activeAct(save,contact)
  const [sideOpen,setSideOpen]=useState(false)
  const earlierAna=save.prologue?.scene01?.privateV8?.sessions.ana?.completed===false
  const scroll=useRef<HTMLDivElement>(null)
  const session=thread&&save.chapter2Finale?.sessions[thread]
  const history=contact==='maya'?[...(save.masterScene08?.messages??[]),...(save.masterScene09?.messages??[])]:[]
  const count=session?session.messages.length:0
  useLayoutEffect(()=>{if(scroll.current)scroll.current.scrollTop=scroll.current.scrollHeight},[count])
  return <section className="opening-screen opening-v4 scene01-chat" aria-label={displayName(contact)+' private conversation'}>
    <header className="opening-chat-header"><button className="icon-button bare" aria-label="Back to inbox" onClick={onBack}><ArrowLeft/></button>
      <CharacterAvatar character={contact} className="opening-avatar"/><div><strong>{displayName(contact)}</strong><small>{session&&!session.complete?'Online':'Offline'}</small></div></header>
    <div className="opening-thread" ref={scroll}>
      {history.map(line=><div key={line.id} className={`opening-bubble ${line.sender==='player'?'player':'sophie'}`}>{line.text}</div>)}
      {(contact==='eli'||contact==='noah'||contact==='ana')&&<V8PrivateHistory contact={contact}/>}<Chapter2ActLines contact={contact}/>
    </div>
    {contact==='ana'&&earlierAna&&<button className="opening-choice" onClick={()=>setSideOpen(value=>!value)}>{sideOpen?'Back to current conversation':'Reply to Ana’s earlier message'}</button>}
    {sideOpen&&earlierAna&&<V8PrivateComposer contact="ana"/>}
    {(!sideOpen||!earlierAna)&&<Chapter2ActComposer thread={thread}/>}
  </section>
}
