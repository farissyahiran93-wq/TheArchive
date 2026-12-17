import { useRuntimeMedia } from '../platform/runtimeMedia'
import { useRef, useState } from 'react'
import { CharacterAvatar } from './CharacterAvatar'
import { NpcPhotoMessage } from './NpcPhotoMessage'
import { useAudioPreferences } from './usePhoneAudio'

const approved = import.meta.glob<string>('../assets/chapter5-v12/*.{webp,jpg,mp4}', {
  eager: true, query: '?url', import: 'default',
})
const asset = (file: string) => approved['../assets/chapter5-v12/' + file]

const checkpointParts: Record<string, readonly string[]> = {
  'TA-S46-C4-REPLY-1': ['S46_04_Part01.mp4','S46_04_Part02.mp4','S46_04_Part03.mp4','S46_04_Part04.mp4'],
  'TA-S47-C2-REPLY-2': ['S47_02_Part01.mp4','S47_02_Part02.mp4'],
  'TA-S48-C4-REPLY-1': ['S48_04_Part01.mp4','S48_04_Part02.mp4','S48_04_Part03.mp4'],
}

const checkpoints: Record<string, { file: string; label: string; caller?: 'noah' | 'daniel'; recorded?: true }> = {
  'TA-S46-C3-REPLY-1': {file:'ch05_s46_property_exterior_001.webp',label:'Former records-storage facility'},
  'TA-S46-C4-REPLY-1': {file:'ch05_s46_noah_video_call_001.mp4',label:'The forgotten building',caller:'noah'},
  'TA-S47-C2-REPLY-2': {file:'ch05_s47_cctv_daniel_001.mp4',label:'Recorded footage',recorded:true},
  'TA-S48-C1-REPLY-2': {file:'ch05_s48_rescue_aftermath_001.mp4',label:'Rescue aftermath'},
  'TA-S48-C4-REPLY-1': {file:'ch05_s48_noah_rescue_call_001.mp4',label:'Daniel is safe',caller:'noah'},
  'TA-S49-C3-REPLY-1': {file:'ch05_s49_daniel_video_call_001_03.mp4',label:'Finally, Daniel',caller:'daniel'},
}

export function CinematicRescueMedia({lineId, response, callResponse, onCall, onPlayback, textFallback}:{
  lineId:string; response?:number; callResponse?:'accepted'|'declined';
  onCall:(id:string,response:'accepted'|'declined')=>void; onPlayback:(id:string,playing:boolean)=>void;
  textFallback?:boolean
}) {
  const checkpoint=checkpoints[lineId]
  const nextDaniel=/^TA-S49-C([4-9]|10)-REPLY-0$/.exec(lineId)
  const branchFile=nextDaniel&&response!==undefined&&response>=0&&callResponse==='accepted'
    ?'ch05_s49_daniel_video_call_001_'+nextDaniel[1].padStart(2,'0')+'_'+['a','b','c'][response]+'.mp4'
    :undefined
  const file=checkpoint?.file??branchFile
  const [failed,setFailed]=useState(false)
  const [part,setPart]=useState(0)
  const {preferences}=useAudioPreferences()
  const video=useRef<HTMLVideoElement>(null)
  const parts=checkpointParts[lineId]?.map(asset)
  const sequence=parts?.every(Boolean)?parts:undefined
  const path=sequence?.[part]??(file&&(asset(file)??(file.endsWith('.webp')?asset(file.replace(/\.webp$/,'.jpg')):undefined)))
  const src=useRuntimeMedia(callResponse==='declined'?undefined:path)
  const caller=checkpoint?.caller==='noah'?'Noah Reed':checkpoint?.caller==='daniel'?'Daniel Mercer':undefined
  const label=checkpoint?.label??'Daniel · Video segment'
  if(!file)return null
  if(file.endsWith('.webp'))return src?<NpcPhotoMessage src={src} alt={label} sender="Lucas" unavailableText="Lucas described the building in his messages."/>:textFallback?<p>Photo unavailable. Lucas described the building in his messages.</p>:null
  if(caller&&!callResponse)return <div className="opening-bubble sophie" role="region" aria-label={'Incoming video call from '+caller}>
    <CharacterAvatar character={checkpoint.caller!} fallback={caller[0]} className="opening-avatar"/>
    <p>Incoming video call · {caller}</p>
    <button className="opening-choice" onClick={()=>onCall(lineId,'accepted')}>Accept video call</button>
    <button className="opening-choice" onClick={()=>onCall(lineId,'declined')}>Decline video call</button>
  </div>
  if(callResponse==='declined')return null
  if(failed||!src)return textFallback&&checkpoint?<p>{label} · Video unavailable. Continue in Messages.</p>:null
  return <div className="opening-bubble sophie">
    <small>{label}</small>
    <video key={src} ref={video} aria-label={label} src={src} controls playsInline preload="metadata"
      autoPlay={!!sequence&&part>0}
      muted={checkpoint?.recorded||preferences.master===false||!preferences.effects}
      style={{display:'block',width:'100%'}}
      onPlay={()=>{
        if(video.current)video.current.volume=preferences.effectsVolume??1
        document.querySelectorAll<HTMLMediaElement>('audio, video').forEach(media=>{if(media!==video.current)media.pause()})
        onPlayback(lineId,true)
      }}
      onPause={event=>{if(!event.currentTarget.ended)onPlayback(lineId,false)}}
      onEnded={()=>{
        if(sequence&&part+1<sequence.length)setPart(part+1)
        else onPlayback(lineId,false)
      }}
      onError={()=>{setFailed(true);onPlayback(lineId,false)}}/>
  </div>
}
