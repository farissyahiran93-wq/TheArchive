import { useEffect, useRef } from 'react'
import { useAudioPreferences } from './usePhoneAudio'

export function CallMusicBed({ file }: { file: string }) {
 const audio=useRef<HTMLAudioElement>(null)
 const {preferences}=useAudioPreferences()
 const enabled=preferences.master!==false&&preferences.music
 const volume=(preferences.musicVolume??1)*0.025
 useEffect(()=>{
  if(!audio.current)return
  audio.current.volume=volume
  void audio.current.play().catch(()=>{})
 },[enabled,volume])
 if(!enabled||import.meta.env.MODE==='public-soft-launch')return null
 return <audio ref={audio} src={`/media/audio/v13-calls/${file}`} loop aria-hidden="true"/>
}
