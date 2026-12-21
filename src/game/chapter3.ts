import { v11LateMissions, v11RecoveryReceipt } from './campaignRecovery'
import { cipherName } from './cipherIdentity'
import { chapter4CallCues, chapter4PreviousCall, chapter4PreviousCallIds, chapter5PreviousMorning, chapter5PreviousMorningIds } from './chapterContentRegistry'
import { chapter5V13Screenplay, chapter5V13DecisionIds, chapter5V13Deliveries, chapter3V13Documents } from './chapterContentRegistry'
import { chapter3Screenplay, chapter3V13Screenplay, chapter3PolishedScenes, chapter3VoiceFinale, chapter4Screenplay, chapter4V13Screenplay, chapter4V13OriginalScreenplay, chapter4V13DecisionIds, chapter5Screenplay, chapter5V11Finale, chapter3Evidence, chapter4Evidence, chapter5Evidence, chapter5CinematicEvidence } from './chapterContentRegistry'
export { chapter3Evidence, chapter4Evidence } from './chapterContentRegistry'
import type { CampaignActor, CampaignScene, Chapter3Thread } from '../content/chapter3Screenplay'
import { npcDeliveryDelay } from './npcDelivery'
import { playerDialogue } from './playerDialogue'
import type { GameSave } from './types'

export const chapter3Names:Record<Chapter3Thread,string> = {
  sophie:'Sophie Mercer',eli:'Eli Ward',unknown:'Unknown Sender','unknown-number':'Unknown Number',
  maya:'Maya Chen',ana:'Ana Pierce',noah:'Noah Reed',lucas:'Lucas Grey',nora:'Nora Vance',hayes:'Detective Rachel Hayes',daniel:'Daniel Mercer',group:'Same Old Chaos',
}
type Line = { id:string; thread:Chapter3Thread; sender:CampaignActor|'player'; text:string; at:number }
type Pending = Omit<Line,'at'> & { dueAt:number }
export const cinematicCallOffers = ['TA-S46-C4-REPLY-1','TA-S48-C4-REPLY-1','TA-S49-C3-REPLY-1'] as const
type CinematicCall = typeof cinematicCallOffers[number]
type CallResponse = 'accepted'|'declined'
export type Chapter3CallId = 'sophie'|'nora'|'hayes'
export type Chapter3CallRecord = { outcome:'answered'|'missed'|'declined'; at:number; endedAt?:number }
export type DanielClip = 1|2|3|4
export type Chapter3State = { blueBoat?:true; danielClip?:DanielClip; narrativeV13?:true; episode4Polished?:true; scene:number; turn:number; draft?:number; queue:Pending[]; lines:Line[]; complete:boolean; voiceRevision?:true; voicePolish?:true; voiceCalls?:Partial<Record<Chapter3CallId,Chapter3CallRecord>>; endingSeen?:true; cinematicRescue?:true; cinematicCalls?:Partial<Record<CinematicCall,CallResponse>> }
export type Chapter3Action = {type:'answer-daniel'}|{type:'finish-clip';clip:DanielClip}|{type:'start'|'start-private-v13'|'tick'|'dismiss-ending'}|{type:'draft';thread:Chapter3Thread;index:number}|{type:'send'|'read';thread:Chapter3Thread}|{type:'cinematic-call';id:string;response:CallResponse}|{type:'voice-call';id:Chapter3CallId;response:'answered'|'missed'|'declined'|'ended'}



export const canStartChapter3 = (save:GameSave) => !save.chapter3 && save.deliveredEvents.includes('TA-CH02-COMPLETE')
  && save.deliveredEvents.includes('TA-CH03-ELIGIBLE') && !!save.chapter2Finale?.revision
  && (save.deliveredEvents.includes('TA-V13-CAMPAIGN') ? save.deliveredEvents.includes('TA-V13-EP03-PRIVATE-START') && save.deliveredEvents.includes('TA-V13-S20-REFERENCE-DELIVERED') : save.traceCampaign ? save.traceCampaign.completed===(save.traceCampaign.flow==='v11'?4:8) : save.chapter2Finale.audioRead!==undefined)



