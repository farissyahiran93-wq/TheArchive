import type { GameSave } from './types'
import type { CampaignRecoveryAction } from './campaignRecovery'
import { sceneVisited } from './sceneLibrary'

/** Record telemetry only from a real persisted action on a cloud-tagged V11 playthrough. */
export function recordTraceTelemetry(before: GameSave, after: GameSave, action: CampaignRecoveryAction, newId: () => string): GameSave {
  if (before === after || !after.cloudRegistrationRequest || after.traceCampaign?.flow !== 'v11') return after
  const previous = before.traceCampaign, current = after.traceCampaign, active = current.active
  if (!active) return after
  const level = active.level
  const chapter = Math.ceil(level / 2)
  const scene = Array.from({ length: 10 }, (_, index) => chapter * 10 - index).find(n => sceneVisited(after, n)) ?? null
  const types: ('trace_started' | 'trace_failed' | 'trace_completed')[] = []
  if (['open', 'retry', 'assist'].includes(action.type) && previous?.active !== current.active) types.push('trace_started')
  if (current.failedLevel === level && (current.failedLevel !== previous?.failedLevel || current.failures !== previous?.failures)) types.push('trace_failed')
  const receipt = `TA-V11-RECOVERY-${String(level).padStart(3, '0')}`
  if (!before.deliveredEvents.includes(receipt) && after.deliveredEvents.includes(receipt)) types.push('trace_completed')
  if (!types.length) return after
  return { ...after, cloudTraceEvents: [...after.cloudTraceEvents ?? [], ...types.map(type => ({ id: newId(), type, chapter, scene, level }))] }
}

