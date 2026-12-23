import { canContinueCampaign, compatibilityFixturesEnabled } from './campaign'
import { episodeOf } from '../platform/episode'
import { scopedKey } from '../backend/accountScope'
import { openDB } from 'idb'
import { decompressFromUTF16 } from 'lz-string'
import { compressJournal as compressToUTF16 } from './journalCompression'
import { newGame, type GameSave } from './types'
import { normalizeSave } from './engine'

export const DB_NAME = scopedKey('the-archive-reboot')
const KEY = 'primary'
const RECEIPT_KEY = 'primary:write-receipt'
type WriteReceipt = { revision: number; token: string }
const ARCHIVE_PREFIX = 'historical-save:'
const PENDING_KEY = scopedKey('the-archive-reboot:pending-save:v1')
const COMPRESSED_PENDING_PREFIX = 'LZ1:'
// The representative browser journal exceeded quota around 5.4 million
// characters. Compress large snapshots before attempting a synchronous write.
const LARGE_JOURNAL_CHARS = 4_500_000
// Once this tab hits its sessionStorage limit, stop retrying an uncompressed
// journal on every state change. IndexedDB remains the authoritative store.
let preferCompressedPending = false

type PendingSave = { baseRevision: number; save: GameSave; receipts?: WriteReceipt[] }
type JournalMetadata = { baseRevision: number; revision: number; receipts: WriteReceipt[] }
// Session storage remains the recovery source. Cache only metadata keyed by the
// exact bytes we wrote, so a different journal is still parsed and validated.
let stagedJournal: { raw: string; metadata: JournalMetadata } | undefined

/** The Chapter 1 candidate must never normalize or overwrite a later-campaign save. */
export function hasLaterCampaignState(value: unknown): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const data = value as Record<string, unknown>
  if (['chapter2Access','chapter2Warning','chapter2Discussion','chapter2Recovery','chapter2Finale','chapter3','chapter4','chapter5'].some(key => data[key] != null)) return true
  return Array.isArray(data.deliveredEvents) && data.deliveredEvents.some(event => typeof event === 'string' && (/^TA-S(?:1[1-9]|[2-5][0-9])(?:-|$)/.test(event) || /^TA-CH0[2-5]-(?:COMPLETE|ELIGIBLE)/.test(event)))
}
/** A public-only build cannot safely resume the excluded historical Scene 10 graph. */
export function hasExcludedHistoricalScene(value: unknown): boolean {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const data=value as Record<string, unknown>
  if(data.e01!=null)return true
  const chapter=data.chapter1
  return !!chapter && typeof chapter === 'object' && !Array.isArray(chapter) && (chapter as Record<string, unknown>).inventorySheet != null
}
function parsePendingJournal(raw: string): PendingSave {
  const decoded = raw.startsWith(COMPRESSED_PENDING_PREFIX)
    ? decompressFromUTF16(raw.slice(COMPRESSED_PENDING_PREFIX.length))
    : raw
  if (!decoded) throw new Error('Invalid pending save compression')
  return JSON.parse(decoded) as PendingSave
}

function readPendingJournal(): PendingSave | undefined {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY)
    return raw ? parsePendingJournal(raw) : undefined
  } catch { return undefined }
}

function pendingSave(value = readPendingJournal()): PendingSave | null {
  try {
    if (!value || !Number.isSafeInteger(value.baseRevision) || value.baseRevision < 0) return null
    const receipts = Array.isArray(value.receipts)
      ? value.receipts.filter(entry => entry && Number.isSafeInteger(entry.revision) && typeof entry.token === 'string')
      : []
    return {...value,receipts,save:normalizeSave(value.save)}
  } catch { return null }
}

