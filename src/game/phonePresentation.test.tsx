import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { newGame, type GameSave } from './types'
import { markPhoneThreadRead, openingPresence, phoneNotices } from './phonePresentation'
import { PhoneNotifications } from '../ui/PhoneNotifications'
import { ChatPhotoViewer } from '../ui/ChatPhotoViewer'
import { beginScene01 } from './scene01'

afterEach(cleanup)
function incoming(): GameSave {
  return { ...newGame(), prologue: { dialogueVersion: 4, stage: 'chat', step: 0, messages: [{ id: 'one', sender: 'sophie', text: 'Hello.' }, { id: 'two', sender: 'player', text: 'Hi.' }], noteSeen: false, offerInspected: false, restored: false, viewed: [], indexCompared: false, v4Beat: 'question' } }
}
describe('phone presentation', () => {
  it('suppresses historical recovery notices on the V13 phone without deleting their history', () => {
    const legacy = beginScene01(newGame(), 1000)
    legacy.notifications = [
      {id:'TA-S20-TRACE-REFERENCE',text:'Reference',read:false},
      {id:'TA-S35-RECOVERY',text:'Recovery: 70%',read:false},
    ]
    const migrated = {...legacy,deliveredEvents:[...legacy.deliveredEvents,'TA-V13-CAMPAIGN']}
    expect(phoneNotices(legacy).filter(notice=>notice.thread==='archive').map(notice=>notice.id)).toEqual(['TA-S20-TRACE-REFERENCE','TA-S35-RECOVERY'])
    expect(phoneNotices(migrated).some(notice=>notice.thread==='archive')).toBe(false)
    expect(migrated.notifications).toEqual(legacy.notifications)
  })
  it('projects only received messages without changing story state or replaying teaser media', () => {
    const save = incoming()
    save.prologue!.messages.push({ id: 'OPEN-V4-FIRST-PAGE', sender: 'sophie', text: 'Older teaser' })
    const before = JSON.stringify(save)
    expect(phoneNotices(save).map(item => item.id)).toEqual(['one'])
    expect(JSON.stringify(save)).toBe(before)
    expect(openingPresence(save, 'sophie')).toBe('online')
    save.prologue!.v4Beat = 'waiting-group'
    expect(openingPresence(save, 'sophie')).toBe('offline')
  })
  it('notifies a delivered group message with its recipient thread and sender avatar', () => {
    const save = incoming()
    save.prologue!.social = { phase: 'first', members: ['maya','player'], messages: [{ id: 'group-one', sender: 'maya', text: 'Who is this?' }] }
    expect(phoneNotices(save).find(item => item.id === 'group-one')).toEqual({ id: 'group-one', title: 'FIND DANIEL', text: 'Maya Chen: Who is this?', thread: 'group', avatar: 'maya' })
  })
  it('does not replay saved messages and dismissing a new banner preserves unread knowledge', () => {
    const save = incoming(), open = vi.fn()
    const view = render(<PhoneNotifications save={save} onOpen={open}/>)
    expect(screen.queryByLabelText('Incoming notification')).toBeNull()
    const next = { ...save, prologue: { ...save.prologue!, messages: [...save.prologue!.messages, { id: 'new', sender: 'sophie' as const, text: 'Are you there?' }] } }
    view.rerender(<PhoneNotifications save={next} onOpen={open}/>)
    expect(screen.getByText('Are you there?')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }))
    expect(screen.queryByLabelText('Incoming notification')).toBeNull()
    expect(open).not.toHaveBeenCalled()
    expect(next.knowledge.characters.sophie).toEqual([])
  })
  it('suppresses messages in the open thread while keeping other conversation notices', () => {
    const save = incoming(), open = vi.fn()
    const view = render(<PhoneNotifications save={save} onOpen={open} activeThread="sophie"/>)
    const next = { ...save, prologue: { ...save.prologue!, messages: [...save.prologue!.messages, { id: 'new-sophie', sender: 'sophie' as const, text: 'Already visible' }], social: { phase: 'first' as const, members: ['maya' as const, 'player' as const], messages: [{ id: 'new-group', sender: 'maya' as const, text: 'New group message' }] } } }
    view.rerender(<PhoneNotifications save={next} onOpen={open} activeThread="sophie"/>)
    expect(screen.queryByText('Already visible')).toBeNull()
    expect(screen.getByText('Maya Chen: New group message')).toBeTruthy()
    view.rerender(<PhoneNotifications save={next} onOpen={open} activeThread="group"/>)
    expect(screen.queryByLabelText('Incoming notification')).toBeNull()
    view.rerender(<PhoneNotifications save={next} onOpen={open}/>)
    expect(screen.queryByText('Already visible')).toBeNull()
  })
  it('marks delivered notices for only the viewed conversation as read', () => {
    const save = incoming()
    save.prologue!.social = { phase: 'first', members: ['maya','player'], messages: [{ id: 'group-one', sender: 'maya', text: 'Who is this?' }] }
    save.notifications = [{ id: 'one', text: 'Sophie', read: false }, { id: 'group-one', text: 'Group', read: false }]
    const read = markPhoneThreadRead(save, 'sophie')
    expect(read.notifications.map(item => item.read)).toEqual([true, false])
    expect(save.notifications.map(item => item.read)).toEqual([false, false])
    expect(markPhoneThreadRead(read, 'sophie')).toBe(read)
    expect(markPhoneThreadRead(read, 'group').notifications.map(item => item.read)).toEqual([true, true])
  })
  it('opens a full image with explicit zoom and a close control', () => {
    const close = vi.fn()
    render(<ChatPhotoViewer src="/daniel-note.svg" alt="Handwritten note from Sophie" onClose={close}/>)
    fireEvent.click(screen.getByRole('button', { name: 'Zoom in' }))
    expect(screen.getByAltText('Handwritten note from Sophie').getAttribute('style')).toContain('scale(1.5)')
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(close).toHaveBeenCalledOnce()
  })
})