export const canStartChapter4=(save:GameSave)=>!save.chapter4&&save.chapter3?.complete===true
  &&(!save.chapter3.narrativeV13||save.deliveredEvents.includes('TA-V13-EP04-PRIVATE-START'))
  &&save.deliveredEvents.includes('TA-CH03-COMPLETE')&&save.deliveredEvents.includes('TA-CH04-ELIGIBLE')
export const canStartChapter5=(save:GameSave)=>!save.chapter5&&save.chapter4?.complete===true&&!save.chapter4.narrativeV13
  &&save.deliveredEvents.includes('TA-CH04-COMPLETE')&&save.deliveredEvents.includes('TA-CH05-ELIGIBLE')
export const canStartV13Episode5=(save:GameSave)=>(import.meta.env.MODE!=='public-soft-launch'||Number(import.meta.env.VITE_RUNTIME_EPISODE)===5)&&chapter5V13Screenplay.length===10
  &&!save.chapter5&&save.chapter4?.narrativeV13===true&&save.chapter4.complete&&save.chapter4.scene===40
  &&['TA-V13-CAMPAIGN','TA-V13-EP04-PRIVATE-START','TA-S40-COMPLETE','TA-CH04-COMPLETE','TA-CH05-ELIGIBLE']
    .every(id=>save.deliveredEvents.includes(id))
export const rowanRevealed=(save:GameSave)=>save.deliveredEvents.includes('TA-S44-IDENTITY')

const chapter5Farewell='TA-S50-C10-FAREWELL'

export const chapter5EvidenceFor=(save:GameSave)=>save.chapter5?.cinematicRescue?chapter5CinematicEvidence:chapter5Evidence
const chapter4Offline='TA-S40-C10-OFFLINE'
const typingStops='TA-S40-TYPING-STOPS'
const chapter4Close='TA-S40-SOPHIE-CLOSE'
export function chapter4Typing(p:Chapter3State){
  if(!p.blueBoat||p.scene!==40)return true
  const next=p.queue[0]?.id
  return p.turn<4?next!=='TA-S40-C3-NEXT-0':next===typingStops||next==='TA-S40-C9-REPLY-0'
}
const stages={chapter3:{first:21,last:30,evidence:chapter3Evidence},
  chapter4:{first:31,last:40,evidence:chapter4Evidence},chapter5:{first:41,last:50,evidence:chapter5Evidence}} as const
type Stage=keyof typeof stages
type ScriptVersion=Pick<Chapter3State,'scene'|'cinematicRescue'|'voiceRevision'|'voicePolish'|'narrativeV13'|'episode4Polished'|'blueBoat'>
function screenplayFor({scene,cinematicRescue,voiceRevision,voicePolish,narrativeV13,episode4Polished,blueBoat}:ScriptVersion):CampaignScene {
  if(!blueBoat&&scene===40&&episode4Polished)return chapter4PreviousCall
  if(!blueBoat&&scene===41&&narrativeV13)return chapter5PreviousMorning
  if(narrativeV13 && scene<=30)return chapter3V13Screenplay[scene-21]
  if(narrativeV13 && scene<=40)return (episode4Polished?chapter4V13Screenplay:chapter4V13OriginalScreenplay)[scene-31]
  if(narrativeV13)return chapter5V13Screenplay[scene-41]
  if(voicePolish && chapter3PolishedScenes[scene]) return chapter3PolishedScenes[scene]
  if(scene===30 && voiceRevision) return chapter3VoiceFinale
  if(scene<=30)return chapter3Screenplay[scene-21]
  if(scene<=40)return chapter4Screenplay[scene-31]
  if(scene>=45&&scene<=49&&!cinematicRescue)return chapter5V11Finale[scene-45]
  return chapter5Screenplay[scene-41]
}
const current=(p:Chapter3State)=>screenplayFor(p)[1][p.turn]
const decisionIds=(p:Chapter3State)=>!p.blueBoat&&p.scene===40&&p.episode4Polished?chapter4PreviousCallIds
  :!p.blueBoat&&p.scene===41&&p.narrativeV13?chapter5PreviousMorningIds
  :p.episode4Polished?chapter4V13DecisionIds[p.scene]:p.narrativeV13&&p.scene>=41?chapter5V13DecisionIds[p.scene]:undefined
