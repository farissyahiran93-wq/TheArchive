import { useEffect, useLayoutEffect, useRef } from 'react'
import { ArrowLeft, Send } from 'lucide-react'
import { v8PrivateOptions, v8ContactName, type V8Contact } from '../game/openingPrivateV8'
import { useGameStore } from '../game/store'
import { CharacterAvatar } from './CharacterAvatar'
import { NpcPhotoMessage } from './NpcPhotoMessage'
import { PrivateChatTimeline } from './PrivateChatTimeline'

export function V8PrivateComposer({contact}:{contact:V8Contact}) {
  const save=useGameStore(s=>s.save),act=useGameStore(s=>s.privateV8Action)
  const draft=save.prologue?.scene01?.privateV8?.sessions[contact]?.draft
  const options=v8PrivateOptions(save,contact)
  if(!options.length)return null
  return <div className="opening-actions opening-v4-composer">
    <div className="scene01-options">{options.map((option,index)=><button key={option.text}
      className={`opening-choice ${draft===index?'selected':''}`} aria-pressed={draft===index}
      onClick={()=>act({type:'draft',contact,index})}>{option.text}</button>)}</div>
    <button className="opening-primary" disabled={draft===undefined} onClick={()=>act({type:'send',contact})}><Send size={17}/> Send</button>
  </div>
}

export function V8PrivateHistory({contact}:{contact:V8Contact}) {
  const session=useGameStore(s=>s.save.prologue?.scene01?.privateV8?.sessions[contact])
  const act=useGameStore(s=>s.privateV8Action)
  const count=session?.messages.length
  useEffect(()=>{if(count)act({type:'read',contact})},[act,contact,count])
  return <PrivateChatTimeline character={contact} lines={session?.messages??[]} typing={!!session?.queue.length}
    renderContent={line=>line.photo?<NpcPhotoMessage src={line.photo} alt={contact==='ana'?'Ana at the Greyhaven waterfront at dusk':'Maya beside her homemade dinner'} sender={v8ContactName(contact)}/>:undefined}/>
}

export function V8PrivateChat({contact,onBack}:{contact:V8Contact;onBack:()=>void}) {
  const session=useGameStore(s=>s.save.prologue?.scene01?.privateV8?.sessions[contact])
  const scroll=useRef<HTMLDivElement>(null)
  const nearEnd=useRef(true)
  const name=v8ContactName(contact)
  useLayoutEffect(()=>{if(scroll.current&&nearEnd.current)scroll.current.scrollTop=scroll.current.scrollHeight},[session?.messages.length,session?.queue.length])
  return <section className="opening-screen opening-v4 scene01-chat" aria-label={name+' private conversation'}>
    <header className="opening-chat-header"><button className="icon-button bare" aria-label="Back to inbox" onClick={onBack}><ArrowLeft/></button>
      <CharacterAvatar character={contact} className="opening-avatar"/><div><strong>{name}</strong><small>{session?.completed?'Offline':'Online'}</small></div></header>
    <div className="opening-thread" ref={scroll} onScroll={event=>{
      const element=event.currentTarget
      nearEnd.current=element.scrollHeight-element.scrollTop-element.clientHeight<90
    }}><V8PrivateHistory contact={contact}/></div>
    <V8PrivateComposer contact={contact}/>
  </section>
}
