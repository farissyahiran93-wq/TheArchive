import {expect,test,type Browser,type Page} from '@playwright/test'
import {readFile} from 'node:fs/promises'
import {readPrimarySave} from '../e2e/scene01-helper'
import {playV13Episode1} from '../e2e/v13-episode1-helper'
import {playV13Episode2} from '../e2e/v13-episode2-helper'
import {playV13Episode3} from '../e2e/v13-episode3-helper'
import {playEpisode4} from '../e2e/v13-episode4-helper'
import {playV13Episode5} from '../e2e/v13-episode5-helper'
import type {GameSave} from '../../src/game/types'

// The real player, API, save and access code against emulators. Only the object store is served from disk.
Object.assign(process.env,{ARCHIVE_BACKEND:'firebase',VITE_BACKEND:'firebase',VITE_FIREBASE_PROJECT_ID:'demo-thearchive',
 FIREBASE_AUTH_EMULATOR_HOST:'127.0.0.1:9099',FIRESTORE_EMULATOR_HOST:'127.0.0.1:8080'})
const objectHost='https://storage.googleapis.com/thearchive-ad91f-greyhaven-private/'
type Ctx={db:FirebaseFirestore.Firestore;uid:string;claim?:string;login:number}

async function services(){
 const [{firebaseServices},{dispatch}]=await Promise.all([import('../../server/firebaseAdmin.mjs'),import('../../server/firebasePlatform.mjs')])
 return {...firebaseServices(),dispatch:dispatch as (ctx:Ctx,op:string,p?:unknown)=>Promise<never>}
}
async function open(browser:Browser,sub:string,time?:number){
 const context=await browser.newContext()
 const page=await context.newPage()
 page.setDefaultTimeout(20000)
 const denied:string[]=[]
 await context.route('**/*',async route=>{
  const url=route.request().url(),host=new URL(url).host
  if(host==='localhost:4398'||host==='127.0.0.1:9099')return route.continue()
  if(url.startsWith(objectHost)){
   const path=new URL(url).pathname.split('/').slice(2).join('/')
   return route.fulfill({headers:{'access-control-allow-origin':'http://localhost:4398'},body:await readFile('dist-ssr/v15-delivery/'+path)})
  }
  // Firebase Auth loads Google's own popup helper. Nothing else may be contacted.
  if(host!=='apis.google.com')denied.push(host)
  return route.abort()
 })
 if(time)await page.clock.install({time})
 await context.addInitScript(value=>sessionStorage.setItem('demo-sub',value),sub)
 await page.goto('/login')
 return {page,context,denied}
}
const login=(page:Page)=>page.getByRole('button',{name:'Continue with Google'}).click()
// readPrimarySave selects a database by this key. The player itself does not use it.
const scope=(page:Page,uid:string)=>page.evaluate(id=>sessionStorage.setItem('gh-qa-run','firebase:thearchive-ad91f:'+id),uid)

