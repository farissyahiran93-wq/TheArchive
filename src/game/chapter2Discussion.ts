import { groupDiscussion, lucasBackup } from './chapter2ContentRegistry'
import type { DiscussionLine } from '../content/chapter2Discussion'
import { groupTitle } from './groupTitle'
import { npcDeliveryDelay } from './npcDelivery'
import type { GameSave, GroupSpeaker } from './types'

interface PendingLine {
  id: string
  speaker: GroupSpeaker
  text: string
  dueAt: number
  warning?: boolean
}
interface Conversation {
  turn: number
  sent: number[]
  draft?: number
  queue: PendingLine[]
}
export interface Chapter2DiscussionState {
  group: Conversation
  lucas?: Conversation
}
export type DiscussionAction = { thread: 'group' | 'lucas' } & ({ type: 'draft'; option: number } | { type: 'send' } | { type: 'open-backup' } | { type: 'read' })
export const backupEvidenceId = 'TA-S13-BACKUP-REQUEST'
export const backupMessageId = 'TA-S13-BACKUP-ATTACHMENT'
const warningId = 'TA-S10-WARNING-CARD'

function schedule(save: GameSave, prefix: string, lines: DiscussionLine[], now: number, disclose = false): PendingLine[] {
  const members = save.prologue?.scene01?.groupMembers
  let dueAt = now
  return lines.flatMap(([speaker, text], index) => {
    if (prefix.startsWith('TA-S12-') && members?.[speaker] !== true) {
      const substitute = (['maya', 'ana', 'noah', 'eli', 'sophie'] as const).find(actor => members?.[actor] === true)
      if (!substitute) return []
      speaker = substitute
    }
    dueAt += npcDeliveryDelay(speaker, text, index)
    return [{ id: prefix === 'TA-S13-C01-REPLY' && text === 'Here.' ? backupMessageId : prefix + '-' + (index + 1), speaker, text, dueAt, ...(disclose && text.startsWith('The card said,') ? { warning: true } : {}) }]
  })
}

export function advanceChapter2Discussion(save: GameSave, now: number): GameSave {
  const opening = save.prologue?.scene01
  if (opening?.invitation !== 'joined' || !save.deliveredEvents.includes('TA-S11-COMPLETE')) return save
  const progress = save.chapter2Discussion
  if (!progress) {
    return { ...save, chapter2Discussion: { group: { turn: 0, sent: [], queue: schedule(save, 'TA-S12-OPEN', groupDiscussion.opening, now + 1800) } } }
  }
  if (save.deliveredEvents.includes('TA-S12-COMPLETE') && !progress.lucas) {
    return { ...save, chapter2Discussion: { ...progress, lucas: { turn: 0, sent: [], queue: schedule(save, 'TA-S13-OPEN', lucasBackup.opening, now + 2400) } } }
  }
  const thread = progress.lucas ? 'lucas' : 'group'
  const conversation = progress[thread]!
  const [next, ...rest] = conversation.queue
  if (!next || next.dueAt > now) return save
  const group = thread === 'group'
  const eventIds = [...save.deliveredEvents, next.id]
  if (!rest.length && conversation.turn === 10) eventIds.push(group ? 'TA-S12-COMPLETE' : 'TA-S13-COMPLETE')
  const line = { id: next.id, sender: next.speaker, text: next.text, at: now }
  const factIds = next.warning ? [warningId] : []
  const recipients = (Object.keys(opening.groupMembers ?? {}) as GroupSpeaker[]).filter(actor =>
    actor !== next.speaker && opening.groupMembers?.[actor] === true && String(actor) !== 'daniel')
  const receipts = group ? ['player' as const, ...recipients].map(recipient => ({ eventId: next.id, recipient, factIds })) : []
  const characters = { ...save.knowledge.characters }
  if (next.warning) for (const recipient of recipients) characters[recipient] = [...new Set([...(characters[recipient] ?? []), warningId])]
  return {
    ...save,
    ...(next.id===backupMessageId && save.deliveredEvents.includes('TA-V13-CAMPAIGN') ? {evidence:{...save.evidence,[backupEvidenceId]:save.evidence[backupEvidenceId]??{id:backupEvidenceId,source:'Lucas · private chat capture. Shows a backup request; creation, contents and transfer unverified.',collectedAt:now,verified:false}}} : {}),
    knowledge: next.warning ? { ...save.knowledge, characters } : save.knowledge,
    chapter2Discussion: {
      ...progress,
      [thread]: { ...conversation, queue: rest.map(item => ({ ...item, dueAt: item.dueAt + now - next.dueAt })) },
      ...(group && !rest.length && conversation.turn === 10 ? {
        lucas: { turn: 0, sent: [], queue: schedule(save, 'TA-S13-OPEN', lucasBackup.opening, now + 2400) },
      } : {}),
    },
    deliveredEvents: eventIds,
    notifications: [...save.notifications, { id: line.id, text: (group ? groupTitle(save) : 'Lucas') + ': ' + line.text, read: false }],
    messages: [...save.messages, { ...line, channel: 'messages', delivery: 'delivered' }],
    prologue: !group ? save.prologue : { ...save.prologue!, scene01: {
      ...opening, groupMessages: [...opening.groupMessages, line],
      groupReceipts: [...(opening.groupReceipts ?? []), ...receipts],
    } },
  }
}

