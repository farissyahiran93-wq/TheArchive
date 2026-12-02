import { expect, test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame, type GameSave } from '../../src/game/types'
import { openSophie, reloadScene, seedScene } from './scene01-helper'

test('optional Bulletin preview and full article retain their saved publication date', { tag: '@production' }, async ({ page }, info) => {
  const at = Date.UTC(2026, 11, 1, 10)
  const date = { start: '2026-12-01', timeZone: 'Asia/Kuala_Lumpur' }
  const initial = beginScene01({ ...newGame(), masterOpening: true, storyDate: date }, at)
  const scene = initial.prologue!.scene01!
  const article = {
    id: 'TA-S03-V8-sophie-C2-REPLY-0-12',
    sender: 'sophie',
    at,
    text: 'Greyhaven Bulletin · Daniel Mercer',
    attachment: 'article',
  } as const
  const save: GameSave = {
    ...initial,
    prologue: {
      ...initial.prologue!,
      scene01: {
        ...scene,
        queue: [],
        introduced: true,
        groupComplete: true,
        invitation: 'joined',
        messages: [article],
        privateV8: {
          startedAt: at,
          articleRead: false,
          articleEdition: 2,
          sessions: { sophie: { beat: 2, nextBeat: 2, completed: false, sent: [], queue: [], messages: [article] } },
        },
      },
    },
  }

  await seedScene(page, save, { release: true })
  await openSophie(page)
  const preview = page.getByRole('button', { name: 'Read article', exact: true })
  const browser = page.getByRole('region', { name: 'Greyhaven Bulletin public article' })
  await expect(browser).toHaveCount(0)
  await expect(preview).toContainText('28 November 2026')
  await expect.poll(() => preview.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
  await preview.screenshot({ path: info.outputPath('sophie-bulletin-preview.png') })
  await preview.click()
  await expect(browser.getByRole('heading', { name: /Police Launch Search/ })).toBeVisible()
  await expect(browser.getByText('28 November 2026')).toBeVisible()
  await expect(browser.getByText(/Detective Rachel Hayes of the Greyhaven Police Department/)).toBeVisible()
  await expect(browser.getByText(/Axiom Recovery|Updated: Yesterday/)).toHaveCount(0)
  await expect(browser.getByRole('button')).toHaveCount(1)
  await expect(browser.getByText(/whereabouts remain unknown at the time/)).toBeAttached()
  await browser.screenshot({ path: info.outputPath('greyhaven-bulletin.png') })
  await reloadScene(page, true)
  await openSophie(page)
  await preview.click()
  await expect(browser.getByText('28 November 2026')).toBeVisible()
})