const decisionNumber=(p:Chapter3State)=>decisionIds(p)?.[p.turn]??p.turn+1
export const blueBoatTurn=(p:Chapter3State)=>p.episode4Polished?(decisionIds(p)?.[p.turn]??11)-1:p.turn
export const chapter3Due=(save:GameSave)=>Math.min(save.chapter3?.queue[0]?.dueAt??Infinity,save.chapter4?.queue[0]?.dueAt??Infinity,save.chapter5?.queue[0]?.dueAt??Infinity)
export const chapter3Recovery=(save:GameSave)=>!save.chapter3||save.chapter3.narrativeV13?undefined:save.chapter3.scene>=28?60:save.chapter3.scene>=23?50:40
export const campaignChatRecovery=(save:GameSave)=>save.deliveredEvents.includes('TA-V13-CAMPAIGN')?undefined
  :save.deliveredEvents.includes('TA-S48-RECOVERY')?100
  :save.deliveredEvents.includes('TA-S45-RECOVERY')?90:save.deliveredEvents.includes('TA-S39-RECOVERY')?80
  :save.deliveredEvents.includes('TA-S35-RECOVERY')?70:chapter3Recovery(save)
export const chapter3Lines=(p:Chapter3State,thread:Chapter3Thread)=>p.lines.filter(line=>line.thread===thread)
export const adrianRevealed=(save:GameSave)=>save.deliveredEvents.includes('TA-S37-IDENTITY')
export function campaignContactName(save:GameSave,thread:Chapter3Thread) {
  return thread==='unknown'?cipherName(save):thread==='unknown-number'&&rowanRevealed(save)?'Rowan Bell':chapter3Names[thread]
}
export const chapter4CallLine=(line:{id:string;thread:Chapter3Thread})=>line.thread==='unknown-number'
  &&/^TA-S40-(?:CALL-|C(?:5-NEXT|[67]-|8-))/.test(line.id)

function render(save:GameSave,text:string) {
  return playerDialogue(text.replace(', [PlayerName]',save.player?.name?', [PlayerName]':''),save.player??{name:''})
}
function enqueue(save:GameSave,id:string,thread:Chapter3Thread,bubbles:CampaignScene[2],now:number):Pending[] {
  let dueAt=now
  return bubbles.map(([sender,text,destination],i)=>{
    const delayActor=sender==='hayes'||sender==='unknown-number'||sender==='daniel'||sender==='unidentified'||sender==='call-status'?'unknown':sender
    const pause=(id==='TA-S37-C2-REPLY'&&i===1||id==='TA-S35-C7-REPLY'&&i===1||
      id==='TA-S40-C10-REPLY'&&(i===1||i===5)||id==='TA-S40-C7-REPLY'&&i===0||
      id==='TA-S48-OPEN'&&text==="He's alive."||id==='TA-S49-C9-REPLY'&&text==='Thank you.')?2200:0
    return {id:id+'-'+i,thread:destination??thread,sender,text:render(save,text),
      dueAt:dueAt+=npcDeliveryDelay(delayActor,text,i)+pause}
  })
}
function enter(save:GameSave,stage:Stage,scene:number,now:number):GameSave {
  const episode5V13=stage==='chapter5'&&save.chapter4?.narrativeV13&&save.deliveredEvents.includes('TA-V13-EP05-PRIVATE-START')
  const cinematicRescue=stage==='chapter5'&&(episode5V13||scene===45||save.chapter5?.cinematicRescue)?true:undefined
  const voiceRevision=stage==='chapter3'?(save.chapter3?.voiceRevision ?? (scene===21?true:undefined)):undefined
  const voicePolish=stage==='chapter3'?(save.chapter3?.voicePolish ?? (scene===21?true:undefined)):undefined
  const narrativeV13=(episode5V13||stage==='chapter3'&&save.deliveredEvents.includes('TA-V13-EP03-PRIVATE-START')||stage==='chapter4'&&save.chapter3?.narrativeV13&&save.deliveredEvents.includes('TA-V13-EP04-PRIVATE-START'))?true:undefined
  const episode4Polished=stage==='chapter4'&&narrativeV13&&(save.chapter4?.episode4Polished||!save.chapter4)?true:undefined
  const blueBoat=scene===40&&episode4Polished||scene===41&&narrativeV13&&save.chapter4?.blueBoat?true:undefined
  const version:ScriptVersion={scene,cinematicRescue,voiceRevision,voicePolish,narrativeV13,episode4Polished,blueBoat}
  const [thread,bubbles]=screenplayFor(version)[1][0]
  const guarded=scene===38&&save.chapter4?.lines.find(line=>line.id==='TA-S37-C9-PLAYER')?.text===chapter4Screenplay[6][1][8][2][2][0]
  const opening:CampaignScene[2]=guarded?[['unknown','I will stick to what I can account for.'],...bubbles]:bubbles
  const id='TA-S'+scene
  const notices=!narrativeV13&&(scene===23||scene===28)?[{id:id+'-RECOVERY',text:'Recovery: '+(scene===23?'50%':'60% · Previous Revision recovered'),read:false}]:[]
  return {...save,notifications:[...save.notifications,...notices],[stage]:{
    ...version,turn:0,complete:false,voiceCalls:stage==='chapter3'?save.chapter3?.voiceCalls:undefined,cinematicCalls:save[stage]?.cinematicCalls,lines:save[stage]?.lines??[],queue:enqueue(save,id+'-OPEN',thread,opening,now+1300),
  }}
}

