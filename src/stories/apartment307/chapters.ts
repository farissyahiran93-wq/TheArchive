// Chapter content arrives as packages; this fills the copied app's shared stores in story order.
import { CHAPTERS, SCENES } from './app/narrative'
import { MEDIA, type MediaAsset } from './app/media/manifest'
import { ENDING_TEXT, type EndingText } from './app/narrative/ending'
import { compileScene } from './app/engine/compile'
import { indexCalls } from './app/media/registry'
import type { ChapterDef } from './app/engine/types'
import type { GameState } from './app/engine/runtime'

export type ChapterPackage = { chapter: ChapterDef; media: Record<string, MediaAsset>; files: string[]; ending?: EndingText }

export function isChapterPackage(value: unknown, number: number): value is ChapterPackage {
  const p = value as ChapterPackage | null
  return !!p && typeof p === 'object' && !!p.chapter && p.chapter.number === number && Array.isArray(p.chapter.scenes) &&
    p.chapter.scenes.length > 0 && p.chapter.scenes.every(s => s.chapter === number && typeof s.id === 'string' && Array.isArray(s.steps)) &&
    !!p.media && typeof p.media === 'object' && Object.values(p.media).every(m => m.chapter === number) &&
    Array.isArray(p.files) && p.files.every(f => typeof f === 'string') && (number === 5 ? !!p.ending : p.ending === undefined)
}

/** Media file names of each loaded chapter (a later session on the same page fetches them again). */
export const chapterFiles = new Map<number, string[]>()

/** How many chapters are in the engine (they are always the first n). */
export const loadedChapters = () => CHAPTERS.findIndex(c => !c.scenes.length) === -1 ? CHAPTERS.length : CHAPTERS.findIndex(c => !c.scenes.length)

/** Adds chapter `number` (which must be the next one); loading an already loaded chapter does nothing. */
export function addChapter(number: number, pkg: ChapterPackage) {
  const loaded = loadedChapters()
  if (number <= loaded) return
  if (number !== loaded + 1) throw Error('Chapters load in story order')
  CHAPTERS[number - 1] = pkg.chapter
  const scenes = pkg.chapter.scenes.map(compileScene)
  SCENES.push(...scenes)
  indexCalls(scenes)
  Object.assign(MEDIA, pkg.media)
  chapterFiles.set(number, pkg.files)
  if (pkg.ending) Object.assign(ENDING_TEXT, pkg.ending)
}

/** Chapter (1-based) of a global scene index, from each chapter's scene count; counts.length + 1 past the end. */
export function chapterOf(sceneIdx: number, counts: readonly number[]) {
  let start = 0
  for (let i = 0; i < counts.length; i++) { if (sceneIdx < start + counts[i]) return i + 1; start += counts[i] }
  return counts.length + 1
}

/** Chapters that must be loaded before this save can resume: its scene's chapter, or the next one once the end card was acknowledged. */
export function requiredChapters(s: Pick<GameState, 'sceneIdx' | 'ack' | 'finished'>, counts: readonly number[]) {
  if (s.finished) return counts.length
  return Math.min(counts.length, Math.max(chapterOf(s.sceneIdx, counts), s.ack + 1))
}

/** Cloud checkpoint position: chapter and 1-based scene within it (the last scene once the story is finished). */
export function position(s: Pick<GameState, 'sceneIdx' | 'finished'>, counts: readonly number[]) {
  const chapter = Math.min(counts.length, chapterOf(s.sceneIdx, counts))
  if (s.finished || chapterOf(s.sceneIdx, counts) > counts.length) return { episode: counts.length, scene: counts[counts.length - 1] }
  const start = counts.slice(0, chapter - 1).reduce((a, b) => a + b, 0)
  return { episode: chapter, scene: Math.min(counts[chapter - 1], s.sceneIdx - start + 1) }
}

/** Test helper: empties the stores (the app keeps them for the page's lifetime otherwise). */
export function clearChapters() {
  SCENES.length = 0
  chapterFiles.clear()
  for (let i = 0; i < CHAPTERS.length; i++) CHAPTERS[i] = { ...CHAPTERS[i], objective: '', scenes: [] }
  for (const k of Object.keys(MEDIA)) delete MEDIA[k]
  Object.assign(ENDING_TEXT, { verdict: '', routes: [], moments: [], leaves: '', undecided: '', stayed: '', last: '' })
}
