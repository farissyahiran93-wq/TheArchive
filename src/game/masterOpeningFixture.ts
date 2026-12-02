import { masterScene01V4Start } from '../content/masterScene01V4'
import { beginScene01, enterScene01 } from './scene01'
import type { GameSave } from './types'

/** Build a historical V4 opening without changing the current new-game entry point. */
export function beginHistoricalMasterOpening(save: GameSave, now: number): GameSave {
  const opening = beginScene01({ ...save, masterOpening: true }, now, undefined, false)
  const prologue = opening.prologue!
  return enterScene01({
    ...save,
    masterOpening: true,
    prologue: { ...prologue, scene01: {
      ...prologue.scene01!, masterScene01Revision: 4, introduced: false, messages: [], queue: [],
    } },
  }, masterScene01V4Start, now)
}
