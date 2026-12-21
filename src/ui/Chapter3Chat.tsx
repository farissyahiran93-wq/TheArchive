import { useRuntimeMedia } from '../platform/runtimeMedia'
import { missionLimit } from '../game/campaignRecovery'
import { useCaseNavigation } from './CaseNavigation'
import { cipherAvatar } from '../game/cipherIdentity'
import { Chapter3Ending, Chapter4Ending, Chapter5Ending } from './Chapter3Trace'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronRight, History } from 'lucide-react'
import type { Chapter3Thread } from '../content/chapter3Screenplay'
import { adrianRevealed, blueBoatTurn, campaignContactName, canStartChapter4, canStartChapter5, canStartV13Episode5, chapter3Lines, chapter3Names, chapter3Options, chapter4CallLine, cinematicCallOffers } from '../game/chapter3'
import { Chapter3V13Document } from './Chapter3V13Document'
import { chapter3V13Documents, chapter5Screenplay, chapter5V13Deliveries } from '../game/chapterContentRegistry'
import { useGameStore } from '../game/store'
import { CharacterAvatar } from './CharacterAvatar'
import { PrivateChatTimeline } from './PrivateChatTimeline'
import { PhoneCallScreen } from './PhoneCallScreen'
import { NpcPhotoMessage } from './NpcPhotoMessage'
import { RecoveredAudioPlayer } from './RecoveredAudioPlayer'
import { anaMemoryPhoto } from '../content/laterStoryPhotos'
import { Chapter3Voice } from './Chapter3Voice'
import { CinematicRescueMedia } from './CinematicRescueMedia'
import { CallMusicBed } from './CallMusicBed'
import { BlueBoatCall } from './BlueBoatCall'
import { chapter4Typing } from '../game/chapter3'
import { useAudioPreferences } from './usePhoneAudio'

const anonymous=(thread:Chapter3Thread)=>thread==='hayes'
const chapter3VoiceOffers:Record<string,'sophie'|'eli'|'nora'|'hayes'|'daniel'>={'TA-S21-C9-NEXT-0':'sophie','TA-S22-C9-NEXT-0':'eli','TA-S25-C9-NEXT-0':'nora','TA-S29-C5-NEXT-0':'hayes','TA-S30-C5-NEXT-1':'daniel'}

