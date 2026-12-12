import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { v13Episode2Documents } from '../game/chapter2ContentRegistry'
import { usePhoneBack } from './usePhoneBack'
import './contact-export-viewer.css'

export function Episode2DocumentViewer({id,onClose}:{id:string;onClose:()=>void}) {
 const close=useRef<HTMLButtonElement>(null),doc=v13Episode2Documents[id]
 usePhoneBack(onClose)
 useEffect(()=>{const previous=window.document.activeElement as HTMLElement|null;close.current?.focus();return()=>previous?.focus()},[])
 if(!doc)return null
 return createPortal(<section className="contact-document-viewer" role="dialog" aria-modal="true" aria-label={doc.title} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();onClose()}}}>
  <header className="contact-document-toolbar"><button ref={close} type="button" onClick={onClose} aria-label="Close document"><X size={21}/></button><span>DOCUMENT</span></header>
  <div className="contact-document-scroll"><article className="contact-document-sheet"><h1>{doc.title}</h1>{doc.lines.map((line,i)=><p key={i}>{line}</p>)}</article></div>
 </section>,window.document.querySelector('.device')??window.document.body)
}
