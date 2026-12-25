// The Apartment 307 session inside The Archive: cloud save, chapter packages, media and the chapter gate.
// React-free so it can be tested; adapter.tsx mounts the app once start() has resolved.
import type { Adapter } from '../../platform/integrations'
import type { Checkpoint } from '../../platform/storyService'
import { addChapter, chapterFiles, isChapterPackage, loadedChapters, position, requiredChapters } from './chapters'
import { migrate } from './app/state/save'
import type { GameState } from './app/engine/runtime'

type Context = Parameters<Adapter>[0]
const SAVE = 'apt307.save'
const SETTINGS = 'apt307.settings'

/** In-memory Storage for the app; writes to the save key are synced to the cloud. Settings persist on this device per player. */
export function memoryStorage(seed: Record<string, string>, onWrite: (key: string, value: string) => void): Storage {
  const m = new Map(Object.entries(seed))
  return {
    get length() { return m.size },
    clear: () => m.clear(),
    getItem: k => m.get(k) ?? null,
    key: i => [...m.keys()][i] ?? null,
    removeItem: k => { m.delete(k) },
    setItem: (k, v) => { m.set(k, String(v)); onWrite(k, String(v)) },
  }
}

export type Session = Awaited<ReturnType<typeof createSession>>

export async function createSession(ctx: Context, device: Storage, opts: { debounceMs?: number; parallel?: number } = {}) {
  const counts = ctx.story.episodes.map(e => e.scenes)
  const settingsKey = 'apt307:settings:' + ctx.playerId
  const urls = new Map<string, string>()
  let checkpoint: Checkpoint | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let dirty = false
  let running: Promise<void> = Promise.resolve()
  let failures = 0

  // 1. Cloud save: finish any write that did not complete, then read the latest checkpoint.
  try { await ctx.saves.retry() } catch { /* an older draft that conflicts is kept by storyService for review */ }
  checkpoint = await ctx.saves.read()
  let state: GameState | null = null
  if (checkpoint?.snapshot) {
    const { story: _story, ...snapshot } = checkpoint.snapshot as Record<string, unknown>
    state = migrate(snapshot)
  }

  const storage = memoryStorage({
    ...(state ? { [SAVE]: JSON.stringify(state) } : {}),
    ...(device.getItem(settingsKey) ? { [SETTINGS]: device.getItem(settingsKey)! } : {}),
  }, (key, value) => {
    if (key === SETTINGS) { try { device.setItem(settingsKey, value) } catch { /* private mode */ } }
    if (key === SAVE) schedule()
  })

  function schedule() {
    dirty = true
    clearTimeout(timer)
    timer = setTimeout(() => { void flush() }, opts.debounceMs ?? 8000)
  }
  /** Writes the latest save to the cloud now (one write at a time). */
  async function flush() {
    clearTimeout(timer)
    const run = running.then(async () => {
      if (!dirty) return
      dirty = false
      const raw = storage.getItem(SAVE)
      if (!raw) return
      const current = JSON.parse(raw) as GameState
      const { episode, scene } = position(current, counts)
      try {
        const result = await ctx.saves.save(checkpoint, episode, scene, current as unknown as Record<string, unknown>) as { run: string; revision: number }
        checkpoint = { run_id: result.run, revision: result.revision, save_version: ctx.story.saveSchema, episode, scene, snapshot: {} }
        failures = 0
      } catch {
        dirty = true
        failures++
        try { await ctx.saves.retry() } catch { /* stays pending; retried on the next write */ }
      }
    })
    running = run.catch(() => {})
    return run
  }

  // 2. Chapters: load each package in order and fetch its media.
  async function loadChapter(n: number) {
    if (n <= loadedChapters()) return fetchMedia(n, chapterFiles.get(n) ?? [])
    const pkg = await ctx.load(n)
    if (!isChapterPackage(pkg, n)) throw Error('Incorrect chapter package')
    await fetchMedia(n, pkg.files)
    addChapter(n, pkg)
  }
  async function fetchMedia(n: number, files: readonly string[]) {
    const queue = files.filter(name => !urls.has('media/' + name))
    const worker = async () => {
      for (let name = queue.shift(); name !== undefined; name = queue.shift()) {
        const blob = await ctx.media(n, name)
        urls.set('media/' + name, URL.createObjectURL(blob))
      }
    }
    await Promise.all(Array.from({ length: Math.min(opts.parallel ?? 6, queue.length) }, worker))
  }
  const locked = (e: unknown) => e instanceof Error && e.message === 'Access pending'

  /** Loads what the save needs. Returns the first chapter that is locked for this account, or null. */
  async function start(): Promise<number | null> {
    const need = state ? requiredChapters(state, counts) : 1
    for (let n = 1; n <= need; n++) {
      try { await loadChapter(n) } catch (e) { if (locked(e)) return n; throw e }
    }
    return null
  }

  /** Asked before Continue on an end card: save first (the server checks the finished chapter), then load the next. */
  async function gate(next: number) {
    if (next > counts.length) return true
    dirty = true
    await flush()
    try { await loadChapter(next); return true }
    catch (e) { if (locked(e)) ctx.requestAccess(next); return false }
  }

  function close() {
    void flush()
    for (const url of urls.values()) URL.revokeObjectURL(url)
    urls.clear()
  }

  return { storage, start, gate, flush, close, resolve: (path: string) => urls.get(path) ?? '', get failures() { return failures }, get checkpoint() { return checkpoint } }
}