export function Chapter3Inbox({open,older,onHome}:{open:(thread:Chapter3Thread)=>void;older:()=>void;onHome:()=>void}) {
  const save=useGameStore(s=>s.save)
  const history=[...save.chapter3!.lines,...(save.chapter4?.lines??[]),...(save.chapter5?.lines??[])]
  const threads=[...new Set(history.map(line=>line.thread).reverse())]
  return <section className="opening-screen opening-v4" aria-label="Messages inbox">
    <header className="opening-chat-header">
      <button className="icon-button bare" aria-label="Back to phone" onClick={onHome}><ArrowLeft/></button><strong>Messages</strong>
    </header>
    <div className="opening-thread">
      {threads.map(thread=>{
        const lines=history.filter(line=>line.thread===thread)
        const name=campaignContactName(save,thread)
        const unread=lines.filter(line=>save.notifications.some(n=>n.id===line.id&&!n.read)).length
        return <button key={thread} className="thread-row" onClick={()=>open(thread)} aria-label={'Open '+name+' conversation'}>
          {!anonymous(thread)&&<CharacterAvatar character={thread==='group'?'sophie':thread==='unknown'?cipherAvatar(save):thread} fallback={thread==='unknown'?'AE':'?'} className="contact-avatar"/>}
          <span className="thread-text"><strong>{name}</strong><small>{lines.at(-1)?.text}</small></span>
          <span className="thread-meta"><ChevronRight size={15}/>{unread>0&&<b>{unread}</b>}</span>
        </button>
      })}
      <button className="opening-choice" onClick={older}>Earlier conversations</button>
    </div>
  </section>
}
export function Chapter3Chat({thread,onBack,earlier}:{thread:Chapter3Thread;onBack:()=>void;earlier?:()=>void}) {
  const { openArchive, openCaseFiles, openCallThread } = useCaseNavigation()
  const save=useGameStore(s=>s.save)
  const p=save.chapter5??save.chapter4??save.chapter3!
  const act3=useGameStore(s=>s.chapter3Action)
  const act4=useGameStore(s=>s.chapter4Action)
  const act5=useGameStore(s=>s.chapter5Action)
  const act=save.chapter5?act5:save.chapter4?act4:act3
  const lines=chapter3Lines(save.chapter3!,thread).concat(save.chapter4?chapter3Lines(save.chapter4,thread):[],save.chapter5?chapter3Lines(save.chapter5,thread):[])
  const name=campaignContactName(save,thread)
  const revealed=thread==='unknown'&&adrianRevealed(save)
  const [endingClosed,setEndingClosed]=useState(false)
  const [profileOpen,setProfileOpen]=useState(false)
  const [documentId,setDocumentId]=useState<string>()
  const [playing,setPlaying]=useState<{thread:Chapter3Thread;id:string}>()
  const [danielAudioThrough,setDanielAudioThrough]=useState(0)
  const {preferences}=useAudioPreferences()
  const options=chapter3Options(p,thread)
  const pending=p.queue[0]
  const scroll=useRef<HTMLDivElement>(null)
  const follow=useRef(true)
  useEffect(()=>{act3({type:'read',thread});if(save.chapter4)act4({type:'read',thread});if(save.chapter5)act5({type:'read',thread})},[act3,act4,act5,save.chapter4,save.chapter5,thread,lines.length])
  useLayoutEffect(()=>{const node=scroll.current;if(node&&follow.current)node.scrollTop=node.scrollHeight},[thread,lines.length,pending?.id])
  const callTurn=p.scene===40?blueBoatTurn(p):0
  const ringing=callTurn===4&&!pending
  const recordedDaniel=p.scene===40&&p.narrativeV13&&p.episode4Polished&&!p.blueBoat
  const danielClip=recordedDaniel
    ? callTurn===5&&danielAudioThrough<1?1
      : callTurn===7&&danielAudioThrough<2?2
      : callTurn===8&&danielAudioThrough<4?Math.max(3,danielAudioThrough+1)
      : undefined
    : undefined
  const recording=useRuntimeMedia(danielClip?`/media/audio/v13-calls/ch04_s40_daniel_call_0${danielClip}.mp3`:undefined)
  const offline=p.scene===30&&(thread==='unknown'&&p.turn>=4&&p.turn<9&&pending?.thread!=='unknown'||thread==='unknown-number'&&p.complete)
    ||p.scene===40&&p.complete&&thread==='unknown-number'||thread==='unknown-number'&&save.deliveredEvents.includes('TA-S48-C6-REPLY-1')
  const reply=options.length>0&&playing?.thread!==thread&&!(thread==='unknown-number'&&danielClip)&&<div className="opening-actions opening-v4-composer" aria-label="Choose a reply">
    <div className="scene01-options">{options.map(([text],index)=><button key={index} className="opening-choice" aria-pressed={p.draft===index}
      onClick={()=>act({type:'draft',thread,index})}>{text}</button>)}</div>
    <button className="opening-primary" disabled={p.draft===undefined} onClick={()=>act({type:'send',thread})}>{p.episode4Polished&&ringing?'Answer':'Send'}</button>
  </div>
  const callLines=lines.filter(chapter4CallLine)
  const callEnded=callLines.some(line=>line.text==='Call ended.')
  const revised=p.scene===40&&p.blueBoat
  if(revised&&thread==='unknown-number'&&(ringing||callTurn>=6&&callTurn<=8&&(!callEnded||pending?.id==='TA-S40-C8-NEXT-0'))){
    return <BlueBoatCall clip={p.danielClip} lines={callLines} reply={reply} onBack={onBack}/>
  }
  if(!revised&&thread==='unknown-number'&&p.scene===40&&(ringing||callTurn>=5&&callTurn<=8&&(!callEnded||danielClip))){
    return <PhoneCallScreen phase={ringing?'ringing':'call-first'} caller="Unknown Number" character="unknown"
      connectedAt={callLines[0]?.at} lines={danielClip?callLines.filter(line=>line.text!=='Call ended.'):callLines} speakerLabel={sender=>speakerName(sender)}>
      {recordedDaniel&&!ringing&&<CallMusicBed file="yevhenastafiev-suspenseful-suspenseful-music-629127.mp3"/>}
      {danielClip&&<audio key={danielClip} controls autoPlay
        aria-label={danielClip===4?'Unknown voice recording':'Daniel voice recording '+danielClip}
        src={recording}
        muted={preferences.master===false||!preferences.effects}
        onLoadedMetadata={event=>{event.currentTarget.volume=preferences.effectsVolume??1}}
        onEnded={()=>setDanielAudioThrough(danielClip)} onError={()=>setDanielAudioThrough(danielClip)}/>}
      {reply}
      {!ringing&&!options.length&&pending&&<p role="status">Call in progress…</p>}
      <button className="opening-choice" onClick={onBack}>Back to inbox</button>
    </PhoneCallScreen>
  }
  if(!p.cinematicRescue&&thread==='daniel'&&p.scene===49&&p.turn===2&&!pending)return <PhoneCallScreen phase="ringing" caller="Daniel Mercer" character="daniel">{reply}
    <button className="opening-choice" onClick={onBack}>Back to inbox</button>
  </PhoneCallScreen>
  return <section className="opening-screen opening-v4 scene01-chat" aria-label={name+' conversation'}>
    <header className="opening-chat-header">
      <button className="icon-button bare" aria-label="Back to inbox" onClick={onBack}><ArrowLeft/></button>
      {!anonymous(thread)&&<CharacterAvatar character={thread==='group'?'sophie':thread==='unknown'?cipherAvatar(save):thread} fallback={revealed?'AE':'?'} className="opening-avatar"/>}
      <div><strong>{name}</strong>{offline&&<small>Offline</small>}</div>
      {revealed&&<button className="opening-choice" aria-expanded={profileOpen} onClick={()=>setProfileOpen(!profileOpen)}>Profile</button>}
      {earlier&&(p.blueBoat
        ?<button className="icon-button bare" aria-label="Earlier messages" onClick={earlier}><History size={20}/></button>
        :<button className="opening-choice" onClick={earlier}>Earlier messages</button>)}
    </header>
    {revealed&&profileOpen&&<section aria-label="Adrian Ellis profile"><p>June Ellis’s younger sibling.</p></section>}
    {!save.chapter3?.narrativeV13&&save.traceCampaign?.flow==='v11'&&missionLimit(save)>save.traceCampaign.completed&&<button className="opening-choice" onClick={openArchive}>Open TRACE · Encrypted block ready</button>}
    <div className="opening-thread" ref={scroll} onScroll={event=>{
      const node=event.currentTarget
      follow.current=node.scrollHeight-node.scrollTop-node.clientHeight<80
    }}>
      <PrivateChatTimeline lines={lines} character={thread==='group'?'sophie':thread==='hayes'||thread==='unknown-number'||thread==='daniel'?'unknown':thread}
        noAvatar={anonymous(thread)} avatarCharacter={thread==='unknown'?cipherAvatar(save):thread==='unknown-number'||thread==='daniel'?thread:undefined} actorName={pending?.thread===thread&&pending.sender!=='player'&&pending.sender!=='daniel'&&pending.sender!=='unidentified'&&pending.sender!=='call-status'?campaignContactName(save,pending.sender):name}
        actorFor={thread==='group'?line=>line.sender==='player'?'sophie':line.sender as 'sophie'|'maya'|'ana'|'noah'|'eli':undefined}
        renderContent={line=>{
          if(line.sender==='player')return
          const voice = save.chapter3?.voiceRevision && chapter3VoiceOffers[line.id]
          const cinematic=p.cinematicRescue&&/^TA-S4[5-9]-/.test(line.id)
          const labelled=thread==='group'||chapter4CallLine(line)||cinematic&&line.sender!==thread
          const bubble=<div className="opening-bubble sophie">{labelled&&<small>{line.sender==='unknown'?'Adrian Ellis':speakerName(line.sender)}</small>}<div>{line.text}</div></div>
          const finalDocument=save.chapter5?.narrativeV13?chapter5V13Deliveries[line.id]:undefined
          const docId=finalDocument??(line.id==='TA-S23-C1-NEXT-2'?'TA-S23-verification':line.id==='TA-S28-OPEN-2'?'TA-S28-revisions':line.id==='TA-S35-C5-REPLY-3'?'TA-S35-recovered-references':line.id==='TA-S39-C5-REPLY-2'?'TA-S39-linked-records':undefined)
          const attachment=save.chapter3?.narrativeV13&&docId&&save.evidence[docId]&&<button className="opening-choice" onClick={()=>setDocumentId(docId)}>Open {finalDocument?chapter3V13Documents[docId].title:line.text}</button>
          if(voice)return <>{bubble}<Chapter3Voice who={voice} record={voice==='eli'||voice==='daniel'?undefined:save.chapter3?.voiceCalls?.[voice]} onCall={(id,response)=>act3({type:'voice-call',id,response})}/></>
          if(cinematic){
            const call=cinematicCallOffers.find(id=>id===line.id)
            const checkpoint=/^TA-S49-C([4-9]|10)-REPLY-0$/.exec(line.id)
            const turn=checkpoint&&Number(checkpoint[1])
            const response=turn?chapter5Screenplay[8][1][turn-1][2].findIndex(([text])=>
              lines.some(item=>item.id==='TA-S49-C'+turn+'-PLAYER'&&item.text===text)):undefined
            const hasMedia=call||checkpoint||['TA-S46-C3-REPLY-1','TA-S47-C2-REPLY-2','TA-S48-C1-REPLY-2'].includes(line.id)
            if(hasMedia)return <>{bubble}{attachment}<CinematicRescueMedia lineId={line.id} response={response} textFallback={p.narrativeV13} callResponse={call?p.cinematicCalls?.[call]:checkpoint?p.cinematicCalls?.['TA-S49-C3-REPLY-1']:undefined}
              onCall={(id,response)=>act5({type:'cinematic-call',id,response})}
              onPlayback={(id,active)=>setPlaying(current=>active?{thread,id}:current?.id===id?undefined:current)}/></>
          }
          if(attachment)return <>{bubble}{attachment}</>
          if(line.id==='TA-S34-C4-NEXT-1'||p.episode4Polished&&line.id==='TA-S34-C1-NEXT-1')return <>{bubble}<NpcPhotoMessage src={anaMemoryPhoto.src} alt={anaMemoryPhoto.alt} sender="Ana" unavailableText="It was from the campus festival. I remember how relaxed we were that day."/></>
          if(line.id==='TA-S35-OPEN-1')return <>{bubble}<details><summary>Recovered Audio 003</summary><RecoveredAudioPlayer/></details></>
          return labelled?bubble:undefined
        }}
        typing={pending?.thread===thread&&chapter4Typing(p)}/>
    </div>
    {documentId&&<Chapter3V13Document id={documentId} onClose={()=>setDocumentId(undefined)}/>}
    {reply}
    {revised&&thread==='unknown-number'&&p.turn===0&&<button className="opening-primary" onClick={()=>openCallThread('sophie')}>Message Sophie</button>}
    {revised&&thread==='sophie'&&ringing&&<button className="opening-primary" onClick={()=>openCallThread('unknown-number')}>Incoming call · Unknown Number</button>}
    {revised&&thread==='unknown-number'&&callEnded&&p.turn===4&&<button className="opening-primary" onClick={()=>openCallThread('sophie')}>Message Sophie</button>}
    {thread==='sophie'&&save.chapter5?.complete&&!save.chapter5.endingSeen&&<Chapter5Ending close={()=>act5({type:'dismiss-ending'})} messages={onBack} files={openCaseFiles}/>}
    {thread===(revised?'sophie':'unknown-number')&&!save.chapter5&&p.complete&&!p.endingSeen&&!endingClosed&&(save.chapter4
      ?<Chapter4Ending close={()=>{if(revised)act4({type:'dismiss-ending'});setEndingClosed(true);onBack()}} begin5={canStartV13Episode5(save)||canStartChapter5(save)?()=>{act5({type:save.chapter4?.narrativeV13?'start-private-v13':'start'});onBack()}:undefined}/>
      :<Chapter3Ending close={()=>setEndingClosed(true)} begin4={!save.chapter3?.narrativeV13&&canStartChapter4(save)?()=>{act4({type:'start'});setEndingClosed(true);onBack()}:undefined}/>)}
  </section>
}

function speakerName(sender:string) {
  if(sender==='daniel')return 'Daniel'
  if(sender==='unidentified')return 'Unidentified Voice'
  if(sender==='call-status')return 'Call'
  return chapter3Names[sender as Chapter3Thread]??sender
}
