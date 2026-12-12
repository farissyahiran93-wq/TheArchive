import { recoveredAudio, finalActs, v13FinalActs } from './chapter2ContentRegistry'
import type { FinalActor, FinalLine } from '../content/chapter2FinalActs'
import { npcDeliveryDelay } from './npcDelivery'
import type { GameSave, GroupSpeaker } from './types'

export type ActThread = keyof typeof finalActs
export type ActContact = 'ana' | 'noah' | 'maya' | 'eli' | 'nora' | 'unknown'
export interface ActMessage { id: string; sender: FinalActor | 'player'; text: string; at: number }
interface ActSession {
  turn: number
  sent: number[]
  draft?: number
  messages: ActMessage[]
  queue: { speaker: FinalActor; text: string; dueAt: number }[]
  complete?: boolean
}
export interface Chapter2FinaleState {
  scene: 16 | 17 | 18 | 19 | 20
  sessions: Partial<Record<ActThread, ActSession>>
  introduced?: boolean
  recordOrder: number[]
  recordMatched?: boolean
  audioReadyAt?: number
  audioAligned: number[]
  audioSeconds: number
  audioRead?: boolean
  disclosures: Partial<Record<'nora' | 'group' | 'eli', string[]>>
  draftEvidence: Partial<Record<'nora' | 'group' | 'eli', string[]>>
  revision?: boolean
  endingSeen?: boolean
}

export type FinaleAction =
  | {type:'draft';thread:ActThread;index:number}
  | {type:'send';thread:ActThread}
  | {type:'toggle-evidence';thread:'nora'|'group'|'eli';id:string}
  | {type:'share';thread:'nora'|'group'|'eli'}
  | {type:'record-step'|'audio-align';index:number}
  | {type:'seek';seconds:number}
  | {type:'read';contact:ActContact}
  | {type:'introduce'|'match-entry'|'reconstruct-audio'|'read-audio'|'discover-revision'|'close-ending'}

export const recordId='TA-S17-EXPORT-MODIFICATION'
export const assessmentId='TA-S18-INDEPENDENT-ASSESSMENT'
export const audioId='TA-S19-RECOVERED-AUDIO'
export const revisionId='TA-S20-LOCKED-REVISION'
const discrepancy='TA-S14-STARRED-DISCREPANCY'
const earlierCopy='TA-S14-EARLIER-EXPORT'
const evidenceNames: Record<string,string> = {
  [discrepancy]:'The player’s starred entry appears in the later export and has no match in the readable earlier region.',
  [earlierCopy]:'An incomplete earlier Contact Export fragment survives.',
  [recordId]:'An export event associates a post-verification modification with the starred entry. Operator and reason unavailable.',
  [audioId]:'The partial recording mentions a verified copy and another one. The speakers are unidentified.',
}

const contactFor = (thread:ActThread): ActContact | 'group' =>
  thread==='audio'||thread==='final'?'unknown':thread==='introduction'?'maya':thread
const sceneFor: Record<ActThread,number> = { ana:16,noah:16,maya:16,eli:17,introduction:18,nora:18,audio:19,group:20,final:20 }
const recipients = (save:GameSave) => (['sophie','maya','ana','noah','eli'] as GroupSpeaker[]).filter(actor => save.prologue?.scene01?.groupMembers?.[actor] === true)

