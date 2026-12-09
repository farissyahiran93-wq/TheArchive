import type { GameSave } from './types'
import type * as Access from './chapter2Access'
import type * as Reunion from './chapter2Reunion'
// Legacy Chapter 2 access is unavailable in the Chapter 1 build. Reject, never
// normalize, imported later-chapter state; primary save recovery preserves it.
export const accessMirrorItems = [] as unknown as typeof Access.accessMirrorItems
export const canStartAccessRecovery: typeof Access.canStartAccessRecovery = () => false
export const accessNextDue: typeof Access.accessNextDue = () => Infinity
export const accessChoices: typeof Access.accessChoices = () => []
export const chapter2Access: typeof Access.chapter2Access = (save:GameSave) => save
export const continueFromChapter1: typeof Access.continueFromChapter1 = (save:GameSave) => save
export const validateAccessState: typeof Access.validateAccessState = value => {if(value !== undefined)throw new Error('Later-chapter save unavailable in this edition')}
export const reunionAction: typeof Reunion.reunionAction = (save:GameSave) => save