export function chapter3Options(p:Chapter3State|undefined,thread:Chapter3Thread) {
  if(!p||p.complete||p.queue.length||p.danielClip)return []
  const decision=current(p)
  return decision?.[0]===thread?decision[2]:[]
}
function registerEvidence(save:GameSave,stage:Stage,scene:number,now:number):GameSave {
  const evidence={...save.evidence}
  const catalog=stage==='chapter5'?chapter5EvidenceFor(save):stages[stage].evidence
  for(const [key,,source] of catalog[scene]??[]){
    const id='TA-S'+scene+'-'+key
    evidence[id]??={id,source,collectedAt:now,verified:false}
  }
  return {...save,evidence}
}
function milestoneDelivery(save:GameSave,line:Line,now:number):GameSave {
  if(save.chapter5?.narrativeV13){
    const id=chapter5V13Deliveries[line.id]
    if(id&&!save.evidence[id]){
      save={...save,evidence:{...save.evidence,[id]:{id,source:chapter3V13Documents[id].description,collectedAt:now,verified:false}}}
    }
    return line.id==='TA-S44-C3-REPLY-1'
      ?{...save,deliveredEvents:[...new Set([...save.deliveredEvents,'TA-S44-IDENTITY'])]}:save
  }
  if(line.id==='TA-S44-C3-REPLY-1')
    return {...save,deliveredEvents:[...save.deliveredEvents,'TA-S44-IDENTITY']}
  if(line.id==='TA-S37-C3-REPLY-2')
    return {...save,deliveredEvents:[...save.deliveredEvents,'TA-S37-IDENTITY']}
  const cinematic=save.chapter5?.cinematicRescue
  const scene=line.id===(save.chapter4?.narrativeV13?'TA-S35-C5-REPLY-3':'TA-S35-C5-REPLY-2')?35:line.id==='TA-S39-C5-REPLY-2'?39
    :line.id===(cinematic?'TA-S45-C7-REPLY-2':'TA-S45-C5-REPLY-1')?45
    :line.id===(cinematic?'TA-S48-C9-REPLY-2':'TA-S48-C9-REPLY-1')?48:undefined
  if(!scene)return save
  const stage:Stage=scene<=40?'chapter4':'chapter5'
  if(save[stage]?.narrativeV13){
    const id='TA-V13-S'+scene+'-EVIDENCE-DELIVERED'
    if(save.deliveredEvents.includes(id))return save
    return {...registerEvidence(save,stage,scene,now),deliveredEvents:[...save.deliveredEvents,id]}
  }
  const id='TA-S'+scene+'-RECOVERY'
  return {...registerEvidence(save,stage,scene,now),deliveredEvents:[...save.deliveredEvents,id],
    notifications:[...save.notifications,{id,text:'Recovery: '+({35:'70%',39:'80%',45:'90%',48:'100%'}[scene]),read:false}]}
}
function finishScene(save:GameSave,stage:Stage,p:Chapter3State,now:number):GameSave {
  const mission=v11LateMissions.find(item=>item.stage===stage&&item.scene===p.scene+1)
  const event='TA-S'+p.scene+'-COMPLETE'
  const next=save.deliveredEvents.includes(event)?save:{...registerEvidence(save,stage,p.scene,now),deliveredEvents:[...save.deliveredEvents,event]}
  if(!p.narrativeV13&&save.traceCampaign?.flow==='v11'&&mission&&!save.deliveredEvents.includes(v11RecoveryReceipt(mission.level)))return next
  if(p.scene<stages[stage].last)return enter(next,stage,p.scene+1,now)
  if(stage==='chapter5')return {...next,chapter5:{...p,complete:true},deliveredEvents:[...next.deliveredEvents,'TA-CH05-COMPLETE','TA-CAMPAIGN-COMPLETE']}
  const chapter=stage==='chapter3'?3:4
  return {...next,[stage]:{...p,complete:true},deliveredEvents:[...next.deliveredEvents,'TA-CH0'+chapter+'-COMPLETE','TA-CH0'+(chapter+1)+'-ELIGIBLE'],
    unlockedEpisodes:p.narrativeV13?save.unlockedEpisodes:[...new Set([...save.unlockedEpisodes,'chapter'+(chapter+1)])]}
}
// Only an ended clip (or an acknowledged transcript) releases the next choice.
// Keep the current clip in the save so a remount cannot skip the interruption.
function finishDanielClip(save:GameSave,p:Chapter3State,clip:DanielClip,now:number):GameSave {
  if(p.danielClip!==clip)return save
  const lines:Line[]=chapter4CallCues[clip-1].map(([,sender,text],i)=>({
    id:'TA-S40-CALL-'+clip+'-'+i,thread:'unknown-number',sender,text,at:now,
  }))
  let queue:Pending[]=[]
  if(clip===4){
    lines.push({id:'TA-S40-CALL-END',thread:'unknown-number',sender:'call-status',text:'Call ended.',at:now})
    const [thread,opening]=current(p)
    queue=enqueue(save,'TA-S40-C8-NEXT',thread,opening,now)
    const offset=now+3000-queue[0].dueAt
    for(const line of queue)line.dueAt+=offset
  }
  return {...save,deliveredEvents:[...save.deliveredEvents,...lines.map(line=>line.id)],
    chapter4:{...p,danielClip:clip===3?4:undefined,lines:[...p.lines,...lines],queue}}
}

