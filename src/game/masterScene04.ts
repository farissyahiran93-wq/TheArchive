import { cipherV13Introduction } from '../content/cipherV13'
import { cipherV10 } from '../content/cipherV10'
import { cipherAliasReceipt } from './cipherIdentity'
import { unknownV9 } from '../content/unknownV9'
import { scene04V8 } from '../content/scene04V8'
import { scene04V5 } from '../content/masterScene04V5'
import { cinematicBeats } from '../content/masterScene04Cinematic'
import { masterArchiveIdentifier, masterScene04Beats } from '../content/masterScene04'
import { traceFirstBeats, unknownSenderRevisedBeats, unknownSenderRevisedOpening } from '../content/masterTraceFirst'
import { npcDeliveryDelay } from './npcDelivery'
import { traceInstallDuration } from './traceInstallation'
import type { GameSave } from './types'

export interface MasterScene04 {
  version: 1; revision?:'trace-first'|'guarded-chat'|'cinematic'|'v5'|'v8'|'v9'|'v10'|'v13'; opened: boolean; beat: number; draft?: number; messages: { id:string; sender:'unknown'|'player'; text:string; at:number }[];
  status:'conversation'|'offered'|'deferred'|'declined'|'accepted'; inspected:boolean; complete:boolean; preview:boolean; traceInstalled?:boolean; traceInstallStartedAt?:number; pending?:{id:string;text:string;dueAt:number; remaining?:string[]; finalStatus?:'offered'|'deferred'|'declined'|'accepted'}
}
export type MasterScene04Action = {type:'restart-v5'} | {type:'start'|'open'|'read'|'close'|'send'|'tick'|'inspect'|'close-preview'|'begin-trace-install'|'setup-trace'|'accept'|'defer'|'decline'|'reconsider'} | {type:'draft';index:number}
const put=(s:GameSave,p:MasterScene04):GameSave=>({...s,masterScene04:p})
const event=(s:GameSave,id:string):GameSave=>s.deliveredEvents.includes(id)?s:{...s,deliveredEvents:[...s.deliveredEvents,id]}

export const usesScene04Install = (p?: MasterScene04) => p?.revision === 'cinematic' || p?.revision === 'v5' || p?.revision === 'v8' || p?.revision === 'v9' || p?.revision === 'v10'
export const usesScene04ToolPreview = (p?: MasterScene04) => p?.revision === 'trace-first' || p?.revision === 'guarded-chat' || usesScene04Install(p)

const cipherV11 = [...cipherV10.slice(0,9), {
  intro:['Start with the first data block.','Let me know when you have recovered it.'],
  choices:["All right. I’ll try.",'How does recovery work?',"Will this help us find Daniel?"],
  replies:[["I’ll be here when it’s ready."],["Match the data fragments to recover a block."],["It may give us something to follow. We won’t know until we recover it."]],
  common:["TRACE is ready. I’ll examine what comes through."],
}]
export function masterScene04Dialogue(revision: MasterScene04['revision'], flow?:'v11') {
  if (revision === 'v13') return [{choices:[...cipherV13Introduction.choices],replies:cipherV13Introduction.replies.map(r=>[...r])}]
  if (revision === 'v10') return flow==='v11'?cipherV11:cipherV10
  if (revision === 'v9') return unknownV9
  if (revision === 'v8') return scene04V8
  if (revision === 'v5') return scene04V5
  if (revision === 'cinematic') return cinematicBeats
  if (revision === 'guarded-chat') return unknownSenderRevisedBeats
  if (revision === 'trace-first') return traceFirstBeats
  return masterScene04Beats
}

