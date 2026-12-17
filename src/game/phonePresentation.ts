import { cipherAvatar } from './cipherIdentity'
import { campaignContactName, chapter4CallLine } from './chapter3'
import { actNotices } from './chapter2Finale'
import { groupTitle } from './groupTitle'
import { traceBridgeV3, visibleUnknownMessages } from './traceBridge'
import { canOpenScene6Register } from './investigationAccess'
import { visibleSource, sourceState } from './sourceInvestigation'
import type { GameSave } from './types'

export type PhoneNotice = { id: string; title: string; text: string; thread: 'unknown' | 'sophie' | 'group' | 'maya' | 'ana' | 'noah' | 'lucas' | 'eli' | 'nora' | 'archive' | 'mail' | 'alerts' | 'eli-lucas' | 'maya-lucas' | 'hayes' | 'unknown-number' | 'daniel'; avatar?: string }
const names: Record<string, string> = { sophie: 'Sophie Mercer', maya: 'Maya Chen', lucas: 'Lucas Grey', eli: 'Eli Ward', nora: 'Nora Vance', relay: 'Relay' }
/** Presentation of delivered events only; never advances story or grants knowledge. */
export function phoneNotices(save: GameSave): PhoneNotice[] {
  const scene = save.prologue?.scene01
  if (scene) {
    const incoming: PhoneNotice[] = scene.messages.filter(line => line.sender === 'sophie' && line.id !== 'TA-S07-CALL-HISTORY').map(line => ({ id: line.id, title: scene.introduced ? 'Sophie' : 'Unknown number', text: line.text, thread: 'sophie', avatar: scene.introduced ? 'sophie' : 'unknown' }))
    for(const who of ['maya','eli','noah','lucas','ana'] as const)for(const line of scene.privateV8?.sessions[who]?.messages??[]){
      if(line.sender===who)incoming.push({id:line.id,title:names[who]??(who==='ana'?'Ana Pierce':'Noah Reed'),text:line.photo?'Photo':line.text,thread:who,avatar:who})
    }
    const joined=scene.groupMessages.find(line=>line.id==='TA-S02-PLAYER-JOINED')
    if(scene.openingV8&&joined)incoming.push({id:joined.id,title:groupTitle(save),text:joined.text,thread:'group',avatar:'sophie'})
    for(const line of save.masterScene07?.privacy?.messages??[])if(line.sender==='sophie')incoming.push({id:line.id,title:'Sophie',text:line.text,thread:'sophie',avatar:'sophie'})
    for(const line of save.masterScene08?.conversationRevision?save.masterScene08.messages:[])if(line.sender==='maya')incoming.push({id:line.id,title:'Maya',text:line.photo?'Photo':line.attachment==='capture'?'Capture':line.text,thread:'maya',avatar:'maya'})
    for(const line of save.lucasPhoto?.revision==='conversation-v3'?save.lucasPhoto.messages:[])if(line.sender==='lucas')incoming.push({id:line.id,title:'Lucas',text:line.photo?'Photo':line.text,thread:'lucas',avatar:'lucas'})
    for(const line of save.masterScene09?.messages??[])if(line.sender==='maya')incoming.push({id:line.id,title:'Maya',text:line.photo?'Photo':line.text,thread:'maya',avatar:'maya'})
    for(const line of save.masterScene09?.disclosure?.messages??[])if(line.sender==='unknown')incoming.push({id:line.id,title:'Unknown',text:line.text,thread:'unknown',avatar:'unknown'})
    for(const line of save.masterScene04?.messages??[])if(line.sender==='unknown'&&(!scene.privateV8||line.id!=='TA-S04-OPEN-2'))incoming.push({id:line.id,title:scene.privateV8&&line.id==='TA-S04-FIRST'?'Unknown Number':'Unknown',text:scene.privateV8&&line.id==='TA-S04-FIRST'?'1 new message':line.text,thread:'unknown',avatar:'unknown'})
    if(save.traceCampaign)for(const line of [...(save.masterScene05?.messages??[]),...(save.masterScene06?.messages??[])])
      if(line.sender==='unknown')incoming.push({id:line.id,title:'Unknown',text:line.text,thread:'unknown',avatar:'unknown'})
    for(const line of visibleUnknownMessages(save))if(line.sender==='unknown')incoming.push({id:line.id,title:scene.scriptRevision?'Unknown Number':'Unknown Sender',text:line.id==='CH1-ARCHIVE-FIRST'&&traceBridgeV3(save)?'New message':line.text,thread:'unknown',avatar:'unknown'})
    for(const line of save.messages)if(line.id.startsWith('CH1-')&&line.sender!=='player'&&['nora','eli','maya','lucas'].includes(line.sender))incoming.push({id:line.id,title:names[line.sender],text:line.text,thread:line.sender as PhoneNotice['thread'],avatar:line.sender})
    if(import.meta.env.MODE!=='public-soft-launch'||Number(import.meta.env.VITE_RUNTIME_EPISODE)>=2){
    for (const line of save.messages) if (line.sender === 'lucas' && line.id === 'TA-S13-OPEN-1') {
      incoming.push({ id: line.id, title: 'Lucas', text: line.text, thread: 'lucas', avatar: 'lucas' })
    }
    const recoveryLead = save.chapter2Recovery?.lines.find(line => line.id === 'TA-S14-LINE-1')
    if (recoveryLead) incoming.push({ id: recoveryLead.id, title: 'Unknown', text: recoveryLead.text, thread: 'unknown', avatar: 'unknown' })
    if(save.notifications.some(item=>item.id==='TA-S20-TRACE-REFERENCE'&&!item.read)) incoming.push({
      id:'TA-S20-TRACE-REFERENCE',title:'TRACE',text:'Additional source reference detected',thread:'archive',avatar:'unknown',
    })
    for(const line of [...(save.chapter3?.lines??[]),...(save.chapter4?.lines??[]),...(save.chapter5?.lines??[])])
      if(line.sender!=='player'&&!chapter4CallLine(line))incoming.push({
        id:line.id,title:campaignContactName(save,line.thread),text:line.text,thread:line.thread,
        avatar:line.thread==='unknown-number'||line.thread==='hayes'?undefined:line.sender,
      })
    for(const notice of save.notifications)if(/^TA-S(23|28|35|39|45|48)-RECOVERY$/.test(notice.id))
      incoming.push({id:notice.id,title:'TRACE',text:notice.text,thread:'archive'})
    for (const line of actNotices(save)) incoming.push({
      id: line.id, title: line.contact[0].toUpperCase() + line.contact.slice(1), text: line.text, thread: line.contact, avatar: line.contact,
    })
    }
    incoming.push(...scene.groupMessages.filter(line => line.sender !== 'system' && line.sender !== 'player' && (!line.id.startsWith('TA-S12-') || line.id === 'TA-S12-OPEN-1') && (!line.id.startsWith('TA-S20-') || line.id === 'TA-S20-group-NPC-1')).map(line => ({ id: line.id, title: groupTitle(save), text: `${line.sender[0].toUpperCase() + line.sender.slice(1)}: ${line.text}`, thread: 'group' as const, avatar: line.sender })))
    if (scene.invitation === 'ready' || scene.invitation === 'declined') incoming.push({ id: scene.invitation === 'ready' ? 'OPEN-S01-INVITATION' : 'OPEN-S01-DECLINED', title: 'Sophie', text: `Group invitation · ${groupTitle(save)}`, thread: 'sophie', avatar: 'sophie' })
    for (const line of save.chapter2Access?.messages ?? []) if (line.sender === 'unknown') incoming.push({ id: line.id, title: 'Unknown', text: line.text, thread: 'unknown', avatar: 'unknown' })
    for (const line of save.chapter2Access?.groupMessages ?? []) if(!['system','player'].includes(line.sender)) incoming.push({ id: line.id, title: 'FIND DANIEL', text: `${names[line.sender] ?? line.sender}: ${line.text}`, thread: 'group', avatar: line.sender })
    for (const n of save.notifications) if ((n.id!=='CH1-S06-LEAD'||canOpenScene6Register(save))&&['CH1-S06-LEAD','CH1-S07-LEAD','CH1-S07V2-SOPHIE-OPEN','CH1-S08V2-CONTACT','CH1-S09V2-MAYA-OPEN','scene04_archive_index_available','C2-INTEGRATION','C2-MIRROR-HINT','C2S11_AVAILABLE','C2S13_RECOVERY_READY'].includes(n.id)) incoming.push({ id: n.id, title: n.id === 'CH1-S07V2-SOPHIE-OPEN'?'Sophie':n.id==='CH1-S08V2-CONTACT'?(save.chapter1?.lastCheckInV2?.route==='maya'?'Maya':'Lucas'):n.id==='CH1-S09V2-MAYA-OPEN'?'Maya':n.id === 'C2-INTEGRATION' ? 'Messages' : 'TRACE', text: n.text, thread: n.id === 'C2-INTEGRATION' ? 'alerts' : 'archive', avatar: n.id==='CH1-S07V2-SOPHIE-OPEN'?'sophie':n.id==='CH1-S08V2-CONTACT'?(save.chapter1?.lastCheckInV2?.route==='maya'?'maya':'lucas'):n.id==='CH1-S09V2-MAYA-OPEN'?'maya':'unknown' })
    for(const who of ['maya','eli','sophie','lucas','nora'] as const)for(const line of save.chapter2Access?.story?.privateMessages[who]??[])if(line.sender===who)incoming.push({id:line.id,title:names[who],text:line.text,thread:who,avatar:who})
    for(const id of ['eli-lucas','maya-lucas'] as const){const notice=save.notifications.find(n=>n.id===(id==='eli-lucas'?'C2-SPY-ELI-UNLOCK':'C2-SPY-MAYA-UNLOCK'));if(notice)incoming.push({id:notice.id,title:'SPY · READ ONLY',text:notice.text,thread:id,avatar:'unknown'})}
    if(save.chapter1?.correctionsDesk?.replyDelivered)incoming.push({id:'EV-S06-DESK-REPLY-001',title:'Greyhaven Bulletin — Corrections Desk',text:'Re: your article question',thread:save.chapter1.correctionsDesk.flowRevision==='2026-10-31'?'mail':'archive',avatar:'unknown'})
    for(const [p,title] of [[save.chapter1?.byline,'Greyhaven Bulletin — Reporter Inbox'],[save.chapter1?.issuer,'Greyhaven Civic Services — Routing Inbox'],[save.chapter1?.transferRegister,'Greyhaven Records Centre'],[save.chapter1?.inventorySheet,'Records Centre']] as const)if(p?.reply)incoming.push({id:p.reply.id,title,text:p.reply.id==='EV-S10-CATALOGUE-DESK-REPLY-001'?'Catalogue enquiry reply':title.includes('Bulletin')?'Reply to your article question':title.includes('Records Centre')?'Reply to your series question':'Your locating question',thread:'archive',avatar:'unknown'})
    const active = save.deliveredEvents.includes('TA-V13-CAMPAIGN')
      ? incoming.filter(notice=>notice.title!=='TRACE'&&notice.thread!=='archive'&&!notice.id.startsWith('C2-SPY-'))
      : incoming
    return active.map(notice=>notice.thread==='unknown'&&(save.masterScene04||save.chapter3)?{...notice,title:campaignContactName(save,'unknown'),avatar:cipherAvatar(save)}:notice.thread==='unknown-number'?{...notice,avatar:'unknown-number'}:notice)
  }
  const identified = save.deliveredEvents.some(id => id.startsWith('OPEN-V4-FIRST-ANSWER-')) || save.prologue?.restored || !!save.prologue && save.prologue.dialogueVersion !== 4
  const notices: PhoneNotice[] = []
  for (const line of save.prologue?.messages ?? []) if (line.sender !== 'player' && line.id !== 'OPEN-V4-FIRST-PAGE') notices.push({ id: line.id, title: identified ? names.sophie : 'Unknown number', text: line.text, thread: 'sophie', avatar: identified ? 'sophie' : 'unknown' })
  for (const line of save.prologue?.social?.messages ?? []) if (line.sender !== 'player' && line.sender !== 'system') notices.push({ id: line.id, title: 'FIND DANIEL', text: `${names[line.sender] ?? line.sender}: ${line.text}`, thread: 'group', avatar: line.sender })
  for (const line of save.messages) if (['maya','sophie','lucas','eli','nora'].includes(line.sender)) notices.push({ id: line.id, title: names[line.sender], text: line.text, thread: line.sender as PhoneNotice['thread'], avatar: line.sender })
  for (const line of save.prologue?.recoverySequence?.messages ?? []) if (line.sender === 'relay') notices.push({ id: line.id, title: 'MIRROR', text: line.text, thread: 'archive', avatar: 'unknown' })
  for (const item of save.notifications) if (item.id === 'OPEN-GROUP-ADD' || item.id === 'OPEN-V4-PENDING-RECOVERY') notices.push({ id: item.id, title: item.id === 'OPEN-GROUP-ADD' ? 'FIND DANIEL' : 'Connection request', text: item.text, thread: item.id === 'OPEN-GROUP-ADD' ? 'group' : 'alerts', avatar: item.id === 'OPEN-GROUP-ADD' ? 'sophie' : 'unknown' })
  return [...new Map(notices.map(item => [item.id, item])).values()]
}

