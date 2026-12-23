import { storyStorageKey } from '../platform/storageKey'
import type { SupabaseClient } from '@supabase/supabase-js'

export let accountClient: SupabaseClient | undefined
let owner = ''
export let detectiveName = ''

export function bindAccount(client: SupabaseClient | undefined, id: string, name: string) {
  if (owner && owner !== id) throw new Error('Reload required')
  owner = id
  accountClient = client
  detectiveName = name
}

export function scopedKey(key: string) {
  if (['public-soft-launch','private-qa'].includes(import.meta.env.MODE) && !owner) throw new Error('Sign in required')
  return owner ? storyStorageKey(key,owner,'greyhaven') : key
}
