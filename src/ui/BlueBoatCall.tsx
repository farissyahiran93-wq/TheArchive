import { useCallback, useState, type ReactNode } from 'react'
import type { Chapter3State, DanielClip } from '../game/chapter3'
import { chapter4CallCues } from '../game/chapterContentRegistry'
import { useGameStore } from '../game/store'
import { useRuntimeMedia } from '../platform/runtimeMedia'
import { PhoneCallScreen } from './PhoneCallScreen'
import { useAudioPreferences } from './usePhoneAudio'
import './blue-boat.css'

const path = (clip: DanielClip) => `/media/audio/v13-calls/ch04_s40_daniel_call_0${clip}.mp3`
export function BlueBoatCall({clip, lines, reply, onBack}:{
  clip?: DanielClip
  lines: Chapter3State['lines']
  reply: ReactNode
  onBack: () => void
}) {
  const act = useGameStore(s=>s.chapter4Action)
  const {preferences} = useAudioPreferences()
  const [position,setPosition] = useState<{clip:DanielClip; seconds:number}>()
  const [transcript,setTranscript] = useState<DanielClip>()
  const stopOnDetach=useCallback((node:HTMLAudioElement|null)=>{
    if(node)return ()=>node.pause()
  },[])
  const recording = useRuntimeMedia(clip && clip!==4 ? path(clip) : undefined)
  // Fetch the interruption while Daniel is speaking, including in protected builds.
  const interruption = useRuntimeMedia(clip===3 || clip===4 ? path(4) : undefined)
  const ended = lines.at(-1)?.id==='TA-S40-CALL-END'
  const ringing = !lines.length
  const seconds = clip && transcript===clip ? Infinity : position?.clip===clip ? position?.seconds??-1 : -1
  const live = clip ? chapter4CallCues[clip-1].flatMap(([start,sender,text],i)=>
    start<=seconds ? [{id:'TA-S40-CALL-'+clip+'-'+i,sender,text,at:0}] : []) : []

  return <div className="blue-boat-call"><PhoneCallScreen phase={ringing?'ringing':ended?'ending':'call-first'} caller="Unknown Number" character="unknown"
    silentEnd followSubtitles connectedAt={lines[0]?.at} endedAt={ended?lines.at(-1)?.at:undefined}
    lines={[...lines.slice(1),...live]} speakerLabel={sender=>sender==='daniel'?'Daniel':sender==='unidentified'?'Other Voice':'Call'}>
    {ringing && <button className="opening-primary" onClick={()=>act({type:'answer-daniel'})}>Answer</button>}
    {clip && (transcript===clip
      ? <button className="opening-primary" onClick={()=>act({type:'finish-clip',clip})}>Continue</button>
      : <>
        <audio ref={stopOnDetach} key={clip} controls autoPlay aria-label={clip===4?'Unknown voice recording':'Daniel voice recording '+clip}
          src={clip===4?interruption:recording} muted={preferences.master===false||!preferences.effects}
          onLoadedMetadata={e=>{e.currentTarget.volume=preferences.effectsVolume??1}}
          onPlaying={e=>setPosition({clip,seconds:e.currentTarget.currentTime})}
          onTimeUpdate={e=>setPosition({clip,seconds:e.currentTarget.currentTime})}
          onError={()=>setTranscript(clip)}
          onEnded={()=>act({type:'finish-clip',clip})}/>
        <button className="opening-choice" onClick={()=>setTranscript(clip)}>Read transcript</button>
      </>)}
    {reply}
    <button className="opening-choice" onClick={onBack}>Back to inbox</button>
  </PhoneCallScreen></div>
}
