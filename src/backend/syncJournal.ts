import { scopedKey } from './accountScope'
import { openDB } from 'idb'
import type { PlayerBackend } from './playerBackend'

type Snapshot = { localRevision: number; saveVersion: number; save: unknown }
type Pending = Snapshot & { requestId: string; expectedRevision: number }
export type SyncState = {
  playerId: string; playthroughId: string; serverRevision: number; acknowledgedLocalRevision: number
  pending?: Pending; latest?: Snapshot
}

/** Durable staged snapshots; this does not alter the game's primary IndexedDB save. */
export class SyncJournal {
  private readonly databaseName: string
  constructor(databaseName = scopedKey('the-archive-cloud-journal')) { this.databaseName = databaseName }
  private db() {
    return openDB(this.databaseName, 1, { upgrade(db) { db.createObjectStore('runs', { keyPath: 'playthroughId' }) } })
  }

  async attach(playerId: string, playthroughId: string, serverRevision: number, acknowledgedLocalRevision = -1): Promise<void> {
    if (!playerId || !playthroughId || !Number.isSafeInteger(serverRevision) || serverRevision < 0 || !Number.isSafeInteger(acknowledgedLocalRevision) || acknowledgedLocalRevision < -1) throw new Error('Invalid cloud identity')
    const db = await this.db()
    try {
      const tx = db.transaction('runs', 'readwrite')
      const current = await tx.store.get(playthroughId) as SyncState | undefined
      if (current && (current.playerId !== playerId || current.serverRevision !== serverRevision)) {
        tx.abort(); await tx.done.catch(() => undefined); throw new Error('Cloud identity or revision mismatch')
      }
      if (!current) await tx.store.add({ playerId, playthroughId, serverRevision, acknowledgedLocalRevision } satisfies SyncState)
      await tx.done
    } finally { db.close() }
  }

  async stage(playerId: string, playthroughId: string, snapshot: Snapshot): Promise<void> {
    if (!Number.isSafeInteger(snapshot.localRevision) || snapshot.localRevision < 0 || !Number.isSafeInteger(snapshot.saveVersion) || snapshot.saveVersion < 1) throw new Error('Invalid snapshot')
    const db = await this.db()
    try {
      const tx = db.transaction('runs', 'readwrite')
      const state = await tx.store.get(playthroughId) as SyncState | undefined
      if (!state || state.playerId !== playerId) { tx.abort(); await tx.done.catch(() => undefined); throw new Error('Cloud identity mismatch') }
      const latest = state.latest ?? state.pending
      if (latest && snapshot.localRevision === latest.localRevision && JSON.stringify(snapshot) !== JSON.stringify({localRevision: latest.localRevision, saveVersion: latest.saveVersion, save: latest.save})) {
        tx.abort(); await tx.done.catch(() => undefined); throw new Error('Local revision has different contents')
      }
      if (snapshot.localRevision > Math.max(state.acknowledgedLocalRevision, latest?.localRevision ?? -1)) {
        state.latest = snapshot
        await tx.store.put(state)
      }
      await tx.done
    } finally { db.close() }
  }

  async inspect(playthroughId: string): Promise<SyncState | undefined> {
    const db = await this.db()
    try { return await db.get('runs', playthroughId) as SyncState | undefined } finally { db.close() }
  }

  /** Concurrent flushes reuse the same request; conflict or network failure leaves it durable. */
  async flush(playerId: string, playthroughId: string, backend: Pick<PlayerBackend, 'writeSave'>): Promise<void> {
    const db = await this.db()
    try {
      for (;;) {
        const tx = db.transaction('runs', 'readwrite')
        const state = await tx.store.get(playthroughId) as SyncState | undefined
        if (!state || state.playerId !== playerId) { tx.abort(); await tx.done.catch(() => undefined); throw new Error('Cloud identity mismatch') }
        if (!state.pending && state.latest) {
          state.pending = { ...state.latest, requestId: crypto.randomUUID(), expectedRevision: state.serverRevision }
          delete state.latest
          await tx.store.put(state)
        }
        const pending = state.pending
        await tx.done
        if (!pending) return
        const revision = await backend.writeSave(playthroughId, pending.requestId, pending.expectedRevision, pending.saveVersion, pending.save)
        if (revision !== pending.expectedRevision + 1) throw new Error('Unexpected cloud revision')
        const ack = db.transaction('runs', 'readwrite')
        const current = await ack.store.get(playthroughId) as SyncState | undefined
        if (!current || current.playerId !== playerId) { ack.abort(); await ack.done.catch(() => undefined); throw new Error('Cloud identity mismatch') }
        if (current.pending?.requestId === pending.requestId) {
          current.serverRevision = revision
          current.acknowledgedLocalRevision = pending.localRevision
          delete current.pending
          await ack.store.put(current)
        }
        await ack.done
      }
    } finally { db.close() }
  }
}
