import { describe, expect, it } from 'vitest'
import { newGame } from './types'
import { campaignChatRecovery, canStartChapter3, canStartChapter4, canStartChapter5, chapter3Action, chapter4Action, chapter5Action, validateChapter3 } from './chapter3.public'

describe('public later-campaign engine boundary', () => {
 it('does not unlock or advance future chapters', () => {
  const save = newGame()
  expect([canStartChapter3(), canStartChapter4(), canStartChapter5()]).toEqual([false, false, false])
  expect(campaignChatRecovery()).toBeUndefined()
  for (const act of [chapter3Action, chapter4Action, chapter5Action]) expect(act(save)).toBe(save)
 })
 it('rejects later-chapter state rather than normalizing it', () => {
  expect(() => validateChapter3(undefined)).not.toThrow()
  expect(() => validateChapter3({})).toThrow('Later chapter data is unavailable')
 })
})
