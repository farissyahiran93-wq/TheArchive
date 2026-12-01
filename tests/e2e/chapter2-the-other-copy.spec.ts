import { expect, test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame } from '../../src/game/types'
import { openSophie, seedScene } from './scene01-helper'

test('a completed Chapter 1 save opens Scene 11 in the existing Sophie chat', async ({ page }) => {
  const base = beginScene01({ ...newGame(), masterOpening: true }, Date.now())
  const opening = base.prologue!.scene01!
  await seedScene(page, {
    ...base,
    prologue: { ...base.prologue!, scene01: { ...opening, introduced: true, complete: true, queue: [] } },
    deliveredEvents: [...base.deliveredEvents, 'TA-S10-WARNING', 'TA-S10-COMPLETE', 'TA-CH01-COMPLETE', 'TA-CH02-UNLOCKED'],
    masterScene10: {
      version: 1, phase: 'complete', warning: true, beat: 0, lines: [],
      investigationRevision: 'public-index', query: 'GH-DSC-03-A', searched: true, matched: true,
      metadata: false, limitations: false, compared: false, saved: false,
    },
  })
  await openSophie(page)
  await page.clock.runFor(30_000)
  await expect(page.getByText("But I can't stop thinking about that card.", { exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Send', exact: true })).toBeDisabled()
  await page.getByRole('button', { name: 'Are you okay?', exact: true }).click()
  await expect(page.getByText('Are you okay?', { exact: true })).toHaveCount(1)
  await page.reload()
  await page.getByRole('button', { name: 'Unlock phone', exact: true }).click()
  await openSophie(page)
  await expect(page.getByRole('button', { name: 'Are you okay?', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await page.clock.runFor(30_000)
  await expect(page.getByText('Honestly, not really.', { exact: true })).toBeVisible()
  await expect(page.getByText('Are you okay?', { exact: true })).toHaveCount(1)
})

test('Same Old Chaos hands off to Lucas privately and the capture gates his second reply', async ({ page }) => {
  const base = beginScene01({ ...newGame(), masterOpening: true }, Date.now())
  const opening = base.prologue!.scene01!
  await seedScene(page, {
    ...base,
    prologue: { ...base.prologue!, scene01: { ...opening, introduced: true, complete: true, queue: [], invitation: 'joined',
      groupScript: 'ch01_sc02_uninvited_guest', groupComplete: true, lucasLeftGroup: true, nodeId: 'TA-S03-COMPLETE',
      groupMembers: { sophie: true, maya: true, lucas: false, noah: true, ana: true, eli: true, daniel: true },
    } },
    deliveredEvents: [...base.deliveredEvents, 'TA-CH01-COMPLETE', 'TA-S11-COMPLETE'],
    chapter2Warning: { turn: 10, sent: Array(10).fill(2), queue: [] },
    chapter2Discussion: { group: { turn: 9, sent: Array(9).fill(2), queue: [] } },
    masterScene10: {
      version: 1, phase: 'complete', warning: true, beat: 0, lines: [],
      investigationRevision: 'public-index', query: 'GH-DSC-03-A', searched: true, matched: true,
      metadata: false, limitations: false, compared: false, saved: false,
    },
  })
  await page.getByRole('button', { name: 'Open Messages', exact: true }).first().click()
  await page.getByRole('button', { name: 'Open Same Old Chaos group conversation' }).click()
  await page.getByRole('button', { name: "I'll catch up with you guys later.", exact: true }).click()
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await page.clock.runFor(30_000)
  const lucasNotice = page.getByRole('button', { name: 'Open notification from Lucas' })
  if (await lucasNotice.isVisible()) await lucasNotice.click()
  else {
    await page.getByRole('button', { name: 'Back to inbox' }).click()
    await page.getByRole('button', { name: 'Open Lucas private photo conversation' }).click()
  }
  await page.getByRole('button', { name: 'What did you find?', exact: true }).click()
  await page.getByRole('button', { name: 'Send', exact: true }).click()
  await page.clock.runFor(10_000)
  await expect(page.getByRole('button', { name: 'Did he actually send you the backup?' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Open Lucas and Daniel’s chat capture' }).click()
  await expect(page.getByRole('dialog').getByText('Just a backup.')).toBeVisible()
  await page.getByRole('button', { name: 'Close capture' }).click()
  await expect(page.getByRole('button', { name: 'Did he actually send you the backup?' })).toBeVisible()
})
