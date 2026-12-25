import { accountClient } from './accountScope'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { publicBackendConfig } from './config'
import { resilientAuthFetch } from './resilientAuthFetch'

export type PlayerStart = { player_id: string; public_player_id: string; playthrough_id: string }
export type PlayerProfile = { player_id: string; public_player_id: string; display_name: string | null }
export type Playthrough = { playthrough_id: string; started_at: string; last_active_at: string; current_chapter: number | null; current_scene: number | null; status: string }
export type RemoteSave = { save_version: number; revision: number; save_data: unknown; updated_at: string }

/** Explicitly opt in with public project settings; callers must never pass a service key. */
export function createPlayerBackend(url: string, anonKey: string) {
  if(import.meta.env.VITE_BACKEND&&!['firebase','supabase'].includes(import.meta.env.VITE_BACKEND))throw Error('Unknown backend')
  if (import.meta.env.MODE === 'public-soft-launch'||import.meta.env.VITE_BACKEND==='firebase') {
    if (!accountClient) throw new Error('Sign in required')
    return new PlayerBackend(accountClient)
  }
  const config = publicBackendConfig(url, anonKey)
  if (!config) throw new Error('Supabase configuration is missing')
  const client = createClient(config.url, config.publishableKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }, global: { fetch: resilientAuthFetch(config.url) } })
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
    if (import.meta.env.MODE === 'public-soft-launch' || !allowCreate) throw new Error('Existing anonymous session unavailable; recovery is required')
    const result = await this.client.auth.signInAnonymously()
    if (result.error) throw result.error
    if (!result.data.session) throw new Error('Anonymous session unavailable')
  }

  async startGame(requestId: string, allowCreateIdentity = false, expectedPlayerId?: string): Promise<PlayerStart> {
    await this.session(allowCreateIdentity)
    if (expectedPlayerId) {
      const { data: sessionData, error: sessionError } = await this.client.auth.getSession()
      if (sessionError) throw sessionError
      if (sessionData.session?.user.id !== expectedPlayerId) throw new Error('Cloud identity changed; recovery is required')
    }
    const { data, error } = await this.client.rpc('v12_start_game', { p_request_id: requestId })
    if (error) throw error
    if (!Array.isArray(data) || data.length !== 1) throw new Error('Unexpected registration response')
    const player = data[0] as Partial<PlayerStart>
    if (!player.player_id || !player.public_player_id || !player.playthrough_id) throw new Error('Incomplete registration response')
    return player as PlayerStart
  }

  async accessToken(): Promise<string> {
    await this.session()
    const {data,error}=await this.client.auth.getSession()
    if(error)throw error
    if(!data.session?.access_token)throw new Error('Existing anonymous session unavailable; recovery is required')
    return data.session.access_token
  }

  async registerInterest(interest: 'CHAPTER_2' | 'FULL_GAME'): Promise<void> {
    await this.session()
    const { error } = await this.client.rpc('v12_register_interest', { p_interest: interest, p_consent: true })
    if (error) throw error
  }

  async profile(): Promise<PlayerProfile | null> {
    await this.session()
    const { data, error } = await this.client.rpc('v12_current_profile')
    if (error) throw error
    if (!Array.isArray(data) || data.length > 1) throw new Error('Unexpected profile response')
    return data.length ? data[0] as PlayerProfile : null
  }

  async playthroughs(): Promise<Playthrough[]> {
    await this.session()
    const { data, error } = await this.client.rpc('v12_list_playthroughs')
    if (error) throw error
    if (!Array.isArray(data)) throw new Error('Unexpected playthrough response')
    return data as Playthrough[]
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

  async logProgress(playthrough: string, eventId: string, eventType: string, chapter: number, scene: number | null, level?: number): Promise<void> {
    await this.session()
    const args = { p_playthrough: playthrough, p_event_id: eventId, p_event_type: eventType, p_chapter: chapter, p_scene: scene }
    if (eventType.startsWith('trace_') && level === undefined) throw new Error('TRACE level is required')
    const { error } = eventType.startsWith('trace_')
      ? await this.client.rpc('v12_log_trace', { ...args, p_level: level })
      : await this.client.rpc('v12_log_progress', args)
    if (error) throw error
  }
}









