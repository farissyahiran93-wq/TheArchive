import { useState } from 'react'
import { timelineRecovered } from '../content/campaignRecoveryDialogue'
import { CipherDocumentViewer } from './CipherDocumentViewer'
import { useGameStore } from '../game/store'
import { canReplyInMasterScene06, masterScene06Beat } from '../game/masterScene06'
import { UnknownTypingBubble } from './UnknownTypingBubble'
export function MasterScene06Conversation(){
 const p=useGameStore(s=>s.save.masterScene06), act=useGameStore(s=>s.masterScene06Action)
 const v13=useGameStore(s=>s.save.deliveredEvents.includes('TA-V13-CAMPAIGN'))
 const [timelineOpen,setTimelineOpen]=useState(false)
 if(!p)return null
 const beat=masterScene06Beat(p), canReply=canReplyInMasterScene06(p)
 return <>
  {p.messages.map(m=><div key={m.id} className={`conversation-line ${m.sender==='player'?'outgoing':'incoming'}`}><div className="conversation-body"><div className={`opening-bubble ${m.sender==='player'?'player':'sophie'}`}>{m.text}</div>{(m.id==='TA-V13-S06-TIMELINE-DELIVERED'||p.campaignV9&&m.sender==='unknown'&&m.text===timelineRecovered[2])&&<button className="opening-choice" onClick={()=>setTimelineOpen(true)}>Open Activity Timeline</button>}</div></div>)}
  {timelineOpen&&<CipherDocumentViewer document="timeline" onClose={()=>setTimelineOpen(false)}/>}
  {p.pending&&<UnknownTypingBubble/>}
  {p.scriptVersion!==undefined&&!useGameStore.getState().save.traceCampaign&&!p.pending&&!p.activeTopic&&!p.missingHourAvailable&&!p.complete&&<div className="opening-actions"><label>What caught your attention? <select aria-label="Choose a discussion" defaultValue="" onChange={event=>{const topic=event.target.value as 'maya'|'sophie'|'lucas'|'june';if(topic)act({type:'topic',topic})}}><option value="">Choose a topic...</option>{(p.scriptVersion==='v8'?([['maya','Recovered Messages'],['sophie',"Daniel's Notes"],['lucas','June'],['june','Activity Logs']] as const):([['maya',"Maya's Dinner"],['sophie',"Sophie's Messages"],['lucas',"Lucas's Conversation"],['june',"Daniel's Notes"]] as const)).filter(([id])=>!p.completedTopics?.includes(id)).map(([id,label])=><option value={id} key={id}>{label}</option>)}</select></label></div>}
  {canReply&&beat&&<div className="opening-actions"><div className="opening-action-heading">Choose a reply</div><div className="scene01-options">{beat.choices.map((c,i)=><button key={c} className={`opening-choice ${p.draft===i?'selected':''}`} aria-pressed={p.draft===i} onClick={()=>act({type:'draft',index:i})}>{c}</button>)}</div><button className="opening-primary" disabled={p.draft===undefined} onClick={()=>act({type:'send'})}>Send</button></div>}
  {!v13&&p.conversationRevision!=='v13'&&p.scriptVersion===undefined&&(p.beat===8||p.revision==='investigation'&&p.messages.length>0)&&!p.saved&&<p>Open TRACE when you are ready to look at the activity timeline.</p>}
 </>
}
