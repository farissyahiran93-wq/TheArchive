import { accountBoundary } from './v151-player'
const accountShell=(process.env.PLAYWRIGHT_QA_OPENING==='1'||process.env.PLAYWRIGHT_RELEASE_DIR?.includes('public-soft-launch'))
import { expect, test } from '@playwright/test'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import LZString from 'lz-string'

test('direct URLs do not serve private or unapproved media', {tag:'@production'}, async ({request})=>{
 for(const path of [
  'media/chat/ch02_s12_noah_failed_coffee.png',
  'media/audio/ch02_s19_recovered_audio_003_final_v2.mp3',
  'media/audio/chapter3/ch03_s21_sophie_call.mp3',
  'media/video/scene10-owner/1.mp4',
 ]){
  const response=await request.get('/'+path)
  const supplied=createHash('sha256').update(await response.body()).digest('hex')
  const original=createHash('sha256').update(await readFile('public/'+path)).digest('hex')
  expect(supplied,`public response must not expose ${path}`).not.toBe(original)
  if(response.ok())expect(response.headers()['content-type']).not.toMatch(/^(?:image|audio|video)\//i)
 }
})

test('public chapter menu keeps later chapters unavailable despite route flags', {tag:'@production'}, async ({page,baseURL})=>{
 if(accountShell)return accountBoundary(page,baseURL!)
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

test('finale paths do not serve private screenplay or video on the public target', {tag:'@production'}, async ({request})=>{
 for(const path of ['/src/content/chapter5ScreenplayV13.ts','/src/assets/chapter5-v12/ch05_s49_daniel_video_call_001_03.mp4','/media/video/ch05_s47_cctv_daniel_001.mp4']){
  const response=await request.get(path)
  expect(response.status()).toBeLessThan(500)
  if(response.ok())expect(response.headers()['content-type']).toMatch(/^text\/html\b/)
  expect(await response.text()).not.toMatch(/export const chapter5V13Screenplay|The evidence suggests they wanted to know what Daniel had preserved/)
 }
})

test('public build preserves a later-chapter save without opening it', {tag:'@production'}, async ({page,baseURL})=>{
 const state={schemaVersion:1,saveRevision:13,chapter5:{scene:48},deliveredEvents:['TA-S48-COMPLETE'],marker:'retain-exactly'}
 if(accountShell)return accountBoundary(page,baseURL!,{primary:state})
 await page.goto('/')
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

test('public build rejects a compressed later-chapter pending journal without changing it', {tag:'@production'}, async ({page,baseURL})=>{
 const raw='LZ1:'+LZString.compressToUTF16(JSON.stringify({baseRevision:0,save:{schemaVersion:1,saveRevision:1,chapter5:{scene:48}}}))
 if(accountShell)return accountBoundary(page,baseURL!,{journal:raw})
 await page.goto('/')
 await page.evaluate(value=>sessionStorage.setItem('the-archive-reboot:pending-save:v1',value),raw)
 await page.reload()
 await expect(page.getByRole('heading',{name:'Save needs attention'})).toBeVisible()
 await expect(page.getByText(/later-chapter progress/)).toBeVisible()
 expect(await page.evaluate(()=>sessionStorage.getItem('the-archive-reboot:pending-save:v1'))).toBe(raw)
})


test('public build preserves an excluded historical Scene 10 save', {tag:'@production'}, async ({page,baseURL})=>{
 const state={schemaVersion:1,saveRevision:14,chapter1:{inventorySheet:{complete:false}},marker:'retain-historical'}
 if(accountShell)return accountBoundary(page,baseURL!,{primary:state})
 await page.goto('/')
 await page.evaluate(async value=>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('the-archive-reboot',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  await new Promise<void>((resolve,reject)=>{const tx=db.transaction('saves','readwrite');tx.objectStore('saves').put(value,'primary');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error)})
  db.close()
 },state)
 await page.reload()
 await expect(page.getByRole('heading',{name:'Save needs attention'})).toBeVisible()
 await expect(page.getByText(/historical investigation/)).toBeVisible()
 const stored=await page.evaluate(async()=>{
  const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('the-archive-reboot',1);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  const value=await new Promise<unknown>((resolve,reject)=>{const r=db.transaction('saves').objectStore('saves').get('primary');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
  db.close();return value
 })
 expect(stored).toEqual(state)
})

test('public build preserves an archived Bulletin save without replaying it', {tag:'@production'},async ({page,baseURL})=>{
 const raw=JSON.stringify({baseRevision:0,save:{schemaVersion:1,saveRevision:1,e01:{sceneId:'E01-S12'}}})
 if(accountShell)return accountBoundary(page,baseURL!,{journal:raw})
 await page.goto('/')
 await page.evaluate(value=>sessionStorage.setItem('the-archive-reboot:pending-save:v1',value),raw)
 await page.reload()
 await expect(page.getByRole('heading',{name:'Save needs attention'})).toBeVisible()
 await expect(page.getByText(/historical investigation/)).toBeVisible()
 expect(await page.evaluate(()=>sessionStorage.getItem('the-archive-reboot:pending-save:v1'))).toBe(raw)
})