function enqueue(lines:FinalLine[], now:number) {
  return lines.map(([speaker,text]) => {
    now += npcDeliveryDelay(speaker==='unknown'?'eli':speaker,text,0)
    if(text.startsWith("I think it might have been left"))now += 4200
    return {speaker,text,dueAt:now}
  })
}
const v13=(save:GameSave)=>save.deliveredEvents.includes('TA-V13-CAMPAIGN')
const scripts=(save:GameSave)=>v13(save)?v13FinalActs:finalActs
const v13Record='TA-V13-S17-RECORD-DELIVERED'
const v13Audio='TA-V13-S19-AUDIO-DELIVERED'
const v13Revision='TA-V13-S20-REFERENCE-DELIVERED'
const v13RecordLine='I found a modification event in the records Daniel shared. It follows verification and has the same entry identifier as the later starred export.'
const v13AudioLine="I've found part of a recording in Daniel's shared material. I can't identify the speakers."
const v13RevisionLine='I found a reference to an earlier revision among the records Daniel shared. I cannot verify the source yet.'
function open(thread:ActThread, now:number, save:GameSave): ActSession {
  const script=scripts(save)[thread]
  return {turn:0,sent:[],messages:[],queue:enqueue([...script.opening,...script.turns[0].prompts],now)}
}
const patch=(save:GameSave,p:Chapter2FinaleState):GameSave=>({...save,chapter2Finale:p})
const source=(save:GameSave,id:string,text:string,now:number)=>({...save.evidence,[id]:{id,source:text,collectedAt:now,verified:false}})
const sourceOnce=(save:GameSave,id:string,text:string,now:number)=>save.evidence[id]?save.evidence:source(save,id,text,now)
const sessionDone=(p:Chapter2FinaleState,...threads:ActThread[])=>threads.every(t=>p.sessions[t]?.complete)

export function actNextDue(save:GameSave) {
  const p=save.chapter2Finale
  return p ? Math.min(p.audioReadyAt??Infinity,...Object.values(p.sessions).map(s=>s.queue[0]?.dueAt??Infinity)) : Infinity
}

