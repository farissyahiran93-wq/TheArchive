import { expect,test,type Page } from '@playwright/test'
import { playV8Opening } from './chapter1-v8-opening'
import { readPrimarySave } from './scene01-helper'

async function inspectFiles(page:Page) {
 await page.getByRole('button',{name:'Show home page 2'}).click()
 await page.getByRole('button',{name:'Open Files',exact:true}).click()
 const files=page.getByRole('region',{name:'Case Files'})
 await expect(files.getByRole('button',{name:"Open Daniel's Notes"})).toHaveCount(1)
 await expect(files.getByRole('button',{name:'Open Activity Timeline'})).toHaveCount(1)
 await files.getByRole('button',{name:"Open Daniel's Notes"}).click()
 await expect(page.getByRole('dialog',{name:"Daniel's Notes"})).toContainText('June Ellis said the old records')
 await page.getByRole('button',{name:'Close document'}).click()
 await files.getByRole('button',{name:'Open Activity Timeline'}).click()
 const timeline=page.getByRole('dialog',{name:'Activity Timeline'})
 await expect(timeline).toContainText('26 October 2026')
 await expect(timeline).toContainText('19:00–20:00')
 await expect(timeline).toContainText('Automatic synchronisation')
 await page.getByRole('button',{name:'Close document'}).click()
 await page.getByRole('button',{name:'Back to home',exact:true}).click()
}

test('V13 Files retains both received documents across reload', {tag:'@production'},async({page})=>{
 test.setTimeout(900000)
 await playV8Opening(page,false,'v13')
 await page.clock.runFor(30000)
 const reply=async()=>{await page.locator('.scene01-options .opening-choice').first().click();await page.getByRole('button',{name:'Send',exact:true}).click();await page.clock.runFor(40000)}
 await reply();await reply();await reply()
 await page.getByRole('button',{name:'Go home',exact:true}).click()
 await inspectFiles(page)
 await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
 const before=await readPrimarySave(page)
 await page.reload({waitUntil:'domcontentloaded'})
 await page.getByRole('button',{name:/CONTINUE GAME/}).click()
 const unlock=page.getByRole('button',{name:'Unlock phone',exact:true})
 if(await unlock.isVisible())await unlock.click()
 await inspectFiles(page)
 const after=await readPrimarySave(page)
 expect(after.evidence['TA-V13-DANIEL-NOTES']).toEqual(before.evidence['TA-V13-DANIEL-NOTES'])
 expect(after.evidence['TA-V13-S06-TIMELINE-DELIVERED']).toEqual(before.evidence['TA-V13-S06-TIMELINE-DELIVERED'])
 await page.getByRole('button',{name:'Open Messages',exact:true}).first().click()
 await page.getByRole('button',{name:'Open Sophie conversation'}).click()
 await page.clock.runFor(25000)
 await expect(page.getByText("There's something I think you should hear from me.",{exact:true})).toBeVisible()
})
