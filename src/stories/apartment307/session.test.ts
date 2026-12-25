import { afterEach, describe, expect, it, vi } from 'vitest'
import { addChapter, chapterOf, clearChapters, loadedChapters, position, requiredChapters, type ChapterPackage } from './chapters'
import { createSession, memoryStorage } from './session'
import { SCENES } from './app/narrative'
import { MEDIA } from './app/media/manifest'
import { ENDING_TEXT, endingSummary } from './app/narrative/ending'
import { CALLS } from './app/media/registry'
import type { ChapterDef, SceneDef } from './app/engine/types'
import { registry } from '../../platform/manifest'
import { apartment307 } from './manifest.generated'

const counts = [2, 2, 2, 2, 2]
const scene = (c: number, i: number, extra: Partial<SceneDef> = {}): SceneDef =>
  ({ id: `ch0${c}_s${i}_t`, chapter: c, index: i, title: 'T', startConv: 'mia', steps: [{ k: 'msg', from: 'mia', text: `c${c}s${i}` }], ...extra })
const pkg = (c: number): ChapterPackage => ({
  chapter: { number: c, title: 'C' + c, objective: '', scenes: [scene(c, 1, c === 3 ? { steps: [{ k: 'call', id: 'zz_call', from: 'ryan', lines: [{ from: 'ryan', text: 'hi' }] }] } : {}), scene(c, 2)] } as ChapterDef,
  media: { ['m' + c]: { id: 'm' + c, chapter: c, scene: 1, sender: 'mia', type: 'image', purpose: '', description: 'd' + c, transcript: 'secret ' + c, status: 'final' } },
  files: ['f' + c + '.jpg'],
  ...(c === 5 ? { ending: { title: 'Apartment 307', verdict: 'V', routes: [['r', 'route']], moments: [], leaves: 'L', undecided: 'U', stayed: 'S', last: 'E' } } : {}),
} as ChapterPackage)

afterEach(() => { clearChapters(); delete CALLS.zz_call })

describe('Apartment 307 manifest', () => {
  it('passes the platform check with a pinned package for each of the five chapters, chapter 1 free', () => {
    expect(registry([apartment307], new Map([['apartment307', 1]])).get('apartment307')?.story.status).toBe('testing')
    expect(apartment307.episodes.map(e => [e.number, e.free, /^[a-f0-9]{64}$/.test(e.sha256 ?? '')])).toEqual(
      [[1, true, true], [2, false, true], [3, false, true], [4, false, true], [5, false, true]])
  })
})

describe('chapter packages', () => {
  it('map scene indexes to chapters and cloud positions', () => {
    expect([0, 1, 2, 9, 10].map(i => chapterOf(i, counts))).toEqual([1, 1, 2, 5, 6])
    expect(position({ sceneIdx: 3, finished: false }, counts)).toEqual({ episode: 2, scene: 2 })
    expect(position({ sceneIdx: 10, finished: true }, counts)).toEqual({ episode: 5, scene: 2 })
    expect(requiredChapters({ sceneIdx: 1, ack: 0, finished: false }, counts)).toBe(1)
    // the end card of chapter 1 was acknowledged but the save still points at its last scene
    expect(requiredChapters({ sceneIdx: 1, ack: 1, finished: false }, counts)).toBe(2)
    expect(requiredChapters({ sceneIdx: 10, ack: 5, finished: true }, counts)).toBe(5)
  })
  it('add chapters in order only, once, with their media, calls and (last) ending text', () => {
    expect(() => addChapter(2, pkg(2))).toThrow('order')
    addChapter(1, pkg(1)); addChapter(1, pkg(1))
    expect(SCENES.map(s => s.def.id)).toEqual(['ch01_s1_t', 'ch01_s2_t'])
    expect(MEDIA.m1.transcript).toBe('secret 1')
    expect(MEDIA.m2).toBeUndefined()
    for (const c of [2, 3, 4, 5]) addChapter(c, pkg(c))
    expect(loadedChapters()).toBe(5)
    expect(SCENES).toHaveLength(10)
    expect(CALLS.zz_call.scene).toBe('ch03_s1_t')
    expect(ENDING_TEXT.verdict).toBe('V')
    expect(endingSummary({ flags: ['r'] }).lines).toEqual(['V', 'route', 'S', 'E'])
  })
  it('ship no chapter text or ending in the app before packages load', () => {
    expect(SCENES).toHaveLength(0)
    expect(Object.keys(MEDIA)).toHaveLength(0)
    expect(ENDING_TEXT.verdict).toBe('')
  })
})

