import { scopedKey } from './accountScope'
import { openDB } from 'idb'
import type { PlayerBackend } from './playerBackend'

export interface SaveOperation {
  requestId: string
  playerId: string
  playthroughId: string
  expectedRevision: number
  saveVersion: number
  save: unknown
}
interface StoredOperation extends SaveOperation { sequence?: number }

/** Separate outbox: never changes or removes the existing gameplay save. */
export class SaveOutbox {
  private readonly databaseName: string
  constructor(databaseName = scopedKey('the-archive-cloud-outbox')) { this.databaseName = databaseName }

  private db() {
    return openDB(this.databaseName, 1, { upgrade(db) {
      const store = db.createObjectStore('saveOperations', { keyPath: 'sequence', autoIncrement: true })
      store.createIndex('requestId', 'requestId', { unique: true })
    } })
  }

  async enqueue(operation: SaveOperation): Promise<void> {
    const db = await this.db()
    try {
      const tx = db.transaction('saveOperations', 'readwrite')
      const existing = await tx.store.index('requestId').get(operation.requestId) as StoredOperation | undefined
      if (existing) {
        const { sequence: _sequence, ...old } = existing
        if (JSON.stringify(old) !== JSON.stringify(operation)) {
          tx.abort()
          await tx.done.catch(() => undefined)
          throw new Error('Save request ID was reused with different data')
        }
      } else await tx.store.add(operation)
      await tx.done
    } finally { db.close() }
  }

  /** Stops on network errors or revision conflicts; the queued data remains intact. */
  async flush(playerId: string, playthroughId: string, backend: Pick<PlayerBackend, 'writeSave'>): Promise<number> {
    const db = await this.db()
    let count = 0
    try {
      for (;;) {
        const all = await db.getAll('saveOperations') as StoredOperation[]
        const operation = all.find(item => item.playerId === playerId && item.playthroughId === playthroughId)
        if (!operation || operation.sequence === undefined) return count
        await backend.writeSave(operation.playthroughId, operation.requestId, operation.expectedRevision, operation.saveVersion, operation.save)
        await db.delete('saveOperations', operation.sequence)
        count++
      }
    } finally { db.close() }
  }
}


