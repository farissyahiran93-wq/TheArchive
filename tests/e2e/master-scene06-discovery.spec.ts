import { expect, test } from '@playwright/test'
import { legacyScene06Dialogue, legacyScene06Fixture } from './legacy-scene06-playthrough'
import { openInvestigationBoard, seedScene } from './scene01-helper'

test('player discovers and discusses the activity gap, then retains its board card',async({page})=>{
 const { discuss, finish, reveal, submit }=legacyScene06Dialogue(page)
 await seedScene(page,legacyScene06Fixture())
 await page.getByRole('button',{name:'Open Messages',exact:true}).first().click()
 await page.getByRole('button',{name:'Open Unknown conversation'}).click()
 await discuss(['june','maya','lucas','sophie'])
 await expect(page.getByText('Open Activity Logs.',{exact:true})).toHaveCount(0)
 await page.getByRole('button',{name:'Go home'}).click();await page.getByRole('button',{name:'Open TRACE'}).click();await expect(page.getByText('Recovery: 20%')).toBeVisible()
 await page.getByRole('button',{name:'Open Activity Logs module'}).click();await expect(page.getByText('Activity unavailable · 19:00–20:00')).toBeVisible();await page.getByRole('button',{name:'DISCUSS WITH UNKNOWN'}).click()
 await expect(page.getByText('A gap?',{exact:true})).toHaveCount(0);await submit();await reveal(page.getByText('A gap?',{exact:true}))
 await finish()
 await page.getByRole('button',{name:'Go home'}).click();await openInvestigationBoard(page);const card=page.locator('.trace-board-node').filter({hasText:'The Missing Hour'});await expect(card).toHaveCount(1);await card.click({force:true});await page.getByRole('button',{name:'Move evidence right'}).click({force:true});const position=await card.getAttribute('style')
 await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'));await page.reload();await page.getByRole('button',{name:'Unlock phone'}).click();await openInvestigationBoard(page);await expect(page.locator('.trace-board-node').filter({hasText:'The Missing Hour'})).toHaveCount(1);await expect(page.locator('.trace-board-node').filter({hasText:'The Missing Hour'})).toHaveAttribute('style',position!)
})
