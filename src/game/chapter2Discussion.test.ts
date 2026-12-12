import { describe, expect, it } from 'vitest'
import { groupDiscussion, lucasBackup } from '../content/chapter2Discussion'
import { advanceChapter2Discussion as advance, backupEvidenceId, backupMessageId, chapter2DiscussionAction as act, discussionOptions, validateChapter2Discussion } from './chapter2Discussion'
import { beginScene01 } from './scene01'
import { newGame, type GameSave } from './types'

function setup(share: boolean): GameSave {
  const base = beginScene01({ ...newGame(), masterOpening: true }, 0)
  return {
    ...base,
    deliveredEvents: ['TA-S11-COMPLETE'],
    chapter2Warning: { turn: 10, sent: [0, 0, 0, 0, 0, 0, 0, 0, share ? 0 : 2, 0], queue: [] },
    prologue: { ...base.prologue!, scene01: { ...base.prologue!.scene01!, invitation: 'joined',
      groupMembers: { sophie: true, maya: true, lucas: false, ana: true, noah: true, eli: true, daniel: true },
    } },
  }
}

function settle(save: GameSave) {
  for (let i = 0; i < 20; i++) {
    const time = save.chapter2Discussion?.lucas?.queue[0]?.dueAt ?? save.chapter2Discussion?.group.queue[0]?.dueAt ?? 500000
    const next = advance(save, time)
    if (next === save) return save
    save = next
  }
  throw new Error('Discussion queue did not settle')
}

describe('Chapter 2 discussions', () => {
  it.each([0, 1, 2])('plays all group and private turns on option index %i', option => {
    const initial = setup(option === 0)
    let save = settle(initial)
    for (let i = 0; i < 10; i++) {
      expect(discussionOptions(save, 'group')).toHaveLength(3)
      save = act(save, { thread: 'group', type: 'draft', option })
      save = settle(act(save, { thread: 'group', type: 'send' }))
    }
    expect(save.deliveredEvents).toContain('TA-S12-COMPLETE')
    const group = save.prologue!.scene01!
    expect(group.groupMembers).toEqual(initial.prologue!.scene01!.groupMembers)
    expect(group.groupMessages.some(line => line.sender === 'lucas')).toBe(false)
    expect(group.groupReceipts?.some(receipt => receipt.recipient === 'lucas')).toBe(false)
    expect(group.groupReceipts?.some(receipt => receipt.factIds.includes('TA-S10-WARNING-CARD'))).toBe(option === 0)
    expect(save.knowledge.characters.lucas).not.toContain('TA-S10-WARNING-CARD')
    for (let i = 0; i < 10; i++) {
      if (i === 1) {
        expect(save.deliveredEvents).toContain(backupMessageId)
        expect(save.evidence[backupEvidenceId]).toBeUndefined()
        expect(discussionOptions(save, 'lucas')).toEqual([])
        save = act(save, { thread: 'lucas', type: 'open-backup' })
        expect(save.evidence[backupEvidenceId]?.verified).toBe(false)
      }
      expect(discussionOptions(save, 'lucas')).toHaveLength(3)
      save = act(save, { thread: 'lucas', type: 'draft', option })
      expect(() => validateChapter2Discussion(JSON.parse(JSON.stringify(save.chapter2Discussion)))).not.toThrow()
      save = settle(act(save, { thread: 'lucas', type: 'send' }))
    }
    expect(save.deliveredEvents).toContain('TA-S13-COMPLETE')
    expect(save.prologue!.scene01!.groupMessages).toEqual(group.groupMessages)
  })

  it('contains all sixty authored choices and reply branches', () => {
    expect(groupDiscussion.turns).toHaveLength(10)
    expect(lucasBackup.turns).toHaveLength(10)
    for (const turn of [...groupDiscussion.turns, ...lucasBackup.turns]) {
      expect(turn.options).toHaveLength(3)
      expect(turn.options.every(option => option.replies.length)).toBe(true)
    }
  })
})

it('retains Lucas’s delivered backup capture automatically on the V13 route',()=>{
 let s=setup(false);s={...s,deliveredEvents:[...s.deliveredEvents,'TA-V13-CAMPAIGN']};s=settle(s)
 for(let i=0;i<10;i++){s=act(s,{thread:'group',type:'draft',option:0});s=settle(act(s,{thread:'group',type:'send'}))}
 s=settle(s);s=act(s,{thread:'lucas',type:'draft',option:0});s=settle(act(s,{thread:'lucas',type:'send'},500000))
 expect(s.deliveredEvents).toContain(backupMessageId)
 expect(s.evidence[backupEvidenceId]?.verified).toBe(false)
 expect(discussionOptions(s,'lucas')).toHaveLength(3)
 const record=s.evidence[backupEvidenceId];s=advance(s,99999999)
 expect(s.evidence[backupEvidenceId]).toEqual(record)
})
