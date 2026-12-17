import { useRuntimeMedia } from '../platform/runtimeMedia'
import { useEffect, useRef } from 'react'
import { useAudioPreferences } from './usePhoneAudio'

export function CallMusicBed({ file }: { file: string }) {
 const audio=useRef<HTMLAudioElement>(null)
 const {preferences}=useAudioPreferences()
 const enabled=preferences.master!==false&&preferences.music
 const src=useRuntimeMedia(enabled?'/media/audio/v13-calls/'+file:undefined)
 const volume=(preferences.musicVolume??1)*0.025
 useEffect(()=>{
  if(!audio.current)return
  audio.current.volume=volume
  void audio.current.play().catch(()=>{})
 },[enabled,volume,src])
 if(!enabled||!src||import.meta.env.MODE==='public-soft-launch'&&!import.meta.env.VITE_RUNTIME_EPISODE)return null
 return <audio ref={audio} src={src} loop aria-hidden="true"/>
}
