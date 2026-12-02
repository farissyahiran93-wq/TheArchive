import { cipherName } from './cipherIdentity'
import { chapter4Screenplay } from '../content/chapter4Screenplay'
import { chapter3Screenplay, type CampaignActor, type CampaignScene, type Chapter3Thread } from '../content/chapter3Screenplay'
import { npcDeliveryDelay } from './npcDelivery'
import { playerDialogue } from './playerDialogue'
import type { GameSave } from './types'

export const chapter3Names:Record<Chapter3Thread,string> = {
  sophie:'Sophie Mercer',eli:'Eli Ward',unknown:'Unknown Sender','unknown-number':'Unknown Number',
  maya:'Maya Chen',ana:'Ana Pierce',noah:'Noah Reed',lucas:'Lucas Grey',nora:'Nora Vance',hayes:'Detective Rachel Hayes',group:'Same Old Chaos',
}
type Line = { id:string; thread:Chapter3Thread; sender:CampaignActor|'player'; text:string; at:number }
type Pending = Omit<Line,'at'> & { dueAt:number }
export type Chapter3State = { scene:number; turn:number; draft?:number; queue:Pending[]; lines:Line[]; complete:boolean }
export type Chapter3Action = {type:'start'|'tick'}|{type:'draft';thread:Chapter3Thread;index:number}|{type:'send'|'read';thread:Chapter3Thread}

export const chapter3Evidence:Record<number,readonly [string,string,string][]> = {
  21:[['work','Axiom Recovery','Sophie describes Daniel’s digital records recovery and integrity work and says he worked with Eli.']],
  22:[['work-record','Unexplained revision','Eli recalls conflicting versions and Daniel staying late. The cause of the discrepancy is unknown.']],
  23:[['verification','Axiom verification record','A partial verification record shows that an amendment followed verification. The original and operator are unavailable at this point.']],
  24:[['ana','Ana’s recollection','Ana recalls seeing Daniel by the waterfront in the week before he disappeared.']],
  25:[['june','June Ellis’s statement','Nora identifies June as a witness. The accounts may differ. Daniel asked Nora for independent verification and planned to talk to Hayes.']],
  26:[['inquiry','Unidentified inquiry','Lucas recalls a person asking about Daniel before his disappearance. Lucas cannot identify them confidently.']],
  27:[['backup','A second copy','Daniel spoke about preserving a copy. His friends’ recollections do not establish a voluntary departure.']],
  28:[['revisions','Available record versions','The earliest available version contains a reference absent from the later one. Daniel’s note calls for independent verification.']],
  29:[['police','Police lead','Hayes reports a possible belonging of Daniel’s. The item, its location and its relevance remain unconfirmed.']],
}

export const canStartChapter3 = (save:GameSave) => !save.chapter3 && save.deliveredEvents.includes('TA-CH02-COMPLETE')
  && save.deliveredEvents.includes('TA-CH03-ELIGIBLE') && !!save.chapter2Finale?.revision
  && (save.traceCampaign ? save.traceCampaign.completed===8 : save.chapter2Finale.audioRead!==undefined)

export const chapter4Evidence:Record<number,readonly [string,string,string][]> = {
 32:[['axiom','Daniel’s revision checks','Eli recalls Daniel checking discrepancies in historical revisions connected to June. An operator and motive remain unverified.']],
 33:[['public-account','June Ellis · public account','Nora found differences between the earlier record and the public account. The missing context remains unverified.']],
 34:[['ana-account','Ana’s account','Ana describes differences between her recollection and the official account. She is willing to speak with Hayes.']],
 35:[['recovered-references','Recovered references','References link records Daniel was reviewing to the older material. Recovered Audio 003 remains degraded and its speakers unidentified.']],
 36:[['lucas-copy','Lucas’s recollection','Lucas remembers Daniel mentioning another copy and agrees to tell Hayes. The copy’s location is unknown.']],
 37:[['adrian-disclosure','Adrian’s disclosure','Adrian identifies themself as June’s younger sibling and says Daniel contacted them first.']],
 38:[['last-request','Daniel’s last request','A surviving exchange describes Daniel’s request to preserve the material. How the player’s number was originally entered remains unknown.']],
 39:[['linked-records','Linked records','More material supports a link between Daniel’s enquiries and June’s records. It does not authenticate the original or establish who was responsible.']],
 40:[['contact','Unknown Number · contact','The person on the call knew the Blue Boat memory. Hayes is following up urgently. The call’s provenance and Daniel’s location remain unverified.']],
}

