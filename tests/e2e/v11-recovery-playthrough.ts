import { expect, type Page } from '@playwright/test'
import { v11RecoveryLevels, v11RecoveryReceipt } from '../../src/game/campaignRecovery'
import { recoveryMove } from '../../src/game/recoveryPuzzle'
import { readPrimarySave, reloadScene } from './scene01-helper'

export async function playV11Mission(page: Page, level: number, resume = false) {
 const start = page.getByRole('button', {name: 'START RECOVERY · Level ' + level, exact:true})
 for (let step = 0; step < 24 && !await start.isVisible(); step++) await page.clock.fastForward(12000)
 await start.click()
 const cells = page.getByLabel('Recovery blocks', {exact:true}).getByRole('button')
 for (let step = 0; step < v11RecoveryLevels[level - 1].moves; step++) {
  const current = await readPrimarySave(page)
  if (current.traceCampaign!.completed === level) break
  expect(current.deliveredEvents).not.toContain(v11RecoveryReceipt(level))
  const [from, to] = recoveryMove(current.traceCampaign!.active!.puzzle.board, 'special-v11')!
  await cells.nth(from).click()
  await cells.nth(to).click()
  if (resume && step === 0) {
   const committed = await readPrimarySave(page)
   await reloadScene(page, true)
   await page.getByRole('button', {name:'Open TRACE',exact:true}).click()
   expect((await readPrimarySave(page)).traceCampaign?.active).toEqual(committed.traceCampaign?.active)
  }
 }
 const saved = await readPrimarySave(page)
 expect(saved.deliveredEvents.filter(id => id === v11RecoveryReceipt(level))).toHaveLength(1)
 await expect(page.getByRole('progressbar', {name:'Archive recovery',exact:true})).toHaveAttribute('aria-valuenow', String(level * 10))
}

export async function recoverBeforeScene(page: Page, level: number, dismiss: () => Promise<void>) {
 const button = (name:string) => page.getByRole('button',{name,exact:true})
 await dismiss()
 await button('Go home').click()
 await button('Open TRACE').click()
 await playV11Mission(page,level,level===5)
 await button('Go home').click()
 await dismiss()
 await button('Open Messages').first().click()
}