function journalMetadata(raw: string | null): JournalMetadata | undefined {
  if (!raw) return undefined
  if (stagedJournal?.raw === raw) return stagedJournal.metadata
  try {
    const pending = pendingSave(parsePendingJournal(raw))
    if (!pending) return undefined
    const metadata = { baseRevision: pending.baseRevision, revision: pending.save.saveRevision ?? 0, receipts: pending.receipts ?? [] }
    stagedJournal = { raw, metadata }
    return metadata
  } catch { return undefined }
}

export function stagePendingSave(save: GameSave, expectedRevision: number): WriteReceipt | undefined {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY)
    const prior = journalMetadata(raw)
    const receipt = { revision: save.saveRevision ?? 0, token: crypto.randomUUID() }
    const baseRevision = prior?.baseRevision ?? expectedRevision
    const receipts = [...(prior?.receipts ?? []), receipt]
    const serialized = JSON.stringify({baseRevision,save,receipts} satisfies PendingSave)
    const useCompression = serialized.length >= LARGE_JOURNAL_CHARS
      || preferCompressedPending || !!raw?.startsWith(COMPRESSED_PENDING_PREFIX)
    const store = (encoded: string) => {
      sessionStorage.setItem(PENDING_KEY, encoded)
      stagedJournal = {raw:encoded,metadata:{baseRevision,revision:receipt.revision,receipts}}
    }
    try {
      if (useCompression) {
        const compressed = COMPRESSED_PENDING_PREFIX + compressToUTF16(serialized)
        store(compressed.length < serialized.length ? compressed : serialized)
      } else store(serialized)
    }
    catch (error) {
      if (!(error instanceof DOMException) || error.name !== 'QuotaExceededError') throw error
      // A compressed attempt already failed: do not retry the same payload.
      if (useCompression) throw error
      preferCompressedPending = true
      const compressed=COMPRESSED_PENDING_PREFIX+compressToUTF16(serialized)
      if (compressed.length >= serialized.length) throw error
      store(compressed)
    }
    return receipt
  } catch { /* IndexedDB remains the primary store; a failed journal never blocks play. */ }
}

export function clearPendingSave(revision: number): void {
  try {
    if (journalMetadata(sessionStorage.getItem(PENDING_KEY))?.revision === revision) {
      sessionStorage.removeItem(PENDING_KEY)
      stagedJournal = undefined
    }
  } catch { /* Best effort. */ }
}

export function discardPendingSave(): void {
  try { sessionStorage.removeItem(PENDING_KEY) } catch { /* Best effort. */ }
  stagedJournal = undefined
  preferCompressedPending = false
}

function publicEditionRejects(...values: unknown[]): boolean {
  if (import.meta.env.MODE !== 'public-soft-launch') return false
  const limit = Number(import.meta.env.VITE_RUNTIME_EPISODE) || 1
  return values.some(value => hasExcludedHistoricalScene(value) ||
    (limit === 1 ? hasLaterCampaignState(value) : episodeOf(value) > limit))
}

export class SaveConflictError extends Error {
  constructor() { super('This save changed in another tab.') }
}

async function database() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('saves')) db.createObjectStore('saves')
    },
  })
}

export async function restoreEmptyDevice(raw: unknown) {
  if (publicEditionRejects(raw, undefined)) throw new Error('Unsupported chapter')
  const save = normalizeSave(raw)
  const db = await database()
  try {
    if (readPendingJournal()) throw new SaveConflictError()
    await db.add('saves', save, KEY)
  } finally { db.close() }
}