export const canStartChapter4=(save:GameSave)=>!save.chapter4&&save.chapter3?.complete===true
  &&save.deliveredEvents.includes('TA-CH03-COMPLETE')&&save.deliveredEvents.includes('TA-CH04-ELIGIBLE')
const chapter4Offline='TA-S40-C10-OFFLINE'
const stages={chapter3:{first:21,last:30,evidence:chapter3Evidence},
  chapter4:{first:31,last:40,evidence:chapter4Evidence}} as const
type Stage=keyof typeof stages
const script=(scene:number):CampaignScene=>scene<=30?chapter3Screenplay[scene-21]:chapter4Screenplay[scene-31]
const current=(p:Chapter3State)=>script(p.scene)[1][p.turn]
export const chapter3Due=(save:GameSave)=>Math.min(save.chapter3?.queue[0]?.dueAt??Infinity,save.chapter4?.queue[0]?.dueAt??Infinity)
export const chapter3Recovery=(save:GameSave)=>!save.chapter3?undefined:save.chapter3.scene>=28?60:save.chapter3.scene>=23?50:40
export const campaignChatRecovery=(save:GameSave)=>save.deliveredEvents.includes('TA-S39-RECOVERY')?80
  :save.deliveredEvents.includes('TA-S35-RECOVERY')?70:chapter3Recovery(save)
export const chapter3Lines=(p:Chapter3State,thread:Chapter3Thread)=>p.lines.filter(line=>line.thread===thread)
export const adrianRevealed=(save:GameSave)=>save.deliveredEvents.includes('TA-S37-IDENTITY')
export function campaignContactName(save:GameSave,thread:Chapter3Thread) {
  return thread==='unknown'?cipherName(save):chapter3Names[thread]
}
export const chapter4CallLine=(line:{id:string;thread:Chapter3Thread})=>line.thread==='unknown-number'
  &&/^TA-S40-C(?:5-NEXT|[67]-|8-REPLY)/.test(line.id)

function render(save:GameSave,text:string) {
  return playerDialogue(text.replace(', [PlayerName]',save.player?.name?', [PlayerName]':''),save.player??{name:''})
}
function enqueue(save:GameSave,id:string,thread:Chapter3Thread,bubbles:CampaignScene[2],now:number):Pending[] {
  let dueAt=now
  return bubbles.map(([sender,text,destination],i)=>{
    const delayActor=sender==='hayes'||sender==='unknown-number'||sender==='daniel'||sender==='unidentified'||sender==='call-status'?'unknown':sender
    const pause=(id==='TA-S37-C2-REPLY'&&i===1||id==='TA-S35-C7-REPLY'&&i===1||
      id==='TA-S40-C10-REPLY'&&(i===1||i===5)||id==='TA-S40-C7-REPLY'&&i===0)?2200:0
    return {id:id+'-'+i,thread:destination??thread,sender,text:render(save,text),
      dueAt:dueAt+=npcDeliveryDelay(delayActor,text,i)+pause}
  })
}
function enter(save:GameSave,stage:Stage,scene:number,now:number):GameSave {
  const [thread,bubbles]=script(scene)[1][0]
  const guarded=scene===38&&save.chapter4?.lines.find(line=>line.id==='TA-S37-C9-PLAYER')?.text===chapter4Screenplay[6][1][8][2][2][0]
  const opening:CampaignScene[2]=guarded?[['unknown','I will stick to what I can account for.'],...bubbles]:bubbles
  const id='TA-S'+scene
  const notices=scene===23||scene===28?[{id:id+'-RECOVERY',text:'Recovery: '+(scene===23?'50%':'60% · Previous Revision recovered'),read:false}]:[]
  return {...save,notifications:[...save.notifications,...notices],[stage]:{
    scene,turn:0,complete:false,lines:save[stage]?.lines??[],queue:enqueue(save,id+'-OPEN',thread,opening,now+1300),
  }}
}

