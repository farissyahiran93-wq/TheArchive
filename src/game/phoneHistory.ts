import type { GameSave } from './types'
import type { Chapter3Thread } from '../content/chapter3Screenplay'
import { campaignContactName, type Chapter3CallId, type Chapter3CallRecord }  from './chapter3'

export type PhoneHistoryEntry = {id:string; name:string; character:string; thread:Chapter3Thread; label:string; scene:string; at:number; voice?:'sophie'|'nora'|'hayes'|'daniel'; record?:Chapter3CallRecord}
const offers: {id:Chapter3CallId;event:string;name:string;scene:string}[]=[
 {id:'sophie',event:'TA-S21-C9-NEXT-0',name:'Sophie Mercer',scene:'Chapter 3 · Scene 21'},
 {id:'nora',event:'TA-S25-C9-NEXT-0',name:'Nora Vance',scene:'Chapter 3 · Scene 25'},
 {id:'hayes',event:'TA-S29-C5-NEXT-0',name:'Detective Rachel Hayes',scene:'Chapter 3 · Scene 29'},
]
/** Derived exclusively from delivered messages and existing call receipts. */
export function phoneHistory(save:GameSave):PhoneHistoryEntry[] {
 const history:PhoneHistoryEntry[]=[]
 const c=save.chapter3
 if(import.meta.env.MODE!=='public-soft-launch'&&c?.voiceRevision||Number(import.meta.env.VITE_RUNTIME_EPISODE)>=3&&c?.voiceRevision){
  for(const offer of offers){
   const line=c.lines.find(item=>item.id===offer.event)
   if(!line)continue
   const record=c.voiceCalls?.[offer.id]
   history.push({id:offer.event,name:offer.name,character:offer.id,thread:offer.id,scene:offer.scene,at:line.at,voice:offer.id,record,
    label:record?.outcome==='answered'?'Answered incoming call':record?.outcome==='declined'?'Declined incoming call':record?.outcome==='missed'?'Missed or declined incoming call':'Incoming call'})
  }
  const voicemail=c.lines.find(item=>item.id==='TA-S30-C5-NEXT-1')
  if(voicemail)history.push({id:voicemail.id,name:'Daniel Mercer',character:'daniel',thread:'sophie',scene:'Chapter 3 · Scene 30',at:voicemail.at,label:'Voicemail shared by Sophie',voice:'daniel'})
 }
 const finale=save.chapter1?.inventoryFinaleV2
 if(finale && (save.deliveredEvents.includes('CH1-S10V2-CALL-RING')||finale.callOutcome)){
  const message=finale.lines.find(line=>line.id==='CH1-S10V2-VOICEMAIL')
  const label=finale.callOutcome==='declined'?'Declined incoming call':finale.callOutcome==='missed'?'Missed incoming call':finale.callOutcome?'Answered call':'Incoming call'
  history.push({id:'CH1-S10V2-CALL-RING',name:'Sophie Mercer',character:'sophie',thread:'sophie',scene:'Chapter 1 · Scene 10',at:message?.at??finale.connectedAt??0,label:message?label+' · voicemail':label})
 }
 const master=save.masterScene10
 if(master && (['ringing','missed','call','warning','ending','complete'].includes(master.phase))){
  const at=master.media?.connectedAt??master.lines.find(line=>line.id==='TA-S10-SOP-01')?.at??0
  history.push({id:'TA-S10-CALL',name:'Sophie Mercer',character:'sophie',thread:'sophie',scene:'Chapter 1 · Scene 10',at,label:master.phase==='ringing'?'Incoming call':master.phase==='missed'?'Missed or declined incoming call':'Voice call'})
 }
 if(import.meta.env.MODE!=='public-soft-launch'||Number(import.meta.env.VITE_RUNTIME_EPISODE)>=4){
 const chapter4=save.chapter4?.lines.find(line=>line.thread==='unknown-number'&&(save.chapter4?.blueBoat?line.id==='TA-S40-C3-NEXT-0':/^TA-S40-C[45]-NEXT/.test(line.id)))
 if(chapter4)history.push({id:'TA-S40-CALL',name:campaignContactName(save,'unknown-number'),character:'unknown',thread:'unknown-number',scene:'Chapter 4 · Scene 40',at:chapter4.at,label:(save.chapter4?.turn??0)<(save.chapter4?.blueBoat?2:5)?'Incoming call':'Voice call'})
 const legacyDaniel=save.chapter5 && !save.chapter5.cinematicRescue && save.chapter5.lines.find(line=>line.id==='TA-S49-C2-NEXT-0'&&line.thread==='daniel')
 if(legacyDaniel)history.push({id:'TA-S49-LEGACY-CALL',name:'Daniel Mercer',character:'daniel',thread:'daniel',scene:'Chapter 5 · Scene 49',at:legacyDaniel.at,label:save.chapter5?.lines.some(line=>line.id==='TA-S49-C3-PLAYER')?'Call offer · continued in Messages':'Incoming call'})
 const calls=[['TA-S46-C4-REPLY-1','noah',46],['TA-S48-C4-REPLY-1','noah',48],['TA-S49-C3-REPLY-1','daniel',49]] as const
 for(const [id,who,scene] of calls){
  const line=save.chapter5?.lines.find(item=>item.id===id)
  if(!line)continue
  const outcome=save.chapter5?.cinematicCalls?.[id]
  history.push({id,name:who==='noah'?'Noah Reed':'Daniel Mercer',character:who,thread:line.thread,scene:`Chapter 5 · Scene ${scene}`,at:line.at,label:outcome==='accepted'?'Answered video call':outcome==='declined'?'Declined video call':'Incoming video call'})
 }
 }
 const earlier=save.prologue?.scene01?.messages.find(line=>line.id==='TA-S07-CALL-HISTORY')
 const earlierCall=save.deliveredEvents.includes('TA-S07-CALL-HISTORY')?save.masterScene07?.lines.find(line=>line.id==='TA-S07-CALL-S11'):undefined
 if(earlier||earlierCall)history.push({id:'TA-S07-CALL-HISTORY',name:'Sophie Mercer',character:'sophie',thread:'sophie',scene:'Chapter 1 · Scene 7',at:earlier?.at??earlierCall?.at??0,label:'Voice call'})
 else if(save.masterScene07 && ['ringing','missed','playing','waiting'].includes(save.masterScene07.phase)){
  const call=save.masterScene07
  history.push({id:'TA-S07-CALL',name:'Sophie Mercer',character:'sophie',thread:'sophie',scene:'Chapter 1 · Scene 7',at:call.lines[0]?.at??0,
   label:call.phase==='ringing'?'Incoming call':call.phase==='missed'?'Missed or declined incoming call':'Voice call in progress'})
 }
 return history.sort((a,b)=>b.at-a.at||a.id.localeCompare(b.id))
}
