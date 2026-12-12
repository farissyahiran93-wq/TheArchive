import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { usePhoneBack } from './usePhoneBack'
import './contact-export-viewer.css'

/** Read-only documents. Their contents are independent of the historical recovery UI. */
export function CipherDocumentViewer({document, onClose}:{document:'notes'|'timeline';onClose:()=>void}) {
 const close=useRef<HTMLButtonElement>(null)
 usePhoneBack(onClose)
 useEffect(()=>{const previous=window.document.activeElement as HTMLElement|null;close.current?.focus();return()=>previous?.focus()},[])
 return createPortal(<section className="contact-document-viewer" role="dialog" aria-modal="true" aria-label={document==='notes'?"Daniel's Notes":'Activity Timeline'} onKeyDown={e=>{if(e.key==='Escape'){e.stopPropagation();onClose()}}}>
  <header className="contact-document-toolbar"><button ref={close} type="button" onClick={onClose} aria-label="Close document"><X size={21}/></button><span>DOCUMENT</span></header>
  <div className="contact-document-scroll"><article className="contact-document-sheet">
   {document==='notes'?<><h1>Daniel's Notes</h1><p>June Ellis said the old records might be worth another look.</p><p>Greyhaven records — ask June which copy she meant.</p><p>Source and surrounding context unverified.</p></>:<><h1>Activity Timeline</h1><p>26 October 2026 · device time</p><dl><div><dt>19:00</dt><dd>File access</dd></div><div><dt>19:00–20:00</dt><dd>No readable activity records</dd></div><div><dt>20:00</dt><dd>Automatic synchronisation</dd></div></dl><p>The actor, location and reason for the gap are unknown. Automatic synchronisation does not establish that anyone was using the phone.</p></>}
  </article></div>
 </section>,window.document.querySelector('.device')??window.document.body)
}
