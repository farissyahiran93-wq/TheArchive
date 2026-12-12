import { cipherV13Notes } from '../content/cipherV13'
import { archiveArrival, archiveArrivalV10, archiveDecisions, archiveDecisionsV10, archiveRecovered } from '../content/campaignRecoveryDialogue'
import { scene05V8 } from '../content/scene05V8'
import { usesScene04Install } from './masterScene04'
import { compareRecoveredFragments, masterFragments, masterScene05Beats, traceFirstScene05Beats } from '../content/masterScene05'
import type { GameSave } from './types'
import { npcDeliveryDelay } from './npcDelivery'
import { createMasterCaseFile } from './masterCaseFile'
import { usesScene04ToolPreview } from './masterScene04'
import { discussionAction, newDiscussion, type DiscussionAction, type DiscussionState } from './digitalArchiveDiscussion'
import { scene05V3 } from '../content/masterScene05V3'
import { archiveConversation } from '../content/masterScene05ArchiveConversation'

export interface MasterScene05 {
  version: 1; revision?:'trace-first'; conversationRevision?:'archive-v1'|'archive-v3'|'archive-v8'|'v13'; beat: number; draft?: number; messages: {id:string; sender:'unknown'|'player'; text:string; at:number}[]; pending?:{id:string;text:string;dueAt:number;remaining?:string[]}; archiveStatus?:'unavailable'|'offered'|'deferred'|'declined'|'accepted'; archiveInspected?:boolean; archiveRisks?:boolean
  packageStatus:'conversation'|'offered'|'deferred'|'declined'|'installed'; inspected:boolean; risksRead:boolean
  opened:boolean; selected:boolean; recovered:boolean; read:string[]; saved:string[]; complete:boolean; traceView?:string; traceReturn?:'messages'|'notes'|'timeline'|'summary'|'board'
  installationAcknowledgment?:true; earlySetup?:boolean; examination?:'evidence'; observations?:string[]; comparison?:[string,string]
  discussion?: DiscussionState
  campaignV9?: true; campaignV10?: true; campaignAuto?:true; directImport?: boolean; importStartedAt?: number; importComplete?: boolean
  recoveryAnimation?: { startedAt:number; percent:number; acknowledged:boolean }
}
export type MasterScene05Action = {type:'start'|'send'|'tick'|'install'|'defer'|'decline'|'reconsider'|'open-trace'|'select'|'recover'|'recovery-tick'|'recovery-acknowledge'|'archive-accept'|'import-tick'|'archive-defer'|'archive-decline'|'archive-reconsider'} | {type:'archive-inspect'} | {type:'draft';index:number} | {type:'read'|'save'|'view'|'observe';id:string} | {type:'compare-fragments';left:string;right:string} | {type:'discussion'; action:DiscussionAction}
const ids=[...masterFragments.map(f=>f.id as string),'TA-PH-CHAT-MAYA','TA-PH-CHAT-SOPHIE','TA-PH-CHAT-LUCAS','TA-PH-ACTIVITY-FIRST']
const sourceViews=['messages','notes','timeline','summary','board'] as const
const traceViews=['home','audio','documents','activity','case-files','media',...sourceViews,...ids]
export const canSaveFragmentFinding=(p:MasterScene05,id:string)=>p.recovered&&p.read.includes(id)&&!p.saved.includes(id)&&!!p.observations?.includes(id)
const readyToDiscuss=(p:MasterScene05)=>p.recovered&&(p.discussion? p.discussion.finished:p.saved.length>0)
export const v8RequiredFragments=['TA-PH-MESSAGE-FAMILY-01','TA-PH-MESSAGE-JUNE-01','TA-PH-NOTE-ORDINARY-01','TA-PH-NOTE-RECORDS-01']
export const archiveV8=(p:MasterScene05)=>p.conversationRevision==='archive-v8'
export const canStartArchiveRecovery=(p:MasterScene05)=>archiveV8(p)?p.beat>=3&&!p.pending:p.beat>=(p.conversationRevision==='archive-v3'?6:8)
const campaignDecisions=(p:MasterScene05)=>p.campaignV10?archiveDecisionsV10:archiveDecisions
export const canReplyInMasterScene05=(p:MasterScene05)=>p.conversationRevision==='v13'?!p.pending&&!p.complete&&p.beat===0:p.campaignV9?p.recovered&&!p.pending&&!p.complete&&p.beat<campaignDecisions(p).length:archiveV8(p)&&p.campaignAuto?!p.pending&&!p.complete&&p.beat<10&&(p.beat!==2||!!p.importComplete)&&(p.beat<3||p.recovered):archiveV8(p)?!p.pending&&!p.complete&&p.beat<10&&(p.beat!==2||!!p.importComplete)&&(p.beat<3||p.recovered&&!!p.recoveryAnimation?.acknowledged)&&(p.beat<4||p.read.includes(v8RequiredFragments[0])&&p.read.includes(v8RequiredFragments[1]))&&(p.beat<6||v8RequiredFragments.every(id=>p.read.includes(id)))&&(p.beat<9||p.read.includes('TA-PH-ACTIVITY-FIRST')):p.conversationRevision==='archive-v3'?!p.complete&&!p.pending&&p.beat<10&&(p.beat<4||p.archiveStatus==='accepted'&&!!p.importComplete)&&(p.beat<6||p.recovered&&!!p.recoveryAnimation?.acknowledged):p.conversationRevision==='archive-v1'?!p.complete&&!p.pending&&p.beat<8&&(p.beat<3||p.archiveStatus==='accepted'):!p.complete&&!p.pending&&(p.revision!=='trace-first'||p.archiveStatus==='accepted')&&(p.beat<8&&(p.packageStatus==='conversation'||p.earlySetup&&p.packageStatus==='installed')||p.beat>=8&&p.beat<10&&readyToDiscuss(p))
export function masterScene05Beat(p:MasterScene05) {
  if(p.conversationRevision==='v13')return {choices:cipherV13Notes.choices,replies:cipherV13Notes.replies.map(lines=>lines.join(' '))}
  if(p.campaignV9)return campaignDecisions(p)[p.beat]
  if(archiveV8(p)){const beat=scene05V8[p.beat];return beat&&{choices:beat.choices,replies:beat.replies.map(lines=>lines.join(' '))}}
  if(p.installationAcknowledgment&&p.beat===0)return {choices:["It's installed."],replies:['Good.']}
  if(p.conversationRevision==='archive-v3'){const beat=scene05V3[p.beat];return beat?{choices:beat.choices,replies:beat.branches}:undefined}
  if(p.conversationRevision==='archive-v1'){
    const beat=archiveConversation[p.beat]
    return beat?{choices:beat.choices,replies:beat.replies.map(lines=>lines.join(' '))}:undefined
  }
  const beat=(p.revision==='trace-first'?traceFirstScene05Beats:masterScene05Beats)[p.beat]
  if(!beat)return beat
  if(p.earlySetup&&p.beat===0)return {choices:['Can TRACE examine this copy?','What should I do with the archive?','Can I inspect it without starting recovery?'],replies:['TRACE can work on a copy and show which fragments become readable.','Review the archive and its limits first. You decide whether to use it.','Yes. Opening or accepting the archive does not start recovery.']}
  if(p.earlySetup&&p.beat===4)return {choices:['Could using it compromise my privacy?',beat.choices[1],beat.choices[2]],replies:["I can't prove it is completely safe. Review its stated limits and stop if you aren't comfortable.",beat.replies[1],beat.replies[2]]}
  if(p.earlySetup&&p.beat===6)return {choices:['Show me what TRACE can do.','I want to review the risks again.','I may decide not to use it.'],replies:['It can inspect a selected copy and keep the original unchanged.','The source and safety claims remain unverified. You can stop at any time.',"That's your choice. You can leave the archive unopened."]}
  if(p.earlySetup&&p.beat===7)return {choices:['What should I look at first?','Does opening TRACE start recovery automatically?','I want to control each step.'],replies:['Open TRACE, select the archive, and start recovery only when you are ready.','No. Opening TRACE, selecting the archive and starting recovery are separate actions.','You should. TRACE will not read a record or send me your findings for you.']}
  if(p.beat===7&&p.revision==='trace-first')return {...beat,replies:beat.replies.map(reply=>`${reply} Case Files is there if you want to keep track of what Sophie told you and what still needs checking.`)}
  const sawJuneThread=p.read.includes('TA-PH-MESSAGE-JUNE-01')
  if(p.beat===8&&!sawJuneThread){
    const sawRecordsNote=p.read.includes('TA-PH-NOTE-RECORDS-01')
    const question=sawRecordsNote?'The note mentions June and a copy. Can you tell what it refers to?':'What can one incomplete fragment tell us?'
    const reply=sawRecordsNote?'I can’t identify the copy from that note alone. Keep it as a question until we have another source.':'It gives us a starting point. Keep what you could read separate from the context that is still missing.'
    return {choices:[question,beat.choices[1],beat.choices[2]],replies:[reply,beat.replies[1],beat.replies[2]]}
  }
  if(p.beat===9&&(!sawJuneThread||!masterFragments.some(f=>f.category==='Notes'&&p.read.includes(f.id))))return {...beat,choices:['I saved a fragment with its context still missing.',beat.choices[1],beat.choices[2]]}
  return beat
}
export const masterRecoveryUnits=(p:MasterScene05)=>p.recovered?(p.discussion?200:masterFragments.reduce((n,f)=>n+f.units,0)):0
export function masterScene05Action(s:GameSave,a:MasterScene05Action,now=Date.now()):GameSave {
  let p=s.masterScene05
  if(a.type==='start') {
    const four=s.masterScene04
    if(p||!four||(four.revision==='v13'&&!s.deliveredEvents.includes('TA-S04-SCENE05-UNLOCKED'))||(four.revision==='v10'
      ?!s.deliveredEvents.includes('TA-S04-SCENE05-UNLOCKED')
      :!four.complete||four.status!=='accepted'||usesScene04Install(four)&&!four.traceInstalled))return s
    if(four.revision==='v13')return {...s,masterCaseFile:s.masterCaseFile??createMasterCaseFile(),masterScene05:{
      version:1,conversationRevision:'v13',beat:0,messages:[],pending:{id:'TA-V13-S05-NOTES-DELIVERED',text:"Daniel's Notes",dueAt:now+1200,remaining:[...cipherV13Notes.opening]},
      packageStatus:'conversation',inspected:false,risksRead:false,opened:false,selected:false,recovered:false,read:[],saved:[],complete:false,
    }}
    const revised=usesScene04ToolPreview(four)
    const introduction=four.revision==='guarded-chat'
      ? "The viewer is called TRACE. Here's the encrypted copy I mentioned. I believe it contains Daniel's phone data. Its source hasn't been verified."
      : "You asked to continue. Here is an encrypted archive I believe contains Daniel's phone data. Its origin and contents have not been verified."
    const lines=four.revision==='v10'?archiveArrivalV10:archiveArrival
    if(s.traceCampaign) return {...s,masterCaseFile:s.masterCaseFile??createMasterCaseFile(),masterScene05:{
      version:1,campaignV9:true,...(four.revision==='v10'?{campaignV10:true as const}:{}),discussion:newDiscussion(),packageStatus:'installed',beat:0,messages:[],
      pending:{id:'TA-S05-V9-ARRIVAL',text:lines[0],remaining:lines.slice(1),dueAt:now+1200},
      inspected:false,risksRead:false,opened:true,selected:true,recovered:false,read:[],saved:[],complete:false,
    }}
    if(usesScene04Install(four))return {...s,masterCaseFile:s.masterCaseFile??createMasterCaseFile(),masterScene05:{version:1,revision:'trace-first',conversationRevision:four.revision==='v8'?'archive-v8':'archive-v3',discussion:newDiscussion(),earlySetup:true,examination:'evidence',archiveStatus:'unavailable',archiveInspected:false,archiveRisks:false,directImport:true,beat:0,messages:[],...(four.revision==='v5'?{installationAcknowledgment:true as const}:{pending:{id:'TA-S05-V3-INTRO',text:(four.revision==='v8'?scene05V8:scene05V3)[0].intro[0],dueAt:now+1200,remaining:(four.revision==='v8'?scene05V8:scene05V3)[0].intro.slice(1)}}),packageStatus:'installed',inspected:false,risksRead:false,opened:false,selected:false,recovered:false,read:[],saved:[],complete:false}}
    return {...s,...(four.traceInstalled?{masterCaseFile:s.masterCaseFile??createMasterCaseFile()}:{}),masterScene05:{version:1,...(four.traceInstalled?{earlySetup:true}:{}),...(revised?{revision:'trace-first' as const,archiveStatus:'offered' as const,archiveInspected:false,archiveRisks:false}:{}),...(four.revision==='guarded-chat'?{examination:'evidence' as const}:{}),beat:0,messages:revised?[{id:'TA-S05-INTRO-1',sender:'unknown',text:introduction,at:now}]:[{id:'TA-S05-INTRO-1',sender:'unknown',text:'You have the archive now.',at:now},{id:'TA-S05-INTRO-2',sender:'unknown',text:"It's still encrypted. Having the file doesn't make its contents readable.",at:now}],packageStatus:four.traceInstalled?'installed':'conversation',inspected:false,risksRead:false,opened:false,selected:false,recovered:false,read:[],saved:[],complete:false}}
  }
  if(!p)return s
  const put=(next:MasterScene05):GameSave=>({...s,masterScene05:next})
  if(p.conversationRevision==='v13'){
    if(a.type==='tick'&&p.pending&&p.pending.dueAt<=now){
      const {id,text,remaining}=p.pending
      const [next,...rest]=remaining??[]
      const delivered=id==='TA-V13-S05-NOTES-DELIVERED'
      const messages=p.messages.some(m=>m.id===id)?p.messages:[...p.messages,{id,text,sender:'unknown' as const,at:now}]
      const complete=p.beat===1&&!next
      const updated={...p,messages,pending:next?{id:id+'-next',text:next,remaining:rest,dueAt:now+npcDeliveryDelay('unknown',next)}:undefined,complete}
      return {...s,masterScene05:updated,deliveredEvents:[...new Set([...s.deliveredEvents,id,...(complete?['TA-S05-COMPLETE','TA-S05-SCENE06-UNLOCKED']:[])])],
        evidence:delivered?{...s.evidence,'TA-V13-DANIEL-NOTES':s.evidence['TA-V13-DANIEL-NOTES']??{id:'TA-V13-DANIEL-NOTES',source:'Cipher · copy of Daniel’s notes, source unverified',collectedAt:now,verified:false}}:s.evidence,
        notifications:s.notifications.some(n=>n.id===id)?s.notifications:[...s.notifications,{id,text,read:false}]}
    }
    if(a.type==='draft'&&canReplyInMasterScene05(p)&&Number.isInteger(a.index)&&a.index>=0&&a.index<3)return put({...p,draft:a.index})
    if(a.type==='send'&&canReplyInMasterScene05(p)&&p.draft!==undefined){
      const choice=p.draft,id='TA-V13-S05-CHOICE',text=cipherV13Notes.replies[choice][0]
      return {...put({...p,beat:1,draft:undefined,messages:[...p.messages,{id:id+'-PLAYER',sender:'player',text:cipherV13Notes.choices[choice],at:now}],pending:{id:id+'-REPLY',text,dueAt:now+npcDeliveryDelay('unknown',text)}}),deliveredEvents:[...new Set([...s.deliveredEvents,id+'-PLAYER'])]}
    }
    return s
  }
  if(p.campaignV9){
    const makeQueue=(id:string, lines:string[])=>({id,text:lines[0],remaining:lines.slice(1),dueAt:now+npcDeliveryDelay('unknown',lines[0])})
    if(a.type==='tick'&&p.pending&&p.pending.dueAt<=now){
      const {id,text,remaining}=p.pending
      const complete=p.beat===10&&!remaining?.length
      return {...put({...p,complete,messages:[...p.messages,{id,text,sender:'unknown',at:now}],
        pending:remaining?.length?makeQueue(id+'-next',remaining):undefined}),
        deliveredEvents:[...s.deliveredEvents,id,...(complete?['TA-S05-FINDINGS-SENT','TA-S05-COMPLETE','TA-S05-SCENE06-UNLOCKED']:[])],
        notifications:[...s.notifications,{id,text,read:false}]}
    }
    if(a.type==='tick'&&!p.pending&&!p.recovered&&(s.traceCampaign?.completed??0)>=(s.traceCampaign?.flow==='v11'?1:2))
      return put({...p,recovered:true,pending:makeQueue('TA-S05-V9-RECOVERED',archiveRecovered)})
    if(a.type==='draft'&&canReplyInMasterScene05(p)&&campaignDecisions(p)[p.beat].choices[a.index]) return put({...p,draft:a.index})
    if(a.type==='send'&&canReplyInMasterScene05(p)&&p.draft!==undefined){
      const beat=campaignDecisions(p)[p.beat],id='TA-S05-V9-D'+(p.beat+1)
      return {...put({...p,beat:p.beat+1===campaignDecisions(p).length?10:p.beat+1,draft:undefined,
        messages:[...p.messages,{id:id+'-P',sender:'player',text:beat.choices[p.draft],at:now}],
        pending:makeQueue(id+'-U',[beat.replies[p.draft],...beat.after])}),deliveredEvents:[...s.deliveredEvents,id+'-P']}
    }
    if(!['view','open-trace'].includes(a.type)) return s
  }
  if(a.type==='tick'&&s.traceCampaign&&archiveV8(p)&&!p.pending&&!p.complete){
    if(!p.campaignAuto)return put({...p,campaignAuto:true})
    if(p.beat===2&&!p.importComplete&&p.importStartedAt===undefined)
      return put({...p,archiveStatus:'accepted',importStartedAt:now-4000})
    if(p.beat>=3&&(s.traceCampaign.completed>=2||p.recovered)&&(!p.recovered||!p.recoveryAnimation?.acknowledged)){
      const lines=archiveRecovered
      return put({...p,opened:true,selected:true,recovered:true,
        recoveryAnimation:{startedAt:now,percent:20,acknowledged:true},
        pending:p.beat===3?{id:'TA-S05-V9-MIGRATED',text:lines[0],remaining:lines.slice(1),dueAt:now+1200}:undefined})
    }
  }
  if(a.type==='discussion'){
    if(p.conversationRevision==='archive-v3'||archiveV8(p))return s
    if(!p.discussion||a.action.type==='discover'||p.pending)return s
    const discussion=discussionAction(p.discussion,a.action)
    if(discussion===p.discussion)return s
    if(discussion.finished&&!p.discussion.finished)return {...s,deliveredEvents:[...new Set([...s.deliveredEvents,'TA-S05-FINDINGS-SENT','TA-S05-COMPLETE','TA-S05-SCENE06-UNLOCKED'])],masterScene05:{...p,discussion,beat:10,complete:true}}
    return put({...p,discussion})
  }
  if(a.type==='tick'&&p.pending&&p.pending.dueAt<=now&&(p.conversationRevision==='archive-v3'||archiveV8(p))){
    const pending=p.pending,[text,...remaining]=pending.remaining??[]
    const next=text?{id:`${pending.id}-next`,text,dueAt:now+Math.min(5000,npcDeliveryDelay('eli',text,p.beat)),remaining}:undefined
    const complete=!next&&p.beat===10
    const updated={...p,messages:[...p.messages,{id:pending.id,sender:'unknown' as const,text:pending.text,at:now}],pending:next,archiveStatus:(!next&&p.beat===(archiveV8(p)?1:4)&&p.archiveStatus==='unavailable'?'offered':p.archiveStatus) as MasterScene05['archiveStatus'],complete}
    if(complete)return {...s,deliveredEvents:[...new Set([...s.deliveredEvents,...(archiveV8(p)?[pending.id]:[]),'TA-S05-FINDINGS-SENT','TA-S05-COMPLETE','TA-S05-SCENE06-UNLOCKED'])],masterScene05:updated}
    return archiveV8(p)?{...put(updated),deliveredEvents:[...new Set([...s.deliveredEvents,pending.id,...(updated.archiveStatus==='offered'?['TA-S05-V8-ARCHIVE-DELIVERED']:[])])],notifications:[...s.notifications,{id:pending.id,text:pending.text,read:false}]}:put(updated)
  }
  if(a.type==='tick'&&p.pending&&p.pending.dueAt<=now&&p.conversationRevision==='archive-v1'){
    const pending=p.pending,[text,...remaining]=pending.remaining??[]
    const next=text?{id:`${pending.id}-next`,text,dueAt:now+Math.min(7000,npcDeliveryDelay('eli',text,p.beat)),remaining}:undefined
    return {...s,deliveredEvents:[...new Set([...s.deliveredEvents,pending.id])],masterScene05:{...p,messages:[...p.messages,{id:pending.id,sender:'unknown',text:pending.text,at:now}],pending:next,archiveStatus:!next&&p.beat===3&&p.archiveStatus==='unavailable'?'offered':p.archiveStatus}}
  }
  if(a.type==='tick'&&p.pending&&p.pending.dueAt<=now){const pending=p.pending,closing='There may be activity records in another protected segment. If they become available, they might help you compare the times. A log will not tell you by itself who was holding the phone. For now, keep the archive and what you found separate.',finished=p.beat===10&&pending.id==='TA-S05-CLOSING';return {...s,deliveredEvents:[...new Set([...s.deliveredEvents,pending.id,...(finished?['TA-S05-FINDINGS-SENT','TA-S05-COMPLETE','TA-S05-SCENE06-UNLOCKED']:[])])],masterScene05:{...p,pending:p.beat===10&&!finished?{id:'TA-S05-CLOSING',text:closing,dueAt:now+Math.min(7000,npcDeliveryDelay('eli',closing,10))}:undefined,messages:[...p.messages,{id:pending.id,sender:'unknown',text:pending.text,at:now}],packageStatus:p.beat===8&&!p.earlySetup?'offered':p.packageStatus,complete:finished}}}
  if(p.revision==='trace-first'){
   if(a.type==='archive-accept'&&p.archiveStatus==='offered'&&(!archiveV8(p)||p.archiveInspected&&p.beat===2&&!p.pending))return {...s,deliveredEvents:[...new Set([...s.deliveredEvents,'TA-S05-ARCHIVE-ACCEPTED'])],masterScene05:{...p,archiveStatus:'accepted',...(p.directImport?{importStartedAt:now,importComplete:false}:{})}}
   if((a.type==='archive-defer'||a.type==='archive-decline')&&p.archiveStatus==='offered'&&p.conversationRevision==='archive-v1'&&!p.pending){
    const text=a.type==='archive-defer'?"That's fine. Take your time.":"I understand. It's your decision."
    return put({...p,archiveStatus:a.type==='archive-defer'?'deferred':'declined',pending:{id:`TA-S05-ARCHIVE-DEFER-${p.messages.length}`,text,dueAt:now+Math.min(7000,npcDeliveryDelay('eli',text,p.beat)),remaining:['The file will be here if you want to reconsider.']}})
   }
   if((a.type==='archive-defer'||a.type==='archive-decline')&&p.archiveStatus==='offered')return put({...p,archiveStatus:a.type==='archive-defer'?'deferred':'declined'})
   if(a.type==='archive-reconsider'&&!p.pending&&['deferred','declined'].includes(p.archiveStatus??''))return put({...p,archiveStatus:'offered'})
  }
  if(a.type==='archive-inspect'&&archiveV8(p)&&p.archiveStatus!=='unavailable')return p.archiveInspected?s:put({...p,archiveInspected:true})
  if(a.type==='import-tick'&&p.directImport&&p.importStartedAt!==undefined&&!p.importComplete&&now>=p.importStartedAt+4000){const lines=p.conversationRevision==='archive-v3'?scene05V3[4].intro:archiveV8(p)?scene05V8[2].intro:[];return put({...p,importComplete:true,...(lines.length?{pending:{id:'TA-S05-V3-IMPORT',text:lines[0],dueAt:now+1200,remaining:[...lines.slice(1)]}}:{})})}
  if(a.type==='draft'&&canReplyInMasterScene05(p)&&Number.isInteger(a.index)&&a.index>=0&&a.index<(masterScene05Beat(p)?.choices.length??0))return put({...p,draft:a.index})
  if(a.type==='send'&&p.draft!==undefined&&canReplyInMasterScene05(p)){
    const n=p.beat,choice=p.draft,beat=masterScene05Beat(p)
    if(!beat)return s
    if(archiveV8(p)){
      const script=scene05V8[n]
      const [text,...remaining]=[...script.replies[choice],...script.common,...([1,2,9].includes(n)?[]:scene05V8[n+1].intro)]
      const id=`TA-S05-V8-D${n+1}`
      return {...put({...p,beat:n+1,draft:undefined,messages:[...p.messages,{id:id+'-P',sender:'player',text:script.choices[choice],at:now}],
        pending:{id:id+'-U',text,remaining,dueAt:now+npcDeliveryDelay('eli',text)}}),deliveredEvents:[...s.deliveredEvents,id+'-P']}
    }
    if(p.conversationRevision==='archive-v3'){
      const script=scene05V3[n], handoff=n===0&&p.installationAcknowledgment
      const lines=handoff?['Good.', "I'm going to send you something now.", "It's encrypted.", "Don't expect everything to be readable.",...scene05V3[1].intro]:[script.branches[choice],...script.follow,...(n!==3&&n!==5&&n!==9?scene05V3[n+1].intro:[])]
      const [text,...remaining]=lines
      return put({...p,beat:n+1,draft:undefined,messages:[...p.messages,{id:`TA-S05-V3-D${n+1}-P-${choice}`,sender:'player',text:beat.choices[choice],at:now}],pending:{id:`TA-S05-V3-D${n+1}-U-${choice}`,text,dueAt:now+Math.min(5000,npcDeliveryDelay('eli',text,n)),remaining}})
    }
    if(p.conversationRevision==='archive-v1'){
      const [text,...remaining]=archiveConversation[n].replies[choice]
      return put({...p,beat:n+1,draft:undefined,messages:[...p.messages,{id:`TA-S05-ARCHIVE-C${n+1}-P-${choice}`,sender:'player',text:beat.choices[choice],at:now}],pending:{id:`TA-S05-ARCHIVE-C${n+1}-U-${choice}`,text,dueAt:now+Math.min(7000,npcDeliveryDelay('eli',text,n)),remaining:[...remaining,...(n===2?["This is the copy I told you about.","It's encrypted. TRACE might get further than I did."]:[])]}})
    }
    if(p.revision==='trace-first')return put({...p,beat:n+1,draft:undefined,messages:[...p.messages,{id:`TA-S05-C${n+1}-P-${choice}`,sender:'player',text:beat.choices[choice],at:now}],pending:{id:`TA-S05-C${n+1}-U-${choice}`,text:beat.replies[choice],dueAt:now+Math.min(7000,npcDeliveryDelay('eli',beat.replies[choice],n))}})
    const messages=[...p.messages,{id:`TA-S05-C${n+1}-P-${choice}`,sender:'player' as const,text:beat.choices[choice],at:now},{id:`TA-S05-C${n+1}-U-${choice}`,sender:'unknown' as const,text:beat.replies[choice],at:now}]
    if(n===9)messages.push({id:'TA-S05-CLOSING',sender:'unknown',text:'There may be activity records in another protected segment. If they become available, they might help you compare the times. A log will not tell you by itself who was holding the phone. For now, keep the archive and what you found separate.',at:now})
    const complete=n===9
    return {...s,deliveredEvents:complete?[...new Set([...s.deliveredEvents,'TA-S05-FINDINGS-SENT','TA-S05-COMPLETE','TA-S05-SCENE06-UNLOCKED'])]:s.deliveredEvents,masterScene05:{...p,beat:n+1,draft:undefined,messages,packageStatus:n===7?'offered':p.packageStatus,complete}}
  }
  if((a.type==='defer'||a.type==='decline')&&p.packageStatus==='offered')return put({...p,packageStatus:a.type==='defer'?'deferred':'declined'})
  if(a.type==='reconsider'&&['deferred','declined'].includes(p.packageStatus))return put({...p,packageStatus:'offered'})
  if(a.type==='install'&&p.packageStatus==='offered')return {...put({...p,packageStatus:'installed'}),masterCaseFile:s.masterCaseFile??createMasterCaseFile()}
  if(a.type==='open-trace'&&p.packageStatus==='installed'&&(!p.opened||!s.masterCaseFile))return {...put({...p,opened:true}),masterCaseFile:s.masterCaseFile??createMasterCaseFile()}
  if(a.type==='view'&&p.packageStatus==='installed'&&traceViews.includes(a.id)&&(!ids.includes(a.id)||p.recovered)&&(a.id!=='timeline'||!!s.masterScene06?.recovered)&&(a.id!=='audio'||(s.chapter2Finale?.sessions.audio?.turn??0)>=2)){const from=sourceViews.find(view=>view===p.traceView);return put({...p,traceView:a.id,...(ids.includes(a.id)&&from?{traceReturn:from}:{})})}
  if(a.type==='select'&&p.opened&&(!p.earlySetup||p.archiveStatus==='accepted'&&p.beat>=8))return put({...p,selected:true})
  if(a.type==='recover'&&(p.conversationRevision!=='archive-v3'||!p.pending)&&p.packageStatus==='installed'&&p.opened&&!p.recovered&&!p.recoveryAnimation&&(!p.earlySetup||p.archiveStatus==='accepted'&&canStartArchiveRecovery(p))&&(!p.directImport||p.importComplete))return p.discussion?put({...p,selected:true,recoveryAnimation:{startedAt:now,percent:0,acknowledged:false}}):put({...p,selected:true,recovered:true})
  if(a.type==='recovery-tick'&&p.recoveryAnimation&&!p.recovered){
    const percent=Math.min(20,Math.max(p.recoveryAnimation.percent,Math.floor(Math.max(0,now-p.recoveryAnimation.startedAt)/400)))
    if(percent===p.recoveryAnimation.percent)return s
    return put({...p,recovered:percent===20,recoveryAnimation:{...p.recoveryAnimation,percent}})
  }
  if(a.type==='recovery-acknowledge'&&p.recoveryAnimation&&p.recovered&&!p.recoveryAnimation.acknowledged)return put({...p,traceView:'home',recoveryAnimation:{...p.recoveryAnimation,acknowledged:true},...(archiveV8(p)&&p.beat===3?{pending:{id:'TA-S05-V8-RECOVERY',text:scene05V8[3].intro[0],dueAt:now+1200,remaining:scene05V8[3].intro.slice(1)}}:p.conversationRevision==='archive-v3'&&p.beat===6?{pending:{id:'TA-S05-V3-RECOVERY',text:scene05V3[6].intro[0],dueAt:now+1200,remaining:[...scene05V3[6].intro.slice(1)]}}:{})})
  if(a.type==='read'&&p.recovered&&ids.includes(a.id)&&(!a.id.startsWith('TA-PH-CHAT-')||!!p.discussion)&&!p.read.includes(a.id)){
    const topic=a.id==='TA-PH-NOTE-ORDINARY-01'?'dinner':a.id==='TA-PH-NOTE-RECORDS-01'?'records':a.id==='TA-PH-CHAT-MAYA'?'maya':a.id==='TA-PH-CHAT-SOPHIE'?'sophie':a.id==='TA-PH-CHAT-LUCAS'?'lucas':a.id==='TA-PH-ACTIVITY-FIRST'?'activity':undefined
    const discussion=topic&&p.discussion?discussionAction(p.discussion,{type:'discover',topic}):p.discussion
    return put({...p,read:[...p.read,a.id],discussion})
  }
  if(a.type==='observe'&&p.recovered&&p.read.includes(a.id)&&!p.observations?.includes(a.id))return put({...p,observations:[...p.observations??[],a.id]})
  if(a.type==='compare-fragments'&&p.recovered&&p.read.includes(a.left)&&compareRecoveredFragments(a.left,a.right)){
    return put({...p,read:[...new Set([...p.read,a.right])],observations:[...new Set([...p.observations??[],a.left,a.right])],comparison:[a.left,a.right]})
  }
  if(a.type==='save'&&canSaveFragmentFinding(p,a.id)){
    const source=`${a.id} · partial, source unverified`
    return {...s,evidence:{...s.evidence,[a.id]:{id:a.id,source,collectedAt:now,verified:false}},masterScene05:{...p,saved:[...p.saved,a.id]}}
  }
  return s
}
export function validateMasterScene05(value:unknown):void {
  if(value===undefined)return
  const p=value as MasterScene05
  if(p?.conversationRevision==='v13'){
    if(p.version!==1||![0,1].includes(p.beat)||!Array.isArray(p.messages)||p.messages.some(m=>!m||typeof m.id!=='string'||!['unknown','player'].includes(m.sender)||typeof m.text!=='string'||!Number.isFinite(m.at))||new Set(p.messages.map(m=>m.id)).size!==p.messages.length||p.draft!==undefined&&(!Number.isInteger(p.draft)||p.draft<0||p.draft>2)||p.pending!==undefined&&(!p.pending||typeof p.pending.id!=='string'||typeof p.pending.text!=='string'||!Number.isFinite(p.pending.dueAt)||p.pending.remaining!==undefined&&(!Array.isArray(p.pending.remaining)||p.pending.remaining.some(x=>typeof x!=='string')))||p.complete&&(p.beat!==1||!!p.pending)||p.packageStatus!=='conversation'||p.recovered||p.selected||p.opened||!Array.isArray(p.read)||!Array.isArray(p.saved))throw Error('Invalid V13 Scene 5 progress')
    return
  }
  if(!p||p.version!==1||p.traceReturn!==undefined&&!sourceViews.includes(p.traceReturn)||p.traceView!==undefined&&(!traceViews.includes(p.traceView)||ids.includes(p.traceView)&&!p.recovered)||p.revision!==undefined&&p.revision!=='trace-first'||p.pending!==undefined&&(!p.pending||typeof p.pending.id!=='string'||typeof p.pending.text!=='string'||!Number.isFinite(p.pending.dueAt))||p.revision==='trace-first'&&(!['offered','deferred','declined','accepted',...(p.conversationRevision?['unavailable']:[])].includes(p.archiveStatus??'')||typeof p.archiveInspected!=='boolean'||typeof p.archiveRisks!=='boolean')||!Number.isInteger(p.beat)||p.beat<0||p.beat>10||!Array.isArray(p.messages)||!Array.isArray(p.read)||!Array.isArray(p.saved)||p.read.some(id=>!ids.includes(id))||p.saved.some(id=>!p.read.includes(id))||!['conversation','offered','deferred','declined','installed'].includes(p.packageStatus)||['inspected','risksRead','opened','selected','recovered','complete'].some(k=>typeof p[k as keyof MasterScene05]!=='boolean')||p.recovered&&(!p.selected||!p.opened||p.packageStatus!=='installed')||p.complete&&(p.beat!==10||(p.conversationRevision!=='archive-v3'&&!archiveV8(p)&&!p.campaignV9&&!readyToDiscuss(p))))throw Error('Invalid Scene 5 progress')
  if(p.conversationRevision!==undefined&&(!['archive-v1','archive-v3','archive-v8'].includes(p.conversationRevision)||p.revision!=='trace-first'||!p.earlySetup||!p.discussion||p.archiveStatus==='unavailable'&&p.beat>(archiveV8(p)?1:p.conversationRevision==='archive-v3'?4:3)))throw Error('Invalid archive conversation')
  if(p.pending?.remaining!==undefined&&(!Array.isArray(p.pending.remaining)||p.pending.remaining.some(text=>typeof text!=='string')))throw Error('Invalid queued reply')
  if(p.directImport!==undefined&&typeof p.directImport!=='boolean'||p.importStartedAt!==undefined&&!Number.isFinite(p.importStartedAt)||p.importComplete!==undefined&&typeof p.importComplete!=='boolean')throw Error('Invalid archive import')
  if(p.earlySetup!==undefined&&typeof p.earlySetup!=='boolean')throw Error('Invalid TRACE setup')
  if(p.recoveryAnimation!==undefined&&(!p.discussion||!p.recoveryAnimation||!Number.isFinite(p.recoveryAnimation.startedAt)||!Number.isInteger(p.recoveryAnimation.percent)||p.recoveryAnimation.percent<0||p.recoveryAnimation.percent>20||typeof p.recoveryAnimation.acknowledged!=='boolean'||p.recoveryAnimation.acknowledged&&!p.recovered||p.recovered!==(p.recoveryAnimation.percent===20)))throw Error('Invalid recovery animation')
  if(p.examination!==undefined&&(p.examination!=='evidence'||p.revision!=='trace-first'))throw Error('Invalid Scene 5 evidence route')
  if(p.observations!==undefined&&(!p.recovered||!Array.isArray(p.observations)||p.observations.some(id=>!p.read.includes(id))||new Set(p.observations).size!==p.observations.length))throw Error('Invalid Scene 5 observations')
  if(p.comparison!==undefined&&(!Array.isArray(p.comparison)||p.comparison.length!==2||!compareRecoveredFragments(...p.comparison)||p.comparison.some(id=>!p.observations?.includes(id))))throw Error('Invalid Scene 5 comparison')
  if(p.examination==='evidence'&&p.saved.some(id=>!p.observations?.includes(id)))throw Error('Missing Scene 5 finding support')
}
