import { describe, expect, it } from 'vitest'
import { newGame } from './types'
import { actNextDue, activeAct, advanceChapter2Discussion, advanceChapter2Finale, advanceChapter2Recovery, validateChapter2Discussion, validateChapter2Finale, validateChapter2Recovery } from './PrivateChapterEngines.public'

describe('public Chapter 2 engine boundary', () => {
 it('does not advance or expose later-chapter activity', () => {
  const save = newGame()
  expect(advanceChapter2Discussion(save)).toBe(save)
  expect(advanceChapter2Recovery(save)).toBe(save)
  expect(advanceChapter2Finale(save)).toBe(save)
  expect(activeAct()).toBeUndefined()
  expect(actNextDue()).toBe(Infinity)
 })
 it('rejects later-chapter state instead of silently normalizing it', () => {
  for (const validate of [validateChapter2Discussion, validateChapter2Recovery, validateChapter2Finale]) {
   expect(() => validate(undefined)).not.toThrow()
   expect(() => validate({})).toThrow('Later chapter data is unavailable')
  }
 })
})
