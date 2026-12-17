import { scopedKey } from './accountScope'
import { openDB } from 'idb'
import type { PlayerBackend, PlayerStart } from './playerBackend'

type Registration = { requestId: string; order?: number; result?: PlayerStart }
type Lock = <T>(fn: () => Promise<T>) => Promise<T>
const browserLock: Lock = async fn => {
  if (!navigator.locks) throw new Error('Cloud registration requires browser lock support')
  return navigator.locks.request('greyhaven-cloud-registration', fn)
}

/** Durable idempotent registration, shared across tabs. No secrets are stored here. */
export class RegistrationQueue {
  private readonly name: string
  private readonly lock: Lock
  constructor(name = scopedKey('the-archive-cloud-registration'), lock: Lock = browserLock) { this.name = name; this.lock = lock }
  private db() {
    return openDB(this.name, 1, { upgrade(db) { db.createObjectStore('state') } })
  }
  async enqueue(requestId: string): Promise<void> {
    const db = await this.db()
    try {
      const tx = db.transaction('state', 'readwrite')
      const key = `request:${requestId}`
      if (!await tx.store.get(key)) {
        const order = ((await tx.store.get('nextOrder')) as number | undefined ?? 0) + 1
        await tx.store.put(order, 'nextOrder')
        await tx.store.put({ requestId, order } satisfies Registration, key)
      }
      await tx.done
    } finally { db.close() }
  }
  async result(requestId: string): Promise<PlayerStart | undefined> {
    const db = await this.db()
    try { return ((await db.get('state', `request:${requestId}`)) as Registration | undefined)?.result } finally { db.close() }
  }
  async syncProgress(requestId: string, events: { type: string; chapter: number; scene: number | null; eventId?: string; level?: number }[], backend: Pick<PlayerBackend, 'logProgress'>): Promise<void> {
    return this.lock(async () => {
      const db = await this.db()
      try {
        const registration = await db.get('state', `request:${requestId}`) as Registration | undefined
        if (!registration?.result) throw new Error('Player registration is pending')
        for (const event of events) {
          const key = `progress:${requestId}:${event.eventId ?? `${event.type}:${event.chapter}:${event.scene ?? 'chapter'}`}`
          let receipt = await db.get('state', key) as { eventId: string; sent: boolean } | undefined
          if (!receipt) { receipt = { eventId: event.eventId ?? crypto.randomUUID(), sent: false }; await db.put('state', receipt, key) }
          if (receipt.sent) continue
          if (event.level === undefined) await backend.logProgress(registration.result.playthrough_id, receipt.eventId, event.type, event.chapter, event.scene)
          else await backend.logProgress(registration.result.playthrough_id, receipt.eventId, event.type, event.chapter, event.scene, event.level)
          await db.put('state', { ...receipt, sent: true }, key)
        }
      } finally { db.close() }
    })
  }
  async syncName(requestId: string, name: string, backend: Pick<PlayerBackend, 'setName'>): Promise<void> {
    const clean = name.trim()
    if (!clean) return
    return this.lock(async () => {
      const db = await this.db()
      try {
        const registration = await db.get('state', `request:${requestId}`) as Registration | undefined
        if (!registration?.result) throw new Error('Player registration is pending')
        const key = `name:${requestId}`
        let receipt = await db.get('state', key) as { name: string; eventId: string; sent: boolean } | undefined
        if (!receipt || receipt.name !== clean) {
          receipt = { name: clean, eventId: crypto.randomUUID(), sent: false }
          await db.put('state', receipt, key)
        }
        if (receipt.sent) return
        await backend.setName(registration.result.playthrough_id, receipt.eventId, clean)
        await db.put('state', { ...receipt, sent: true }, key)
      } finally { db.close() }
    })
  }
  async drain(backend: Pick<PlayerBackend, 'startGame'>): Promise<void> {
    return this.lock(async () => {
      const db = await this.db()
      try {
        const keys = (await db.getAllKeys('state')).filter((key): key is string => typeof key === 'string' && key.startsWith('request:'))
        const items = await Promise.all(keys.map(async key => ({ key, item: await db.get('state', key) as Registration })))
        items.sort((a,b) => (a.item.order ?? 0) - (b.item.order ?? 0) || a.key.localeCompare(b.key))
        for (const { key, item } of items) {
          if (item.result) continue
          const knownPlayer = await db.get('state', 'playerId') as string | undefined
          const result = await backend.startGame(item.requestId, !knownPlayer, knownPlayer)
          if (knownPlayer && result.player_id !== knownPlayer) throw new Error('Cloud identity changed; recovery is required')
          const tx = db.transaction('state', 'readwrite')
          const latest = await tx.store.get(key) as Registration | undefined
          const identity = await tx.store.get('playerId') as string | undefined
          if (!latest || (identity && identity !== result.player_id)) { tx.abort(); await tx.done.catch(() => undefined); throw new Error('Cloud identity changed; recovery is required') }
          await tx.store.put(result.player_id, 'playerId')
          await tx.store.put({ ...latest, result } satisfies Registration, key)
          await tx.done
        }
      } finally { db.close() }
    })
  }
}