export function advanceChapter2Finale(save:GameSave,now:number):GameSave {
  if(!save.deliveredEvents.includes('TA-S15-COMPLETE'))return save
  const p=save.chapter2Finale
  if(!p)return patch(save,{scene:16,sessions:{ana:open('ana',now+2000,save),noah:open('noah',now+5200,save),maya:open('maya',now+8000,save)},
    recordOrder:[],audioAligned:[],audioSeconds:0,disclosures:{},draftEvidence:{}})
  if(v13(save)){
    const eli=p.sessions.eli,audio=p.sessions.audio
    if(p.scene===17&&eli?.turn===4&&!eli.queue.length&&!save.deliveredEvents.includes(v13Record)&&save.masterScene04){const message={id:v13Record,sender:'unknown' as const,text:v13RecordLine,at:now};return {...save,masterScene04:{...save.masterScene04,messages:[...save.masterScene04.messages,message]},deliveredEvents:[...new Set([...save.deliveredEvents,v13Record])],notifications:[...save.notifications,{id:v13Record,text:v13RecordLine,read:false}],evidence:sourceOnce(save,recordId,'Cipher · modification event and matching entry identifier; operator and reason unavailable',now)}}
    if(p.scene===19&&audio?.turn===2&&!audio.queue.length&&!save.deliveredEvents.includes(v13Audio))return patch(save,{...p,sessions:{...p.sessions,audio:{...audio,queue:enqueue([['unknown',v13AudioLine],['unknown','“No. Leave the verified copy where it is.”'],['unknown','“What about the other one?”'],['unknown','[Damaged section]'],['unknown',"“Daniel wasn't supposed to see it.”"]],now)}}})
    if(p.scene===20&&sessionDone(p,'final')&&save.deliveredEvents.includes(v13Revision)&&!p.revision)return finaleAction(save,{type:'discover-revision'},now)
  } else if(save.traceCampaign){
    const eli=p.sessions.eli,audio=p.sessions.audio
    if(p.scene===17&&eli?.turn===4&&!eli.queue.length&&!p.recordMatched)return patch({
      ...save,evidence:source(save,recordId,'TRACE · matching export entry and modification event; operator and reason unavailable',now)
    },{...p,recordMatched:true,sessions:{...p.sessions,eli:{...eli,queue:enqueue([
      ['eli','The modification came after verification. The identifier matches the starred entry in the later export.'],
      ['eli','That tells us which record changed. It doesn’t tell us who changed it or why.'],
    ],now)}}})
    if(p.scene===19&&audio?.turn===2&&!audio.queue.length&&p.audioRead!==true&&save.traceCampaign.completed>=(save.traceCampaign.flow==='v11'?4:8))
      return patch({...save,evidence:source(save,audioId,'TRACE · partial recording, speakers unidentified',now)},{
        ...p,audioRead:true,audioReadyAt:undefined,sessions:{...p.sessions,audio:{...audio,queue:enqueue([
          ['unknown','TRACE recovered part of the recording. I can’t identify the speakers.'],
          ['unknown','“No. Leave the verified copy where it is.”'],
          ['unknown','“What about the other one?”'],
          ['unknown','[Corrupted section]'],
          ['unknown',"“Daniel wasn't supposed to see it.”"],
        ],now)}}
      })
    if(p.scene===20&&sessionDone(p,'final')&&!p.revision)return finaleAction(save,{type:'discover-revision'},now)
  }
  if(!save.traceCampaign&&p.audioReadyAt!==undefined&&p.audioReadyAt<=now)return patch(save,{...p,audioReadyAt:undefined,audioRead:false})
  const newScene = p.scene===16&&sessionDone(p,'ana','noah','maya')?17:
    p.scene===17&&sessionDone(p,'eli')?18:
    p.scene===18&&sessionDone(p,'nora')?19:
    p.scene===19&&sessionDone(p,'audio')?20:undefined
  if(newScene){
    const thread=({17:'eli',18:'introduction',19:'audio',20:'group'} as const)[newScene]
    return patch({...save,deliveredEvents:[...save.deliveredEvents,`TA-S${p.scene}-COMPLETE`]},{
      ...p,scene:newScene,sessions:{...p.sessions,[thread]:open(thread,now+2400,save)},
    })
  }
  if(p.scene===20&&sessionDone(p,'group')&&!p.sessions.final)return patch(save,{...p,sessions:{...p.sessions,final:open('final',now+4800,save)}})
  const earliest = actNextDue(save)
  const key = earliest<=now ? (Object.keys(p.sessions) as ActThread[]).find(t=>p.sessions[t]?.queue[0]?.dueAt===earliest) : undefined
  if(!key)return save
  const session=p.sessions[key]!
  const [next,...rest]=session.queue
  const id=`TA-S${sceneFor[key]}-${key}-NPC-${session.messages.length+1}`
  const complete=session.turn===scripts(save)[key].turns.length&&!rest.length
  const message={id,sender:next.speaker,text:next.text,at:now}
  let result=patch({...save,deliveredEvents:[...save.deliveredEvents,id],
    notifications:[...save.notifications,{id,text:next.text,read:false}]},{
    ...p,sessions:{...p.sessions,[key]:{...session,complete,messages:[...session.messages,message],
      queue:rest.map(item=>({...item,dueAt:item.dueAt+now-next.dueAt}))}},
  })
  if(v13(save)&&next.text===v13AudioLine)result={...result,deliveredEvents:[...new Set([...result.deliveredEvents,v13Audio])],evidence:sourceOnce(result,audioId,'Cipher · partial recording, speakers unidentified',now)}
  if(v13(save)&&next.text===v13RevisionLine)result={...result,deliveredEvents:[...new Set([...result.deliveredEvents,v13Revision])],evidence:sourceOnce(result,revisionId,'Cipher · earlier revision reference only; source verification required',now)}
  if(key==='final'&&complete&&!v13(save))result={...result,notifications:[...result.notifications,
    {id:'TA-S20-TRACE-REFERENCE',text:'Additional source reference detected',read:false}]}
  if(key==='group'&&next.speaker!=='unknown'&&next.speaker!=='nora') result=writeGroup(result,{...message,sender:next.speaker},[])
  if(key==='nora'&&complete&&p.disclosures.nora?.includes(discrepancy))result={...result,
    evidence:source(result,assessmentId,'Nora · independent assessment. Neither available copy is authenticated.',now)}
  return complete||(save.traceCampaign||v13(save))&&!rest.length ? advanceChapter2Finale(result,now) : result
}

function writeGroup(save:GameSave,line:{id:string;sender:GroupSpeaker|'player';text:string;at:number},facts:string[]):GameSave{
  const opening=save.prologue?.scene01
  if(!opening||line.sender!=='player'&&!recipients(save).includes(line.sender))return save
  const receiptRecipients = recipients(save).filter(who=>who!==line.sender)
  return {...save,prologue:{...save.prologue!,scene01:{...opening,groupMessages:[...opening.groupMessages,line],
    groupReceipts:[...(opening.groupReceipts??[]),...receiptRecipients.map(recipient=>({eventId:line.id,recipient,factIds:facts}))],
  }}}
}

