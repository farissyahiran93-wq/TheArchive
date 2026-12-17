import { useRuntimeMedia } from '../platform/runtimeMedia'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Chapter3CallId, Chapter3CallRecord } from '../game/chapter3'
import { chapter3VoiceScripts } from '../game/chapterContentRegistry'
import { PhoneCallScreen } from './PhoneCallScreen'
import { useAudioPreferences } from './usePhoneAudio'
import './chapter3-voice.css'

type VoiceName = Chapter3CallId|'eli'|'daniel'
const names:Record<VoiceName,string>={sophie:'Sophie Mercer',eli:'Eli Ward',nora:'Nora Vance',hayes:'Detective Rachel Hayes',daniel:'Daniel Mercer'}
const filenames:Record<VoiceName,string>={sophie:'ch03_s21_sophie_call.mp3',eli:'ch03_s22_eli_voice_message.mp3',nora:'ch03_s25_nora_call.mp3',hayes:'ch03_s29_detective_hayes_call.mp3',daniel:'ch03_s30_daniel_old_voicemail.mp3'}
const isCall=(who:VoiceName):who is Chapter3CallId=>who==='sophie'||who==='nora'||who==='hayes'
const pauseForeground=(except?:HTMLMediaElement|null,ambient?:HTMLMediaElement|null)=>document.querySelectorAll('audio,video').forEach(other=>{if(other!==except&&other!==ambient&&other instanceof HTMLMediaElement&&!other.paused)other.pause()})

export function Chapter3Voice({who,record,onCall,showTimestamp=true}:{who:VoiceName;record?:Chapter3CallRecord;showTimestamp?:boolean;onCall?:(id:Chapter3CallId,response:'answered'|'missed'|'declined'|'ended')=>void}) {
  const source=useRuntimeMedia('/media/audio/chapter3/'+filenames[who])
  const bed=useRuntimeMedia(who==='daniel'?'/media/audio/chapter3/telephone-ambience.mp3':undefined)
  const call=isCall(who)
  const [phase,setPhase]=useState<'idle'|'ringing'|'connected'|'ending'>('idle')
  const [connectedAt,setConnectedAt]=useState<number>()
  const [failed,setFailed]=useState(false)
  const audio=useRef<HTMLAudioElement>(null),ambience=useRef<HTMLAudioElement>(null)
  const {preferences}=useAudioPreferences()
  const setAudio=useCallback((node:HTMLAudioElement|null)=>{if(!node)audio.current?.pause();audio.current=node},[])
  const setAmbience=useCallback((node:HTMLAudioElement|null)=>{if(!node)ambience.current?.pause();ambience.current=node},[])
  useEffect(()=>{
    const pauseOther=(event:Event)=>{
      if(event.target===audio.current)pauseForeground(audio.current,ambience.current)
      else if(event.target instanceof HTMLMediaElement&&event.target!==ambience.current){audio.current?.pause();ambience.current?.pause()}
    }
    const hide=()=>{audio.current?.pause();ambience.current?.pause()}
    const visibility=()=>{if(document.hidden)hide()}
    document.addEventListener('play',pauseOther,true);document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',hide)
    return ()=>{document.removeEventListener('play',pauseOther,true);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',hide);hide()}
  },[])
  useEffect(()=>{if(phase!=='ending')return;const timer=window.setTimeout(()=>setPhase('idle'),450);return()=>window.clearTimeout(timer)},[phase])
  const stop=()=>{audio.current?.pause();ambience.current?.pause()}
  const recordCall=(response:'answered'|'missed'|'declined'|'ended')=>{if(isCall(who))onCall?.(who,response)}
  const player=<div className="chapter3-voice-player">
    <strong>{call?'Call recording':who==='eli'?'Voice message':'Daniel’s old voicemail'}</strong>
    <audio ref={setAudio} controls preload="metadata" src={source} aria-label={names[who]+' recording'}
      onPlay={()=>{setFailed(false);pauseForeground(audio.current,ambience.current);if(who==='daniel'&&ambience.current&&preferences.master!==false&&preferences.effects){ambience.current.volume=.035*(preferences.effectsVolume??1);void ambience.current.play().catch(()=>{})}}}
      onPause={()=>ambience.current?.pause()} onEnded={()=>ambience.current?.pause()} onError={()=>setFailed(true)}/>
    {who==='daniel'&&<audio ref={setAmbience} src={bed} preload="none" loop aria-hidden="true"/>}
    {failed&&<p role="alert">Recording unavailable. You can read the transcript below.</p>}
    <details><summary>View transcript</summary><p style={{whiteSpace:'pre-line'}}>{chapter3VoiceScripts[who]}</p></details>
  </div>
  if(call&&phase!=='idle')return <div className="phone-call-overlay"><PhoneCallScreen phase={phase==='ringing'?'ringing':phase==='ending'?'ending':'call-first'} caller={names[who]} character={who} connectedAt={connectedAt}
    onAnswer={()=>{recordCall('answered');setConnectedAt(Date.now());setPhase('connected')}} onDecline={()=>{recordCall('declined');stop();setPhase('idle')}}>
    {phase==='connected'?<>{player}<button className="opening-choice" onClick={()=>{recordCall('ended');stop();setPhase('ending')}}>End call</button></>:undefined}
  </PhoneCallScreen></div>
  return <div className="opening-bubble sophie chapter3-voice-card">
    {call?<><p>{record?.outcome==='declined'?'Declined call':record?.outcome==='missed'?'Missed call':record?.outcome==='answered'?'Call history · Answered':'Incoming call'} · {names[who]}</p>
      {record?<>{showTimestamp&&<small>{new Date(record.at).toLocaleString()}{record.endedAt!==undefined?` · ${Math.floor((record.endedAt-record.at)/1000)}s`:''}</small>}{player}</>:<button className="opening-choice" onClick={()=>{stop();pauseForeground();setPhase('ringing')}}>Open call</button>}</>:player}
  </div>
}
