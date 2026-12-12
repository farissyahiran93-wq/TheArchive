import { expect, test } from '@playwright/test'
import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { performance } from 'node:perf_hooks'
import { readPrimarySave, reloadScene, seedScene } from './scene01-helper'
import type { GameSave } from '../../src/game/types'

const checkpoint='artifacts/v12-checkpoint-early/v12-checkpoint-capture-V10-9a237-etes-Chapters-1–5-on-mobile-production/v10-pre-failure-checkpoint.json'
const hash='279b7c33cda9559ffb7d767f2fef24d0e036da7157b55c92702ad32205348733'
type Sample = { kind: string; ms: number; quota?: boolean }
test.skip(!process.env.V13_SAVE_STRESS,'Opt-in large historical checkpoint stress test')
test.use({viewport:{width:390,height:844},reducedMotion:'reduce'})

const scenarios = [
 { title: 'V10 original checkpoint retains draft, Send, and evidence after reload', interrupt: false },
 { title: 'V10 original checkpoint recovers an interrupted draft transaction', interrupt: true },
]

for (const {title, interrupt} of scenarios) test(title, {tag:'@production'},async({page,browser,baseURL},info)=>{
 test.skip(interrupt && !process.env.V13_SAVE_INTERRUPT, 'Separate journal recovery fault injection')
 const origin=new URL(baseURL!).origin
 await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort())
 const bytes=readFileSync(checkpoint)
 expect(createHash('sha256').update(bytes).digest('hex')).toBe(hash)
 const save:GameSave=JSON.parse(bytes.toString('utf8'))
 const profiler=process.env.V13_SAVE_CPU_PROFILE ? await page.context().newCDPSession(page) : undefined
 if(profiler){
  await profiler.send('Profiler.enable')
  await profiler.send('Profiler.start')
 }
 const samples:Sample[]=[]
 const measurements:Record<string,unknown>={run:info.repeatEachIndex+1,chrome:browser.version(),viewport:page.viewportSize(),bytes:bytes.length,revision:save.saveRevision,scene:save.chapter2Finale?.scene,actionTimeoutMs:15000,reload:false}
 await page.exposeFunction('recordStress',(sample:Sample)=>samples.push(sample))
 await page.addInitScript((injectInterruption)=>{
  const report=(kind:string,ms:number,quota?:boolean)=>{void (window as Window&{recordStress:(data:Sample)=>Promise<void>}).recordStress({kind,ms,quota})}
  const set=Storage.prototype.setItem
  Storage.prototype.setItem=function(key,value){
   if(key!=='the-archive-reboot:pending-save:v1')return set.call(this,key,value)
   const started=performance.now()
   let quota=false
   try{return set.call(this,key,value)}catch(error){quota=error instanceof DOMException&&error.name==='QuotaExceededError';throw error}
   finally{report('journal',performance.now()-started,quota)}
  }
  const put=IDBObjectStore.prototype.put
  IDBObjectStore.prototype.put=function(...args){
   const started=performance.now(),request=put.apply(this,args)
   if(this.name==='saves'&&args[1]==='primary'){
    this.transaction.addEventListener('complete',()=>report('commit',performance.now()-started),{once:true})
    if(injectInterruption && document.documentElement.dataset.interruptDraft==='true'){
     this.transaction.abort()
     document.documentElement.dataset.draftWriteAborted='true'
    }
   }
   return request
  }
  const parse=JSON.parse
  JSON.parse=function(text,...args){
   const started=performance.now(),result=parse.call(this,text,...args)
   if(text.length>1000000)report('parse',performance.now()-started)
   return result
  }
  new PerformanceObserver(list=>{for(const entry of list.getEntries())report('longtask',entry.duration)}).observe({entryTypes:['longtask']})
 },interrupt)
 const button=(name:string)=>page.getByRole('button',{name,exact:true})
 const dismiss=async()=>{for(let i=0;i<12&&await button('Dismiss notification').isVisible();i++)await button('Dismiss notification').click()}
 const group=async()=>{
  await dismiss()
  await button('Open Messages').first().click()
  await dismiss()
  await button('Open Same Old Chaos group conversation').click()
 }
 try {
  let start=performance.now()
  await seedScene(page,save,{release:true})
  measurements.loadMs=performance.now()-start
  measurements.initialStorage=await page.evaluate(()=>navigator.storage.estimate())
  const due=Math.max(...(save.chapter2Finale?.sessions.audio?.queue??[]).map(item=>item.dueAt),0)
  const now=await page.evaluate(()=>Date.now())
  if(due>now)await page.clock.fastForward(due-now+1000)
  start=performance.now()
  await group()
  const option=page.locator('.opening-v4-composer .scene01-options .opening-choice').first()
  for(let i=0;i<36&&!await option.isVisible();i++)await page.clock.fastForward(15000)
  await expect(option).toBeVisible()
  measurements.conversationMs=performance.now()-start
  await dismiss()
  if(interrupt){
   await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
   await page.evaluate(()=>{document.documentElement.dataset.interruptDraft='true'})
  }
  await option.click()
  const choice=await option.textContent()
  if(interrupt){
   await page.waitForFunction(()=>document.documentElement.dataset.draftWriteAborted==='true' &&
    sessionStorage.getItem('the-archive-reboot:pending-save:v1')?.startsWith('LZ1:'))
   measurements.interruptedDraft=true
  } else await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
  await reloadScene(page,true)
  await group()
  await expect(option).toHaveAttribute('aria-pressed','true')
  await expect(option).toHaveText(choice!)
  const before=await readPrimarySave(page)
  start=performance.now()
  await button('Send').click()
  await page.waitForFunction(()=>!sessionStorage.getItem('the-archive-reboot:pending-save:v1'))
  measurements.sendPersistenceMs=performance.now()-start
  await dismiss()
  await button('Go home').click()
  await dismiss()
  await button('Open TRACE').click()
  await button('Open Audio module').click()
  await expect(page.getByRole('heading',{name:'Recovered Audio 003'})).toBeVisible()
  await button('Go home').click()
  await group()
  await reloadScene(page,true)
  const after=await readPrimarySave(page)
  expect(after.chapter2Finale?.sessions.group?.turn).toBe((before.chapter2Finale?.sessions.group?.turn??-1)+1)
  expect(after.unlockedEpisodes).toEqual(save.unlockedEpisodes)
  expect(after.player?.name).toBe(save.player?.name)
  measurements.reload=true
 } catch(error) {
  measurements.failure=error instanceof Error?error.message.split('\n')[0]:String(error)
  throw error
 } finally {
  expect(createHash('sha256').update(readFileSync(checkpoint)).digest('hex')).toBe(hash)
  for(const kind of ['commit','journal','parse','longtask'])measurements[kind]={count:samples.filter(s=>s.kind===kind).length,maxMs:Math.max(0,...samples.filter(s=>s.kind===kind).map(s=>s.ms))}
  measurements.quotaExceptions=samples.filter(s=>s.quota).length
  console.log('V13_SAVE_STRESS',JSON.stringify(measurements))
  writeFileSync(info.outputPath('metrics.json'),JSON.stringify(measurements,null,2))
  if(profiler){
   const {profile}=await profiler.send('Profiler.stop')
   writeFileSync(info.outputPath('renderer.cpuprofile'),JSON.stringify(profile))
  }
 }
})
