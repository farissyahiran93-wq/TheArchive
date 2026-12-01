import { describe, expect, it } from 'vitest'
import { chapter2Warning } from '../content/chapter2Warning'
import { advanceChapter2Warning as advance, chapter2WarningAction as act } from './chapter2Warning'
import { beginScene01 } from './scene01'
import { newGame, type GameSave } from './types'

const opening = () => beginScene01({ ...newGame(), masterOpening: true }, 0)
const completed = () => ({
  ...opening(),
  masterScene10: { phase: 'complete' } as GameSave['masterScene10'],
  deliveredEvents: ['TA-CH01-COMPLETE'],
})
const drain = (initial: GameSave) => {
  let save = initial
  while (save.chapter2Warning?.queue.length) save = advance(save, save.chapter2Warning.queue[0].dueAt)
  return save
}

describe('The Warning Was About You', () => {
  it('requires the saved canonical finale and starts the opening only once', () => {
    const incomplete = opening()
    expect(advance(incomplete, 0)).toBe(incomplete)
    const finished = advance(completed(), 1)
    expect(finished.chapter2Warning?.queue[0].text).toBe('Hey.')
    expect(advance(finished, 2)).toBe(finished)
    const delivered = drain(JSON.parse(JSON.stringify(finished)))
    expect(delivered.notifications.filter(notice => notice.id.startsWith('TA-S11-'))).toHaveLength(5)
    expect(advance(delivered, 90000)).toBe(delivered)
  })

  it.each([0, 1, 2])('continues through all ten turns on branch index %i', index => {
    let save = drain(advance(completed(), 1))
    const originalGroup = save.prologue?.scene01?.groupMessages
    for (const [turnIndex, turn] of chapter2Warning.turns.entries()) {
      expect(act(save, { type: 'send' })).toBe(save)
      const draft = act(save, { type: 'draft', option: index })
      expect(draft.messages).toBe(save.messages)
      save = act(JSON.parse(JSON.stringify(draft)), { type: 'send' }, 90000 + turnIndex * 90000)
      expect(act(save, { type: 'send' })).toBe(save)
      expect(save.messages.at(-1)).toMatchObject({ sender: 'player', recipient: 'sophie', text: turn.options[index].text })
      expect(save.chapter2Warning?.queue.slice(0, turn.options[index].replies.length).map(line => line.text))
        .toEqual(turn.options[index].replies)
      save = drain(save)
    }
    expect(save.prologue?.scene01?.groupMessages).toBeDefined()
    expect(save.prologue?.scene01?.groupMessages).toEqual(originalGroup)
    expect(save.deliveredEvents.filter(event => event === 'TA-S11-COMPLETE')).toHaveLength(1)
  })
})
