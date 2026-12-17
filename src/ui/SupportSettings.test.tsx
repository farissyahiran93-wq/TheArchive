import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { GameSave } from '../game/types'
import { SupportSettings } from './SupportSettings'
import { supportLink } from './supportLink'
vi.mock('../backend/cloudRegistration', () => ({ getSupportProfile: vi.fn().mockResolvedValue({ public_player_id: 'GH-TEST', display_name: 'Alex' }) }))
vi.mock('../game/sceneLibrary', () => ({ resumeLabel: () => 'Chapter 1 · Scene 03' }))
afterEach(() => { cleanup(); vi.unstubAllGlobals() })
it('validates the official number and encodes the reviewed message', () => {
  expect(supportLink('+60123456789', 'Hello & help')).toBe('https://wa.me/60123456789?text=Hello%20%26%20help')
  expect(supportLink('123/attacker', 'x')).toBeNull()
  expect(supportLink('', 'x')).toBeNull()
})
it('shows the player profile and copies a reviewed support message without sending', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
  render(<SupportSettings save={{ cloudRegistrationRequest: 'request' } as GameSave}/>)
  await screen.findByText(/GH-TEST/)
  fireEvent.click(screen.getByRole('button', { name: 'Report a Problem' }))
  fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'A problem' } })
  expect((screen.getByLabelText('Review your message') as HTMLTextAreaElement).value).toContain('Player ID: GH-TEST')
  fireEvent.click(screen.getByRole('button', { name: 'Copy message' }))
  await screen.findByText('Copied. No message has been sent.')
  expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Description: A problem'))
  expect(screen.getByText('WhatsApp support is not configured. You can still copy the message.')).toBeInTheDocument()
})