for(const chapter of [1,2,3,4,5])test('Firebase Episode '+chapter+': login, play, save and resume on another device',async({browser})=>{
 test.setTimeout(1500000)
 const {auth,db,dispatch}=await services()
 const sub=crypto.randomUUID()
 const entry=JSON.parse(await readFile('dist-ssr/qa-entries/'+chapter+'.json','utf8')) as {save:GameSave;capturedAt:number}
 const first=await open(browser,sub)
 // Saves from the previous site stay in this browser. They must survive byte for byte.
 const old={schemaVersion:1,marker:'legacy '+sub,saveRevision:7}
 const legacy=(write:boolean)=>first.page.evaluate(async({old,write})=>{
  const read=async(name:string)=>{
   const db=await new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>r.result.createObjectStore('saves');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})
   const store=db.transaction('saves',write?'readwrite':'readonly').objectStore('saves')
   if(write)store.put(old,'primary')
   const value=await new Promise(resolve=>{const r=store.get('primary');r.onsuccess=()=>resolve(r.result)})
   db.close()
   return value
  }
  if(write)localStorage.setItem('sb-pekrbzxfcxtcrdpvvxaw-auth-token','previous session')
  return [await read('the-archive-reboot'),await read('the-archive-reboot:11111111-1111-4111-8111-111111111111'),localStorage.getItem('sb-pekrbzxfcxtcrdpvvxaw-auth-token')]
 },{old,write})
 const before=await legacy(true)
 await login(first.page)
 await first.page.getByLabel('In-game name').fill('Alex')
 await first.page.getByText('Save name').click()
 await expect(first.page.getByText('Begin Investigation')).toBeVisible()
 const uid=(await auth.getUserByEmail(sub+'@example.invalid')).uid
 const player:Ctx={db,uid,login:1}
 const staffUid='staff-'+crypto.randomUUID()
 await db.doc('adminUsers/'+staffUid).set({role:'ADMIN',active:true})
 const staff:Ctx={db,uid:staffUid,claim:'ADMIN',login:1}
 await dispatch(staff,'v16_account')
 const target=((await dispatch(player,'v16_account')) as {id:string}).id
 const manage=(action:string,episode:number)=>dispatch(staff,'manage',{action,target,episode,story:'greyhaven',reason:'synthetic review'})

 let run='',page=first.page,context=first.context,revision=0
 if(chapter===1){
  await context.close()
  const fresh=await open(browser,sub,Date.now())
  page=fresh.page;context=fresh.context
  await login(page)
  await page.getByText('Begin Investigation').click()
 }else{
  run=crypto.randomUUID()
  await dispatch(player,'v12_start_game',{p_request_id:run})
  const save={...entry.save,cloudRegistrationRequest:run,cloudSyncSuspended:undefined}
  delete save.cloudSyncSuspended
  revision=await dispatch(player,'v12_write_save',{p_playthrough:run,p_request:crypto.randomUUID(),p_expected_revision:0,p_save_version:1,p_save_data:save,episode:chapter,scene:chapter*10-9}) as number
  const second=await open(browser,sub,entry.capturedAt)
  page=second.page;context=second.context
  await login(page)
  await page.getByText('Restore cloud save').click()
  // Paid episodes stay closed until staff approve both the purchase and the previous completion.
  await expect(page.getByText('Action failed. Please retry.')).toBeVisible()
  for(let n=2;n<=chapter;n++){await manage('grant',n);await manage('verify',n-1)}
  await page.getByText('Restore cloud save').click()
  await page.getByText('Continue Investigation').click()
  await page.getByRole('button',{name:/CONTINUE GAME/}).click()
  const unlock=page.getByRole('button',{name:'Unlock phone',exact:true})
  if(await unlock.isVisible())await unlock.click()
 }
 await scope(page,uid)
 const resume=page.getByRole('button',{name:'Continue Investigation'})
 if(chapter>1)await page.addLocatorHandler(resume,async()=>{await resume.click()})
 if(chapter>2)await page.getByRole('button',{name:'Open Messages',exact:true}).first().click()
 if(chapter===1)await playV13Episode1(page,false,true)
 if(chapter===2)await playV13Episode2(page)
 if(chapter===3)await playV13Episode3(page)
 if(chapter===4)await playEpisode4(page,true,true)
 if(chapter===5)await playV13Episode5(page,true,true)
 if(chapter>1)await page.removeLocatorHandler(resume)
 const played=await readPrimarySave(page)
 expect(played.deliveredEvents).toContain(chapter===5?'TA-CAMPAIGN-COMPLETE':'TA-CH0'+chapter+'-COMPLETE')
 run=played.cloudRegistrationRequest!
 expect(run).toBeTruthy()
 // The game's own 30 second sync confirms the finished episode in Firestore.
 const remote=async()=>(await dispatch(player,'v12_read_save',{p_playthrough:run}) as {revision:number;save_data:GameSave}[])[0]
 await expect.poll(async()=>{
  await page.clock.runFor(31000)
  return (await remote())?.save_data.saveRevision===(await readPrimarySave(page)).saveRevision
 },{timeout:90000}).toBe(true)
 const stored=await remote()
 expect(stored.revision).toBeGreaterThan(revision)
 expect(stored.save_data.deliveredEvents).toEqual((await readPrimarySave(page)).deliveredEvents)
 const time=await page.evaluate(()=>Date.now())
 expect(first.denied).toEqual([])
 await context.close()

 const third=await open(browser,sub,time)
 await login(third.page)
 await third.page.getByText('Restore cloud save').click()
 await third.page.getByText('Continue Investigation').click()
 await expect(third.page.getByRole('button',{name:/CONTINUE GAME/})).toBeVisible()
 await scope(third.page,uid)
 const resumed=await readPrimarySave(third.page)
 expect(resumed.deliveredEvents).toEqual(stored.save_data.deliveredEvents)
 expect(resumed.cloudRegistrationRequest).toBe(run)
 expect(third.denied).toEqual([])
 await third.context.close()
 if(chapter>1){
  expect(await legacy(false)).toEqual(before)
  await first.context.close()
 }
})

test('Firebase staff console opens for approved staff only',async({browser})=>{
 const {auth,db}=await services()
 const sub=crypto.randomUUID()
 const {page,context}=await open(browser,sub)
 await login(page)
 await page.getByLabel('In-game name').fill('Staff')
 await page.getByText('Save name').click()
 await expect(page.getByText('Begin Investigation')).toBeVisible()
 await page.goto('/admin/players')
 await expect(page.getByText('Administrator access required.')).toBeVisible()
 const {uid}=await auth.getUserByEmail(sub+'@example.invalid')
 await auth.setCustomUserClaims(uid,{role:'ADMIN'})
 await db.doc('adminUsers/'+uid).set({role:'ADMIN',active:true})
 await page.goto('/profile')
 await page.getByText('Sign out').click()
 await login(page)
 await expect(page.getByText('Registered accounts')).toBeVisible()
 await context.close()
})

test('Firebase outage keeps an open game, while a suspended account is closed',async({browser})=>{
 const {db,auth}=await services()
 const sub=crypto.randomUUID()
 const {page,context}=await open(browser,sub)
 await login(page)
 await page.getByLabel('In-game name').fill('Alex')
 await page.getByText('Save name').click()
 await page.getByText('Begin Investigation').click()
 await page.getByRole('button',{name:'NEW GAME',exact:true}).click()
 const phone=page.getByRole('button',{name:'Unlock phone'})
 await expect(phone).toBeVisible()
 const refresh=()=>page.evaluate(()=>window.dispatchEvent(new Event('account-refresh')))
 await context.setOffline(true)
 await refresh()
 await expect(page.getByText('Unable to verify account.',{exact:false})).toBeVisible()
 await expect(phone).toBeVisible()
 await context.setOffline(false)
 await refresh()
 await expect(page.getByText('Unable to verify account.',{exact:false})).toHaveCount(0)
 await expect(phone).toBeVisible()
 const {uid}=await auth.getUserByEmail(sub+'@example.invalid')
 await db.doc('users/'+uid).update({status:'suspended'})
 await refresh()
 await expect(phone).toHaveCount(0)
 await expect(page.getByRole('button',{name:'Continue with Google'})).toBeVisible()
 await context.close()
})
