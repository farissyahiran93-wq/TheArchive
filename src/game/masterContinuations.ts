import { resumeV11RecoveryStory } from './chapter3'
import type { GameSave } from './types'
import { missionLimit } from './campaignRecovery'
import { masterScene05Action } from './masterScene05'
import { masterScene06Action } from './masterScene06'
import { masterScene07Action } from './masterScene07'
import { masterScene08Action } from './masterScene08'
import { masterScene09Action } from './masterScene09'
import { advanceChapter2Finale } from './chapter2Finale'
import { advanceChapter2Recovery } from './chapter2Recovery'
import { advanceChapter2Discussion } from './chapter2Discussion'
import { advanceChapter2Warning } from './chapter2Warning'
import { inventoryCode } from '../content/masterScene10'
import { masterScene10Action } from './masterScene10'

/** Initialise the next authored scene only once its own saved prerequisites hold.
 * Initialisation never navigates, answers calls, sends player text or opens evidence. */
export function advanceMasterContinuations(save:GameSave, now=Date.now()):GameSave {
 if(!save.prologue?.scene01?.masterScene01)return save
 let next=import.meta.env.MODE==='public-soft-launch'?save:resumeV11RecoveryStory(save,now)
 if(next.masterScene04?.revision==='v10'&&next.traceCampaign&&next.traceCampaign.flow!=='v11'){
   const completed=missionLimit(next)
   if(completed>next.traceCampaign.completed)next={...next,traceCampaign:{...next.traceCampaign,completed}}
 }
 if(!next.masterScene06&&!next.masterScene07&&!next.masterScene08&&!next.masterScene09&&!next.masterScene10&&(next.masterScene04?.revision==='v13'||next.traceCampaign?.flow!=='v11'||next.deliveredEvents.includes('TA-V11-RECOVERY-001')))next=masterScene05Action(next,{type:'start'},now)
 if(next.traceCampaign&&next.masterScene05&&!next.masterScene05.pending)next=masterScene05Action(next,{type:'tick'},now)
 if(!next.masterScene07&&!next.masterScene08&&!next.masterScene09&&!next.masterScene10)next=masterScene06Action(next,{type:'start'},now)
 if(next.traceCampaign&&next.masterScene06&&!next.masterScene06.pending){
   const six=next.masterScene06
   if(six.campaignV9)next=masterScene06Action(next,{type:'tick'},now)
   else if(six.scriptVersion==='v8'&&!six.complete&&!six.activeTopic){
     const topic=(['maya','sophie','lucas','june'] as const).find(item=>!six.completedTopics?.includes(item))
     if(topic)next=masterScene06Action(next,{type:'topic',topic},now)
     else if(six.missingHourAvailable)next=masterScene06Action(next,{type:'inspect-gap'},now)
   }
 }
 if(!next.masterScene08&&!next.masterScene09&&!next.masterScene10)next=masterScene07Action(next,{type:'start'},now)
 if(next.traceCampaign&&next.masterScene07?.chat?.stage==='attachment')next=masterScene07Action(next,{type:'open'},now)
 if(!next.masterScene09&&!next.masterScene10)next=masterScene08Action(next,{type:'start'},now)
 const exportNote='TA-S08-V9-EXPORT-NOTE'
 const unknown=next.masterScene04
 if(next.traceCampaign&&next.masterScene08&&unknown&&!next.deliveredEvents.includes(exportNote)){
   const text="My copy has some contact records, too. A star next to a number doesn't tell us who put it there."
   next={...next,masterScene04:{...unknown,messages:[...unknown.messages,{id:exportNote,text,sender:'unknown',at:now}]},
     deliveredEvents:[...next.deliveredEvents,exportNote],notifications:[...next.notifications,{id:exportNote,text,read:false}]}
 }
 if(next.traceCampaign&&!next.masterScene08?.narrativeV13&&next.masterScene08?.received&&!next.masterScene08.opened&&!next.masterScene08.pending?.length)
   next=masterScene08Action(next,{type:'open'},now)
 if(!next.masterScene10)next=masterScene09Action(next,{type:'start'},now)
 next=masterScene10Action(next,{type:'start'},now)
 if(!next.deliveredEvents.includes('TA-V13-CAMPAIGN')&&next.traceCampaign&&next.masterScene10?.phase==='inventory'&&next.masterScene10.investigationRevision==='public-index')
   next=masterScene10Action(masterScene10Action(next,{type:'query',value:inventoryCode},now),{type:'search'},now)
 if(!next.deliveredEvents.includes('TA-V13-CAMPAIGN')&&next.traceCampaign&&next.masterScene10?.phase==='return')
   next=masterScene10Action(next,{type:'home'},now)
 if(import.meta.env.MODE==='public-soft-launch' && !(Number(import.meta.env.VITE_RUNTIME_EPISODE)>=2))return next
 next = advanceChapter2Warning(next, now)
 return advanceChapter2Finale(advanceChapter2Recovery(advanceChapter2Discussion(next, now), now), now)
}
