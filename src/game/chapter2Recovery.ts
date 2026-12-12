import { v11RecoveryPercent } from './campaignRecovery'
import { addedEntry, otherCopy, comparisonTurns, recoveryCampaignLines, v13OtherCopy, v13AddedEntry } from './chapter2ContentRegistry'
import { npcDeliveryDelay } from './npcDelivery'
import type { GameSave } from './types'

type RecoveryLine = { id: string; sender: 'unknown' | 'player'; text: string; at: number }
export interface Chapter2RecoveryState {
  scene: 14 | 15
  campaignDialogue?: true
  narrativeV13?: true
  turn: number
  draft?: number
  sent: number[]
  history: number[]
  lines: RecoveryLine[]
  queue: { text: string; dueAt: number }[]
  opened: boolean
  transferred: boolean
  compared: boolean
  comparisonRows?: number[]
  fragments: number[]
  recovered: boolean
  readyAt?: number
}

export type Chapter2RecoveryAction =
  | { type: 'draft' | 'match' | 'align'; option: number }
  | { type: 'send' | 'open' | 'transfer' | 'compare' | 'recover' | 'read' }

export const earlierExportId = 'TA-S14-EARLIER-EXPORT'
export const discrepancyId = 'TA-S14-STARRED-DISCREPANCY'
export const reconstructionId = 'TA-S15-RECORD-FRAGMENTS'
const gate = (progress: Chapter2RecoveryState) =>
  progress.scene === 14
    ? progress.turn < 1 || progress.turn < 3 && progress.transferred || progress.compared
    : progress.turn < 1 || progress.recovered

function schedule(texts: string[], now: number) {
  let dueAt = now
  return texts.map((text, index) => ({ text, dueAt: dueAt += npcDeliveryDelay('unknown', text, index) }))
}


function script(scene: 14 | 15, v9 = false, v13 = false) {
  if(v13)return scene===14?v13OtherCopy:v13AddedEntry
  return scene === 14 ? v9?{...otherCopy,turns:comparisonTurns}:otherCopy : addedEntry
}

function evidence(save: GameSave, id: string, source: string, now: number) {
  return { ...save.evidence, [id]: { id, source, collectedAt: now, verified: false } }
}

export function recoveryPercent(save: GameSave, now = Date.now()) {
  const progress = save.chapter2Recovery
  if (!progress) return undefined
  if(save.traceCampaign)return save.traceCampaign.flow==='v11'?v11RecoveryPercent(save):save.traceCampaign.completed*5
  if (save.chapter2Finale?.audioRead !== undefined) return 40
  if (progress.recovered) return 30
  return progress.readyAt === undefined ? 20 : Math.min(29, Math.max(20, 30 - Math.ceil((progress.readyAt - now) / 550)))
}

