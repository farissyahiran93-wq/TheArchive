import { beginHistoricalMasterOpening } from '../../src/game/masterOpeningFixture'
import { test, expect } from '@playwright/test'
import { newGame } from '../../src/game/types'
import { seedScene, openSophie, readPrimarySave, reloadScene, settleScene } from './scene01-helper'

test.use({ reducedMotion: 'reduce' })

test('new game resumes before Sophie’s first message and delivers it once on Home', { tag: '@production' }, async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await page.getByRole('button', { name: 'NEW GAME', exact: true }).click()
  await page.getByRole('button', { name: 'Unlock phone', exact: true }).click()
  const initialSave = await readPrimarySave(page)
  expect(initialSave.pendingEvents.filter(event => event.id === 'OPEN-V4-FIRST-CONTACT')).toHaveLength(1)
  await reloadScene(page, true)
  await page.clock.runFor(30000)
  const resumedSave = await readPrimarySave(page)
  expect(resumedSave.deliveredEvents.filter(id => id === 'OPEN-V4-FIRST-CONTACT')).toHaveLength(1)
  await expect(page.locator('.scene01-chat')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Open Messages', exact: true }).first()).toBeVisible()
  await openSophie(page)
  await page.clock.runFor(120000)
  await expect(page.locator('.scene01-chat')).toHaveAttribute('data-scene-node', 'TA-S01-V7-NAME')
})

test('master opening persists choices and invitation without starting scene two', async ({ page }) => {
  await seedScene(page, settleScene(beginHistoricalMasterOpening({ ...newGame(), masterOpening: true, chapter1Edition: 'ch01-v2-10' }, Date.now())))
  await expect(page.locator('.scene01-chat')).toHaveCount(0)
  await openSophie(page)
  for (let i = 1; i <= 9; i++) {
    await expect(page.locator('.scene01-chat')).toHaveAttribute('data-scene-node', `TA-S01-V4-C${String(i).padStart(2, '0')}`)
    await expect(page.locator('.scene01-options .opening-choice')).toHaveCount(3)
    await page.locator('.scene01-options .opening-choice').nth(i === 9 ? 2 : 0).click()
    await page.getByRole('button', { name: 'Send', exact: true }).click()
    await page.clock.runFor(120000)
    if (i === 2) {
      await page.getByRole('button', { name: /Open Sophie.s photo: Birthday photograph/ }).click()
      await expect(page.getByRole('dialog', { name: 'Photo viewer' })).toBeVisible()
      await page.getByRole('button', { name: 'Close photo' }).click()
      await expect(page.getByRole('button', { name: 'REPLY ABOUT PHOTO' })).toHaveCount(0)
      await expect(page.locator('.opening-bubble.sophie').getByText("That's Daniel on the left. It was my birthday. Does his face look familiar?")).toBeVisible()
    }
  }
  await page.getByRole('button', { name: 'VIEW MEMBERS' }).click()
  await expect(page.getByText('Sophie · Daniel · Maya · Lucas')).toBeVisible()
  await page.waitForFunction(() => !sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
  await page.reload()
  await page.getByRole('button', { name: 'Unlock phone', exact: true }).click()
  await openSophie(page)
  await expect(page.getByRole('button', { name: 'JOIN GROUP', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'JOIN GROUP', exact: true }).click()
  await expect(page.locator('[data-scene-node^="OPEN-S02-"]')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'JOIN GROUP', exact: true })).toHaveCount(0)
})
