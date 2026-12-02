import { Chapter3Ending } from './Chapter3Trace'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronRight } from 'lucide-react'
import type { Chapter3Thread } from '../content/chapter3Screenplay'
import { chapter3Lines, chapter3Names, chapter3Options } from '../game/chapter3'
import { useGameStore } from '../game/store'
import { CharacterAvatar } from './CharacterAvatar'
import { PrivateChatTimeline } from './PrivateChatTimeline'

const anonymous=(thread:Chapter3Thread)=>thread==='unknown-number'||thread==='hayes'

export function Chapter3Inbox({open,older,onHome}:{open:(thread:Chapter3Thread)=>void;older:()=>void;onHome:()=>void}) {
  const save=useGameStore(s=>s.save)
  const threads=[...new Set(save.chapter3!.lines.map(line=>line.thread).reverse())]
  return <section className="opening-screen opening-v4" aria-label="Messages inbox">
    <header className="opening-chat-header">
      <button className="icon-button bare" aria-label="Back to phone" onClick={onHome}><ArrowLeft/></button><strong>Messages</strong>
    </header>
    <div className="opening-thread">
      {threads.map(thread=>{
        const lines=chapter3Lines(save.chapter3!,thread)
        const unread=lines.filter(line=>save.notifications.some(n=>n.id===line.id&&!n.read)).length
        return <button key={thread} className="thread-row" onClick={()=>open(thread)} aria-label={'Open '+chapter3Names[thread]+' conversation'}>
          {!anonymous(thread)&&<CharacterAvatar character={thread==='group'?'sophie':thread} className="contact-avatar"/>}
          <span className="thread-text"><strong>{chapter3Names[thread]}</strong><small>{lines.at(-1)?.text}</small></span>
          <span className="thread-meta"><ChevronRight size={15}/>{unread>0&&<b>{unread}</b>}</span>
        </button>
      })}
      <button className="opening-choice" onClick={older}>Earlier conversations</button>
    </div>
  </section>
}
export function Chapter3Chat({thread,onBack,earlier}:{thread:Chapter3Thread;onBack:()=>void;earlier?:()=>void}) {
  const p=useGameStore(s=>s.save.chapter3!)
  const act=useGameStore(s=>s.chapter3Action)
  const lines=chapter3Lines(p,thread)
  const [endingClosed,setEndingClosed]=useState(false)
  const options=chapter3Options(p,thread)
  const pending=p.queue[0]
  const scroll=useRef<HTMLDivElement>(null)
  const follow=useRef(true)
  useEffect(()=>{act({type:'read',thread})},[act,thread,lines.length])
  useLayoutEffect(()=>{const node=scroll.current;if(node&&follow.current)node.scrollTop=node.scrollHeight},[thread,lines.length,pending?.id])
  const offline=p.scene===30&&(thread==='unknown'&&p.turn>=4&&pending?.thread!=='unknown'||thread==='unknown-number'&&p.complete)
  return <section className="opening-screen opening-v4 scene01-chat" aria-label={chapter3Names[thread]+' conversation'}>
    <header className="opening-chat-header">
      <button className="icon-button bare" aria-label="Back to inbox" onClick={onBack}><ArrowLeft/></button>
      {!anonymous(thread)&&<CharacterAvatar character={thread==='group'?'sophie':thread} className="opening-avatar"/>}
      <div><strong>{chapter3Names[thread]}</strong>{offline&&<small>Offline</small>}</div>
      {earlier&&<button className="opening-choice" onClick={earlier}>Earlier messages</button>}
    </header>
    <div className="opening-thread" ref={scroll} onScroll={event=>{
      const node=event.currentTarget
      follow.current=node.scrollHeight-node.scrollTop-node.clientHeight<80
    }}>
      <PrivateChatTimeline lines={lines} character={thread==='group'?'sophie':anonymous(thread)?'unknown':thread as Exclude<Chapter3Thread,'group'|'hayes'|'unknown-number'>}
        noAvatar={anonymous(thread)} actorName={pending?.thread===thread?chapter3Names[pending.sender as Chapter3Thread]:chapter3Names[thread]}
        actorFor={thread==='group'?line=>line.sender==='player'?'sophie':line.sender as 'sophie'|'maya'|'ana'|'noah'|'eli':undefined}
        renderContent={thread==='group'?line=>line.sender==='player'?undefined:<div className="opening-bubble sophie"><small>{chapter3Names[line.sender]}</small><div>{line.text}</div></div>:undefined}
        typing={pending?.thread===thread}/>
    </div>
    {options.length>0&&<div className="opening-actions opening-v4-composer" aria-label="Choose a reply">
      <div className="scene01-options">{options.map(([text],index)=><button key={index} className="opening-choice" aria-pressed={p.draft===index}
        onClick={()=>act({type:'draft',thread,index})}>{text}</button>)}</div>
      <button className="opening-primary" disabled={p.draft===undefined} onClick={()=>act({type:'send',thread})}>Send</button>
    </div>}
    {thread==='unknown-number'&&p.complete&&!endingClosed&&<Chapter3Ending close={()=>setEndingClosed(true)}/>}
  </section>
}
