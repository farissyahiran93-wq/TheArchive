// Public build replacement for Chapter 2 runtime engines. Later-chapter saves
// are rejected by the public save boundary; these reducers never advance them.
import type { GameSave } from './types'

export const backupEvidenceId = 'TA-S13-BACKUP-REQUEST'
export const backupMessageId = 'TA-S13-BACKUP-ATTACHMENT'
export const earlierExportId = 'TA-S14-EARLIER-EXPORT'
export const discrepancyId = 'TA-S14-STARRED-DISCREPANCY'
export const reconstructionId = 'TA-S15-RECORD-FRAGMENTS'
export const recordId = 'TA-S17-EXPORT-MODIFICATION'
export const assessmentId = 'TA-S18-INDEPENDENT-ASSESSMENT'
export const audioId = 'TA-S19-RECOVERED-AUDIO'
export const revisionId = 'TA-S20-LOCKED-REVISION'
export const actNextDue = () => Infinity
export const activeAct = () => undefined
export const actNotices = () => []
export const discussionOptions = () => []
export const recoveryOptions = () => []
export const finaleOptions = () => []
export const shareableFinaleEvidence = () => []
export const recoveryPercent = () => 20
export const advanceChapter2Finale = (save: GameSave) => save
export const advanceChapter2Recovery = (save: GameSave) => save
export const advanceChapter2Discussion = (save: GameSave) => save
export const finaleAction = (save: GameSave) => save
export const chapter2RecoveryAction = (save: GameSave) => save
export const chapter2DiscussionAction = (save: GameSave) => save
function rejectLaterState(value: unknown) {
  if (value !== undefined) throw new Error('Later chapter data is unavailable in this build')
}
export const validateChapter2Finale = rejectLaterState
export const validateChapter2Recovery = rejectLaterState
export const validateChapter2Discussion = rejectLaterState
