import { expect, it } from 'vitest'
import { captureStoryDate, formatStoryDay, legacyStoryDate, storyDay } from './storyDate'
import { normalizeSave } from './engine'
import { beginScene01 } from './scene01'
import { newGame } from './types'

it.each([
  ['2026-12-01', '2026-11-28'],
  ['2027-01-02', '2026-12-30'],
  ['2024-03-02', '2024-02-28'],
  ['2023-03-02', '2023-02-27'],
])('maps start %s to publication %s across calendar boundaries', (start, publication) => {
  expect(storyDay({ start, timeZone: 'Asia/Kuala_Lumpur' }, -3)).toBe(publication)
  expect(storyDay({ start, timeZone: 'America/Los_Angeles' }, -3)).toBe(publication)
})

it('captures a local calendar day and retains it across save round-trips', () => {
  const date = captureStoryDate(new Date(2026, 11, 1, 23, 3))
  expect(date.start).toBe('2026-12-01')
  const save = normalizeSave(JSON.parse(JSON.stringify({ ...newGame(), storyDate: date })))
  expect(save.storyDate).toEqual(date)
  expect(formatStoryDay(storyDay(save.storyDate!, -3))).toBe('28 November 2026')
})

it('uses the original opening timestamp for existing V8 saves', () => {
  const openedAt = Date.UTC(2026, 11, 1, 17)
  const save = beginScene01({ ...newGame(), masterOpening: true }, openedAt)
  expect(normalizeSave(save).storyDate).toEqual(legacyStoryDate(openedAt))
  expect(normalizeSave(normalizeSave(save)).storyDate).toEqual({ start: '2026-12-01', timeZone: 'UTC' })
})
