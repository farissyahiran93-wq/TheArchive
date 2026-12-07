import { expect, test } from '@playwright/test'
import { recoveryMove, startRecoveryMission, swapRecoveryBlocks } from '../../src/game/recoveryPuzzle'

test('production excludes the TRACE recovery preview', { tag: '@production' }, async ({ page }) => {
  await page.goto('/?trace-recovery-preview')
  await expect(page.getByRole('heading', { name: 'GREYHAVEN' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'TRACE Recovery' })).toHaveCount(0)
})

test('TRACE Recovery preview plays real missions in compatibility QA', async ({ page }) => {
  await page.goto('/?trace-recovery-preview')
  const grid = page.getByLabel('Recovery blocks')
  const block = (cell: number) => grid.getByRole('button', { name: new RegExp('row ' + (Math.floor(cell / 6) + 1) + ', column ' + (cell % 6 + 1) + '$') })
  await expect(grid.getByRole('button')).toHaveCount(36)
  await expect(page.getByRole('button', { name: 'Level 2', exact: true })).toBeDisabled()
  await block(5).click()
  await block(6).click()
  await expect(page.getByText(/Moves remaining 20/)).toBeVisible()

  async function playLevel(seed: number, target: number, swipe: boolean) {
    let mission = startRecoveryMission(seed, target, 20, 'special-v11')
    while (mission.recovered < mission.target) {
      const move = recoveryMove(mission.board,'special-v11')!
      const next = swapRecoveryBlocks(mission, ...move)
      if (swipe && mission.moves === 20) {
        const [from, to] = move
        await block(from).dispatchEvent('pointerdown', { pointerType: 'touch', clientX: 30, clientY: 30 })
        await grid.dispatchEvent('pointerup', { pointerType: 'touch', clientX: to === from + 1 ? 60 : 30, clientY: to === from + 6 ? 60 : 30 })
      } else {
        await block(move[0]).click()
        await block(move[1]).click()
      }
      mission = next
    }
    await expect(page.getByRole('status')).toHaveText('Mission complete.')
  }
  await playLevel(1, 30, true)
  await expect(page.getByText('Preview recovery 5%')).toBeVisible()
  await page.getByRole('button', { name: 'Replay', exact: true }).click()
  await playLevel(1, 30, false)
  await expect(page.getByText('Preview recovery 5%')).toBeVisible()
  await page.getByRole('button', { name: 'Next level', exact: true }).click()
  await playLevel(2, 35, false)
  await expect(page.getByText('Preview recovery 10%')).toBeVisible()
})