function sophieEnding(reply:Pending[]) {
  const [reaction,brother,alive,sister]=reply
  const stop=reaction.dueAt+1600
  brother.dueAt=stop+4000
  alive.dueAt=brother.dueAt+1300
  sister.dueAt=alive.dueAt+5000
  reply.splice(1,0,{...reaction,id:typingStops,text:'',dueAt:stop})
  reply.push({...sister,id:chapter4Close,text:'',dueAt:sister.dueAt+4500})
}

function campaignAction(save:GameSave,stage:Stage,a:Chapter3Action,now:number):GameSave {
  if(a.type==='start-private-v13'){
    if(stage==='chapter5'){
      if(!canStartV13Episode5(save))return save
      const deliveredEvents=[...new Set([...save.deliveredEvents,'TA-V13-EP05-PRIVATE-START'])]
      return enter({...save,deliveredEvents},stage,41,now)
    }
    if(stage==='chapter4'){
      if((import.meta.env.MODE==='public-soft-launch'&&!(Number(import.meta.env.VITE_RUNTIME_EPISODE)>=4))||save.chapter4||!save.chapter3?.narrativeV13||!save.chapter3.complete||!save.deliveredEvents.includes('TA-V13-CAMPAIGN')||!save.deliveredEvents.includes('TA-V13-EP03-PRIVATE-START')||!save.deliveredEvents.includes('TA-V13-S20-REFERENCE-DELIVERED')||!save.deliveredEvents.includes('TA-S30-COMPLETE')||!save.deliveredEvents.includes('TA-CH03-COMPLETE')||!save.deliveredEvents.includes('TA-CH04-ELIGIBLE'))return save
      const prepared={...save,deliveredEvents:[...new Set([...save.deliveredEvents,'TA-V13-EP04-PRIVATE-START'])]}
      return canStartChapter4(prepared)?enter(prepared,'chapter4',31,now):save
    }
    if((import.meta.env.MODE==='public-soft-launch'&&!(Number(import.meta.env.VITE_RUNTIME_EPISODE)>=3))||stage!=='chapter3'||save.chapter3||!save.deliveredEvents.includes('TA-V13-CAMPAIGN')||!save.deliveredEvents.includes('TA-CH02-COMPLETE')||!save.deliveredEvents.includes('TA-CH03-ELIGIBLE')||!save.deliveredEvents.includes('TA-V13-S20-REFERENCE-DELIVERED')||!save.chapter2Finale?.revision)return save
    const prepared={...save,deliveredEvents:[...new Set([...save.deliveredEvents,'TA-V13-EP03-PRIVATE-START'])]}
    return canStartChapter3(prepared)?enter(prepared,'chapter3',21,now):save
  }
  if(a.type==='start')return (stage==='chapter3'?canStartChapter3(save):stage==='chapter4'?canStartChapter4(save):canStartChapter5(save))?enter(save,stage,stages[stage].first,now):save
  const p=save[stage]
  if(!p)return save
  if(a.type==='voice-call'){
    const offers:Record<Chapter3CallId,string>={sophie:'TA-S21-C9-NEXT-0',nora:'TA-S25-C9-NEXT-0',hayes:'TA-S29-C5-NEXT-0'}
    if(stage!=='chapter3'||!p.voiceRevision||!Object.hasOwn(offers,a.id)||!p.lines.some(line=>line.id===offers[a.id]))return save
    const old=p.voiceCalls?.[a.id]
    if(a.response==='ended'){
      if(!old||old.outcome!=='answered'||old.endedAt!==undefined)return save
      return {...save,chapter3:{...p,voiceCalls:{...p.voiceCalls,[a.id]:{...old,endedAt:Math.max(old.at,now)}}}}
    }
    if(old)return save
    return {...save,chapter3:{...p,voiceCalls:{...p.voiceCalls,[a.id]:{outcome:a.response,at:now}}}}
  }
  if(a.type==='cinematic-call'){
    const id=cinematicCallOffers.find(id=>id===a.id)
    if(stage!=='chapter5'||!p.cinematicRescue||!id||p.cinematicCalls?.[id]||!p.lines.some(line=>line.id===id))return save
    return {...save,chapter5:{...p,cinematicCalls:{...p.cinematicCalls,[id]:a.response}}}
  }
  if(a.type==='dismiss-ending')return (stage==='chapter5'||stage==='chapter4'&&p.blueBoat)&&p.complete&&!p.endingSeen?{...save,[stage]:{...p,endingSeen:true}}:save
  if(a.type==='read'){
    const ids=new Set(chapter3Lines(p,a.thread).map(line=>line.id))
    return save.notifications.some(n=>!n.read&&ids.has(n.id))?{...save,notifications:save.notifications.map(n=>ids.has(n.id)?{...n,read:true}:n)}:save
  }
  if(p.complete)return save
  if(a.type==='answer-daniel'||a.type==='finish-clip'){
    if(stage!=='chapter4'||!p.blueBoat||p.scene!==40||p.queue.length)return save
    if(a.type==='finish-clip')return finishDanielClip(save,p,a.clip,now)
    if(decisionNumber(p)!==5||!p.lines.some(line=>line.id==='TA-S40-C3-NEXT-0'))return save
    const id='TA-S40-CALL-ANSWER'
    return {...save,deliveredEvents:[...save.deliveredEvents,id],chapter4:{...p,turn:p.turn+1,danielClip:1,
      lines:[...p.lines,{id,thread:'unknown-number',sender:'call-status',text:'Call connected.',at:now}]}}
  }
  if(a.type==='tick'){
    const [line,...rest]=p.queue
    if(!line||line.dueAt>now)return save
    if(line.id===chapter4Offline||line.id===chapter5Farewell||line.id===chapter4Close)return finishScene(save,stage,{...p,queue:[]},now)
    const {dueAt,...bubble}=line
    const queue=rest.map(item=>({...item,dueAt:item.dueAt+now-dueAt}))
    if(line.id===typingStops)return {...save,chapter4:{...p,queue}}
    const delivered={...bubble,at:now}
    const next={...p,lines:[...p.lines,delivered],queue}
    let updated={...save,[stage]:next,deliveredEvents:[...save.deliveredEvents,line.id],
      notifications:chapter4CallLine(line)?save.notifications:[...save.notifications,{id:line.id,text:line.text,read:false}]}
    if(stage!=='chapter3')updated=milestoneDelivery(updated,delivered,now)
    if(p.narrativeV13&&(line.id==='TA-S23-C1-NEXT-2'||line.id==='TA-S28-OPEN-2'))updated=registerEvidence(updated,'chapter3',p.scene,now)
    return !current(next)&&!next.queue.length?finishScene(updated,stage,next,now):updated
  }
  if(!('thread' in a))return save
  const options=chapter3Options(p,a.thread)
  if(a.type==='draft'){
    return Number.isInteger(a.index)&&options[a.index]&&p.draft!==a.index?{...save,[stage]:{...p,draft:a.index}}:save
  }
  const choice=p.draft===undefined?undefined:options[p.draft]
  if(!choice)return save
  const [, , ,after]=current(p)
  const screenplay=screenplayFor(p)
  const following=screenplay[1][p.turn+1]
  const id='TA-S'+p.scene+'-C'+decisionNumber(p)
  const reply=enqueue(save,id+'-REPLY',a.thread,[...choice[1],...after,...(!following?screenplay[2]:[])],now)
  if(p.blueBoat&&id==='TA-S40-C9')sophieEnding(reply)
  if(id==='TA-S40-C10')reply.push({id:chapter4Offline,sender:'unknown-number',thread:'unknown-number',text:'',
    dueAt:(reply.at(-1)?.dueAt??now)+2200})
  if(id==='TA-S50-C10')reply.push({id:chapter5Farewell,sender:'sophie',thread:'sophie',text:'',dueAt:(reply.at(-1)?.dueAt??now)+2600})
  const danielClip=p.blueBoat&&id==='TA-S40-C7'?2:p.blueBoat&&id==='TA-S40-C8'?3:undefined
  const followup=following&&!danielClip?[...following[1]]:[]
  if(id==='TA-S38-C8'&&p.lines.find(line=>line.id==='TA-S31-C9-PLAYER')?.text===chapter4Screenplay[0][1][8][2][0][0])
    followup.unshift(['sophie','I am glad I can talk to you about this.'])
  const intro=following?enqueue(save,id+'-NEXT',following[0],followup,(reply.at(-1)?.dueAt??now)+(following[0]!==a.thread?2200:0)):[]
  const text=render(save,choice[0])
  const profile=save.relationships[a.thread as keyof typeof save.relationships]
  const relationships=profile&&p.draft===0?{...save.relationships,[a.thread]:{...profile,affinity:Math.min(100,profile.affinity+1)}}:save.relationships
  return {...save,relationships,deliveredEvents:[...save.deliveredEvents,id+'-PLAYER'],[stage]:{...p,turn:p.turn+1,draft:undefined,danielClip,
    lines:[...p.lines,{id:id+'-PLAYER',sender:'player',thread:a.thread,text,at:now}],queue:[...reply,...intro]}}
}
export const chapter3Action=(save:GameSave,a:Chapter3Action,now=Date.now())=>campaignAction(save,'chapter3',a,now)
export const chapter4Action=(save:GameSave,a:Chapter3Action,now=Date.now())=>campaignAction(save,'chapter4',a,now)