export async function loadGame(): Promise<{ save: GameSave; error?: string; recoveryRequired?: boolean; raw?: unknown }> {
  let raw: unknown
  try {
    const db = await database()
    const tx = db.transaction('saves','readwrite')
    try {
      const journal = readPendingJournal()
      const pendingRaw = journal?.save
      const [storedRaw, receipt] = await Promise.all([
        tx.store.get(KEY), tx.store.get(RECEIPT_KEY) as Promise<WriteReceipt | undefined>,
      ])
      raw = storedRaw
      if (publicEditionRejects(raw,pendingRaw)) {
        await tx.done
        return {save:newGame(),recoveryRequired:true,raw:{persisted:raw,pending:pendingRaw},error:'This save contains later-chapter progress or a historical investigation unavailable in this Chapter 1 edition. Your original save remains unchanged.'}
      }
      const pending = journal ? pendingSave(journal) : null
      const stored = raw === undefined ? newGame() : normalizeSave(raw)
      if (!pending) {
        await tx.done
        return { save: stored }
      }
      const storedRevision = stored.saveRevision ?? 0
      const latestRevision = pending.save.saveRevision ?? 0
      const sameRevision = storedRevision === latestRevision
      const sameSnapshot = sameRevision && JSON.stringify(stored) === JSON.stringify(pending.save)
      const committedAncestor = receipt?.revision === storedRevision && pending.receipts?.some(
        candidate => candidate.revision === storedRevision && candidate.token === receipt.token,
      )
      if (!sameRevision && storedRevision < latestRevision && (storedRevision === pending.baseRevision || committedAncestor)) {
        await tx.store.put(pending.save, KEY)
        const latestReceipt = pending.receipts?.find(candidate => candidate.revision === latestRevision)
        if (latestReceipt) await tx.store.put(latestReceipt, RECEIPT_KEY)
        else await tx.store.delete(RECEIPT_KEY)
        await tx.done
        clearPendingSave(latestRevision)
        return { save: pending.save }
      }
      await tx.done
      if (sameSnapshot) {
        clearPendingSave(latestRevision)
        return { save: stored }
      }
      return { save: stored, recoveryRequired: true, raw: pending.save, error: sameRevision
        ? 'The stored and pending saves have the same revision but different content. Download the pending local backup before choosing which version to keep.'
        : 'A previous write was interrupted after some progress was stored. Download the pending local backup before choosing which version to keep.' }
    } catch (error) {
      try { tx.abort() } catch { /* The transaction may already be closed. */ }
      await tx.done.catch(() => undefined)
      throw error
    }
  } catch (error) {
    const pending = pendingSave()
    return { save: newGame(), error: error instanceof Error ? error.message : 'Save could not be loaded', recoveryRequired: true, raw: pending ? { persisted: raw, pending: pending.save } : raw }
  }
}

export async function writeGame(save: GameSave, expectedRevision?: number, receipt?: WriteReceipt): Promise<void> {
  const db = await database()
  const tx = db.transaction('saves','readwrite')
  if (expectedRevision !== undefined || import.meta.env.MODE === 'public-soft-launch') {
    const stored = await tx.store.get(KEY) as GameSave | undefined
    if (publicEditionRejects(stored,save)) { tx.abort(); await tx.done.catch(() => undefined); throw new Error('Later-chapter saves cannot be written by this edition.') }
    if (expectedRevision !== undefined && (stored?.saveRevision ?? 0) !== expectedRevision) {
      tx.abort()
      await tx.done.catch(() => undefined)
      throw new SaveConflictError()
    }
  }
  await tx.store.put(save, KEY)
  if (receipt) await tx.store.put(receipt, RECEIPT_KEY)
  else await tx.store.delete(RECEIPT_KEY)
  await tx.done
}

/** Keep the exact historical investigation before an explicit new game. */
export async function archiveAndReplaceGame(previous: GameSave, fresh: GameSave): Promise<void> {
  const db = await database()
  const tx = db.transaction('saves','readwrite')
  const stored = await tx.store.get(KEY) as GameSave | undefined
  if (publicEditionRejects(stored,previous,fresh)) { tx.abort(); await tx.done.catch(() => undefined); throw new Error('Later-chapter saves cannot be replaced by this edition.') }
  if ((stored?.saveRevision ?? 0) !== (previous.saveRevision ?? 0)) {
    tx.abort(); await tx.done.catch(() => undefined); throw new SaveConflictError()
  }
  if (stored && (stored.player || stored.prologue || stored.chapter1 || stored.chapter2Access || stored.e01)) {
    await tx.store.put(stored, `${ARCHIVE_PREFIX}${Date.now()}:${crypto.randomUUID()}`)
  }
  await tx.store.put(fresh, KEY)
  await tx.store.delete(RECEIPT_KEY)
  await tx.done
}

