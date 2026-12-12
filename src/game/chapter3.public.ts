// Chapter 3–5 engine replacement for the public Chapter 1 artifact.
import { cipherName } from './cipherIdentity'
import type { GameSave } from './types'

export const chapter3Names: Record<string, string> = {
  sophie: 'Sophie Mercer', eli: 'Eli Ward', unknown: 'Unknown Sender',
  'unknown-number': 'Unknown Number', maya: 'Maya Chen', ana: 'Ana Pierce',
  noah: 'Noah Reed', lucas: 'Lucas Grey', nora: 'Nora Vance', daniel: 'Daniel Mercer',
  group: 'Same Old Chaos',
}
export const chapter3Evidence = {}
export const chapter4Evidence = {}
export const chapter5EvidenceFor = () => ({})
export const canStartChapter3 = () => false
export const canStartChapter4 = () => false
export const canStartChapter5 = () => false
export const canStartV13Episode5 = () => false
export const rowanRevealed = () => false
export const adrianRevealed = () => false
export const chapter3Due = () => Infinity
export const chapter3Recovery = () => undefined
export const campaignChatRecovery = () => undefined
export const chapter3Lines = () => []
export const chapter3Options = () => []
export const cinematicCallOffers: readonly string[] = []
export function campaignContactName(save: GameSave, thread: string) {
  return thread === 'unknown' ? cipherName(save) : (chapter3Names[thread] ?? 'Unknown')
}
export const chapter4CallLine = () => false
export const blueBoatTurn = () => 0
export const chapter3Action = (save: GameSave) => save
export const chapter4Action = (save: GameSave) => save
export const chapter5Action = (save: GameSave) => save
export const resumeV11RecoveryStory = (save: GameSave) => save
export function validateChapter3(value: unknown) {
  if (value !== undefined) throw new Error('Later chapter data is unavailable in this build')
}