export function chapter3Options(p:Chapter3State|undefined,thread:Chapter3Thread) {
  if(!p||p.complete||p.queue.length)return []
  const decision=current(p)
  return decision?.[0]===thread?decision[2]:[]
}
function registerEvidence(save:GameSave,stage:Stage,scene:number,now:number):GameSave {
  const evidence={...save.evidence}
  for(const [key,,source] of stages[stage].evidence[scene]??[]){
    const id='TA-S'+scene+'-'+key
    evidence[id]??={id,source,collectedAt:now,verified:false}
  }
  return {...save,evidence}
}
function chapter4Delivery(save:GameSave,line:Line,now:number):GameSave {
  if(line.id==='TA-S37-C3-REPLY-2')
    return {...save,deliveredEvents:[...save.deliveredEvents,'TA-S37-IDENTITY']}
  const scene=line.id==='TA-S35-C5-REPLY-2'?35:line.id==='TA-S39-C5-REPLY-2'?39:undefined
  if(!scene)return save
  const id='TA-S'+scene+'-RECOVERY'
  return {...registerEvidence(save,'chapter4',scene,now),deliveredEvents:[...save.deliveredEvents,id],
    notifications:[...save.notifications,{id,text:'Recovery: '+(scene===35?'70%':'80%'),read:false}]}
}
function finishScene(save:GameSave,stage:Stage,p:Chapter3State,now:number):GameSave {
  const next={...registerEvidence(save,stage,p.scene,now),deliveredEvents:[...save.deliveredEvents,'TA-S'+p.scene+'-COMPLETE']}
  if(p.scene<stages[stage].last)return enter(next,stage,p.scene+1,now)
  const chapter=stage==='chapter3'?3:4
  return {...next,[stage]:{...p,complete:true},deliveredEvents:[...next.deliveredEvents,'TA-CH0'+chapter+'-COMPLETE','TA-CH0'+(chapter+1)+'-ELIGIBLE'],
    unlockedEpisodes:[...new Set([...save.unlockedEpisodes,'chapter'+(chapter+1)])]}
}
function campaignAction(save:GameSave,stage:Stage,a:Chapter3Action,now:number):GameSave {
  if(a.type==='start')return (stage==='chapter3'?canStartChapter3(save):canStartChapter4(save))?enter(save,stage,stages[stage].first,now):save
  const p=save[stage]
  if(!p)return save
  if(a.type==='read'){
    const ids=new Set(chapter3Lines(p,a.thread).map(line=>line.id))
    return save.notifications.some(n=>!n.read&&ids.has(n.id))?{...save,notifications:save.notifications.map(n=>ids.has(n.id)?{...n,read:true}:n)}:save
  }
  if(p.complete)return save
  if(a.type==='tick'){
    const [line,...rest]=p.queue
    if(!line||line.dueAt>now)return save
    if(line.id===chapter4Offline)return finishScene(save,stage,{...p,queue:[]},now)
    const {dueAt,...bubble}=line
    const delivered={...bubble,at:now}
    const next={...p,lines:[...p.lines,delivered],queue:rest.map(item=>({...item,dueAt:item.dueAt+now-dueAt}))}
    let updated={...save,[stage]:next,deliveredEvents:[...save.deliveredEvents,line.id],
      notifications:chapter4CallLine(line)?save.notifications:[...save.notifications,{id:line.id,text:line.text,read:false}]}
    if(stage==='chapter4')updated=chapter4Delivery(updated,delivered,now)
    return next.turn===10&&!next.queue.length?finishScene(updated,stage,next,now):updated
  }
  if(!('thread' in a))return save
  const options=chapter3Options(p,a.thread)
  if(a.type==='draft'){
    return Number.isInteger(a.index)&&options[a.index]&&p.draft!==a.index?{...save,[stage]:{...p,draft:a.index}}:save
  }
  const choice=p.draft===undefined?undefined:options[p.draft]
  if(!choice)return save
  const [, , ,after]=current(p)
  const following=script(p.scene)[1][p.turn+1]
  const id='TA-S'+p.scene+'-C'+(p.turn+1)
  const reply=enqueue(save,id+'-REPLY',a.thread,[...choice[1],...after,...(!following?script(p.scene)[2]:[])],now)
  if(id==='TA-S40-C10')reply.push({id:chapter4Offline,sender:'unknown-number',thread:'unknown-number',text:'',
    dueAt:(reply.at(-1)?.dueAt??now)+2200})
  const followup=following?[...following[1]]:[]
  if(id==='TA-S38-C8'&&p.lines.find(line=>line.id==='TA-S31-C9-PLAYER')?.text===chapter4Screenplay[0][1][8][2][0][0])
    followup.unshift(['sophie','I am glad I can talk to you about this.'])
  const intro=following?enqueue(save,id+'-NEXT',following[0],followup,(reply.at(-1)?.dueAt??now)+(following[0]!==a.thread?2200:0)):[]
  const text=render(save,choice[0])
  const profile=save.relationships[a.thread as keyof typeof save.relationships]
  const relationships=profile&&p.draft===0?{...save.relationships,[a.thread]:{...profile,affinity:Math.min(100,profile.affinity+1)}}:save.relationships
  return {...save,relationships,deliveredEvents:[...save.deliveredEvents,id+'-PLAYER'],[stage]:{...p,turn:p.turn+1,draft:undefined,
    lines:[...p.lines,{id:id+'-PLAYER',sender:'player',thread:a.thread,text,at:now}],queue:[...reply,...intro]}}
}
export const chapter3Action=(save:GameSave,a:Chapter3Action,now=Date.now())=>campaignAction(save,'chapter3',a,now)
export const chapter4Action=(save:GameSave,a:Chapter3Action,now=Date.now())=>campaignAction(save,'chapter4',a,now)

