import { expect, test } from '@playwright/test'
import { playV8Opening } from './chapter1-v8-opening'

for (const viewport of [{width:320,height:720},{width:360,height:800},{width:390,height:844},{width:430,height:932}]) {
 test(`V13 Case Files and TRACE-free home at ${viewport.width}x${viewport.height}`, {tag:'@production'}, async({page})=>{
  test.setTimeout(900000)
  await page.setViewportSize(viewport)
  await playV8Opening(page,false,'v13')
  await page.clock.runFor(30000)
  const send=async()=>{
   const option=page.locator('.scene01-options .opening-choice').first()
   await expect(option).toBeVisible()
   await option.click()
   const button=page.getByRole('button',{name:'Send',exact:true})
   await expect(button).toBeVisible()
   await button.click()
   await page.clock.runFor(40000)
  }
  await send();await send();await send()
  await page.getByRole('button',{name:'Go home',exact:true}).click()
  await expect(page.getByRole('button',{name:'Open TRACE',exact:true})).toHaveCount(0)
  await page.getByRole('button',{name:'Show home page 2'}).click()
  await expect(page.getByRole('button',{name:'Open TRACE',exact:true})).toHaveCount(0)
  await page.getByRole('button',{name:'Show home page 1'}).click()
  await page.getByRole('button',{name:'Open Files',exact:true}).click()
  const files=page.getByRole('region',{name:'Case Files'})
  for (const [name,title] of [["Open Daniel's Notes","Daniel's Notes"],['Open Activity Timeline','Activity Timeline']] as const){
   await files.getByRole('button',{name}).click()
   const dialog=page.getByRole('dialog',{name:title})
   await expect(dialog).toBeVisible()
   const close=dialog.getByRole('button',{name:'Close document'})
   const box=await close.boundingBox()
   expect(box).not.toBeNull()
   expect(box!.x).toBeGreaterThanOrEqual(0)
   expect(box!.y).toBeGreaterThanOrEqual(0)
   expect(box!.x+box!.width).toBeLessThanOrEqual(viewport.width)
   expect(box!.y+box!.height).toBeLessThanOrEqual(viewport.height)
   await close.click()
  }
  await page.getByRole('button',{name:'Back to home',exact:true}).click()
  await expect(page.getByRole('button',{name:'Open TRACE',exact:true})).toHaveCount(0)
 })
}
