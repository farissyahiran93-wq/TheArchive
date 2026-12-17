import { createPlayerBackend } from './playerBackend'
import { RegistrationQueue } from './registrationQueue'
import { sameJson } from './sameJson'

/** Only enable after migrations and auth abuse protection are configured. */
export const cloudRegistrationEnabled = import.meta.env.MODE !== 'private-qa' && import.meta.env.VITE_CLOUD_REGISTRATION_ENABLED === 'true'
  && (import.meta.env.MODE !== 'test' || import.meta.env.VITE_CLOUD_TEST_ENABLED === 'true')
let queue: RegistrationQueue | undefined
let backend: ReturnType<typeof createPlayerBackend> | undefined

export async function queueCloudRegistration(requestId: string): Promise<void> {
  if (!cloudRegistrationEnabled) return
  queue ??= new RegistrationQueue()
  backend ??= createPlayerBackend(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
  await queue.enqueue(requestId)
  void queue.drain(backend).catch(() => { /* Local gameplay remains available; retry on next entry or online event. */ })
}

export async function syncCloudName(requestId: string, name: string): Promise<void> {
  if (!cloudRegistrationEnabled) return
  queue ??= new RegistrationQueue()
  backend ??= createPlayerBackend(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
  await queue.enqueue(requestId)
  await queue.drain(backend)
  await queue.syncName(requestId, name, backend)
}

export async function syncCloudSave(requestId: string, save: import('../game/types').GameSave): Promise<void> {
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

export async function syncCloudProgress(requestId: string, save: import('../game/types').GameSave): Promise<void> {
  if (!cloudRegistrationEnabled) return
  queue ??= new RegistrationQueue()
  backend ??= createPlayerBackend(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
  const { sceneVisited, sceneComplete } = await import('../game/sceneLibrary')
  const events: { type: string; chapter: number; scene: number | null; eventId?: string; level?: number }[] = []
  for (let scene = 1; scene <= (import.meta.env.MODE === 'public-soft-launch' ? (Number(import.meta.env.VITE_RUNTIME_EPISODE)||1)*10 : 50); scene++) {
    const chapter = Math.ceil(scene / 10)
    if (!sceneVisited(save, scene)) continue
    if ((scene - 1) % 10 === 0) events.push({ type: 'chapter_started', chapter, scene: null })
    events.push({ type: 'scene_started', chapter, scene })
    if (sceneComplete(save, scene)) {
      events.push({ type: 'scene_completed', chapter, scene })
      if (scene % 10 === 0) events.push({ type: 'chapter_completed', chapter, scene: null })
      if (scene === 50) events.push({ type: 'game_completed', chapter, scene })
    }
  }
  for (const event of save.cloudTraceEvents ?? []) {
    if (import.meta.env.MODE === 'public-soft-launch' && (event.chapter !== 1 || event.level > (save.traceCampaign?.flow === 'v11' ? 2 : 4))) continue
    events.push({ type: event.type, chapter: event.chapter, scene: event.scene, eventId: event.id, level: event.level })
  }
  await queue.syncProgress(requestId, events, backend)
}

/** Keep offline playthroughs archived by a subsequent New Game eligible for sync. */
export async function syncArchivedCloudSaves(): Promise<void> {
  if (!cloudRegistrationEnabled) return
  const { listHistoricalSaves } = await import('../game/save')
  const archives = await listHistoricalSaves()
  const results = await Promise.allSettled(archives.filter(item => item.save.cloudRegistrationRequest).map(async ({save}) => {
    const requestId=save.cloudRegistrationRequest!
    await syncCloudSave(requestId,save)
    await syncCloudProgress(requestId,save)
  }))
  if (results.some(result=>result.status==='rejected')) throw new Error('An archived playthrough could not sync')
}



export async function loadTesterScene11(): Promise<void> {
 if(!cloudRegistrationEnabled)throw new Error('Player session is unavailable')
 backend ??= createPlayerBackend(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_ANON_KEY)
 const token=await backend.accessToken()
 const { loadProtectedScene11 }=await import('./loadProtectedScene11')
 await loadProtectedScene11({token,projectUrl:import.meta.env.VITE_SUPABASE_URL})
}

/** Explicit consent is captured by the caller before invoking this operation. */
export async function registerPlayerInterest(requestId: string, interest: 'CHAPTER_2' | 'FULL_GAME'): Promise<void> {
  if (!cloudRegistrationEnabled) throw new Error('Cloud registration is unavailable')
  queue ??= new RegistrationQueue()
  backend ??= createPlayerBackend(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
  await queue.enqueue(requestId)
  await queue.drain(backend)
  const registration = await queue.result(requestId)
  if (!registration) throw new Error('Player registration is pending')
  const profile = await backend.profile()
  if (!profile || profile.player_id !== registration.player_id) throw new Error('Cloud identity changed; recovery is required')
  await backend.registerInterest(interest)
}
/** Read an existing player's public profile without creating a session or registration. */
export async function getSupportProfile(requestId: string): Promise<{ public_player_id: string; display_name: string | null } | null> {
  if (import.meta.env.MODE === 'public-soft-launch') {
    const {accountClient} = await import('./accountScope')
    const result = await accountClient?.rpc('v14_profile')
    if (!result?.data?.id) return null
    return {public_player_id:result.data.id,display_name:result.data.name}
  }
  if (!cloudRegistrationEnabled) return null
  queue ??= new RegistrationQueue()
  const registration = await queue.result(requestId)
  if (!registration) return null
  backend ??= createPlayerBackend(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY)
  const profile = await backend.profile()
  if (!profile || profile.player_id !== registration.player_id) return null
  return { public_player_id: profile.public_player_id, display_name: profile.display_name }
}