export function validateChapter3(value:unknown,stage:Stage='chapter3') {
  if(value===undefined)return
  const p=value as Chapter3State
  const {first,last}=stages[stage]
  const valid=(line:Omit<Line,'at'>)=>line&&typeof line.id==='string'&&typeof line.text==='string'
    &&Object.hasOwn(chapter3Names,line.thread)&&(line.sender==='player'||String(line.sender)!=='group'&&Object.hasOwn(chapter3Names,line.sender)
      ||stage==='chapter4'&&['daniel','unidentified','call-status'].includes(line.sender)&&line.thread==='unknown-number')
  if(!p||!Number.isInteger(p.scene)||p.scene<first||p.scene>last||!Number.isInteger(p.turn)||p.turn<0||p.turn>10
    ||p.draft!==undefined&&(![0,1,2].includes(p.draft)||p.turn===10)
    ||typeof p.complete!=='boolean'||!Array.isArray(p.lines)||!p.lines.every(l=>valid(l)&&Number.isFinite(l.at))
    ||!Array.isArray(p.queue)||!p.queue.every(l=>valid(l)&&l.sender!=='player'&&Number.isFinite(l.dueAt))
    ||p.complete&&(p.scene!==last||p.turn!==10||p.queue.length)||!p.complete&&p.turn===10&&!p.queue.length)
    throw new Error('Invalid '+stage+' conversation save')
}
