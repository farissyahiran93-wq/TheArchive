import { useRef, useState } from 'react'
import { registerPlayerInterest } from '../backend/cloudRegistration'

const feedbackCategories=['Gameplay','Technical issue','Other'] as const

type Interest = 'CHAPTER_2' | 'FULL_GAME'
export function SoftLaunchComplete({requestId,onReturn,onMenu}:{requestId?:string;onReturn:()=>void;onMenu?:()=>void}) {
 const feedbackRef=useRef<HTMLTextAreaElement>(null)
 const [consent,setConsent]=useState(false)
 const [pending,setPending]=useState<Interest>()
 const [registered,setRegistered]=useState<Interest[]>([])
 const [error,setError]=useState('')
 const [feedbackOpen,setFeedbackOpen]=useState(false),[category,setCategory]=useState<string>(feedbackCategories[0]),[description,setDescription]=useState(''),[copied,setCopied]=useState(false),[feedbackError,setFeedbackError]=useState('')
 async function submit(interest:Interest) {
  if (!consent || !requestId || pending) return
  setPending(interest);setError('')
  try { await registerPlayerInterest(requestId,interest);setRegistered(previous=>[...new Set([...previous,interest])]) }
  catch { setError('Could not register your interest. Please try again when you are online.') }
  finally { setPending(undefined) }
 }
 return <section className="opening-screen opening-v4" aria-label="Chapter 1 complete"><div className="opening-thread" style={{padding:'2rem'}}>
  <p>CHAPTER 1 COMPLETE</p><h1>The First Trace</h1><p>The investigation has only just begun.</p>
  <h2>CHAPTER 2 — THE OTHER COPY</h2><p>COMING SOON</p><p>TRACE recovery: 20%</p>
  <label><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)}/> I agree to record my interest with my player identity. This is voluntary and does not create a purchase.</label>
  {!requestId&&<p role="status">Interest registration is unavailable until player registration is ready.</p>}
  <button className="opening-choice" disabled={!consent||!requestId||!!pending||registered.includes('CHAPTER_2')} onClick={()=>void submit('CHAPTER_2')}>{pending==='CHAPTER_2'?'Registering…':registered.includes('CHAPTER_2')?'Chapter 2 interest registered':"I'm Interested in Chapter 2"}</button>
  <button className="opening-choice" disabled={!consent||!requestId||!!pending||registered.includes('FULL_GAME')} onClick={()=>void submit('FULL_GAME')}>{pending==='FULL_GAME'?'Registering…':registered.includes('FULL_GAME')?'Full game interest registered':"I'm Interested in Full Game Access"}</button>
  {error&&<p role="alert">{error}</p>}{registered.length>0&&<p role="status">Thank you. Your interest has been recorded.</p>}
  <button className="opening-choice" onClick={()=>setFeedbackOpen(value=>!value)}>SEND FEEDBACK</button>
  {feedbackOpen&&<section aria-label="Feedback"><p>Write your feedback below. Copying it does not send a message.</p><label>Category<select value={category} onChange={event=>setCategory(event.target.value)}>{feedbackCategories.map(item=><option key={item}>{item}</option>)}</select></label><label>Description<textarea ref={feedbackRef} value={description} maxLength={1000} onChange={event=>{setDescription(event.target.value);setCopied(false);setFeedbackError('')}}/></label><button className="opening-choice" disabled={!description.trim()} onClick={()=>{if(!navigator.clipboard?.writeText){setFeedbackError('Copy is unavailable. Select your description and copy it manually.');feedbackRef.current?.focus();feedbackRef.current?.select();return}void navigator.clipboard.writeText(`GREYHAVEN feedback · ${category}\n${description.trim()}`).then(()=>setCopied(true)).catch(()=>{setFeedbackError('Copy is unavailable. Select your description and copy it manually.');feedbackRef.current?.focus();feedbackRef.current?.select()})}}>COPY FEEDBACK</button>{feedbackError&&<p role="alert">{feedbackError}</p>}{copied&&<p role="status">Feedback copied. It has not been sent.</p>}</section>}
  <button className="opening-choice" onClick={onReturn}>RETURN HOME</button>
  {onMenu&&<button className="opening-primary" onClick={onMenu}>RETURN TO MAIN MENU</button>}
 </div></section>
}