export function masterScene04Action(s:GameSave,a:MasterScene04Action,now=Date.now()):GameSave {
  let p=s.masterScene04
  if(a.type==='start'||a.type==='restart-v5') {
    const scene=s.prologue?.scene01
    if(p||!scene?.masterScene01||!scene.privateScene03?.complete||!s.deliveredEvents.includes('TA-S03-SCENE04-UNLOCKED')&&!scene.privateScene03.nextEventReady)return s
    const id='TA-S04-FIRST'
    const v13=a.type==='start'&&s.deliveredEvents.includes('TA-V13-CAMPAIGN')
    const v8=a.type==='start'&&!!scene.privateV8
    const v9=!!s.traceCampaign&&v8
    const opening=v9?cipherV10[0].intro[0]:v8?scene04V8[0].intro[0]:"You're looking for Daniel Mercer."
    const v5=a.type==='restart-v5'||scene.masterScene02Revision===4
    const enquiry='TA-S04-SOPHIE-ELI-ENQUIRY'
    if(v5&&!v9&&!s.deliveredEvents.includes(enquiry)){
      s=event(s,enquiry)
      s={...s,knowledge:{...s.knowledge,characters:{...s.knowledge.characters,eli:[...new Set([...s.knowledge.characters.eli,enquiry])]}},
        messages:[...s.messages,{id:enquiry,sender:'sophie',recipient:'eli',text:'I contacted the owner of the starred number from that export. Can you check whether the entry is in the records you can access?',at:now,delivery:'delivered'}]}
    }
    if(v13){
      p={version:1,revision:'v13',opened:false,beat:0,messages:[{id,sender:'unknown',text:cipherV13Introduction.opening[0],at:now}],pending:{id:'TA-S04-V13-OPEN-2',text:cipherV13Introduction.opening[1],dueAt:now+1700},status:'conversation',inspected:false,complete:false,preview:false}
      return put({...event(s,id),notifications:[...s.notifications,{id,text:cipherV13Introduction.opening[0],read:false}]},p)
    }
    p={version:1,revision:v9?'v10':v8?'v8':v5?'v5':'cinematic',opened:false,beat:0,messages:[{id,sender:'unknown',text:opening,at:now}],pending:v9?{id:'TA-S04-OPEN-2',text:cipherV10[0].intro[1],dueAt:now+1700}:v8?undefined:{id:'TA-S04-OPEN-2',text:v5?'I think I found something you should see.':'I think I can help.',dueAt:now+2500},status:'conversation',inspected:false,complete:false,preview:false}
    s=event(s,id)
    s={...s,notifications:[...s.notifications,{id,text:opening,read:false}]}
    return put(s,p)
  }
  if(!p)return s
  const beats=masterScene04Dialogue(p.revision,s.traceCampaign?.flow)
  if(a.type==='tick'&&p.pending&&p.pending.dueAt<=now){
    const pending=p.pending
    const messages=p.messages.some(m=>m.id===pending.id)?p.messages:[...p.messages,{id:pending.id,sender:'unknown' as const,text:pending.text,at:now}]
    s=event(s,pending.id)
    if((p.revision==='v10'||p.revision==='v13')&&pending.text==='Call me Cipher.')s=event(s,cipherAliasReceipt)
    if (!((p.revision==='guarded-chat'||usesScene04Install(p))&&p.opened) && !s.notifications.some(n=>n.id===pending.id)) {
      s={...s,notifications:[...s.notifications,{id:pending.id,text:pending.text,read:false}]}
    }
    if(p.revision==='v13'){
      const [next,...remaining]=pending.remaining??[]
      if(next)return put(s,{...p,messages,pending:{id:pending.id+'-next',text:next,dueAt:now+npcDeliveryDelay('unknown',next),remaining}})
      if(p.beat===1){s=event(event(s,'TA-S04-COMPLETE'),'TA-S04-SCENE05-UNLOCKED');return put(s,{...p,messages,pending:undefined,status:'accepted',complete:true})}
      return put(s,{...p,messages,pending:undefined})
    }
    if(usesScene04Install(p)) {
      const [next,...remaining]=pending.remaining??[]
      if(next)return put(s,{...p,messages,pending:{id:`${pending.id}-next`,text:next,dueAt:now+(s.traceCampaign?.flow==='v11'?npcDeliveryDelay('unknown',next):Math.max(700,Math.min(3200,600+next.length*32)))+(p.revision==='v5'&&['Your number appears in one copy.',"It's called TRACE.",'Actually...'].includes(next)?950:0),remaining,finalStatus:pending.finalStatus}})
      const status=pending.finalStatus??'conversation'
      if(p.revision==='v10'&&pending.finalStatus){
        s=event(event(s,'TA-S04-COMPLETE'),'TA-S04-SCENE05-UNLOCKED')
        if(status==='accepted')s=event(s,'TA-S04-TRACE-INSTALLED')
        return put(s,{...p,messages,pending:undefined,status,complete:status==='accepted',traceInstalled:status==='accepted'})
      }
      if(status==='accepted'&&p.revision!=='v5'&&p.revision!=='v8'&&p.revision!=='v9')s=event(event(event(s,'TA-S04-TRACE-PROCEED'),'TA-S04-COMPLETE'),'TA-S04-SCENE05-UNLOCKED')
      if(p.revision==='v8'&&pending.finalStatus)s=event(s,'TA-S04-INTRO-COMPLETE')
      return put(s,{...p,pending:undefined,messages,status,complete:status==='accepted'})
    }
    return put(s,{...p,pending:undefined,messages,status:p.beat===beats.length?'offered':'conversation'})
  }
  if(a.type==='open'){
    const canUpgrade=p.revision==='trace-first'&&p.beat===0&&p.draft===undefined&&!p.pending&&p.messages.length===1&&p.messages[0].text===unknownSenderRevisedOpening
    return put({...s,notifications:s.notifications.map(n=>p!.messages.some(m=>m.id===n.id)?{...n,read:true}:n)}, {...p,...(canUpgrade?{revision:'guarded-chat' as const}:{}),opened:true,preview:false})
  }
  if(a.type==='read'){
    const ids=new Set([...(s.masterScene05?.messages??[]),...(s.masterScene06?.messages??[])].map(m=>m.id))
    if(!s.notifications.some(n=>ids.has(n.id)&&!n.read))return s
    return {...s,notifications:s.notifications.map(n=>ids.has(n.id)?{...n,read:true}:n)}
  }
  if(a.type==='close')return put(s,{...p,opened:false,preview:false})
  if(a.type==='draft'&&p.opened&&!p.pending&&p.status==='conversation'&&p.beat<beats.length&&Number.isInteger(a.index)&&a.index>=0&&a.index<3)return put(s,{...p,draft:a.index})
  if(a.type==='send'&&p.opened&&!p.pending&&p.status==='conversation'&&p.draft!==undefined&&p.beat<beats.length){
    const beat=beats[p.beat], n=String(p.beat+1).padStart(2,'0'), choice=p.draft, prefix=p.revision==='v13'&&s.v13MigrationHistory?.scene04?'TA-V13-MIGRATED-S04':`TA-S04-C${n}`, outgoing=`${prefix}-PLAYER-${choice}`,incoming=`${prefix}-UNKNOWN-${choice}`
    if(s.deliveredEvents.includes(outgoing))return s
    const messages=[...p.messages,{id:outgoing,sender:'player' as const,text:beat.choices[choice],at:now}]
    s=event(s,outgoing)
    if(!s.traceCampaign&&(p.revision==='v5'||p.revision==='v8'))s={...s,knowledge:{...s.knowledge,characters:{...s.knowledge.characters,eli:[...new Set([...s.knowledge.characters.eli,outgoing])]}}}
    s={...s,choices:{...s.choices,[p.revision==='v13'&&s.v13MigrationHistory?.scene04?'TA-V13-MIGRATED-S04-C01':`TA-S04-C${n}`]:String(choice)}}
    if(p.revision==='v13'){
      const closing=s.v13MigrationHistory?.scene04?cipherV13Introduction.closing.filter(line=>!p.messages.some(message=>message.sender==='unknown'&&message.text===line)):cipherV13Introduction.closing
      const [text,...remaining]=[...cipherV13Introduction.replies[choice],...closing]
      return put(s,{...p,beat:1,draft:undefined,messages,pending:{id:incoming,text,dueAt:now+npcDeliveryDelay('unknown',text),remaining}})
    }
    if(usesScene04Install(p)){
      const item=(p.revision==='v10'?(s.traceCampaign?.flow==='v11'?cipherV11:cipherV10):p.revision==='v9'?unknownV9:p.revision==='v8'?scene04V8:p.revision==='v5'?scene04V5:cinematicBeats)[p.beat]
      const sequence=p.revision==='v10'?[...item.replies[choice],...item.common,...((s.traceCampaign?.flow==='v11'?cipherV11:cipherV10)[p.beat+1]?.intro??[])]:p.revision==='v9'?[...item.replies[choice],...item.common,...(unknownV9[p.beat+1]?.intro??[])]:p.revision==='v8'
        ? [item.replies[choice].join(' '),item.common.join(' '),scene04V8[p.beat+1]?.intro.join(' ')].filter((line):line is string=>!!line)
        : [...item.replies[choice],...item.common]
      const ending=choice===0?['One more thing.','If you find something that looks out of place...','Don’t ignore it just because the rest seems normal.','That’s what I did at first.']:[]
      const all=[...sequence,...(p.beat===9&&p.revision!=='v5'&&p.revision!=='v8'&&p.revision!=='v9'&&p.revision!=='v10'?ending:[])]
      const [text,...remaining]=all
      const finalStatus=p.beat===beats.length-1?(s.traceCampaign?.flow==='v11'?'accepted':choice===0?'accepted':choice===1?'deferred':'declined'):undefined
      return put(s,{...p,beat:p.beat+1,draft:undefined,messages,pending:{id:incoming,text,dueAt:now+(s.traceCampaign?.flow==='v11'?npcDeliveryDelay('unknown',text):Math.max(700,Math.min(3200,600+text.length*32))),remaining,finalStatus}})
    }
    const text=beat.replies[choice] as string
    const delay=usesScene04ToolPreview(p)?Math.min(7000,npcDeliveryDelay('eli',text,p.beat)):900
    return put(s,{...p,beat:p.beat+1,draft:undefined,messages,pending:{id:incoming,text,dueAt:now+delay}})
  }
  if(a.type==='inspect'&&p.opened&&(p.status!=='conversation'||usesScene04Install(p)&&p.beat===9&&!p.pending))return put(event(s,'TA-S04-METADATA-INSPECTED'),{...p,inspected:true,preview:true})
  if(a.type==='close-preview')return put(s,{...p,preview:false})
  if(a.type==='begin-trace-install'&&p.opened&&usesScene04Install(p)&&p.complete&&!p.traceInstalled&&p.traceInstallStartedAt===undefined)return put(s,{...p,traceInstallStartedAt:now})
  if(a.type==='setup-trace'&&p.opened&&usesScene04Install(p)&&p.complete&&!p.traceInstalled&&((p.revision!=='v5'&&p.revision!=='v8'&&p.revision!=='v9'&&p.traceInstallStartedAt===undefined)||(p.traceInstallStartedAt!==undefined&&now-p.traceInstallStartedAt>=traceInstallDuration)))return put(event(event(event(s,'TA-S04-TRACE-INSTALLED'),'TA-S04-COMPLETE'),'TA-S04-SCENE05-UNLOCKED'),{...p,traceInstalled:true,preview:false,traceInstallStartedAt:undefined})
  if((a.type==='defer'||a.type==='decline')&&p.opened&&['offered','deferred','declined'].includes(p.status))return put(s,{...p,status:a.type==='defer'?'deferred':'declined',preview:false})
  if(a.type==='reconsider'&&p.opened&&['deferred','declined'].includes(p.status)){
    if(usesScene04Install(p))return put(event(s,'TA-S04-RECONSIDER-PLAYER'),{...p,status:'conversation',messages:[...p.messages,{id:'TA-S04-RECONSIDER-PLAYER',sender:'player',text:"I've thought about it. Send me TRACE.",at:now}],pending:{id:'TA-S04-RECONSIDER-UNKNOWN',text:p.revision==='v10'?cipherV10[9].replies[0][0]:p.revision==='v9'?unknownV9[4].replies[0][0]:p.revision==='v8'?scene04V8[9].replies[0].join(' '):p.revision==='v5'?scene04V5[9].replies[0][0]:'Okay.',dueAt:now+800,remaining:p.revision==='v8'||p.revision==='v9'||p.revision==='v10'?[]:p.revision==='v5'?scene04V5[9].replies[0].slice(1):["I'll make it available.",'One more thing.','If you find something that looks out of place...','Don’t ignore it just because the rest seems normal.','That’s what I did at first.'],finalStatus:'accepted'}})
    return put(s,{...p,status:'offered'})
  }
  if(a.type==='accept'&&p.opened&&!p.complete&&(p.status==='offered'||p.status==='accepted')){
    s=event(s,usesScene04ToolPreview(p)?'TA-S04-TRACE-PROCEED':'TA-S04-ARCHIVE-ACCEPTED')
    s=event(event(s,'TA-S04-COMPLETE'),'TA-S04-SCENE05-UNLOCKED')
    if(!usesScene04ToolPreview(p))s={...s,evidence:{...s.evidence,'TA-S04-ARCHIVE':{id:'TA-S04-ARCHIVE',source:`${masterArchiveIdentifier} · encrypted; source claimed by Unknown; authenticity unverified`,collectedAt:now,verified:false}}}
    return put(s,{...p,status:'accepted',preview:false,complete:true})
  }
  return s
}

