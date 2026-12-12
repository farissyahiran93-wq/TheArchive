import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { FileText, X, ZoomIn, ZoomOut } from 'lucide-react'
import { usePhoneBack } from './usePhoneBack'
import './contact-export-viewer.css'

export function ContactExportViewer({damaged,onClose}:{damaged:boolean;onClose:()=>void}){
 const [zoom,setZoom]=useState(1)
 const close=useRef<HTMLButtonElement>(null)
 usePhoneBack(onClose)
 useEffect(()=>{const previous=document.activeElement as HTMLElement|null;close.current?.focus();return()=>previous?.focus()},[])
 return createPortal(<section className="contact-document-viewer" role="dialog" aria-modal="true" aria-label="Daniel contacts export document" onKeyDown={event=>{
   if(event.key==='Escape'){event.stopPropagation();onClose()}
   if(event.key!=='Tab')return
   const scope=event.currentTarget
   const buttons=scope?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')
   if(!buttons?.length)return
   const first=buttons[0],last=buttons[buttons.length-1]
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
 }}>
  <header className="contact-document-toolbar"><button ref={close} type="button" onClick={onClose} aria-label="Close document"><X size={21}/></button><span>DOCUMENT</span><div><button type="button" aria-label="Zoom out" disabled={zoom<=1} onClick={()=>setZoom(v=>Math.max(1,v-.25))}><ZoomOut size={20}/></button><button type="button" aria-label="Zoom in" disabled={zoom>=2} onClick={()=>setZoom(v=>Math.min(2,v+.25))}><ZoomIn size={20}/></button></div></header>
  <div className="contact-document-scroll"><article className="contact-document-sheet" style={{fontSize:`${zoom}rem`}}>
   <small className="contact-document-kicker"><FileText size={15}/> EXTERNAL DOCUMENT · UNVERIFIED</small>
   <h1 className="contact-document-filename">Daniel_Contacts_Export</h1>
   <p className="contact-document-origin">Copy shared by Sophie from Daniel’s family folder</p>
   <div className="contact-document-rule"/>
   <h2>Contact entry</h2><dl><div><dt>Contact name</dt><dd>No saved name</dd></div><div><dt>Number</dt><dd>••• ••• ••09</dd></div><div><dt>Starred</dt><dd>★ Yes</dd></div><div><dt>Remarks</dt><dd>{damaged?<><span>Unreadable</span><small className="contact-document-origin">Damaged entry in original copy.</small></>:'A separate remark reads “Don’t call this number”. Its associated entry is unknown.'}</dd></div></dl>
   <div className="contact-document-rule"/><h2>Source details</h2><dl><div><dt>Source</dt><dd>Copy shared by Sophie from the family folder</dd></div><div><dt>Exporter</dt><dd>Unknown</dd></div><div><dt>Original date</dt><dd>Unknown</dd></div><div><dt>Possible modifications</dt><dd>Unknown</dd></div><div><dt>Authenticity</dt><dd>Unverified</dd></div></dl>
  </article></div>
 </section>,document.querySelector('.device')??document.body)
}