export function advanceChapter2Recovery(save: GameSave, now: number): GameSave {
  if (!save.deliveredEvents.includes('TA-S13-COMPLETE')) return save
  const p = save.chapter2Recovery
  if (!p) return { ...save, chapter2Recovery: {
    scene: 14, ...(save.deliveredEvents.includes('TA-V13-CAMPAIGN')?{narrativeV13:true as const}:{}), ...(save.traceCampaign?{campaignDialogue:true as const}:{}), turn: 0, sent: [], history: [], lines: [], queue: schedule(save.deliveredEvents.includes('TA-V13-CAMPAIGN')?v13OtherCopy.opening:save.traceCampaign?[...otherCopy.opening.slice(0,2),recoveryCampaignLines.opening]:otherCopy.opening, now + 2200),
    opened: false, transferred: false, compared: false, fragments: [], recovered: false,
  } }
  if(save.traceCampaign&&!p.narrativeV13&&!p.queue.length){
    if(p.scene===14&&p.turn>=1&&!p.transferred)return {...save,chapter2Recovery:{...p,transferred:true},
      evidence:evidence(save,earlierExportId,'Unknown · incomplete contact export fragment; original unavailable',now)}
    if(p.scene===14&&p.turn>=3&&!p.compared)return {...save,chapter2Recovery:{...p,compared:true,queue:schedule(recoveryCampaignLines.comparison,now)},
      evidence:evidence(save,discrepancyId,'TRACE · compared readable matching region; later starred entry has no match in the earlier fragment',now)}
    if(p.scene===15&&p.turn>=1&&!p.recovered&&save.traceCampaign.completed>=(save.traceCampaign.flow==='v11'?3:6))return {
      ...save,chapter2Recovery:{...p,recovered:true,readyAt:undefined,
        queue:schedule(recoveryCampaignLines.completed,now)},
      evidence:evidence(save,reconstructionId,'TRACE · partial messages, notes and record events from additional local reference',now),
    }
  }
  if (!save.traceCampaign && p.readyAt !== undefined && p.readyAt <= now && !p.recovered) return {
    ...save,
    evidence: evidence(save, reconstructionId, 'TRACE · partial messages, notes and record events from additional local reference', now),
    chapter2Recovery: { ...p, recovered: true, readyAt: undefined },
  }
  const [line, ...rest] = p.queue
  if (!line || line.dueAt > now) return save
  const id = `TA-S${p.scene}-LINE-${p.lines.length + 1}`
  const complete = !rest.length && p.turn === (p.narrativeV13?1:10)
  const events = complete ? [...save.deliveredEvents, id, `TA-S${p.scene}-COMPLETE`] : [...save.deliveredEvents, id]
  const next = { ...p, lines: [...p.lines, { id, sender: 'unknown' as const, text: line.text, at: now }],
    queue: rest.map(item => ({ ...item, dueAt: item.dueAt + now - line.dueAt })) }
  if (complete && p.scene === 14) Object.assign(next, {
    scene: 15, turn: 0, history: p.sent, sent: [], queue: schedule(p.narrativeV13?v13AddedEntry.opening:addedEntry.opening, now + 2400),
  })
  let v13Evidence=save.evidence
  if(p.narrativeV13&&line.text==='Earlier Contact Export')v13Evidence={...v13Evidence,[earlierExportId]:v13Evidence[earlierExportId]??{id:earlierExportId,source:'Cipher · incomplete contact export fragment; original unavailable',collectedAt:now,verified:false},[discrepancyId]:v13Evidence[discrepancyId]??{id:discrepancyId,source:'Cipher · compared readable region; earlier fragment incomplete',collectedAt:now,verified:false}}
  if(p.narrativeV13&&line.text==='Daniel’s record fragments')v13Evidence={...v13Evidence,[reconstructionId]:v13Evidence[reconstructionId]??{id:reconstructionId,source:'Cipher · partial messages, notes and record events from Daniel’s shared material',collectedAt:now,verified:false}}
  const settled = { ...save, evidence:v13Evidence, deliveredEvents: events, chapter2Recovery: next,
    notifications: [...save.notifications, { id, text: 'Unknown: ' + line.text, read: false }],
  }
  return save.traceCampaign&&!p.narrativeV13&&!next.queue.length&&!complete?advanceChapter2Recovery(settled,now):settled
}

export function recoveryOptions(save: GameSave) {
  const p = save.chapter2Recovery
  if (!p || p.queue.length || !p.narrativeV13&&!gate(p)) return []
  return script(p.scene,!!p.campaignDialogue,!!p.narrativeV13).turns[p.turn]?.options ?? []
}

