import { bulletinConversation } from '../content/bulletinConversation'
import { scene04SideBeats } from '../content/scene04SideBeats'
import { v8Private, type V8Line } from '../content/openingV8Script'
import { masterScene04Action } from './masterScene04'
import { npcDeliveryDelay } from './npcDelivery'
import { playerDialogue } from './playerDialogue'
import type { GameSave } from './types'

const privateBeats = [...v8Private,...scene04SideBeats]
const threads = ['sophie','maya','eli','noah','lucas','ana'] as const
export type V8Contact = typeof threads[number]
const lastBeat = { sophie:9, maya:4, eli:6, noah:8, lucas:11, ana:13 }
const title = { sophie:'Sophie', maya:'Maya', eli:'Eli', noah:'Noah', lucas:'Lucas', ana:'Ana' }
type Message = Omit<V8Line,'actor'> & { id:string; sender:V8Contact | 'player'; at:number }
type Pending = V8Line & { id:string; dueAt:number }
type Session = {
  beat:number; nextBeat:number; draft?:number; completed:boolean; sent:number[];
  queue:Pending[]; messages:Message[]
}
export type PrivateV8 = {
  startedAt:number; articleEdition?:2; articleRead:boolean; scene4Due?:number;
  sessions:Partial<Record<V8Contact,Session>>
}
export type PrivateV8Action =
  | {type:'draft'; contact:V8Contact; index:number}
  | {type:'send'|'read'; contact:V8Contact}
  | {type:'article-read'}

function put(save:GameSave, p:PrivateV8):GameSave {
  return {...save,prologue:{...save.prologue!,scene01:{...save.prologue!.scene01!,privateV8:p}}}
}
const queue = (contact:V8Contact, key:string, lines:V8Line[], now:number) =>
  lines.map((line,index)=>({...line,id:`TA-S${contact==='lucas'||contact==='ana'?'04':'03'}-V8-${contact}-${key}-${index+1}`,dueAt:index===0?now+npcDeliveryDelay(contact,line.text):now}))
const session = (contact:V8Contact, beat:number, now:number):Session => ({
  beat,nextBeat:beat,completed:false,sent:[],messages:[],queue:queue(contact,`C${beat+1}-PRE`,privateBeats[beat].before,now),
})
const getBeat = (progress: PrivateV8, beat: number) =>
  beat === 2 && progress.articleEdition === 2 ? bulletinConversation : privateBeats[beat]

export const v8ArticleAvailable = (save:GameSave) =>
  !!save.prologue?.scene01?.messages.some(line=>line.id.startsWith('TA-S03-V8-')&&line.attachment==='article')
export const v8PrivateOptions = (save:GameSave,contact:V8Contact) => {
  const s=save.prologue?.scene01?.privateV8?.sessions[contact]
  return s&&!s.completed&&!s.queue.length ? getBeat(save.prologue!.scene01!.privateV8!,s.beat).options : []
}
export function startPrivateV8(save:GameSave, now:number):GameSave {
  const scene=save.prologue?.scene01
  if(!scene?.openingV8||!scene.groupComplete||scene.privateV8||scene.privateScene03)return save
  return put({...save,deliveredEvents:[...save.deliveredEvents,'TA-S02-SCENE03-UNLOCKED']},{
    startedAt:now,articleEdition:2,articleRead:!!save.chapter1?.publicStory?.flags.includes('article-inspected'),
    sessions:{sophie:session('sophie',0,now+3500),
      ...(scene.lucasLeftGroup&&!save.lucasPhoto?{lucas:session('lucas',10,now+2800)}:{}),
    },
  })
}
export function v8PrivateNextDue(save:GameSave) {
  const p=save.prologue?.scene01?.privateV8
  if(p&&readyForGoodnight(p))return p.startedAt
  if(p&&['v8','v9'].includes(save.masterScene04?.revision??'')&&!p.sessions.ana)return save.masterScene04?.messages[0]?.at??p.startedAt
  return p?Math.min(p.scene4Due??Infinity,...threads.map(contact=>p.sessions[contact]?.queue[0]?.dueAt??Infinity)):Infinity
}
function readyForGoodnight(p: PrivateV8) {
  const { sophie,maya,eli,noah }=p.sessions
  return sophie?.completed&&sophie.beat===2&&maya?.completed&&eli?.completed&&noah?.completed
}
function progress(save:GameSave, now:number):GameSave {
  const p=save.prologue!.scene01!.privateV8!
  const { sophie,maya }=p.sessions
  if(sophie?.completed&&sophie.beat===2&&!maya){
    return put(save,{...p,sessions:{...p.sessions,maya:session('maya',3,now+2700),
      eli:session('eli',5,now+6200),noah:session('noah',7,now+8800)}})
  }
  if(sophie&&readyForGoodnight(p)){
    return put(save,{...p,sessions:{...p.sessions,sophie:{
      ...session('sophie',9,now+5200),sent:sophie.sent,messages:sophie.messages,
    }}})
  }
  if(!p.scene4Due&&!save.masterScene04&&sophie?.completed&&sophie.beat===9&&!save.prologue!.scene01!.privateScene03){
    const next=put(save,{...p,scene4Due:now+6500})
    const scene=next.prologue!.scene01!
    return {...next,deliveredEvents:[...next.deliveredEvents,'TA-S03-V8-SOPHIE-OFFLINE','TA-S03-SCENE04-UNLOCKED'],
      prologue:{...next.prologue!,scene01:{...scene,privateScene03:{
        version:1,startedAt:p.startedAt,reading:false,complete:true,completedAt:now,nextEventReady:true,
        receipts:sophie.messages.map(m=>({eventId:m.id,recipient:m.sender==='player'?'sophie':'player',factIds:[]})),
      }}}}
  }
  return save
}

