import { masterFragments } from '../content/masterScene05'
import { CipherDocumentViewer } from './CipherDocumentViewer'
import { archiveRecovered } from '../content/campaignRecoveryDialogue'
import { Fragment, useEffect, useState } from 'react'
import { archiveDiscussions } from '../content/digitalArchiveDiscussion'
import type { ArchiveTopic } from '../game/digitalArchiveFlow'
import { MasterScene06Conversation } from './MasterScene06Conversation'
import { archiveV8, canReplyInMasterScene05, masterScene05Beat } from '../game/masterScene05'
import { useGameStore } from '../game/store'
import { useCaseNavigation } from './CaseNavigation'
import { UnknownTypingBubble } from './UnknownTypingBubble'

export function MasterScene05Conversation() {
  const p=useGameStore(s=>s.save.masterScene05), act=useGameStore(s=>s.masterScene05Action)
  const v11=useGameStore(s=>s.save.traceCampaign?.flow==='v11')
  const v13=useGameStore(s=>s.save.deliveredEvents.includes('TA-V13-CAMPAIGN'))
  const {openArchive}=useCaseNavigation()
  const [clock,setClock]=useState(0)
  const [notesOpen,setNotesOpen]=useState(false)
  const discussion=p?.discussion
  useEffect(()=>{
    if(!p?.directImport||p.importStartedAt===undefined||p.importComplete)return
    const timer=window.setInterval(()=>{setClock(Date.now());act({type:'import-tick'})},100)
    return()=>window.clearInterval(timer)
  },[act,p?.directImport,p?.importStartedAt,p?.importComplete])
  useEffect(()=>{
    if(!discussion?.pending.length)return
    const timer=window.setTimeout(()=>act({type:'discussion',action:{type:'deliver'}}),Math.min(3200,700+discussion.pending[0].length*30))
    return()=>window.clearTimeout(timer)
  },[act,discussion?.pending])
  if(!p)return null
  const v8=archiveV8(p)
  const beat=masterScene05Beat(p)
  const canReply=canReplyInMasterScene05(p)
  const newConversation=!!p.conversationRevision
  const archive=!v13&&!p.directImport&&p.revision==='trace-first'&&(!newConversation||p.archiveStatus!=='unavailable')&&<article className="scene01-invitation" aria-label="Encrypted archive attachment">
    <strong>{newConversation?'MERCER_DEVICE_ARCHIVE.enc':'DNL_PHONE_ARCHIVE.arc'}</strong>
    <p>Encrypted attachment · sender's claimed source · authenticity unverified</p>
    <p>The archive may be incomplete or altered. Accepting keeps a local copy of the encrypted file.</p>
    <details><summary>Archive metadata</summary><p>Container size and original provenance are unavailable. The metadata cannot authenticate its contents.</p></details>
    {p.archiveStatus==='offered'&&<><button className="opening-primary" onClick={()=>act({type:'archive-accept'})}>ACCEPT ARCHIVE</button><button className="opening-choice" onClick={()=>act({type:'archive-defer'})}>NOT NOW</button><button className="opening-choice" onClick={()=>act({type:'archive-decline'})}>DECLINE ARCHIVE</button></>}
    {['deferred','declined'].includes(p.archiveStatus??'')&&<button className="opening-choice" onClick={()=>act({type:'archive-reconsider'})}>RECONSIDER ARCHIVE</button>}
    {p.archiveStatus==='accepted'&&<p>Accepted · contents remain encrypted and unverified.</p>}
  </article>
  // The offer follows the third answer. Keep the attachment at that point even
  // after later messages have been sent or a declined offer is reconsidered.
  const firstPostOffer=newConversation?p.messages.findIndex(m=>m.id.startsWith('TA-S05-ARCHIVE-C4-P-')):-1
  const archiveAfter=newConversation?(firstPostOffer<0?p.messages.length-1:firstPostOffer-1):0
  return <>
    {p.messages.map((m,i)=><Fragment key={m.id}><div className={`conversation-line ${m.sender==='player'?'outgoing':'incoming'}`}><div className="conversation-body">{v11&&m.sender==='unknown'&&m.text===archiveRecovered[3]?<article className="scene01-invitation" aria-label="Recovered archive fragment"><strong>RECOVERED ARCHIVE FRAGMENT</strong><p>{m.text}</p><small>Incomplete · source unverified</small></article>:<div className={`opening-bubble ${m.sender==='player'?'player':'sophie'}`}>{m.text}</div>}</div></div>{(m.id==='TA-V13-S05-NOTES-DELIVERED'||v11&&m.sender==='unknown'&&m.text===masterFragments.find(f=>f.id==='TA-PH-NOTE-RECORDS-01')?.body)&&<button className="opening-choice" onClick={()=>setNotesOpen(true)}>Open Daniel's Notes</button>}{i===archiveAfter&&archive}</Fragment>)}
    {notesOpen&&<CipherDocumentViewer document="notes" onClose={()=>setNotesOpen(false)}/>}
    {discussion?.messages.map(m=><div key={m.id} className={`conversation-line ${m.sender==='player'?'outgoing':'incoming'}`}><div className="conversation-body"><div className={`opening-bubble ${m.sender==='player'?'player':'sophie'}`}>{m.text}</div></div></div>)}
    {!!discussion?.pending.length&&<UnknownTypingBubble/>}
    {!v13&&discussion&&!p.campaignV9&&!v8&&p.conversationRevision!=='archive-v3'&&p.recovered&&!discussion.finished&&!discussion.pending.length&&!p.pending&&<div className="opening-actions">
      {!discussion.topic&&discussion.discovered.some(id=>!discussion.discussed.includes(id))&&<label>Discuss with Unknown <select aria-label="Discuss with Unknown" value="" onChange={e=>{if(e.target.value)act({type:'discussion',action:{type:'select',topic:e.target.value as ArchiveTopic}})}}><option value="">Choose something to discuss...</option>{discussion.discovered.filter(id=>!discussion.discussed.includes(id)).map(id=><option key={id} value={id}>{archiveDiscussions[id].label}</option>)}</select></label>}
      {!discussion.topic&&!discussion.discovered.some(id=>!discussion.discussed.includes(id))&&<p>Nothing to discuss right now. Open TRACE to look for more.</p>}
      {discussion.topic&&discussion.topic!=='finish'&&archiveDiscussions[discussion.topic].turns[discussion.turn]?.choices.map((choice,index)=><button key={choice} className={`opening-choice ${discussion.draft===index?'selected':''}`} aria-pressed={discussion.draft===index} onClick={()=>act({type:'discussion',action:{type:'draft',index}})}>{choice}</button>)}
      {discussion.topic&&discussion.topic!=='finish'&&<button className="opening-primary" disabled={discussion.draft===undefined} onClick={()=>act({type:'discussion',action:{type:'send'}})}>Send</button>}
      {!discussion.topic&&discussion.discussed.length>0&&<button className="opening-primary" onClick={()=>act({type:'discussion',action:{type:'finish'}})}>Continue investigation</button>}
    </div>}
    {!v13&&!v8&&p.directImport&&!p.pending&&(p.archiveStatus==='offered'||p.archiveStatus==='accepted'&&!p.importComplete)&&<div className="trace-recovery-overlay archive-import-overlay" role="dialog" aria-modal="true" aria-label="Import Daniel's archive"><div className="trace-recovery-panel"><small>TRACE · DANIEL MERCER DEVICE ARCHIVE</small>{p.archiveStatus==='offered'?<><h1>INCOMING ENCRYPTED ARCHIVE</h1><p><strong>{p.installationAcknowledgment?'DNL_PHONE_ARCHIVE.arc':'MERCER_DEVICE_ARCHIVE.enc'}</strong></p><p>This file is encrypted. Its origin and contents have not been verified. Accepting creates a local copy in TRACE. It does not modify the original.</p><details><summary>VIEW FILE DETAILS</summary><p>Source: Unverified<br />Encryption: Active<br />Transfer mode: Local copy<br />Archive status: Not yet accepted</p></details><button className="trace-action" onClick={()=>act({type:'archive-accept'})}>ACCEPT TRANSFER</button><button className="trace-action" onClick={()=>act({type:'archive-decline'})}>DECLINE FOR NOW</button></>:<><h1>IMPORTING ARCHIVE</h1><p>Copying Daniel's encrypted data to TRACE.</p><div className="trace-recovery-progress" role="progressbar" aria-label="Archive import" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100,Math.max(0,Math.floor((clock-(p.importStartedAt??clock))/40)))}><span style={{width:`${Math.min(100,Math.max(0,(clock-(p.importStartedAt??clock))/40))}%`}}/></div></>}</div></div>}
    {!v13&&v8&&!p.campaignAuto&&p.archiveStatus!=='unavailable'&&<article className="scene01-invitation" aria-label="Encrypted archive attachment">
      <strong>DNL_PHONE_ARCHIVE.arc</strong>
      <p>Encrypted archive · source unverified</p>
      <details onToggle={e=>{if(e.currentTarget.open)act({type:'archive-inspect'})}}>
        <summary>VIEW FILE DETAILS</summary><p>Container size and provenance unavailable. Encryption is active. Transfer makes a local copy.</p>
      </details>
      {p.archiveStatus==='offered'&&<button className="opening-primary" disabled={!p.archiveInspected||p.beat!==2||!!p.pending} onClick={()=>act({type:'archive-accept'})}>TRANSFER TO TRACE</button>}
      {p.archiveStatus==='accepted'&&<p role="status">{p.importComplete?'Transferred to TRACE':'Transferring to TRACE…'}</p>}
    </article>}
    {!v13&&!v8&&p.directImport&&['deferred','declined'].includes(p.archiveStatus??'')&&!p.pending&&<button className="opening-choice" onClick={()=>act({type:'archive-reconsider'})}>REVIEW ARCHIVE IMPORT</button>}
    {!v13&&p.directImport&&p.importComplete&&!p.recovered&&(v8?p.beat>=3:p.conversationRevision!=='archive-v3'||p.beat>=6)&&<button className="opening-primary" onClick={openArchive}>OPEN TRACE</button>}
    {p.pending&&<UnknownTypingBubble/>}
    {!v13&&p.beat>=8&&!p.pending&&p.packageStatus!=='conversation'&&p.packageStatus!=='installed'&&<article className="scene01-invitation" aria-label="TRACE package offer">
      <strong>TRACE.pkg</strong><p>Fictional in-game package · developer claim unverified · {p.packageStatus}</p>
      <p>TRACE works on the archive you select and keeps results local. It requests neither contacts nor location. Its source, safety and archive contents remain unverified.</p>
      {p.packageStatus==='offered'&&<><button className="opening-primary" onClick={()=>{act({type:'install'});openArchive()}}>INSTALL TRACE</button><button className="opening-choice" onClick={()=>act({type:'defer'})}>NOT NOW</button><button className="opening-choice" onClick={()=>act({type:'decline'})}>DECLINE TRACE</button></>}
      {['deferred','declined'].includes(p.packageStatus)&&<button className="opening-choice" onClick={()=>act({type:'reconsider'})}>RECONSIDER TRACE</button>}
    </article>}
    {!v13&&p.packageStatus==='installed'&&!p.recovered&&(!newConversation||p.archiveStatus==='accepted'&&p.beat>=8)&&<p>TRACE is installed. Open it from Home when you are ready to begin recovery.</p>}
    {!v13&&p.recovered&&!p.discussion&&!canReply&&!p.pending&&!p.complete&&<p>What can you support from the recovered fragments? Bring back one observation or comparison worth discussing.</p>}
    {canReply&&beat&&<div className="opening-actions"><div className="opening-action-heading">Choose a reply</div><div className="scene01-options">{beat.choices.map((choice,i)=><button key={choice} className={`opening-choice ${p.draft===i?'selected':''}`} aria-pressed={p.draft===i} onClick={()=>act({type:'draft',index:i})}>{choice}</button>)}</div><button className="opening-primary" disabled={p.draft===undefined} onClick={()=>act({type:'send'})}>Send</button></div>}
    {p.complete&&<MasterScene06Conversation/>}
  </>
}