export const chapter5Action=(save:GameSave,a:Chapter3Action,now=Date.now())=>campaignAction(save,'chapter5',a,now)

export function validateChapter3(value:unknown,stage:Stage='chapter3',v11Recovery=false) {
  if(value===undefined)return
  const p=value as Chapter3State
  const {first,last}=stages[stage]
  const endTurn=p?decisionIds(p)?.length??10:10
  const waitingForRecovery=v11Recovery&&v11LateMissions.some(mission=>mission.stage===stage&&mission.scene===p?.scene+1)
  const valid=(line:Omit<Line,'at'>)=>line&&typeof line.id==='string'&&typeof line.text==='string'
    &&Object.hasOwn(chapter3Names,line.thread)&&(line.sender==='player'||String(line.sender)!=='group'&&Object.hasOwn(chapter3Names,line.sender)
      ||stage==='chapter4'&&['daniel','unidentified','call-status'].includes(line.sender)&&line.thread==='unknown-number'
      ||stage==='chapter5'&&line.sender==='call-status'&&line.thread==='daniel')
  if(!p||p.narrativeV13!==undefined&&p.narrativeV13!==true||p.voicePolish!==undefined&&(p.voicePolish!==true||stage!=='chapter3'||!p.voiceRevision)||p.voiceCalls!==undefined&&(stage!=='chapter3'||!p.voiceCalls||Array.isArray(p.voiceCalls)||typeof p.voiceCalls!=='object'||Object.entries(p.voiceCalls).some(([id,v])=>!['sophie','nora','hayes'].includes(id)||!v||!['answered','missed','declined'].includes(v.outcome)||!Number.isFinite(v.at)||v.endedAt!==undefined&&(!Number.isFinite(v.endedAt)||v.endedAt<v.at)))||p.voiceRevision!==undefined&&(p.voiceRevision!==true||stage!=='chapter3')||!Number.isInteger(p.scene)||p.scene<first||p.scene>last||!Number.isInteger(p.turn)||p.turn<0||p.turn>10
    ||p.episode4Polished!==undefined&&(p.episode4Polished!==true||stage!=='chapter4'||!p.narrativeV13||!endTurn)
    ||p.blueBoat!==undefined&&(p.blueBoat!==true||!p.narrativeV13||!(p.scene===40&&p.episode4Polished||p.scene===41))
    ||p.danielClip!==undefined&&(!p.blueBoat||p.scene!==40||![1,2,3,4].includes(p.danielClip)
      ||p.turn!==Math.min(4,p.danielClip+1)||p.draft!==undefined||p.queue?.length)
    ||p.turn>endTurn||p.draft!==undefined&&(![0,1,2].includes(p.draft)||p.turn===endTurn)
    ||p.endingSeen!==undefined&&(p.endingSeen!==true||stage!=='chapter5'&&!p.blueBoat||!p.complete)
    ||p.cinematicRescue!==undefined&&(p.cinematicRescue!==true||stage!=='chapter5'||p.scene<45&&!p.narrativeV13)
    ||p.cinematicCalls!==undefined&&(!p.cinematicRescue||!p.cinematicCalls||Array.isArray(p.cinematicCalls)
      ||typeof p.cinematicCalls!=='object'||Object.entries(p.cinematicCalls).some(([id,value])=>
        !cinematicCallOffers.some(offer=>offer===id)||value!=='accepted'&&value!=='declined'))
    ||typeof p.complete!=='boolean'||!Array.isArray(p.lines)||!p.lines.every(l=>valid(l)&&Number.isFinite(l.at))
    ||!Array.isArray(p.queue)||!p.queue.every(l=>valid(l)&&l.sender!=='player'&&Number.isFinite(l.dueAt))
    ||p.complete&&(p.scene!==last||p.turn!==endTurn||p.queue.length)||!p.complete&&p.turn===endTurn&&!p.queue.length&&(!waitingForRecovery||p.narrativeV13))
    throw new Error('Invalid '+stage+' conversation save')
}


/** Resume the authored scene after its encrypted block has been recovered. */
export function resumeV11RecoveryStory(save:GameSave,now:number):GameSave {
 if(save.deliveredEvents.includes('TA-V13-EP03-PRIVATE-START')||save.traceCampaign?.flow!=='v11')return save
 for(const mission of v11LateMissions){
  const previous=save[mission.stage]
  if(previous?.scene!==mission.scene-1||previous.turn!==10||previous.queue.length)continue
  if(save.deliveredEvents.includes(v11RecoveryReceipt(mission.level)))return finishScene(save,mission.stage,previous,now)
 }
 return save
}