function deliver(save:GameSave,p:PrivateV8,contact:V8Contact,message:Message):GameSave {
  const scene=save.prologue!.scene01!
  let next=put(save,p)
  if(contact==='sophie'){
    next={...next,prologue:{...next.prologue!,scene01:{
      ...next.prologue!.scene01!,messages:[...scene.messages,{...message,sender:message.sender==='player'?'player':'sophie'}],
    }}}
  }
  return {...next,deliveredEvents:[...next.deliveredEvents,message.id],
    notifications:message.sender==='player'?next.notifications:[...next.notifications,{id:message.id,text:message.photo?'Photo':message.text,read:false}]}
}

export function tickPrivateV8(save:GameSave, now:number):GameSave {
  const p=save.prologue?.scene01?.privateV8
  if(!p)return save
  if(readyForGoodnight(p))return progress(save,now)
  if(p.scene4Due!==undefined&&p.scene4Due<=now)
    return masterScene04Action(put(save,{...p,scene4Due:undefined}),{type:'start'},now)
  if(['v8','v9'].includes(save.masterScene04?.revision??'')&&!p.sessions.ana){
    return put(save,{...p,sessions:{...p.sessions,
      ...(save.prologue?.scene01?.lucasLeftGroup&&!save.lucasPhoto&&!p.sessions.lucas?{lucas:session('lucas',10,now+2800)}:{}),
      ana:session('ana',12,now+5700),
    }})
  }
  const contact=threads.find(who=>(p.sessions[who]?.queue[0]?.dueAt??Infinity)<=now)
  if(!contact)return save
  const s=p.sessions[contact]!,[pending,...rest]=s.queue
  const message:Message={id:pending.id,sender:contact,at:now,text:playerDialogue(pending.text,{name:save.player?.name??save.prologue!.scene01!.disclosedName??"you",pronouns:save.player?.pronouns}),
    photo:pending.photo,attachment:pending.attachment}
  const next:Session={...s,messages:[...s.messages,message],queue:rest.map((item,i)=>i===0?{...item,dueAt:now+npcDeliveryDelay(contact,item.text)}:item)}
  if(!rest.length){
    next.completed=s.nextBeat>lastBeat[contact]||(contact==='sophie'&&s.nextBeat===3)
    if(!next.completed)next.beat=s.nextBeat
  }
  return progress(deliver(save,{...p,sessions:{...p.sessions,[contact]:next}},contact,message),now)
}

export function privateV8Action(save:GameSave,a:PrivateV8Action,now:number):GameSave {
  const p=save.prologue?.scene01?.privateV8
  if(!p)return save
  if(a.type==='article-read')return !p.articleRead&&v8ArticleAvailable(save)?progress(put(save,{...p,articleRead:true}),now):save
  const s=p.sessions[a.contact]
  if(!s)return save
  if(a.type==='read'){
    const ids=new Set(s.messages.map(m=>m.id))
    if(!save.notifications.some(n=>!n.read&&ids.has(n.id)))return save
    return {...save,notifications:save.notifications.map(n=>ids.has(n.id)?{...n,read:true}:n)}
  }
  const options=v8PrivateOptions(save,a.contact)
  if(a.type==='draft'){
    if(!options[a.index]||s.draft===a.index)return save
    return put(save,{...p,sessions:{...p.sessions,[a.contact]:{...s,draft:a.index}}})
  }
  const choice=s.draft===undefined?undefined:options[s.draft]
  if(!choice)return save
  const upcoming=s.beat+1
  const continueThread=upcoming<=lastBeat[a.contact]&&!(a.contact==='sophie'&&upcoming===3)
  const batch=[...choice.reply,...getBeat(p,s.beat).after,...(continueThread?getBeat(p,upcoming).before:[])]
  const message:Message={id:`TA-S${a.contact==='lucas'||a.contact==='ana'?'04':'03'}-V8-${a.contact}-C${upcoming}-SEND`,sender:'player',text:choice.text,at:now}
  const pause=s.beat===1?2000:s.beat===7?700:0
  const next:Session={...s,nextBeat:upcoming,draft:undefined,sent:[...s.sent,s.draft!],
    messages:[...s.messages,message],queue:queue(a.contact,`C${upcoming}-REPLY-${s.draft}`,batch,now+pause)}
  return deliver(save,{...p,sessions:{...p.sessions,[a.contact]:next}},a.contact,message)
}
export const v8ContactName = (contact:V8Contact)=>title[contact]
