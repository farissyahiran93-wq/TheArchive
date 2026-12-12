import { cipherV13Timeline, cipherV13Notes } from '../content/cipherV13'
import { captureFollowup } from '../content/mayaConversationV3'
import { queueMayaLines } from './mayaConversationV3'
import type { GameSave } from './types'

/** Preserve completed legacy conversations and resume only checkpoints whose
 * next V13 narrative action is unambiguous. Do not award V13 receipts for old work. */
function migrateCompletedEpisodeOne(save: GameSave): GameSave {
 const six=save.masterScene06, seven=save.masterScene07, eight=save.masterScene08, nine=save.masterScene09, ten=save.masterScene10
 if(!six?.complete || !six.recovered || !six.saved || !save.masterScene05?.complete || !save.masterScene05.recovered || save.masterScene05.packageStatus!=='installed' || save.masterScene04?.revision!=='v10' || !['TA-S06-COMPLETE','TA-S06-SOPHIE-EXPORT'].every(id=>save.deliveredEvents.includes(id)))return save
 if(seven && seven.phase!=='complete' && seven.conversationRevision!=='conversation-v3')return save
 if((eight||nine||ten) && (seven?.phase!=='complete'||!save.deliveredEvents.includes('TA-S07-SCENE08-UNLOCKED')))return save
 if(eight && eight.conversationRevision!=='conversation-v3')return save
 if(nine && (!eight?.complete||!save.deliveredEvents.includes('TA-S08-SCENE09-UNLOCKED')||nine.conversationRevision!=='conversation-v3'))return save
 // The direct listing is a new Maya delivery, never a fabricated prior result.
 if(nine && !nine.complete && nine.beat>=5)return save
 if(ten && (ten.phase==='inventory'||ten.phase==='return') && (ten.investigationRevision!=='public-index'||!!ten.lines.length||ten.media?.clip!==0||ten.media.stage!=='ready'))return save
 if(nine?.complete&&!save.deliveredEvents.includes('TA-S09-SCENE10-UNLOCKED'))return save
 if(ten && (!nine?.complete || !save.deliveredEvents.includes('TA-S09-SCENE10-UNLOCKED')))return save
 if(ten?.phase==='complete'&&!save.deliveredEvents.includes('TA-CH01-COMPLETE'))return save
 let migratedEight=eight
 if(eight && !eight.complete){
  const stalled=eight.beat===3&&eight.received&&!eight.opened&&!eight.pending?.length&&!save.deliveredEvents.includes('TA-S08V3-OPEN-1')&&!eight.messages.some(line=>line.id==='TA-S08V3-OPEN-1')
  const base=Math.max(0,...eight.messages.map(line=>line.at))
  migratedEight={...eight,narrativeV13:true,...(stalled?{pending:queueMayaLines('TA-S08V3-OPEN',captureFollowup,base+1)}:{})}
 }
 const bridgeNeeded=!!nine?.complete&&(!ten||ten.phase==='inventory'||ten.phase==='return')&&!save.deliveredEvents.includes('TA-V13-S09-PUBLIC-INDEX')
 if(bridgeNeeded&&(nine?.pending?.length||nine?.messages.some(line=>line.id==='TA-V13-S09-PUBLIC-INDEX')))return save
 const dueAt=Math.max(0,...(nine?.messages.map(line=>line.at)??[]))+1
 const migratedNine=bridgeNeeded&&nine?{...nine,v13IndexBridge:true as const,pending:[{id:'TA-V13-S09-PUBLIC-INDEX',text:'I found a public inventory listing for GH-DSC-03-A. It matches the reference on the card, but it does not show what is inside.',dueAt}]}:nine
 return {...save,deliveredEvents:[...save.deliveredEvents,'TA-V13-CAMPAIGN'],...(migratedEight?{masterScene08:migratedEight}:{}),...(migratedNine?{masterScene09:migratedNine}:{})}

}

/** Migrate only states whose continuation can be inferred without awarding
 * evidence or declaring an unfinished conversation complete. Historical scene
 * metadata, including drafts and pending lines, is retained separately; the
 * original transcript stays in the live scene and is not copied twice. */