export function activeAct(save:GameSave,contact:ActContact|'group'):ActThread|undefined {
  const p=save.chapter2Finale
  if(!p)return undefined
  return (Object.keys(p.sessions) as ActThread[]).reverse().find(key=>contactFor(key)===contact)
}
export function finaleOptions(save:GameSave,thread:ActThread) {
  const p=save.chapter2Finale,s=p?.sessions[thread]
  if(!p||!s||s.queue.length||s.complete)return []
  if(thread==='eli'&&s.turn===4&&!(v13(save)?save.deliveredEvents.includes(v13Record):p.recordMatched) || thread==='audio'&&s.turn===2&&!(v13(save)?save.deliveredEvents.includes(v13Audio):p.audioRead))return []
  const options=scripts(save)[thread].turns[s.turn]?.options??[]
  if(save.traceCampaign&&save.bulletinOpened&&thread==='nora'&&s.turn===0)
    return [{text:'Are you the journalist who wrote the Bulletin article about Daniel?',replies:[['nora','Yes. I wrote that story after his family reported him missing.']]},...options.slice(1)] as typeof options
  return options
}

export function finaleAction(save:GameSave,a:FinaleAction,now=Date.now()):GameSave {
  const p=save.chapter2Finale
  if(!p)return save
  const put=(fields:Partial<Chapter2FinaleState>)=>patch(save,{...p,...fields})
  if(a.type==='read'){
    const prefixes=(Object.keys(p.sessions) as ActThread[]).filter(t=>contactFor(t)===a.contact).map(t=>`TA-S${sceneFor[t]}-${t}-`)
    return save.notifications.some(n=>!n.read&&prefixes.some(id=>n.id.startsWith(id)))?{...save,notifications:save.notifications.map(n=>prefixes.some(id=>n.id.startsWith(id))?{...n,read:true}:n)}:save
  }
  if(a.type==='introduce'&&sessionDone(p,'introduction')&&!p.introduced){
    const session=p.sessions.introduction!
    const id='TA-S18-INTRODUCTION-SENT'
    const text='Could you introduce me to Nora?'
    const line={id,sender:'player' as const,text,at:now}
    return patch({...save,deliveredEvents:[...save.deliveredEvents,id],
      messages:[...save.messages,{...line,recipient:'maya',channel:'messages',delivery:'delivered'}]},{
      ...p,introduced:true,sessions:{...p.sessions,
        introduction:{...session,messages:[...session.messages,line]},nora:open('nora',now+1800,save)},
    })
  }
  if(a.type==='record-step'&&p.scene===17&&p.sessions.eli?.turn===4&&!p.sessions.eli.queue.length&&!p.recordMatched){
    const expected=[2,0,1]
    if(a.index!==expected[p.recordOrder.length]||p.recordOrder.length===3)return save
    return put({recordOrder:[...p.recordOrder,a.index]})
  }
  if(a.type==='match-entry'&&p.recordOrder.length===3&&!p.recordMatched)return {...put({recordMatched:true}),
    evidence:source(save,recordId,'TRACE · matching export entry and modification event; operator and reason unavailable',now)}
  if(a.type==='audio-align'&&p.scene===19&&p.sessions.audio?.turn===2&&!p.sessions.audio.queue.length&&!p.audioReadyAt&&p.audioRead===undefined){
    const expected=[1,2,0]
    return a.index===expected[p.audioAligned.length]?put({audioAligned:[...p.audioAligned,a.index]}):save
  }
  if(a.type==='reconstruct-audio'&&p.scene===19&&p.audioAligned.length===3&&p.audioRead===undefined&&!p.audioReadyAt)return put({audioReadyAt:now+5500})
  if(a.type==='seek'&&(p.audioRead!==undefined||v13(save)&&save.deliveredEvents.includes(v13Audio))&&Number.isFinite(a.seconds)){
    const seconds=Math.max(0,Math.min(recoveredAudio.duration,a.seconds))
    return p.audioSeconds===seconds?save:put({audioSeconds:seconds})
  }
  if(a.type==='read-audio'&&p.audioRead===false)return {...put({audioRead:true}),evidence:source(save,audioId,'TRACE · partial recording, speakers unidentified',now)}
  if(a.type==='discover-revision'&&p.scene===20&&sessionDone(p,'final')&&!p.revision&&(!v13(save)||save.deliveredEvents.includes(v13Revision)))return {...put({revision:true}),
    notifications:save.notifications.map(notice=>notice.id==='TA-S20-TRACE-REFERENCE'?{...notice,read:true}:notice),
    evidence:v13(save)?save.evidence:source(save,revisionId,'TRACE · previous revision reference only; source verification required',now),
    deliveredEvents:[...save.deliveredEvents,'TA-S20-COMPLETE','TA-CH02-COMPLETE','TA-CH03-ELIGIBLE'],
    unlockedEpisodes:v13(save)?save.unlockedEpisodes:[...new Set([...save.unlockedEpisodes,'chapter3'])]}
  if(a.type==='close-ending'&&p.revision&&!p.endingSeen)return put({endingSeen:true})
  if(!('thread' in a))return save
  const s=p.sessions[a.thread]
  if(!s||s.queue.length)return save
  if(a.type==='toggle-evidence'||a.type==='share'){
    const scope=a.thread
    const allowed=(scope==='group'&&s.turn===2&&s.sent[1]!==2||scope==='nora'&&s.turn>=2&&s.turn<=4||scope==='eli'&&s.turn===4)&&!s.complete
    if(!allowed)return save
    const selected=p.draftEvidence[scope]??[]
    if(a.type==='toggle-evidence'){
      if(!evidenceNames[a.id]||!save.evidence[a.id]||p.disclosures[scope]?.includes(a.id))return save
      return put({draftEvidence:{...p.draftEvidence,[scope]:selected.includes(a.id)?selected.filter(id=>id!==a.id):[...selected,a.id]}})
    }
    if(!selected.length)return save
    const shared=[...new Set([...(p.disclosures[scope]??[]),...selected])]
    const text=selected.map(id=>evidenceNames[id]).join(' ')
    const id=`TA-S${sceneFor[scope]}-${scope}-SHARE-${shared.length}`
    const line={id,sender:'player' as const,text,at:now}
    const eligible=scope==='group'?recipients(save):[scope]
    const characters={...save.knowledge.characters}
    for(const person of eligible)characters[person]=[...new Set([...characters[person],...selected])]
    let result=patch({...save,deliveredEvents:[...save.deliveredEvents,id],knowledge:{...save.knowledge,characters},
      messages:[...save.messages,...eligible.map(recipient=>({...line,recipient,channel:'messages' as const,delivery:'delivered' as const,disclosedFactIds:selected}))]},
      {...p,disclosures:{...p.disclosures,[scope]:shared},draftEvidence:{...p.draftEvidence,[scope]:[]},
        sessions:{...p.sessions,[scope]:{...s,messages:[...s.messages,line],
          queue:scope==='group'&&selected.includes(discrepancy)
            ?enqueue([['sophie','So the number might have been put there afterwards?']],now)
            :s.queue}}})
    if(scope==='group')result=writeGroup(result,line,selected)
    return result
  }
  const options=finaleOptions(save,a.thread)
  if(a.type==='draft'&&options[a.index])return put({sessions:{...p.sessions,[a.thread]:{...s,draft:a.index}}})
  if(a.type!=='send'||s.draft===undefined||!options[s.draft])return save
  const selected=options[s.draft], script=scripts(save)[a.thread],turn=script.turns[s.turn]
  const id=`TA-S${sceneFor[a.thread]}-${a.thread}-C${s.turn+1}-PLAYER`
  const line={id,sender:'player' as const,text:selected.text,at:now}
  let closing:FinalLine[]=[...turn.closing,...(script.turns[s.turn+1]?.prompts??[])]
  if(a.thread==='group'&&s.turn===1)closing=[
    ['sophie','I keep wondering how that number came to be in the export.'],
    ...closing,
  ]
  if(a.thread==='nora'&&s.turn===4&&p.disclosures.nora?.includes(discrepancy))closing=[
    ['nora','You have two copies.'],['nora','You know they’re different.'],['nora','That doesn’t establish either one as the original.'],...closing,
  ]
  if(v13(save)&&a.thread==='final'&&s.turn===script.turns.length-1)closing=[...closing,['unknown',v13RevisionLine]]
  const queue=enqueue([...selected.replies,...closing],now)
  const socialEffect = a.thread==='ana'&&s.turn===2&&s.draft===1 ? {actor:'ana',key:'affinity'} as const
    : a.thread==='noah'&&s.turn===2&&s.draft===0 ? {actor:'noah',key:'trust'} as const
    : a.thread==='maya'&&s.turn===0&&s.draft===0 ? {actor:'maya',key:'trust'} as const
    : undefined
  let relationships=save.relationships
  if(socialEffect){
    const {actor,key}=socialEffect
    const previous=relationships[actor]
    relationships={...relationships,[actor]:{...previous,[key]:Math.min(100,previous[key]+1)}}
  }
  // A player choice can disclose only the particular statement actually sent to Eli.
  // The Cipher attachment itself does not deliver its contents to Eli.
  const eliStatementFacts:Record<string,string>={
    'The change happened after verification.':'TA-V13-S17-POST-VERIFICATION',
    'I managed to connect the modification to my entry.':'TA-V13-S17-ENTRY-MATCH',
    'The responsible identity is missing.':'TA-V13-S17-OPERATOR-UNKNOWN',
  }
  const disclosed=v13(save)&&a.thread==='eli'&&save.deliveredEvents.includes(v13Record)?eliStatementFacts[selected.text]:undefined
  const delivery=disclosed?{
    messages:[...save.messages,{...line,recipient:'eli' as const,channel:'messages' as const,delivery:'delivered' as const,disclosedFactIds:[disclosed]}],
    knowledge:{...save.knowledge,characters:{...save.knowledge.characters,eli:[...new Set([...save.knowledge.characters.eli,disclosed])]}},
  }:{}
  let result=patch({...save,...delivery,relationships,deliveredEvents:[...save.deliveredEvents,id]},{...p,sessions:{...p.sessions,[a.thread]:{
    ...s,turn:s.turn+1,sent:[...s.sent,s.draft],draft:undefined,messages:[...s.messages,line],queue,
  }}})
  if(a.thread==='group')result=writeGroup(result,line,[])
  return result
}

