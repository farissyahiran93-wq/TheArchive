import { expect, it } from 'vitest'
import { recoveryMove, startRecoveryMission, swapRecoveryBlocks } from './recoveryPuzzle'

it.each([1, 2, 3, 4, 5, 6, 7, 8])('has deterministic playable boards and cascades for seed %i', seed => {
  const start = startRecoveryMission(seed, 30, 20)
  expect(start).toEqual(startRecoveryMission(seed, 30, 20))
  expect(start.board).toHaveLength(36)
  expect(new Set(start.board).size).toBe(5)
  expect(swapRecoveryBlocks(start, 5, 6)).toBe(start)
  let state = start
  while (state.moves && state.recovered < state.target) {
    const move = recoveryMove(state.board)!
    const next = swapRecoveryBlocks(state, ...move)
    expect(next.moves).toBe(state.moves - 1)
    expect(next.recovered - state.recovered).toBeGreaterThanOrEqual(3)
    state = JSON.parse(JSON.stringify(next))
  }
  expect(state.recovered).toBeGreaterThanOrEqual(30)
  expect(swapRecoveryBlocks(state, 0, 1)).toBe(state)
})
