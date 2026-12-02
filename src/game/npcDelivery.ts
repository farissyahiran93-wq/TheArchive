import type { CharacterId } from './types'
import { typingFactor } from './menuPreferences'

const rhythm: Record<CharacterId | 'unknown', number> = { unknown: 1.06, sophie: 1.22, maya: 1, lucas: .8, eli: 1.08, nora: 1.3, daniel: 1.35, noah: .87, ana: 1.04 }

/** Stable pacing avoids a changed deadline after refresh and keeps each actor recognisable. */
export function npcDeliveryDelay(actor: CharacterId | 'unknown', text: string, sequence = 0, context: 'normal' | 'urgent' | 'reflective' = 'normal'): number {
  const words = text.trim().split(/\s+/u).length
  const base = Math.max(2_200, Math.min(9_000, 1_700 + words * 240))
  const variation = ((sequence * 271 + text.length * 17) % 401) - 200
  const contextFactor = context === 'urgent' ? .78 : context === 'reflective' ? 1.15 : 1
  return Math.round(Math.max(1_500, Math.min(10_000, Math.round(base * rhythm[actor] * contextFactor + variation))) * typingFactor())
}