/** Mark only delivered notices belonging to the conversation currently being viewed. */
export function markPhoneThreadRead(save: GameSave, thread: PhoneNotice['thread']): GameSave {
  const ids = new Set(phoneNotices(save).filter(notice => notice.thread === thread).map(notice => notice.id))
  if (!save.notifications.some(notice => ids.has(notice.id) && !notice.read)) return save
  return { ...save, notifications: save.notifications.map(notice => ids.has(notice.id) && !notice.read ? { ...notice, read: true } : notice) }
}

export function openingPresence(save: GameSave, person: string): 'online' | 'offline' {
  if (person === 'sophie' && save.chapter2Warning) return save.deliveredEvents.includes('TA-S11-COMPLETE') ? 'offline' : 'online'
  const presence=save.chapter2Access?.story?.presence
  if(presence && Object.hasOwn(presence,person))return presence[person as 'maya']?'online':'offline'
  if(person==='sophie'&&!save.chapter2Access&&save.pendingEvents.some(e=>['CH1-SENDER-SOPHIE','CH1-ELI-INTRO','CH1-S04-LEAD','CH1-S04-FOLLOWUP'].includes(e.id)))return 'online'
  const opening = save.prologue
  if (!opening) return 'offline'
  if (opening.scene01) {
    if (save.chapter2Access?.groupMessages.some(m => m.sender === person)) return 'online'
    const source=visibleSource(save),current=source?sourceState(save,source):undefined
    if(current&&person==='sophie')return current.reading==='sophie'||current.reading==='group'&&opening.scene01.groupMembers?.sophie===true?'online':'offline'
    if((save.chapter1?.correctionsDesk?.reading==='sophie'||save.chapter1?.correctionsDesk?.reading==='group') && (person==='sophie'||person==='maya'&&save.chapter1.correctionsDesk.reading==='group')) return opening.scene01.groupMembers?.[person as 'sophie']!==false?'online':'offline'
    if(save.chapter1?.versionHistory?.reading && save.chapter1.versionHistory.reading!=='unknown' && (person==='sophie'||person==='maya'&&save.chapter1.versionHistory.reading==='group')) return opening.scene01.groupMembers?.[person as 'sophie']!==false?'online':'offline'
    if (person === 'sophie' && !!save.chapter1?.publicStory?.reading && !save.chapter1.publicStory.complete && !['OPEN-S04-ARCHIVE-GATE','OPEN-S04-FOLLOWUP-WAIT','OPEN-S04-C10','OPEN-S04-C11','OPEN-S04-INDEX-ACK','OPEN-S04-RETURN-DEVICE'].includes(opening.scene01.nodeId)) return 'online'
    if (person === 'sophie' && save.masterScene07?.chat && save.masterScene07.phase !== 'complete') return 'online'
    if (person === 'sophie' && save.deliveredEvents.includes('TA-S06-SOPHIE-EXPORT') && (!save.masterScene07 || ['ringing','missed','playing','waiting'].includes(save.masterScene07.phase))) return 'online'
    if (person === 'sophie' && opening.scene01.privateScene03?.complete) return 'offline'
    if (person === 'sophie' && opening.scene01.privateHandoff?.deliveredAt !== undefined) return 'online'
    if (opening.scene01.groupScript && ['sophie','maya','lucas','noah','ana','eli'].includes(person)) return opening.scene01.groupPresence?.[person as 'sophie'] ? 'online' : 'offline'
    return person === 'sophie' && (opening.scene01.queue.length || !['declined','ready','joined'].includes(opening.scene01.invitation) && !opening.scene01.complete) ? 'online' : 'offline'
  }
  if (opening.social?.queue?.some(line => line.sender === person)) return 'online'
  if (person === 'sophie') return opening.queue?.length || opening.privateBeat || opening.social?.phase === 'second' || opening.beat && opening.beat !== 'ready' || opening.v4Beat && ['first','name','address','question','invite'].includes(opening.v4Beat) ? 'online' : 'offline'
  return opening.stage === 'group' && !!opening.social?.members.includes(person as 'maya') && opening.social.phase !== 'departure' ? 'online' : 'offline'
}