export async function listHistoricalSaves(): Promise<{key:string; save:GameSave}[]> {
  const db=await database()
  const keys=await db.getAllKeys('saves')
  const archives=keys.filter((key):key is string=>typeof key==='string'&&key.startsWith(ARCHIVE_PREFIX)).sort().reverse()
  return Promise.all(archives.map(async key=>({key,save:normalizeSave(await db.get('saves',key))})))
}

export async function restoreHistoricalSave(key:string, current:GameSave):Promise<GameSave>{
  if(!key.startsWith(ARCHIVE_PREFIX))throw Error('Invalid archive key')
  const db=await database(),tx=db.transaction('saves','readwrite')
  const stored=await tx.store.get(KEY) as GameSave | undefined
  if((stored?.saveRevision??0)!==(current.saveRevision??0)){tx.abort();await tx.done.catch(()=>undefined);throw new SaveConflictError()}
  const archived=await tx.store.get(key)
  if(archived===undefined){tx.abort();await tx.done.catch(()=>undefined);throw Error('Historical save unavailable')}
  if(publicEditionRejects(stored,current,archived)){tx.abort();await tx.done.catch(()=>undefined);throw Error('Later-chapter saves cannot be restored by this edition.') }
  const restored={...normalizeSave(archived),saveRevision:(current.saveRevision??0)+1}
  // An archived snapshot must never silently overwrite the current cloud revision.
  if (current.cloudRegistrationRequest || current.cloudSyncSuspended || restored.cloudRegistrationRequest) restored.cloudSyncSuspended = true
  delete restored.cloudRegistrationRequest
  if(!compatibilityFixturesEnabled&&!canContinueCampaign(restored)){tx.abort();await tx.done.catch(()=>undefined);throw Error('This archived save is available as a download.') }
  if(stored)await tx.store.put(stored,`${ARCHIVE_PREFIX}${Date.now()}:${crypto.randomUUID()}`)
  await tx.store.put(restored,KEY)
  await tx.store.delete(RECEIPT_KEY)
  await tx.done
  return restored
}

/** Separate playthrough slots never replace the primary investigation. */
export async function loadScenePlaythrough(number: number, capturedAt: number): Promise<GameSave | undefined> {
  const db = await database()
  const raw = await db.get('saves', `scene-playthrough:${number}:${capturedAt}`)
  if (publicEditionRejects(raw)) throw new Error('Later-chapter saves cannot be opened by this edition.')
  return raw === undefined ? undefined : normalizeSave(raw)
}

export async function writeScenePlaythrough(number: number, capturedAt: number, save: GameSave, expectedRevision?: number): Promise<void> {
  const db = await database(), tx = db.transaction('saves', 'readwrite'), key = `scene-playthrough:${number}:${capturedAt}`
  if (expectedRevision !== undefined || import.meta.env.MODE === 'public-soft-launch') {
    const stored = await tx.store.get(key) as GameSave | undefined
    if (publicEditionRejects(stored,save)) { tx.abort(); await tx.done.catch(() => undefined); throw new Error('Later-chapter saves cannot be written by this edition.') }
    if (expectedRevision !== undefined && (stored?.saveRevision ?? 0) !== expectedRevision) {
      tx.abort(); await tx.done.catch(() => undefined); throw new SaveConflictError()
    }
  }
  await tx.store.put(save, key)
  await tx.done
}

export async function downloadBackup(save: unknown): Promise<void> {
  const blob = new Blob([JSON.stringify(save, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'the-archive-save-backup.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

