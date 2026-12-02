import { chapter3Screenplay, type Chapter3Actor, type Chapter3Thread } from '../content/chapter3Screenplay'
import { npcDeliveryDelay } from './npcDelivery'
import { playerDialogue } from './playerDialogue'
import type { GameSave } from './types'

export const chapter3Names:Record<Chapter3Thread,string> = {
  sophie:'Sophie Mercer',eli:'Eli Ward',unknown:'Unknown Sender','unknown-number':'Unknown Number',
  maya:'Maya Chen',ana:'Ana Pierce',noah:'Noah Reed',lucas:'Lucas Grey',nora:'Nora Vance',hayes:'Detective Rachel Hayes',group:'Same Old Chaos',
}
type Line = { id:string; thread:Chapter3Thread; sender:Chapter3Actor|'player'; text:string; at:number }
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

const script=(scene:number)=>chapter3Screenplay[scene-21]
const current=(p:Chapter3State)=>script(p.scene)[1][p.turn]
export const chapter3Due=(save:GameSave)=>save.chapter3?.queue[0]?.dueAt??Infinity
export const chapter3Recovery=(save:GameSave)=>!save.chapter3?undefined:save.chapter3.scene>=28?60:save.chapter3.scene>=23?50:40
export const chapter3Lines=(p:Chapter3State,thread:Chapter3Thread)=>p.lines.filter(line=>line.thread===thread)

function render(save:GameSave,text:string) {
  return playerDialogue(text.replace(', [PlayerName]',save.player?.name?', [PlayerName]':''),save.player??{name:''})
}
function enqueue(save:GameSave, id:string, thread:Chapter3Thread, bubbles:readonly [Chapter3Actor,string][], now:number) {
  let dueAt=now
  return bubbles.map(([sender,text],i):Pending=>({
    id:id+'-'+i,thread,sender,text:render(save,text),
    dueAt:dueAt+=npcDeliveryDelay(sender==='hayes'||sender==='unknown-number'?'unknown':sender,text,i),
  }))
}
function enter(save:GameSave,scene:number,now:number):GameSave {
  const [thread,bubbles]=script(scene)[1][0]
  const id='TA-S'+scene
  const notices=scene===23||scene===28?[{id:id+'-RECOVERY',text:'Recovery: '+(scene===23?'50%':'60% · Previous Revision recovered'),read:false}]:[]
  return {...save,notifications:[...save.notifications,...notices],chapter3:{
    scene,turn:0,complete:false,lines:save.chapter3?.lines??[],queue:enqueue(save,id+'-OPEN',thread,bubbles,now+1300),
  }}
}

export function chapter3Options(p:Chapter3State|undefined,thread:Chapter3Thread) {
  if(!p||p.complete||p.queue.length)return []
  const decision=current(p)
  return decision?.[0]===thread?decision[2]:[]
}
function finishScene(save:GameSave,p:Chapter3State,now:number):GameSave {
  const evidence={...save.evidence}
  for(const [key,,source] of chapter3Evidence[p.scene]??[]){
    const id='TA-S'+p.scene+'-'+key
    evidence[id]??={id,source,collectedAt:now,verified:false}
  }
  const next={...save,evidence,deliveredEvents:[...save.deliveredEvents,'TA-S'+p.scene+'-COMPLETE']}
  if(p.scene<30)return enter(next,p.scene+1,now)
  return {...next,chapter3:{...p,complete:true},deliveredEvents:[...next.deliveredEvents,'TA-CH03-COMPLETE','TA-CH04-ELIGIBLE'],
    unlockedEpisodes:[...new Set([...save.unlockedEpisodes,'chapter4'])]}
}
export function chapter3Action(save:GameSave,a:Chapter3Action,now=Date.now()):GameSave {
  if(a.type==='start')return canStartChapter3(save)?enter(save,21,now):save
  const p=save.chapter3
  if(!p)return save
  if(a.type==='read'){
    const ids=new Set(chapter3Lines(p,a.thread).map(line=>line.id))
    return save.notifications.some(n=>!n.read&&ids.has(n.id))?{...save,notifications:save.notifications.map(n=>ids.has(n.id)?{...n,read:true}:n)}:save
  }
  if(p.complete)return save
  if(a.type==='tick'){
    const [line,...rest]=p.queue
    if(!line||line.dueAt>now)return save
    const {dueAt,...bubble}=line
    const next={...p,lines:[...p.lines,{...bubble,at:now}],queue:rest.map(item=>({...item,dueAt:item.dueAt+now-dueAt}))}
    const updated={...save,chapter3:next,deliveredEvents:[...save.deliveredEvents,line.id],
      notifications:[...save.notifications,{id:line.id,text:line.text,read:false}]}
    return next.turn===10&&!next.queue.length?finishScene(updated,next,now):updated
  }
  if(!('thread' in a))return save
  const options=chapter3Options(p,a.thread)
  if(a.type==='draft'){
    return Number.isInteger(a.index)&&options[a.index]&&p.draft!==a.index?{...save,chapter3:{...p,draft:a.index}}:save
  }
  const choice=p.draft===undefined?undefined:options[p.draft]
  if(!choice)return save
  const [, , ,after]=current(p)
  const following=script(p.scene)[1][p.turn+1]
  const id='TA-S'+p.scene+'-C'+(p.turn+1)
  const reply=enqueue(save,id+'-REPLY',a.thread,[...choice[1],...after,...(!following?script(p.scene)[2]:[])],now)
  const intro=following?enqueue(save,id+'-NEXT',following[0],following[1],(reply.at(-1)?.dueAt??now)+(following[0]!==a.thread?2200:0)):[]
  const text=render(save,choice[0])
  const profile=save.relationships[a.thread as keyof typeof save.relationships]
  const relationships=profile&&p.draft===0?{...save.relationships,[a.thread]:{...profile,affinity:Math.min(100,profile.affinity+1)}}:save.relationships
  return {...save,relationships,deliveredEvents:[...save.deliveredEvents,id+'-PLAYER'],chapter3:{...p,turn:p.turn+1,draft:undefined,
    lines:[...p.lines,{id:id+'-PLAYER',sender:'player',thread:a.thread,text,at:now}],queue:[...reply,...intro]}}
}

export function validateChapter3(value:unknown) {
  if(value===undefined)return
  const p=value as Chapter3State
  const valid=(line:Omit<Line,'at'>)=>line&&typeof line.id==='string'&&typeof line.text==='string'
    &&Object.hasOwn(chapter3Names,line.thread)&&(line.sender==='player'||String(line.sender)!=='group'&&Object.hasOwn(chapter3Names,line.sender))
  if(!p||!Number.isInteger(p.scene)||p.scene<21||p.scene>30||!Number.isInteger(p.turn)||p.turn<0||p.turn>10
    ||p.draft!==undefined&&(![0,1,2].includes(p.draft)||p.turn===10)
    ||typeof p.complete!=='boolean'||!Array.isArray(p.lines)||!p.lines.every(l=>valid(l)&&Number.isFinite(l.at))
    ||!Array.isArray(p.queue)||!p.queue.every(l=>valid(l)&&l.sender!=='player'&&Number.isFinite(l.dueAt))
    ||p.complete&&(p.scene!==30||p.turn!==10||p.queue.length)||!p.complete&&p.turn===10&&!p.queue.length)
    throw new Error('Invalid Chapter 3 conversation save')
}
