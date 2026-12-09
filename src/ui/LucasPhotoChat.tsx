import { V8PrivateComposer, V8PrivateHistory } from './V8PrivateChat'
import { ArrowLeft, Send } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { PrivateChatTimeline } from './PrivateChatTimeline'
import { backupCapture } from '../game/chapter2ContentRegistry'
import { backupMessageId, discussionOptions } from '../game/chapter2Discussion'
import { canStartLucasConversation } from '../game/lucasPhoto'
import { lucasConversation, lucasPhotoBeats } from '../content/lucasPhoto'
import { storyPhotos } from '../content/storyPhotos'
import { useGameStore } from '../game/store'
import { CharacterAvatar } from './CharacterAvatar'
import { NpcPhotoMessage } from './NpcPhotoMessage'
import { splitPhotoTranscript } from './photoTranscript'
import './opening.css'
import './opening-v4.css'

export function LucasPhotoChat({onBack}:{onBack:()=>void}) {
 const p=useGameStore(s=>s.save.lucasPhoto), act=useGameStore(s=>s.lucasPhotoAction)
 const save=useGameStore(s=>s.save), discussionAction=useGameStore(s=>s.chapter2DiscussionAction)
 const apology=save.prologue?.scene01?.privateV8?.sessions.lucas
 const backup=save.chapter2Discussion?.lucas
 const separateApology=!!save.chapter2Discussion
 const followup=save.messages.filter(line=>line.id.startsWith('TA-S13-')&&(line.sender==='lucas'||line.sender==='player')).map(line=>({...line,sender:line.sender as 'lucas'|'player'}))
 const backupChoices=discussionOptions(save,'lucas')
 useEffect(()=>{
   if(!p&&!backup&&(!apology||apology.completed)&&canStartLucasConversation(save)) act({type:'start'})
 },[p,backup,apology,save,act])
 const [sideOpen,setSideOpen]=useState(false)
 const [captureOpen,setCaptureOpen]=useState(false)
 const incoming=followup.filter(line=>line.sender==='lucas').at(-1)?.id
 useEffect(()=>{
   if(incoming)discussionAction({thread:'lucas',type:'read'})
 },[incoming,discussionAction])
 const thread=useRef<HTMLDivElement>(null), following=useRef(true)
 useLayoutEffect(()=>{if(thread.current&&following.current)thread.current.scrollTop=thread.current.scrollHeight},[p?.messages.length,p?.pending,followup.length,backup?.queue.length,apology?.messages.length,apology?.queue.length])
 const choices=p&&!p.complete&&!p.pending?(p.revision==='conversation-v3'?lucasConversation:lucasPhotoBeats)[p.beat]?.choices:undefined
 return <section className="opening-screen opening-v4 scene01-chat" aria-label="Lucas private conversation">
  <header className="opening-chat-header"><button className="icon-button bare" onClick={onBack} aria-label="Back to inbox"><ArrowLeft/></button><CharacterAvatar character="lucas" className="opening-avatar"/><div><strong>Lucas</strong><small>Private conversation</small></div></header>
  <div className="opening-thread" ref={thread} onScroll={event=>{const el=event.currentTarget;following.current=el.scrollHeight-el.scrollTop-el.clientHeight<90}}><V8PrivateHistory contact="lucas"/>{p&&<PrivateChatTimeline character="lucas" lines={splitPhotoTranscript(p.messages)} typing={!!p.pending} renderContent={line=>line.photo?<NpcPhotoMessage src={line.photo} alt={storyPhotos.lucasFriends.alt} sender="Lucas"/>:undefined}/>}
   {backup&&<PrivateChatTimeline character="lucas" lines={followup} typing={!!backup.queue.length} renderContent={line=>line.id===backupMessageId?
     <button className="opening-choice" onClick={()=>{discussionAction({thread:'lucas',type:'open-backup'});setCaptureOpen(true)}}>Open Lucas and Daniel’s chat capture</button>:undefined}/>}
  </div>
  {captureOpen&&<section role="dialog" aria-modal="true" className="opening-screen opening-v4" style={{position:"absolute",inset:0,zIndex:2}} aria-label="Lucas and Daniel’s chat capture">
    <header className="opening-chat-header"><button className="icon-button bare" aria-label="Close capture" onClick={()=>setCaptureOpen(false)}><ArrowLeft/></button><strong>Lucas and Daniel</strong></header>
    <div className="opening-thread">{backupCapture.map(([speaker,text])=><p key={text} className={`opening-bubble ${speaker==='lucas'?'player':'sophie'}`}><small>{speaker==='lucas'?'Lucas':'Daniel'}</small><br/>{text}</p>)}</div>
  </section>}
  {apology&&!apology.completed&&(separateApology
    ? <button className="opening-choice" onClick={()=>setSideOpen(value=>!value)}>{sideOpen?'Back to current conversation':'Reply to Lucas’s earlier message'}</button>
    : <V8PrivateComposer contact="lucas"/>)}
  {separateApology&&sideOpen&&apology&&!apology.completed&&<V8PrivateComposer contact="lucas"/>}
  {backup&&(!sideOpen||apology?.completed)&&backupChoices.length>0&&<div className="opening-actions opening-v4-composer">
    <div className="opening-action-heading">Choose a reply</div>
    <div className="scene01-options">{backupChoices.map((choice,i)=><button key={choice.text} className={`opening-choice ${backup.draft===i?'selected':''}`} aria-pressed={backup.draft===i} onClick={()=>discussionAction({thread:'lucas',type:'draft',option:i})}>{choice.text}</button>)}</div>
    <button className="opening-primary" disabled={backup.draft===undefined} onClick={()=>discussionAction({thread:'lucas',type:'send'})}><Send size={17}/> Send</button>
  </div>}
  {!backup&&p&&choices&&<div className="opening-actions opening-v4-composer"><div className="opening-action-heading">Choose a reply</div><div className="scene01-options">{choices.map((choice,i)=><button key={choice} className={`opening-choice ${p.draft===i?'selected':''}`} aria-pressed={p.draft===i} onClick={()=>act({type:'draft',index:i})}>{choice}</button>)}</div><button className="opening-primary" disabled={p.draft===undefined} onClick={()=>act({type:'send'})}><Send size={17}/> Send</button></div>}
 </section>
}
