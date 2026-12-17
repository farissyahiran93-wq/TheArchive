import { chapter2WarningContent } from './chapter2WarningContent'
import { npcDeliveryDelay } from './npcDelivery'
import type { GameSave } from './types'

export interface Chapter2WarningState {
  turn: number
  draft?: number
  sent: number[]
  queue: { id: string; text: string; dueAt: number }[]
}

/** Internal full-game QA entry; it is never offered or accepted by the public build. */
export function beginV13PrivateEpisode2(save: GameSave): GameSave {
 if((import.meta.env.MODE==='public-soft-launch' && !(Number(import.meta.env.VITE_RUNTIME_EPISODE)>=2))||!save.deliveredEvents.includes('TA-V13-CAMPAIGN')||!save.deliveredEvents.includes('TA-CH01-COMPLETE')||save.masterScene10?.phase!=='complete'||save.deliveredEvents.includes('TA-V13-EP02-PRIVATE-START'))return save
 return {...save,deliveredEvents:[...save.deliveredEvents,'TA-V13-EP02-PRIVATE-START']}
}

export function advanceChapter2Warning(save: GameSave, now: number): GameSave {
  const chapter2Warning=chapter2WarningContent()
  if(!chapter2Warning)return save
  if(save.deliveredEvents.includes('TA-V13-CAMPAIGN')&&!save.deliveredEvents.includes('TA-V13-EP02-PRIVATE-START'))return save
  const opening = save.prologue?.scene01
  if (!opening?.masterScene01 || save.chapter2Access || save.masterScene10?.phase !== 'complete' ||
      !save.deliveredEvents.includes('TA-CH01-COMPLETE')) return save
  const progress = save.chapter2Warning
  if (!progress) return {
    ...save,
    chapter2Warning: { turn: 0, sent: [], queue: schedule('OPEN', [...chapter2Warning.opening, ...chapter2Warning.turns[0].prompts], now + 1800) },
  }
  const [next, ...remaining] = progress.queue
  if (!next || now < next.dueAt) return save
  const message = { id: next.id, sender: 'sophie' as const, text: next.text, at: now }
  const events = [...save.deliveredEvents, next.id]
  if (!remaining.length && progress.turn === chapter2Warning.turns.length) events.push('TA-S11-COMPLETE')
  return {
    ...save,
    chapter2Warning: { ...progress, queue: remaining.map(line => ({ ...line, dueAt: line.dueAt + now - next.dueAt })) },
    deliveredEvents: events,
    notifications: [...save.notifications, { id: next.id, text: 'Sophie: ' + next.text, read: false }],
    messages: [...save.messages, { ...message, channel: 'messages', delivery: 'delivered' }],
    prologue: { ...save.prologue!, scene01: { ...opening, messages: [...opening.messages, message] } },
  }
}

function schedule(node: string, texts: string[], now: number) {
  let dueAt = now
  return texts.map((text, index) => {
    dueAt += npcDeliveryDelay('sophie', text, index)
    return { id: `TA-S11-${node}-${index + 1}`, text, dueAt }
  })
}

export function chapter2WarningAction(save: GameSave, action: { type: 'draft'; option: number } | { type: 'send' }, now = Date.now()): GameSave {
  const chapter2Warning=chapter2WarningContent()
  if(!chapter2Warning)return save
  const progress = save.chapter2Warning
  const opening = save.prologue?.scene01
  if (!progress || progress.queue.length || !opening || save.masterScene10?.phase !== 'complete') return save
  const turn = chapter2Warning.turns[progress.turn]
  if (!turn) return save
  if (action.type === 'draft') {
    if (!Number.isInteger(action.option) || !turn.options[action.option] || progress.draft === action.option) return save
    return { ...save, chapter2Warning: { ...progress, draft: action.option } }
  }
  const option = progress.draft
  if (option === undefined) return save
  const reply = turn.options[option]
  if (!reply) return save
  const node = String(progress.turn + 1).padStart(2, '0')
  const line = { id: `TA-S11-C${node}-PLAYER`, sender: 'player' as const, text: reply.text, at: now }
  const trust = save.relationships.sophie
  return {
    ...save,
    chapter2Warning: {
      turn: progress.turn + 1,
      sent: [...progress.sent, option],
      queue: schedule(`C${node}-REPLY`, [...reply.replies, ...turn.closing, ...(chapter2Warning.turns[progress.turn + 1]?.prompts ?? [])], now),
    },
    deliveredEvents: [...save.deliveredEvents, line.id],
    messages: [...save.messages, { ...line, recipient: 'sophie', channel: 'messages', delivery: 'delivered' }],
    prologue: { ...save.prologue!, scene01: { ...opening, messages: [...opening.messages, line] } },
    relationships: progress.turn === 7 && option === 0
      ? { ...save.relationships, sophie: { ...trust, trust: Math.min(100, trust.trust + 1) } }
      : save.relationships,
  }
}

export function validateChapter2Warning(value: unknown) {
  if (value === undefined) return
  const progress = value as Chapter2WarningState
  const validOption = (option: number) => Number.isInteger(option) && option >= 0 && option < 3
  if (!progress || !Number.isInteger(progress.turn) || progress.turn < 0 || progress.turn > 10 ||
      !Array.isArray(progress.sent) || progress.sent.length !== progress.turn || !progress.sent.every(validOption) ||
      !Array.isArray(progress.queue) || !progress.queue.every(line => line && typeof line.id === 'string' &&
        line.id.startsWith('TA-S11-') && typeof line.text === 'string' && Number.isFinite(line.dueAt)) ||
      (progress.draft !== undefined && (!validOption(progress.draft) || progress.queue.length || progress.turn === 10))) {
    throw new Error('Invalid Chapter 2 warning conversation')
  }
}



