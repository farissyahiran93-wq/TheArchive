import { expect, test } from '@playwright/test'

test('public chapter menu keeps later chapters unavailable despite route flags', {tag:'@production'}, async ({page})=>{
 await page.goto('/?legacyopening=1&gameplaytest=1&devtools=1')
 await expect(page.getByRole('main',{name:'GREYHAVEN main menu'})).toBeVisible()
 await page.getByRole('button',{name:'CHAPTERS & SCENES'}).click()
 await expect(page.getByRole('heading',{name:'Chapter archive'})).toBeVisible()
 for(const n of [2,3,4,5]){
  const chapter=page.locator('.chapter-card').filter({has:page.getByText(`CHAPTER ${n}`,{exact:true})})
  await expect(chapter).toBeDisabled()
  await expect(chapter.getByText('COMING SOON',{exact:true})).toBeVisible()
 }
})

test('public build preserves a later-chapter save without opening it', {tag:'@production'}, async ({page})=>{
 await page.goto('/')
 const state={schemaVersion:1,saveRevision:13,chapter5:{scene:48},deliveredEvents:['TA-S48-COMPLETE'],marker:'retain-exactly'}
 await page.evaluate(async value=>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('the-archive-reboot',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  await new Promise<void>((resolve,reject)=>{const tx=db.transaction('saves','readwrite');tx.objectStore('saves').put(value,'primary');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)})
  db.close()
 },state)
 await page.reload()
 await expect(page.getByRole('heading',{name:'Save needs attention'})).toBeVisible()
 await expect(page.getByText(/later-chapter progress/)).toBeVisible()
 const persisted=await page.evaluate(async()=>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('the-archive-reboot',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  const value=await new Promise<unknown>((resolve,reject)=>{const r=db.transaction('saves').objectStore('saves').get('primary');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  db.close();return value
 })
 expect(persisted).toEqual(state)
})