function context(opts: { checkpoint?: Record<string, unknown> | null; locked?: number[] } = {}) {
  const calls: string[] = []
  const saved: { episode: number; scene: number; state: Record<string, unknown> }[] = []
  const requested: number[] = []
  const ctx = {
    story: { saveSchema: 1, episodes: counts.map((scenes, i) => ({ number: i + 1, scenes, free: i === 0 })) },
    playerId: 'TA-0000000A',
    saves: {
      retry: vi.fn(async () => undefined),
      read: vi.fn(async () => opts.checkpoint ? { run_id: 'r', revision: 1, save_version: 1, episode: 1, scene: 1, snapshot: opts.checkpoint } : null),
      save: vi.fn(async (_prev: unknown, episode: number, scene: number, state: Record<string, unknown>) => { calls.push('save'); saved.push({ episode, scene, state }); return { run: 'r', revision: saved.length + 1 } }),
    },
    load: vi.fn(async (n: number) => { calls.push('load' + n); if (opts.locked?.includes(n)) throw Error('Access pending'); return pkg(n) }),
    media: vi.fn(async () => new Blob(['x'], { type: 'image/jpeg' })),
    access: [1],
    requestAccess: (n: number) => { requested.push(n) },
  }
  return { ctx: ctx as never, calls, saved, requested, raw: ctx }
}
const state = (extra: Record<string, unknown>) => ({ version: 2, startDate: '2026-12-25T00:00:00.000Z', sceneIdx: 0, pc: 0, tpc: [], convs: {}, bonds: {}, flags: [],
  choices: {}, contacts: [], media: [], completedChapters: [], ack: 0, finished: false, identity: { name: '', title: null, gender: null, pronouns: null }, day: 'Monday', minutes: 540, ...extra })

describe('Apartment 307 session', () => {
  it('starts a new player on chapter 1 with its media fetched', async () => {
    const t = context()
    const s = await createSession(t.ctx, memoryStorage({}, () => {}))
    expect(await s.start()).toBeNull()
    expect(t.calls).toEqual(['load1'])
    expect(s.resolve('media/f1.jpg')).toMatch(/^blob:/)
    expect(s.storage.getItem('apt307.save')).toBeNull()
    s.close()
  })
  it('restores the cloud save and loads every chapter it needs, including after an acknowledged end card', async () => {
    const t = context({ checkpoint: { ...state({ sceneIdx: 1, ack: 1, completedChapters: [1] }), story: 'apartment307' } })
    const s = await createSession(t.ctx, memoryStorage({}, () => {}))
    expect(await s.start()).toBeNull()
    expect(t.calls).toEqual(['load1', 'load2'])
    const restored = JSON.parse(s.storage.getItem('apt307.save')!)
    expect(restored.ack).toBe(1)
    expect(restored.story).toBeUndefined()
    s.close()
  })
  it('stops at a locked chapter so the player can unlock it', async () => {
    const t = context({ checkpoint: state({ sceneIdx: 2, ack: 1 }), locked: [2] })
    const s = await createSession(t.ctx, memoryStorage({}, () => {}))
    expect(await s.start()).toBe(2)
    expect(loadedChapters()).toBe(1)
  })
  it('saves the finished chapter before loading the next, and asks to unlock when it is locked', async () => {
    const t = context({ locked: [3] })
    const s = await createSession(t.ctx, memoryStorage({}, () => {}), { debounceMs: 60000 })
    await s.start()
    s.storage.setItem('apt307.save', JSON.stringify(state({ sceneIdx: 1 })))
    expect(await s.gate(2)).toBe(true)
    expect(t.calls).toEqual(['load1', 'save', 'load2'])
    expect(t.saved[0]).toMatchObject({ episode: 1, scene: 2 })
    s.storage.setItem('apt307.save', JSON.stringify(state({ sceneIdx: 3, ack: 1 })))
    expect(await s.gate(3)).toBe(false)
    expect(t.requested).toEqual([3])
    expect(t.saved.at(-1)).toMatchObject({ episode: 2, scene: 2 })
    expect(await s.gate(6)).toBe(true)
    s.close()
  })
  it('writes the save to the cloud once after a quiet moment, and keeps settings on this device per player', async () => {
    vi.useFakeTimers()
    try {
      const device = memoryStorage({}, () => {})
      const t = context()
      const s = await createSession(t.ctx, device, { debounceMs: 1000 })
      for (let i = 0; i < 5; i++) s.storage.setItem('apt307.save', JSON.stringify(state({ sceneIdx: 0, pc: i })))
      s.storage.setItem('apt307.settings', '{"speed":2}')
      expect(t.raw.saves.save).not.toHaveBeenCalled()
      await vi.advanceTimersByTimeAsync(1000)
      expect(t.raw.saves.save).toHaveBeenCalledTimes(1)
      expect(t.saved[0].state.pc).toBe(4)
      expect(device.getItem('apt307:settings:TA-0000000A')).toBe('{"speed":2}')
      expect(s.checkpoint).toMatchObject({ run_id: 'r', revision: 2 })
    } finally { vi.useRealTimers() }
  })
  it('keeps unsaved progress for the next write when the cloud write fails', async () => {
    const t = context()
    t.raw.saves.save.mockRejectedValueOnce(Error('offline'))
    const s = await createSession(t.ctx, memoryStorage({}, () => {}), { debounceMs: 60000 })
    s.storage.setItem('apt307.save', JSON.stringify(state({ sceneIdx: 1 })))
    await s.flush()
    expect(s.failures).toBe(1)
    expect(t.raw.saves.retry).toHaveBeenCalledTimes(2)
    await s.flush()
    expect(s.failures).toBe(0)
    expect(t.saved.at(-1)).toMatchObject({ episode: 1, scene: 2 })
    s.close()
  })
})
