import { describe, expect, it } from 'vitest'
import { newGame, type GameSave } from './types'
import { recordTraceTelemetry } from './cloudTelemetry'

describe('TRACE telemetry', () => {
  it('records only real starts, failures and receipt-backed completions on tagged saves', () => {
    const before = { ...newGame(), cloudRegistrationRequest: '11111111-1111-4111-8111-111111111111', traceCampaign: { flow: 'v11', completed: 0 } } as GameSave
    const active = { level: 1, puzzle: {} }
    const started = { ...before, traceCampaign: { ...before.traceCampaign!, active } } as GameSave
    const first = recordTraceTelemetry(before, started, { type: 'open', level: 1 }, () => 'start-id')
    expect(first.cloudTraceEvents?.map(event => event.type)).toEqual(['trace_started'])
    const failed = { ...first, traceCampaign: { ...first.traceCampaign!, failedLevel: 1, failures: 1 } }
    const second = recordTraceTelemetry(first, failed, { type: 'swap', from: 0, to: 1 }, () => 'failure-id')
    expect(second.cloudTraceEvents?.map(event => event.type)).toEqual(['trace_started', 'trace_failed'])
    const won = { ...second, deliveredEvents: [...second.deliveredEvents, 'TA-V11-RECOVERY-001'] }
    const final = recordTraceTelemetry(second, won, { type: 'swap', from: 0, to: 1 }, () => 'win-id')
    expect(final.cloudTraceEvents?.map(event => event.type)).toEqual(['trace_started', 'trace_failed', 'trace_completed'])
    expect(recordTraceTelemetry(final, final, { type: 'open', level: 1 }, () => 'unused')).toBe(final)
    expect(recordTraceTelemetry({ ...before, cloudRegistrationRequest: undefined }, { ...started, cloudRegistrationRequest: undefined }, { type: 'open', level: 1 }, () => 'unused').cloudTraceEvents).toBeUndefined()
  })
})
