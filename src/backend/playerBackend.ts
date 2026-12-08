import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type PlayerStart = { player_id: string; public_player_id: string; playthrough_id: string }
export type RemoteSave = { save_version: number; revision: number; save_data: unknown; updated_at: string }

/** Explicitly opt in with public project settings; callers must never pass a service key. */
export function createPlayerBackend(url: string, anonKey: string) {
  const client = createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } })
  return new PlayerBackend(client)
}

export class PlayerBackend {
  private sessionInFlight?: Promise<void>
  private readonly client: SupabaseClient
  constructor(client: SupabaseClient) { this.client = client }

  async session(allowCreate = false): Promise<void> {
    if (!this.sessionInFlight) {
      this.sessionInFlight = this.ensureSession(allowCreate).finally(() => { this.sessionInFlight = undefined })
    }
    return this.sessionInFlight
  }

  private async ensureSession(allowCreate: boolean): Promise<void> {
    const { data, error } = await this.client.auth.getSession()
    if (error) throw error
    if (data.session) return
    if (!allowCreate) throw new Error('Existing anonymous session unavailable; recovery is required')
    const result = await this.client.auth.signInAnonymously()
    if (result.error) throw result.error
    if (!result.data.session) throw new Error('Anonymous session unavailable')
  }

  async startGame(requestId: string, allowCreateIdentity = false): Promise<PlayerStart> {
    await this.session(allowCreateIdentity)
    const { data, error } = await this.client.rpc('v12_start_game', { p_request_id: requestId })
    if (error) throw error
    if (!Array.isArray(data) || data.length !== 1) throw new Error('Unexpected registration response')
    const player = data[0] as Partial<PlayerStart>
    if (!player.player_id || !player.public_player_id || !player.playthrough_id) throw new Error('Incomplete registration response')
    return player as PlayerStart
  }

  async setName(playthrough: string, eventId: string, name: string): Promise<void> {
    await this.session()
    const { error } = await this.client.rpc('v12_update_name', { p_playthrough: playthrough, p_event_id: eventId, p_name: name })
    if (error) throw error
  }

  async writeSave(playthrough: string, request: string, expectedRevision: number, saveVersion: number, save: unknown): Promise<number> {
    await this.session()
    const { data, error } = await this.client.rpc('v12_write_save', {
      p_playthrough: playthrough, p_request: request, p_expected_revision: expectedRevision,
      p_save_version: saveVersion, p_save_data: save,
    })
    if (error) throw error
    if (!Number.isSafeInteger(data) || data < 1) throw new Error('Unexpected save revision')
    return data as number
  }

  async readSave(playthrough: string): Promise<RemoteSave | null> {
    await this.session()
    const { data, error } = await this.client.rpc('v12_read_save', { p_playthrough: playthrough })
    if (error) throw error
    if (!Array.isArray(data) || data.length > 1) throw new Error('Unexpected save response')
    return data.length ? data[0] as RemoteSave : null
  }

  async logProgress(playthrough: string, eventId: string, eventType: string, chapter: number, scene: number | null): Promise<void> {
    await this.session()
    const { error } = await this.client.rpc('v12_log_progress', {
      p_playthrough: playthrough, p_event_id: eventId, p_event_type: eventType, p_chapter: chapter, p_scene: scene,
    })
    if (error) throw error
  }
}