export function validateMasterScene04(value:unknown):void {
  if(value===undefined)return
  if(!value||typeof value!=='object')throw Error('Invalid Scene 4 progress')
  const p=value as MasterScene04
  const lastBeat=masterScene04Dialogue(p.revision).length
  if(p.traceInstallStartedAt!==undefined&&(!Number.isFinite(p.traceInstallStartedAt)||p.traceInstallStartedAt<0||!usesScene04Install(p)||!p.complete||p.traceInstalled))throw Error('Invalid TRACE installation')
  if(p.version!==1||p.revision!==undefined&&p.revision!=='v13'&&!usesScene04ToolPreview(p)||typeof p.opened!=='boolean'||!Number.isInteger(p.beat)||p.beat<0||p.beat>lastBeat||p.draft!==undefined&&(!Number.isInteger(p.draft)||p.draft<0||p.draft>2)||p.pending!==undefined&&(!p.pending||typeof p.pending.id!=='string'||typeof p.pending.text!=='string'||!Number.isFinite(p.pending.dueAt))||!['conversation','offered','deferred','declined','accepted'].includes(p.status)||typeof p.inspected!=='boolean'||typeof p.complete!=='boolean'||typeof p.preview!=='boolean'||p.traceInstalled!==undefined&&(typeof p.traceInstalled!=='boolean'||p.traceInstalled&&!p.complete)||!Array.isArray(p.messages)||p.messages.some(m=>!m||typeof m.id!=='string'||!['unknown','player'].includes(m.sender)||typeof m.text!=='string'||!Number.isFinite(m.at))||p.complete&&p.status!=='accepted'||p.status==='conversation'&&p.beat===lastBeat&&!p.pending||p.status!=='conversation'&&(p.pending!==undefined||p.beat!==lastBeat))throw Error('Invalid Scene 4 progress')
}

