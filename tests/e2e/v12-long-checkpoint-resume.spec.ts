import { expect, test } from '@playwright/test'
import { readFileSync,writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import type { GameSave } from '../../src/game/types'
import { seedScene,readPrimarySave } from './scene01-helper'
import { playChapter2 } from './v12-chapter2-resume-helper'
import { playChapter3 } from './chapter3-playthrough'

test.use({viewport:{width:390,height:844},reducedMotion:'reduce'})
test.skip(!process.env.V12_LONG_CHECKPOINT,'Opt-in long-running V10 checkpoint diagnostic')
test('authentic V10 checkpoint continues through Chapter 3', {tag:'@production'},async({page},info)=>{
 test.setTimeout(900000)
 page.setDefaultTimeout(15000)
 const checkpoint='artifacts/v12-checkpoint-early/v12-checkpoint-capture-V10-9a237-etes-Chapters-1–5-on-mobile-production/v10-pre-failure-checkpoint.json'
 const source=readFileSync(checkpoint)
 const sourceHash=createHash('sha256').update(source).digest('hex')
 const save:GameSave=JSON.parse(source.toString('utf8'))
 const samples:{kind:string;ms:number;chars?:number;quota?:boolean}[]=[]
 await page.exposeFunction('recordV12Metrics',(sample:{kind:string;ms:number;chars?:number;quota?:boolean})=>samples.push(sample))
 await page.addInitScript(()=>{
  const report=(kind:string,ms:number,chars?:number,quota?:boolean)=>{void (window as Window & {recordV12Metrics:(v:unknown)=>Promise<void>}).recordV12Metrics({kind,ms,chars,quota})}
  const clock=performance.now.bind(performance),set=Storage.prototype.setItem
  Storage.prototype.setItem=function(key,value){if(key!=='the-archive-reboot:pending-save:v1')return set.call(this,key,value);const t=clock();let quota=false;try{return set.call(this,key,value)}catch(e){quota=true;throw e}finally{report('journal',clock()-t,value.length,quota)}}
  const put=IDBObjectStore.prototype.put
  IDBObjectStore.prototype.put=function(...args){const t=clock(),r=put.apply(this,args);r.addEventListener('success',()=>report('idb',clock()-t));return r}
  try{new PerformanceObserver(list=>{for(const e of list.getEntries())report('longtask',e.duration)}).observe({entryTypes:['longtask']})}catch{/* unavailable */}
  const stringify=JSON.stringify
  JSON.stringify=function(...argumentsOfStringify: Parameters<typeof JSON.stringify>){
   const t=clock()
   const result=Reflect.apply(stringify,JSON,argumentsOfStringify)
   if(typeof result==='string'&&result.length>1_000_000)report('serialization',clock()-t,result.length)
   return result
  }
 })
 const started=Date.now()
 try{
  await seedScene(page,save,{release:true})
  console.log('CHECKPOINT_FIXTURE_AND_HYDRATION_MS',Date.now()-started)
  // seedScene derives its clock from the opening; this long checkpoint has later
  // persisted deadlines. Advance to those deadlines without editing the save.
  const due=Math.max(...(save.chapter2Finale?.sessions.audio?.queue??[]).map(item=>item.dueAt),0)
  const now=await page.evaluate(()=>Date.now())
  if(due>now)await page.clock.fastForward(due-now+1000)
  await playChapter2(page,0,{v9:true,automatic:true})
  const boundary=await readPrimarySave(page)
  writeFileSync(info.outputPath('v10-chapter2-complete.json'),JSON.stringify(boundary))
  console.log('CHAPTER2_BOUNDARY',JSON.stringify({bytes:Buffer.byteLength(JSON.stringify(boundary)),revision:boundary.saveRevision,messages:boundary.messages.length,events:boundary.deliveredEvents.length}))
  await playChapter3(page,info,'phone-home')
  const persisted=await readPrimarySave(page)
  expect(persisted.chapter3?.complete).toBe(true)
  const storage=await page.evaluate(()=>navigator.storage.estimate())
  console.log('CHECKPOINT_BROWSER_STORAGE',JSON.stringify({usage:storage.usage,quota:storage.quota,bytes:source.length}))
 }finally{
  expect(createHash('sha256').update(readFileSync(checkpoint)).digest('hex')).toBe(sourceHash)
  const serialization=samples.filter(x=>x.kind==='serialization')
  console.log('LARGE_SERIALIZATION',JSON.stringify({count:serialization.length,maxMs:Math.max(0,...serialization.map(x=>x.ms)),maxChars:Math.max(0,...serialization.map(x=>x.chars??0))}))
  console.log('LONG_CHECKPOINT_METRICS',JSON.stringify({elapsedMs:Date.now()-started,journal:samples.filter(x=>x.kind==='journal').length,maxJournalChars:Math.max(0,...samples.map(x=>x.chars??0)),maxJournalMs:Math.max(0,...samples.filter(x=>x.kind==='journal').map(x=>x.ms)),quota:samples.filter(x=>x.quota).length,idb:samples.filter(x=>x.kind==='idb').length,maxIdbMs:Math.max(0,...samples.filter(x=>x.kind==='idb').map(x=>x.ms)),longTasks:samples.filter(x=>x.kind==='longtask').length,maxLongTaskMs:Math.max(0,...samples.filter(x=>x.kind==='longtask').map(x=>x.ms))}))
 }
})