export function discussionOptions(save: GameSave, thread: 'group' | 'lucas') {
  const state = save.chapter2Discussion?.[thread]
  if (!state || state.queue.length || (thread === 'lucas' && state.turn === 1 && !save.traceCampaign && !save.evidence[backupEvidenceId])) return []
  if (thread === 'group' && state.turn === 8 && save.prologue?.scene01?.groupMembers?.lucas !== true) {
    return [
      { text: 'Do you think he remembers anything useful?', replies: [['maya', 'I don’t know yet.']] as DiscussionLine[] },
      { text: 'Would he want to talk about it?', replies: [['maya', 'I’ll leave that for Lucas to answer.']] as DiscussionLine[] },
      { text: 'Give him time.', replies: [['maya', 'I’ll give him some space.']] as DiscussionLine[] },
    ]
  }
  return (thread === 'group' ? groupDiscussion : lucasBackup).turns[state.turn]?.options ?? []
}

export function chapter2DiscussionAction(save: GameSave, action: DiscussionAction, now = Date.now()): GameSave {
  const progress = save.chapter2Discussion
  const opening = save.prologue?.scene01
  const state = progress?.[action.thread]
  if (!progress || !opening || !state) return save
  if (action.type === 'read') {
    if (action.thread !== 'lucas' || !save.notifications.some(notice => !notice.read && notice.id.startsWith('TA-S13-'))) return save
    return { ...save, notifications: save.notifications.map(notice => notice.id.startsWith('TA-S13-') ? { ...notice, read: true } : notice) }
  }
  if (state.queue.length) return save
  if (action.type === 'open-backup') {
    if (action.thread !== 'lucas' || state.turn < 1 || !save.deliveredEvents.includes(backupMessageId) || save.evidence[backupEvidenceId]) return save
    return { ...save, evidence: { ...save.evidence, [backupEvidenceId]: {
      id: backupEvidenceId, source: 'Lucas · private chat capture. Shows a backup request; creation, contents and transfer unverified.',
      collectedAt: now, verified: false,
    } } }
  }
  const options = discussionOptions(save, action.thread)
  if (action.type === 'draft') {
    if (!Number.isInteger(action.option) || !options[action.option] || state.draft === action.option) return save
    return { ...save, chapter2Discussion: { ...progress, [action.thread]: { ...state, draft: action.option } } }
  }
  const option = state.draft
  if (option === undefined || !options[option]) return save
  const group = action.thread === 'group'
  const script = group ? groupDiscussion : lucasBackup
  const turn = script.turns[state.turn]
  const prefix = (group ? 'TA-S12' : 'TA-S13') + '-C' + String(state.turn + 1).padStart(2, '0')
  const absentLucas = group && opening.groupMembers?.lucas !== true
  const prompts: DiscussionLine[] = absentLucas && state.turn === 7
    ? [['maya', 'I might check in with Lucas later. He knew Daniel well.']]
    : script.turns[state.turn + 1]?.prompts ?? []
  const lines = [...options[option].replies, ...turn.closing, ...prompts]
  const disclose = group && state.turn === 0 && opening.groupMembers?.sophie === true && save.chapter2Warning?.sent[8] === 0 && (save.relationships.sophie.trust >= 51 || save.chapter2Warning.sent[7] === 0)
  if (group && state.turn === 0) {
    const name = opening.disclosedName || 'you'
    lines.push(...(disclose ? [
      ['sophie', 'Can I ask you guys something?'],
      ['sophie', 'I found a separate card.'],
      ['sophie', 'The card said, “DO NOT CONTACT THE STARRED NUMBER.”'],
      ['sophie', name === 'you' ? 'It was your number.' : 'It was ' + name + '’s number.'],
    ] as DiscussionLine[] : [
      ['sophie', 'Something’s been bothering me.'],
      ['sophie', name === 'you' ? 'I still don’t understand why your number was in Daniel’s contacts.' : 'I still don’t understand why ' + name + '’s number was in Daniel’s contacts.'],
    ] as DiscussionLine[]))
  }
  const message = { id: prefix + '-PLAYER', sender: 'player' as const, text: options[option].text, at: now }
  const recipients = (Object.keys(opening.groupMembers ?? {}) as GroupSpeaker[]).filter(member =>
    opening.groupMembers?.[member] === true && String(member) !== 'daniel')
  return {
    ...save,
    chapter2Discussion: { ...progress, [action.thread]: { turn: state.turn + 1, sent: [...state.sent, option], queue: schedule(save, prefix + '-REPLY', lines, now, disclose) } },
    deliveredEvents: [...save.deliveredEvents, message.id],
    messages: [...save.messages, { ...message, ...(!group ? { recipient: 'lucas' as const } : {}), channel: 'messages', delivery: 'delivered' }],
    prologue: !group ? save.prologue : { ...save.prologue!, scene01: { ...opening,
      groupMessages: [...opening.groupMessages, message], groupReceipts: [...(opening.groupReceipts ?? []),
        ...recipients.map(recipient => ({ eventId: message.id, recipient, factIds: [] }))],
    } },
  }
}

const speakers = ['sophie', 'maya', 'lucas', 'noah', 'ana', 'eli']

export function validateChapter2Discussion(value: unknown) {
  if (value === undefined) return
  const progress = value as Chapter2DiscussionState
  const option = (n: number) => Number.isInteger(n) && n >= 0 && n < 3
  const valid = (state: Conversation, prefix: string) => state && Number.isInteger(state.turn) &&
    state.turn >= 0 && state.turn <= 10 && Array.isArray(state.sent) &&
    state.sent.length === state.turn && state.sent.every(option) &&
    Array.isArray(state.queue) && state.queue.every(line => line &&
      typeof line.id === 'string' && line.id.startsWith(prefix) &&
      speakers.includes(line.speaker) && typeof line.text === 'string' &&
      Number.isFinite(line.dueAt) && (line.warning === undefined || prefix === 'TA-S12-' && line.warning === true)) &&
    (state.draft === undefined || option(state.draft) && !state.queue.length && state.turn < 10)
  if (!progress || !valid(progress.group, 'TA-S12-') || progress.lucas !== undefined &&
      (!valid(progress.lucas, 'TA-S13-') || progress.group.turn !== 10 || progress.group.queue.length)) {
    throw new Error('Invalid Chapter 2 discussion')
  }
}
