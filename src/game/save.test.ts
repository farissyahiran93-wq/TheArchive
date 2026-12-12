import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { openDB } from 'idb'
import { registerPlayer } from './engine'
import { draftPhase03b, sendPhase03b } from './phase03b'
import { linkBoardPair } from './board'
import { clearPendingSave, discardPendingSave, listHistoricalSaves, loadGame, SaveConflictError, stagePendingSave, writeGame } from './save'
import { newGame, type GameSave } from './types'
import { flushGameWrites, resumeRuntime, useGameStore } from './store'

describe('IndexedDB save', () => {
  beforeEach(() => discardPendingSave())

  it('reuses metadata for the exact staged bytes and invalidates it if another journal replaces them', async () => {
    const base={...registerPlayer(newGame(),'Rae'),saveRevision:230}
    await writeGame(base)
    const key='the-archive-reboot:pending-save:v1'
    stagePendingSave({...base,saveRevision:231},230)
    const replacement={...base,saveRevision:232,choices:{reply:'keep this draft'}}
    sessionStorage.setItem(key,JSON.stringify({baseRevision:230,save:replacement}))
    clearPendingSave(231)
    expect(sessionStorage.getItem(key)).not.toBeNull()
    const loaded=await loadGame()
    expect(loaded.save).toEqual(replacement)
    expect(sessionStorage.getItem(key)).toBeNull()
  })

  it('recovers a compressed pending journal after session storage quota is exceeded', async () => {
    const base = { ...registerPlayer(newGame(),'Rae'), saveRevision: 50 }
    await writeGame(base)
    const pending = { ...base, saveRevision: 51, choices: { note: 'repeatable clue '.repeat(4000) } }
    const original = Storage.prototype.setItem
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function(this: Storage, key, value) {
      if (key === 'the-archive-reboot:pending-save:v1' && !value.startsWith('LZ1:')) throw new DOMException('quota', 'QuotaExceededError')
      return original.call(this, key, value)
    })
    try {
      expect(stagePendingSave(pending,50)).toBeDefined()
      expect(sessionStorage.getItem('the-archive-reboot:pending-save:v1')).toMatch(/^LZ1:/)
      const loaded = await loadGame()
      expect(loaded.recoveryRequired).toBeUndefined()
      expect(loaded.save).toEqual(pending)
      expect(sessionStorage.getItem('the-archive-reboot:pending-save:v1')).toBeNull()
    } finally { setItem.mockRestore() }
  })

  it('recovers the latest compressed journal after an earlier queued write commits', async () => {
    const base = { ...registerPlayer(newGame(),'Rae'), saveRevision: 60 }
    await writeGame(base)
    const first = { ...base, saveRevision: 61, choices: { note: 'repeatable clue '.repeat(4000) } }
    const second = { ...first, saveRevision: 62, choices: { ...first.choices, reply: 'draft' } }
    const original = Storage.prototype.setItem
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function(this: Storage, key, value) {
      if (key === 'the-archive-reboot:pending-save:v1' && !value.startsWith('LZ1:')) throw new DOMException('quota', 'QuotaExceededError')
      return original.call(this, key, value)
    })
    try {
      const receipt=stagePendingSave(first,60)
      expect(receipt).toBeDefined()
      expect(stagePendingSave(second,61)).toBeDefined()
      await writeGame(first,60,receipt)
      const loaded=await loadGame()
      expect(loaded.recoveryRequired).toBeUndefined()
      expect(loaded.save).toEqual(second)
    } finally { setItem.mockRestore() }
  })

  it('avoids repeating a known oversized uncompressed journal after quota failure', () => {
    const base = { ...registerPlayer(newGame(),'Rae'), saveRevision: 80, choices: { note: 'repeatable clue '.repeat(4000) } }
    const original = Storage.prototype.setItem
    let oversizedAttempts = 0
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function(this: Storage, key, value) {
      if (key === 'the-archive-reboot:pending-save:v1' && !value.startsWith('LZ1:')) {
        oversizedAttempts++
        throw new DOMException('quota', 'QuotaExceededError')
      }
      return original.call(this, key, value)
    })
    try {
      expect(stagePendingSave({...base,saveRevision:81},80)).toBeDefined()
      clearPendingSave(81)
      expect(stagePendingSave({...base,saveRevision:82},81)).toBeDefined()
      expect(oversizedAttempts).toBe(1)
    } finally { setItem.mockRestore() }
  })

  it('persists the latest of a burst of store updates to IndexedDB', async () => {
    await flushGameWrites()
    const base={...newGame(),saveRevision:70}
    await writeGame(base)
    useGameStore.setState({save:base,recoveryRequired:false,saveError:null})
    for(let i=0;i<40;i++)useGameStore.getState().setReduceMotion(i%2===0)
    await flushGameWrites()
    const loaded=await loadGame()
    expect(loaded.recoveryRequired).toBeUndefined()
    expect(loaded.save.saveRevision).toBe(110)
    expect(loaded.save.settings.reduceMotion).toBe(false)
  })

  it('survives load with identity, progress, knowledge, and events', async () => {
    const state = registerPlayer(newGame(), 'Rae', 'they/them')
    state.deliveredEvents.push('fixture.hello')
    state.knowledge.player.push('public.notice')
    await writeGame(state)
    const loaded = await loadGame()
    expect(loaded.error).toBeUndefined()
    expect(loaded.save.player?.name).toBe('Rae')
    expect(loaded.save.deliveredEvents).toContain('fixture.hello')
    expect(loaded.save.knowledge.player).toContain('public.notice')
  })

  it('blocks an unsupported save without overwriting the raw record', async () => {
    const db = await openDB('the-archive-reboot', 1)
    await db.put('saves', { schemaVersion: 99, player: { name: 'Keep me' } }, 'primary')
    const result = await loadGame()
    expect(result.recoveryRequired).toBe(true)
    expect(result.raw).toEqual({ schemaVersion: 99, player: { name: 'Keep me' } })
    expect(await db.get('saves', 'primary')).toEqual(result.raw)
  })

  it('blocks an incomplete current-schema save', async () => {
    const db = await openDB('the-archive-reboot', 1)
    await db.put('saves', { schemaVersion: 1, player: { name: 'Rae' } }, 'primary')
    const result = await loadGame()
    expect(result.recoveryRequired).toBe(true)
    expect(result.error).toMatch(/story position|incomplete/i)
  })

  it('offers both persisted and pending bytes for backup when the stored save is corrupt', async () => {
    const db = await openDB('the-archive-reboot',1)
    const corrupt = { schemaVersion: 99, player: { name: 'Keep me' } }
    await db.put('saves',corrupt,'primary')
    const pending = { ...registerPlayer(newGame(),'Rae'), saveRevision: 2 }
    stagePendingSave(pending,1)
    const result = await loadGame()
    expect(result.recoveryRequired).toBe(true)
    expect(result.raw).toEqual({ persisted: corrupt, pending })
    expect(await db.get('saves','primary')).toEqual(corrupt)
  })

  it('preserves a prior v1 save and rejects a stale second-tab write atomically', async () => {
    const db = await openDB('the-archive-reboot', 1)
    await db.clear('saves')
    const previous = { ...registerPlayer(newGame(),'Rae'), extraStoryFlag: 'keep-me' }
    await writeGame(previous)
    const loaded = (await loadGame()).save
    expect(loaded.saveRevision).toBeUndefined()
    const first = { ...loaded, saveRevision: 1, choices: { ...loaded.choices, first: 'sent' } }
    await writeGame(first,0)
    const stale = { ...loaded, saveRevision: 1, choices: { ...loaded.choices, second: 'from-other-tab' } }
    await expect(writeGame(stale,0)).rejects.toBeInstanceOf(SaveConflictError)
    const persisted = (await loadGame()).save
    expect(persisted.choices).toEqual({ first: 'sent' })
    expect((persisted as GameSave & { extraStoryFlag?: string }).extraStoryFlag).toBe('keep-me')
  })

  it('restores a selected but unsent reply and private Board link, then persists Send once', async () => {
    const db = await openDB('the-archive-reboot',1)
    await db.clear('saves')
    const initial = registerPlayer(newGame(),'Rae')
    const source = { ...initial, e01: { ...initial.e01!, sceneId: 'E01-S12' as const, editorChecked: true }, deliveredEvents: [...initial.deliveredEvents,'R01'], evidence: {
      E001: { id: 'E001', source: 'Public crop', collectedAt: 1, verified: false },
      E002: { id: 'E002', source: 'Current public copy', collectedAt: 2, verified: false },
    } }
    const draft = linkBoardPair(draftPhase03b(source,'P-S12-A'),'E001','E002')
    await writeGame(draft)
    const restored = (await loadGame()).save
    expect(restored.e01?.draftChoice).toBe('P-S12-A')
    expect(restored.e01?.boardLinks).toEqual(['E001|E002'])
    expect(restored.messages).toHaveLength(0)
    const sent = sendPhase03b(restored,100)
    await writeGame(sent)
    const afterSend = (await loadGame()).save
    expect(afterSend.messages.filter(message => message.id === 'player.P-S12-A')).toHaveLength(1)
    expect(afterSend.e01?.draftChoice).toBeUndefined()
    expect(sendPhase03b(afterSend,200)).toBe(afterSend)
  })

  it('replays an interrupted pending save only when the persisted base revision still matches', async () => {
    const db = await openDB('the-archive-reboot',1)
    await db.clear('saves')
    const base = { ...registerPlayer(newGame(),'Rae'), saveRevision: 3 }
    await writeGame(base)
    const pending = { ...base, saveRevision: 4, choices: { ...base.choices, draft: 'selected' } }
    stagePendingSave(pending,3)
    const recovered = await loadGame()
    expect(recovered.recoveryRequired).toBeUndefined()
    expect(recovered.save.choices.draft).toBe('selected')
    expect((await db.get('saves','primary') as GameSave).saveRevision).toBe(4)
    expect((await loadGame()).save.choices.draft).toBe('selected')
  })

  it('requires explicit recovery when a pending save has an intermediate or conflicting revision', async () => {
    const db = await openDB('the-archive-reboot',1)
    await db.clear('saves')
    const base = { ...registerPlayer(newGame(),'Rae'), saveRevision: 7 }
    const persisted = { ...base, saveRevision: 8, choices: { stored: 'confirmed' } }
    const pending = { ...base, saveRevision: 9, choices: { pending: 'last-action' } }
    await writeGame(persisted)
    stagePendingSave(pending,7)
    const result = await loadGame()
    expect(result.recoveryRequired).toBe(true)
    expect(result.raw).toEqual(pending)
    expect((await db.get('saves','primary') as GameSave).choices).toEqual({ stored: 'confirmed' })
  })

  it('recovers the latest snapshot when a prior queued write committed before reload', async () => {
    const base = { ...registerPlayer(newGame(),'Rae'), saveRevision: 20 }
    await writeGame(base)
    const first = { ...base, saveRevision: 21, choices: { reply: 'sent' } }
    const second = { ...first, saveRevision: 22, choices: { ...first.choices, next: 'draft' } }
    const firstReceipt = stagePendingSave(first,20)
    stagePendingSave(second,21)
    await writeGame(first,20,firstReceipt)
    expect((await loadGame()).save).toEqual(second)
    expect((await loadGame()).save).toEqual(second)
  })

  it('guards a committed revision with a receipt from a different journal', async () => {
    const base = { ...registerPlayer(newGame(),'Rae'), saveRevision: 30 }
    await writeGame(base)
    const other = { ...base, saveRevision: 31, choices: { other: 'sent' } }
    await writeGame(other,30,{revision:31,token:crypto.randomUUID()})
    stagePendingSave({...base,saveRevision:31},30)
    stagePendingSave({...base,saveRevision:32},31)
    const result = await loadGame()
    expect(result.recoveryRequired).toBe(true)
    expect(result.save).toEqual(other)
  })

  it('lets concurrent hydration of the same pending bytes finish idempotently', async () => {
    const db = await openDB('the-archive-reboot',1)
    await db.clear('saves')
    const base = { ...registerPlayer(newGame(),'Rae'), saveRevision: 11 }
    const pending = { ...base, saveRevision: 12, choices: { recovered: 'once' } }
    await writeGame(base)
    stagePendingSave(pending,11)
    const outcomes = await Promise.all([loadGame(),loadGame()])
    expect(outcomes.every(result => !result.recoveryRequired && result.save.choices.recovered === 'once')).toBe(true)
    expect((await db.get('saves','primary') as GameSave).saveRevision).toBe(12)
  })

  it('does not discard pending content when another tab used the same revision differently', async () => {
    const db = await openDB('the-archive-reboot',1)
    await db.clear('saves')
    const base = { ...registerPlayer(newGame(),'Rae'), saveRevision: 14 }
    const stored = { ...base, saveRevision: 15, choices: { fromOtherTab: 'kept' } }
    const pending = { ...base, saveRevision: 15, choices: { fromThisTab: 'backup' } }
    await writeGame(stored)
    stagePendingSave(pending,14)
    const result = await loadGame()
    expect(result.recoveryRequired).toBe(true)
    expect(result.raw).toEqual(pending)
    expect((await db.get('saves','primary') as GameSave).choices).toEqual(stored.choices)
  })

  it('persists the cloud registration request with the new local game', async () => {
    const db = await openDB('the-archive-reboot', 1)
    await db.clear('saves')
    useGameStore.setState({ save: newGame(), ready: true, recoveryRequired: false, saveError: null })
    const request = '11111111-1111-4111-8111-111111111111'
    expect(await useGameStore.getState().restartStory(request)).toBe(true)
    expect((await loadGame()).save.cloudRegistrationRequest).toBe(request)
  })

  it('links an existing local investigation without replacing its progress', async () => {
    const db=await openDB('the-archive-reboot',1)
    await db.clear('saves')
    const initial={...registerPlayer(newGame(),'Rae'),saveRevision:1}
    await writeGame(initial)
    useGameStore.setState({save:initial,ready:true,recoveryRequired:false,saveError:null})
    resumeRuntime()
    useGameStore.getState().attachCloudRegistration('22222222-2222-4222-8222-222222222222')
    await flushGameWrites()
    const loaded=(await loadGame()).save
    expect(loaded.player).toEqual(initial.player)
    expect(loaded.cloudRegistrationRequest).toBe('22222222-2222-4222-8222-222222222222')
    expect(loaded.saveRevision).toBe(2)
  })
  it('restarts only the reboot save and preserves Reduce Motion and unrelated storage', async () => {
    const db = await openDB('the-archive-reboot', 1)
    await db.clear('saves')
    localStorage.setItem('the-archive:game-save:v1', 'legacy-save-sentinel')
    localStorage.setItem('the-archive-reboot:appearance:v1', 'dark')
    localStorage.setItem('the-archive-reboot:audio:v1', '{"effects":false,"music":true}')
    const initial = { ...registerPlayer(newGame(), 'Rae'), cloudRegistrationRequest: '11111111-1111-4111-8111-111111111111', saveRevision: 4, settings: { reduceMotion: true }, relationships: { ...newGame().relationships, sophie: { trust: 2, affinity: 3, suspicion: 1, romance: 0 } } }
    await writeGame(initial)
    useGameStore.setState({ save: initial, ready: true, recoveryRequired: false, saveError: null })
    expect(await useGameStore.getState().restartStory()).toBe(true)
    const fresh = (await loadGame()).save
    expect(fresh.player).toBeNull()
    expect(fresh.prologue).toBeUndefined()
    expect(fresh.e01).toBeUndefined()
    expect(fresh.messages).toEqual([])
    expect(fresh.choices).toEqual({})
    expect(fresh.evidence).toEqual({})
    expect(fresh.knowledge.player).toEqual([])
    expect(fresh.relationships.sophie.trust).toBe(0)
    expect(fresh.settings.reduceMotion).toBe(true)
    expect(fresh.saveRevision).toBe(5)
    expect(fresh.chapter1Edition).toBe('ch01-v2-10')
    const archives=await listHistoricalSaves()
    expect(archives).toHaveLength(1)
    expect(archives[0].save).toEqual(initial)
    expect(await useGameStore.getState().restoreHistorical(archives[0].key)).toBe(true)
    const restored=(await loadGame()).save
    expect(restored.player?.name).toBe('Rae')
    expect(restored.cloudRegistrationRequest).toBeUndefined()
    expect(restored.cloudSyncSuspended).toBe(true)
    expect(restored.relationships.sophie).toEqual(initial.relationships.sophie)
    expect(restored.chapter1Edition).toBeUndefined()
    expect((await listHistoricalSaves()).some(item=>item.save.chapter1Edition==='ch01-v2-10')).toBe(true)
    expect(localStorage.getItem('the-archive:game-save:v1')).toBe('legacy-save-sentinel')
    expect(localStorage.getItem('the-archive-reboot:appearance:v1')).toBe('dark')
    expect(localStorage.getItem('the-archive-reboot:audio:v1')).toBe('{"effects":false,"music":true}')
  })
})


