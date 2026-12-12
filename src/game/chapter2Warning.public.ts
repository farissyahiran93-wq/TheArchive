import type { GameSave } from './types'

export const beginV13PrivateEpisode2 = (save: GameSave): GameSave => save
export const advanceChapter2Warning = (save: GameSave): GameSave => save
export const chapter2WarningAction = (save: GameSave): GameSave => save

export function validateChapter2Warning(value: unknown): void {
  if (value !== undefined) throw new Error('Later-episode save unavailable in this edition')
}