export function shareableFinaleEvidence(save:GameSave) {
  return Object.entries(evidenceNames).filter(([id])=>!!save.evidence[id])
}
export function validateChapter2Finale(value:unknown) {
  if(value===undefined)return
  const p=value as Chapter2FinaleState
  if(!p||![16,17,18,19,20].includes(p.scene)||!p.sessions||!Array.isArray(p.recordOrder)||
     !Array.isArray(p.audioAligned)||!Number.isFinite(p.audioSeconds)||!p.disclosures||!p.draftEvidence||
     (p.audioReadyAt!==undefined&&!Number.isFinite(p.audioReadyAt)))throw new Error('Invalid Chapter 2 finale')
  for(const [key,value] of Object.entries(p.sessions)){
    if(!Object.hasOwn(finalActs,key)||!value||!Number.isInteger(value.turn)||value.turn<0||
      value.turn>finalActs[key as ActThread].turns.length||!Array.isArray(value.sent)||value.sent.length!==value.turn||
      !Array.isArray(value.messages)||!Array.isArray(value.queue)||value.queue.some(line=>!line||!Number.isFinite(line.dueAt)||typeof line.text!=='string'))
      throw new Error('Invalid Chapter 2 conversation')
  }
}

export function actNotices(save:GameSave) {
  const p=save.chapter2Finale
  if(!p)return []
  return (Object.keys(p.sessions) as ActThread[]).flatMap(key=>{
    if(key==='group')return []
    const contact=contactFor(key)
    const line=p.sessions[key]?.messages[0]
    return line?[{...line,contact}]:[]
  })
}
