import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Chapter2TraceFinale } from './Chapter2TraceFinale'

const mocks = vi.hoisted(() => {
 let finish: (() => void) | undefined
 const state = {
  save: { traceCampaign: {}, chapter2Finale: { scene: 20, sessions: {}, revision: true, endingSeen: false } },
  chapter2FinaleAction: vi.fn(() => { state.save.chapter2Finale.endingSeen = true }),
  recoveryRequired: false,
 }
 const store = Object.assign((selector: (value: typeof state) => unknown) => selector(state), { getState: () => state })
 return { state, store, flush: vi.fn(() => new Promise<void>(resolve => { finish = resolve })), finish: () => finish?.() }
})
vi.mock('../game/store', () => ({ useGameStore: mocks.store, flushGameWrites: mocks.flush }))
vi.mock('../game/chapter3', () => ({ canStartChapter3: () => false }))
vi.mock('./RecoveredAudioPlayer', () => ({ RecoveredAudioPlayer: () => null }))

describe('Chapter 2 ending save', () => {
 beforeEach(() => { mocks.state.save.chapter2Finale.endingSeen = false; mocks.state.recoveryRequired = false; mocks.flush.mockClear() })
 it('keeps the ending visible while progress is being saved, then returns home', async () => {
  const home = vi.fn()
  render(<Chapter2TraceFinale view="home" onHome={home}/>)
  fireEvent.click(screen.getByRole('button', { name: 'Return to phone' }))
  expect(screen.getByRole('dialog', { name: 'Chapter 2 complete' })).toBeTruthy()
  expect(screen.getByRole('status').textContent).toContain('Saving progress')
  expect(home).not.toHaveBeenCalled()
  mocks.finish()
  await waitFor(() => expect(home).toHaveBeenCalledOnce())
 })
})
