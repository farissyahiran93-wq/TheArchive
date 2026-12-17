import { captureEntry } from './qaCapture'
import { expect,type Page } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame } from '../../src/game/types'
import { sceneNow, sceneReply, seedScene } from './scene01-helper'

export async function playV8Opening(page:Page, readArticle = false, flow: 'v10' | 'v11' | 'v13' = 'v11') {
 if (flow === 'v10') {
  const save = {...newGame(), chapter1Edition:'ch01-v2-10' as const, masterOpening:true as const}
  await seedScene(page,beginScene01(save,sceneNow(save)),{release:true})
 } else if (!process.env.ARCHIVE_QA_CODE) {
  await page.clock.install()
  await page.goto('/',{waitUntil:'domcontentloaded',timeout:60000})
  await page.getByRole('button',{name:'NEW GAME',exact:true}).click()
  await page.getByRole('button',{name:'Unlock phone',exact:true}).click()
 }
 await page.clock.runFor(30000)
 await page.getByRole('button',{name:'Open Messages',exact:true}).first().click()
 await page.getByRole('button',{name:'Open Sophie conversation',exact:true}).click()
 if(flow==='v13') await captureEntry(page,1)
 await page.clock.runFor(210000)
 await page.getByRole('textbox',{name:'Your name',exact:true}).fill('Alex')
 await page.getByRole('button',{name:'Send',exact:true}).click()
 await page.clock.runFor(20000)
 await sceneReply(page,'Ms.')
 for(let i=0;i<9;i++){await page.locator('.scene01-options .opening-choice').first().click();await page.getByRole('button',{name:'Send',exact:true}).click();await page.clock.runFor(210000)}
 await expect(page.getByRole('region',{name:'Same Old Chaos group conversation'})).toHaveCount(0)
 const inbox=page.getByRole('button',{name:'Back to inbox',exact:true})
 const group=page.getByRole('button',{name:'Open Same Old Chaos group conversation',exact:true})
 const sophie=page.getByRole('button',{name:'Open Sophie conversation',exact:true})
 const dismiss=async()=>{const notice=page.getByRole('button',{name:'Dismiss notification'});while(await notice.isVisible())await notice.click()}
 await dismiss()
 await inbox.click()
 await group.click()
 await expect(page.getByRole('region',{name:'Same Old Chaos group conversation'})).toBeVisible()
 await page.clock.runFor(210000)
 await expect(page.getByLabel('Group participants')).toContainText('8 members')
 // Pick the middle answer on decision two to exercise a mixed route.
 for(let i=0;i<10;i++){
  await page.locator('.scene01-options .opening-choice').nth(i===1?1:0).click()
  await page.getByRole('button',{name:'Send',exact:true}).click()
  if(i===1){
   await dismiss()
   await inbox.click()
   await sophie.click()
   await page.clock.runFor(210000)
   await expect(page.getByText("I'll add you now.",{exact:true})).toBeVisible()
   await dismiss()
   await inbox.click()
   await expect(group.locator('.thread-meta b')).toBeVisible()
   await group.click()
  }
  await page.clock.runFor(210000)
  if(i===3){
   await page.getByRole('button',{name:/Open Noah's photo: The seven original members/}).click()
   await expect(page.getByRole('dialog',{name:'Photo viewer'})).toBeVisible()
   await page.getByRole('button',{name:'Close photo'}).click()
  }
 }
 await expect(page.locator('.scene01-chat')).toHaveAttribute('data-group-complete','true')
 await expect(page.getByLabel('Group participants')).toContainText('7 members')
 await expect(page.getByText('Lucas Grey left the group.',{exact:true})).toHaveCount(1)
 await page.getByRole('button',{name:'Back to inbox'}).click()
 await page.getByRole('button',{name:'Open Sophie conversation',exact:true}).click()
 await page.clock.runFor(210000)
 const v8Reply=async()=>{
  await dismiss()
  await page.locator('.scene01-options .opening-choice').first().click()
  await page.getByRole('button',{name:'Send',exact:true}).click()
  await page.clock.runFor(210000)
 }
 for(let i=0;i<3;i++)await v8Reply()
 await dismiss()
 if (readArticle) {
  await page.getByRole('button',{name:'Read article',exact:true}).click()
  const article=page.getByRole('region',{name:'Greyhaven Bulletin public article'})
  await expect(article.getByRole('heading',{name:/Police Launch Search/})).toBeVisible()
  await expect(article.getByText('By Nora Vance')).toBeVisible()
  await expect(article.getByRole('button',{name:/Mark as read|TRACE|Message Desk/i})).toHaveCount(0)
  await article.getByRole('button',{name:'Close article',exact:true}).click()
 }
 for(const contact of ['noah','maya','eli']){
  await dismiss()
  await inbox.click()
  await page.getByRole('button',{name:`Open ${contact} private conversation`,exact:true}).click()
  await v8Reply()
  if(contact==='maya'){
   await page.getByRole('button',{name:/Open Maya's photo: Maya beside her homemade dinner/}).click()
   await expect(page.getByRole('dialog',{name:'Photo viewer'})).toBeVisible()
   await page.getByRole('button',{name:'Close photo'}).click()
  }
  await v8Reply()
 }
 await dismiss()
 await inbox.click()
 await sophie.click()
 await v8Reply()
 await expect(page.getByText('Goodnight, Alex.',{exact:true})).toHaveCount(1)
 await dismiss()
 await expect(page.locator('[aria-label="Unknown conversation"]')).toHaveCount(0)
 await page.getByRole('button',{name:'Back to inbox'}).click()
 await page.getByRole('button',{name:'Open Unknown Sender conversation',exact:true}).click()
 await expect(page.getByRole('region',{name:'Unknown Sender conversation'}).getByText(flow==='v13'?"You're the one Sophie's been talking to, right?":"You're the person Sophie contacted, aren't you?",{exact:true})).toHaveCount(1)
}
