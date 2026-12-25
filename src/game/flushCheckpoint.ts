import { cloudRegistrationEnabled, syncCloudSave } from '../backend/cloudCheckpoint'
import { flushGameWrites, useGameStore } from './store'

export async function flushCheckpoint() {
  for (;;) {
    await flushGameWrites()
    const {save, saveError, recoveryRequired} = useGameStore.getState()
    if (saveError || recoveryRequired) throw Error('Local save needs attention')
    const id = save.cloudRegistrationRequest
    if (!cloudRegistrationEnabled || !id || save.cloudSyncSuspended) return
    await syncCloudSave(id, save)
    const current = useGameStore.getState().save
    if (current.cloudRegistrationRequest !== id) throw Error('Playthrough changed')
    if (current.saveRevision === save.saveRevision) return
  }
}