export function migrateV13BeforeCipher(save: GameSave): GameSave {
 if (save.deliveredEvents.some(id=>id.startsWith('TA-V13-')) || !save.prologue?.scene01?.masterScene01 || save.chapter1Edition !== 'ch01-v2-10') return save
 if (save.chapter2Access || save.chapter2Warning || save.chapter2Discussion || save.chapter2Recovery || save.chapter2Finale || save.chapter3 || save.chapter4 || save.chapter5 || save.e01 || save.chapter1 || save.v13MigrationHistory) return save
 const four=save.masterScene04, five=save.masterScene05, six=save.masterScene06
 if(six?.complete || save.masterScene07 || save.masterScene08 || save.masterScene09 || save.masterScene10)return migrateCompletedEpisodeOne(save)
 if (!four) {
  if (five || six || save.deliveredEvents.some(id => /^TA-(?:S0[4-9]|S10|CH0[2-5]|CAMPAIGN-COMPLETE)/.test(id))) return save
  return { ...save, deliveredEvents: [...save.deliveredEvents, 'TA-V13-CAMPAIGN'] }
 }
 // Completed conversations remain complete only when their original receipts exist.
 // Saved conclusions and later scenes require a separate adapter.
 if (four.revision!=='v10' || four.complete && !save.deliveredEvents.includes('TA-S04-SCENE05-UNLOCKED') || !four.complete && (!!five || save.deliveredEvents.includes('TA-S04-COMPLETE')) || save.deliveredEvents.some(id=>/^TA-(?:S07|S08|S09|S10|CH0[2-5]|CAMPAIGN-COMPLETE)/.test(id))) return save
 if (six && (!five?.complete || !save.deliveredEvents.includes('TA-S05-SCENE06-UNLOCKED') || !six.campaignV9 || six.complete || six.saved || save.deliveredEvents.includes('TA-S06-COMPLETE') || save.evidence['TA-FN-MISSING-HOUR'])) return save
 if (five && !five.complete && (save.traceCampaign?.completed??0)>0 && !five.recovered) return save
 if (five?.complete && (!five.campaignV9 || !save.deliveredEvents.includes('TA-S05-COMPLETE') || !save.deliveredEvents.includes('TA-S05-SCENE06-UNLOCKED'))) return save
 if (!five && ((save.traceCampaign?.completed??0)>0 || save.deliveredEvents.includes('TA-V11-RECOVERY-001'))) return save
 if (five && !five.complete && five.messages.some(line=>/June Ellis said the old records|Greyhaven records — ask June/i.test(line.text))) return save
 if (five && (five.conversationRevision==='v13' || !five.campaignV9 || !five.complete && (five.beat!==0 || five.read.length>0 || five.saved.length>0 || (five.discussion?.messages.length??0)>0) || save.deliveredEvents.includes('TA-V13-S05-NOTES-DELIVERED'))) return save
 const {messages:fourMessages,...scene04}=four
 const at=Math.max(0,...fourMessages.map(line=>line.at),four.pending?.dueAt??0,...(five?.messages.map(line=>line.at)??[]),five?.pending?.dueAt??0,...(six?.messages.map(line=>line.at)??[]),six?.pending?.dueAt??0)
 const migratedFour = {version:1 as const,revision:'v13' as const,opened:four.opened,beat:four.complete?1:0,messages:fourMessages,status:four.complete?'accepted' as const:'conversation' as const,inspected:four.inspected,complete:four.complete,preview:false,
   ...(four.traceInstalled?{traceInstalled:true}:{}),
   ...(!four.complete?{pending:{id:'TA-V13-MIGRATED-S04-INTRO',text:'Before we continue, there is something I need to tell you about Daniel.',dueAt:at+1}}:{})}
 const events=[...save.deliveredEvents,'TA-V13-CAMPAIGN']
 if(!five)return {...save,deliveredEvents:events,masterScene04:migratedFour,v13MigrationHistory:{scene04}}
 const {messages:fiveMessages,...scene05}=five
 const migratedFive = {
  version:1 as const,conversationRevision:'v13' as const,beat:five.complete?1:0,messages:fiveMessages,
  ...(!five.complete?{pending:{id:'TA-V13-S05-NOTES-DELIVERED',text:"Daniel's Notes",dueAt:at+1,remaining:[...cipherV13Notes.opening]}}:{}),
  packageStatus:'conversation' as const,inspected:false,risksRead:false,opened:false,selected:false,recovered:false,read:[],saved:[],complete:five.complete,
 }
 if(!six)return {...save,deliveredEvents:events,masterScene04:migratedFour,v13MigrationHistory:{scene04,scene05},masterScene05:migratedFive}
 const {messages:sixMessages,...scene06}=six
 return {...save,deliveredEvents:events,masterScene04:migratedFour,v13MigrationHistory:{scene04,scene05,scene06},masterScene05:migratedFive,masterScene06:{
  version:1,conversationRevision:'v13',revision:'investigation',beat:0,messages:sixMessages,
  pending:{id:'TA-V13-S06-TIMELINE-DELIVERED',text:'Activity Timeline',dueAt:at+1,remaining:[...cipherV13Timeline.opening]},
  recovered:false,inspected:[],order:[],uncertainty:false,syncAcknowledged:false,gapAcknowledged:false,saved:false,reportReviewed:false,reportSent:false,complete:false,
 }}
}
