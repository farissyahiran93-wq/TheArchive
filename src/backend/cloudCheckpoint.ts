import { createPlayerBackend } from './playerBackend'
import { RegistrationQueue } from './registrationQueue'
import { sameJson } from './sameJson'

/** Only enable after migrations and auth abuse protection are configured. */
export const cloudRegistrationEnabled = import.meta.env.MODE !== 'private-qa' && import.meta.env.VITE_CLOUD_REGISTRATION_ENABLED === 'true'
  && (import.meta.env.MODE !== 'test' || import.meta.env.VITE_CLOUD_TEST_ENABLED === 'true')
let queue: RegistrationQueue | undefined
let backend: ReturnType<typeof createPlayerBackend> | undefined

async function writeCheckpoint(requestId: string, save: import('../game/types').GameSave): Promise<void> {
  if (!cloudRegistrationEnabled) return
  queue ??= new RegistrationQueue()
  backend ??= createPlayerBackend(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
  await queue.enqueue(requestId)
  await queue.drain(backend)
  const registration = await queue.result(requestId)
  if (!registration) throw new Error('Player registration is pending')
  const { SyncJournal } = await import('./syncJournal')
  const journal = new SyncJournal()
  const current = await journal.inspect(registration.playthrough_id)
  if (!current) {
    const remote = await backend.readSave(registration.playthrough_id)
    if (remote) {
      if (remote.save_version !== save.schemaVersion || !sameJson(remote.save_data, save)) throw new Error('Cloud save differs from this device; review required')
      await journal.attach(registration.player_id, registration.playthrough_id, remote.revision, save.saveRevision ?? 0)
    } else await journal.attach(registration.player_id, registration.playthrough_id, 0)
  } else if (current.playerId !== registration.player_id) throw new Error('Cloud identity changed; recovery is required')
  await journal.stage(registration.player_id, registration.playthrough_id, {
    localRevision: save.saveRevision ?? 0, saveVersion: save.schemaVersion, save,
  })
  await journal.flush(registration.player_id, registration.playthrough_id, backend)
}

// Serialize the timer and explicit exits. A failed write remains in SyncJournal for retry.
let tail = Promise.resolve()
export function syncCloudSave(requestId: string, save: import('../game/types').GameSave) {
  const result = tail.then(() => writeCheckpoint(requestId, save))
  tail = result.catch(() => undefined)
  return result
}