export function chapter2RecoveryAction(save: GameSave, action: Chapter2RecoveryAction, now = Date.now()): GameSave {
  const p = save.chapter2Recovery
  if (!p) return save
  const put = (fields: Partial<Chapter2RecoveryState>): GameSave => ({ ...save, chapter2Recovery: { ...p, ...fields } })
  if (action.type === 'read') {
    if (!save.notifications.some(item => !item.read && /^TA-S1[45]-LINE-/.test(item.id))) return save
    return { ...save, notifications: save.notifications.map(item => /^TA-S1[45]-LINE-/.test(item.id) ? { ...item, read: true } : item) }
  }
  if (p.queue.length) return save
  if (p.narrativeV13 && !['draft','send'].includes(action.type)) return save
  if (action.type === 'open' && p.scene === 14 && p.turn >= 1 && !p.opened) return put({ opened: true })
  if (action.type === 'transfer' && p.opened && !p.transferred) {
    return { ...put({ transferred: true }), evidence: evidence(save, earlierExportId, 'Unknown · incomplete contact export fragment; original unavailable', now) }
  }
  if (action.type === 'align' && p.scene === 14 && p.turn >= 3 && p.transferred && !p.compared &&
      Number.isInteger(action.option) && action.option >= 0 && action.option < 3) {
    const rows = p.comparisonRows ?? []
    return put({ comparisonRows: rows.includes(action.option) ? rows.filter(row => row !== action.option) : [...rows, action.option] })
  }
  if (action.type === 'compare' && p.transferred && p.turn >= 3 && !p.compared && p.comparisonRows?.length === 3) {
    return { ...put({ compared: true }), evidence: evidence(save, discrepancyId, 'TRACE · compared readable matching region; later starred entry has no match in the earlier fragment', now) }
  }
  if (action.type === 'match' && p.scene === 15 && p.turn === 1 && !p.recovered && !p.readyAt &&
      action.option === [1, 0, 2][p.fragments.length] && p.fragments.length < 3) return put({ fragments: [...p.fragments, p.fragments.length] })
  if (action.type === 'recover' && p.scene === 15 && p.turn === 1 && p.fragments.length === 3 && !p.readyAt && !p.recovered) {
    return put({ readyAt: now + 5500 })
  }
  const options = recoveryOptions(save)
  if (action.type === 'draft' && options[action.option] && p.draft !== action.option) return put({ draft: action.option })
  if (action.type !== 'send' || p.draft === undefined || !options[p.draft]) return save
  const turn = script(p.scene,!!p.campaignDialogue,!!p.narrativeV13).turns[p.turn]
  const id = `TA-S${p.scene}-C${p.turn + 1}-PLAYER`
  const text = options[p.draft].text
  return {
    ...put({ turn: p.turn + 1, draft: undefined, sent: [...p.sent, p.draft],
      lines: [...p.lines, { id, sender: 'player', text, at: now }],
      queue: schedule([...options[p.draft].replies, ...turn.closing, ...(script(p.scene,!!p.campaignDialogue,!!p.narrativeV13).turns[p.turn + 1]?.prompts ?? [])], now),
    }),
    deliveredEvents: [...save.deliveredEvents, id],
  }
}

export function validateChapter2Recovery(value: unknown) {
  if (value === undefined) return
  const p = value as Chapter2RecoveryState
  const choice = (n: number) => Number.isInteger(n) && n >= 0 && n < 3
  if (!p || p.narrativeV13!==undefined&&p.narrativeV13!==true || ![14, 15].includes(p.scene) || !Number.isInteger(p.turn) || p.turn < 0 || p.turn > (p.narrativeV13?1:10) ||
      !Array.isArray(p.sent) || p.sent.length !== p.turn || !p.sent.every(choice) ||
      !Array.isArray(p.history) || p.history.length !== (p.scene === 14 ? 0 : p.narrativeV13?1:10) || !p.history.every(choice) ||
      (p.draft !== undefined && !choice(p.draft)) ||
      !Array.isArray(p.queue) || p.queue.some(item => !item || !Number.isFinite(item.dueAt) || typeof item.text !== 'string') ||
      !Array.isArray(p.lines) || p.lines.some(item => !item || !Number.isFinite(item.at) || typeof item.id !== 'string' ||
        typeof item.text !== 'string' || !['unknown', 'player'].includes(item.sender)) ||
      ![p.opened, p.transferred, p.compared, p.recovered].every(flag => typeof flag === 'boolean') ||
      (p.comparisonRows !== undefined && (!Array.isArray(p.comparisonRows) || !p.comparisonRows.every(choice) ||
        new Set(p.comparisonRows).size !== p.comparisonRows.length)) ||
      !Array.isArray(p.fragments) || p.fragments.length > 3 || p.fragments.some((n, i) => n !== i) ||
      (p.readyAt !== undefined && !Number.isFinite(p.readyAt))) throw new Error('Invalid Chapter 2 recovery')
}
