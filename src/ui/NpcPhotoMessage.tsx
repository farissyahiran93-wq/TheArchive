import { useRuntimeMedia } from '../platform/runtimeMedia'
import { useState } from 'react'
import { ChatPhotoViewer } from './ChatPhotoViewer'
import './npc-photo-message.css'

export function NpcPhotoMessage({src:path,alt,sender,onOpen,unavailableText}:{src:string;alt:string;sender:string;onOpen?:()=>void;unavailableText?:string}){
 const resolved=useRuntimeMedia(path.startsWith('/media/chat/ch02_')?path:undefined)
 const src=path.startsWith('/media/chat/ch02_')?resolved:path
 const [open,setOpen]=useState(false),[failed,setFailed]=useState(false)
 if(!src)return <span role="status">Loading photo…</span>
 if(failed&&unavailableText&&!open)return <p className="opening-bubble sophie">{unavailableText}</p>
 return <div className="npc-photo-message"><button className="npc-photo-open" aria-label={`Open ${sender}'s photo: ${alt}`} onClick={()=>{onOpen?.();setOpen(true)}}>
  {failed?<span className="npc-photo-fallback">Photo unavailable · open to retry</span>:<img src={src} alt={alt} loading="lazy" onError={()=>setFailed(true)}/>}</button>
  {open&&<ChatPhotoViewer src={src} alt={alt} onClose={()=>setOpen(false)}/>}
 </div>
}
