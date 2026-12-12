import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { chapter3V13Documents } from '../game/chapterContentRegistry'
import { usePhoneBack } from './usePhoneBack'
import './contact-export-viewer.css'
export function Chapter3V13Document({id,onClose}:{id:string;onClose:()=>void}) {
 const close=useRef<HTMLButtonElement>(null),doc=chapter3V13Documents[id]
 usePhoneBack(onClose)
 useEffect(()=>{const previous=window.document.activeElement as HTMLElement|null;close.current?.focus();return()=>previous?.focus()},[])
 if(!doc)return null
 return createPortal(<section role="dialog" aria-modal="true" aria-label={doc.title} className="contact-document-viewer" onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();onClose()}}}><header className="contact-document-toolbar"><button ref={close} aria-label="Close document" onClick={onClose}><X size={21}/></button><span>DOCUMENT</span></header><div className="contact-document-scroll"><article className="contact-document-sheet"><h1>{doc.title}</h1><p>{doc.description}</p><small>{doc.source}</small></article></div></section>,window.document.querySelector('.device')??window.document.body)
}
