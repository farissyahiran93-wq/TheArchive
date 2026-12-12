import { test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import type { GameSave } from '../../src/game/types'
import { seedScene } from './scene01-helper'
import { playChapter3 } from './chapter3-playthrough'

test.use({viewport:{width:390,height:844},reducedMotion:'reduce'})
test.skip(!process.env.V12_LONG_CHECKPOINT,'Opt-in long-running V10 checkpoint diagnostic')
test('authentic V10 checkpoint continues through Chapter 3', {tag:'@production'},async({page},info)=>{
 test.setTimeout(900000)
 page.setDefaultTimeout(15000)
 const save:GameSave=JSON.parse(readFileSync('artifacts/v12-engineering-qa/v10-chapter2-controlled-copy.json','utf8'))
 const samples:{kind:string;ms:number;chars?:number;quota?:boolean}[]=[]
 await page.exposeFunction('recordV12Metrics',(sample:{kind:string;ms:number;chars?:number;quota?:boolean})=>samples.push(sample))
 await page.addInitScript(()=>{
  const report=(kind:string,ms:number,chars?:number,quota?:boolean)=>{void (window as Window & {recordV12Metrics:(v:unknown)=>Promise<void>}).recordV12Metrics({kind,ms,chars,quota})}
  const clock=performance.now.bind(performance),set=Storage.prototype.setItem
  Storage.prototype.setItem=function(key,value){if(key!=='the-archive-reboot:pending-save:v1')return set.call(this,key,value);const t=clock();let quota=false;try{return set.call(this,key,value)}catch(e){quota=true;throw e}finally{report('journal',clock()-t,value.length,quota)}}
  const put=IDBObjectStore.prototype.put
  IDBObjectStore.prototype.put=function(...args){const t=clock(),r=put.apply(this,args);r.addEventListener('success',()=>report('idb',clock()-t));return r}
  try{new PerformanceObserver(list=>{for(const e of list.getEntries())report('longtask',e.duration)}).observe({entryTypes:['longtask']})}catch{/* unavailable */}
 })
 const started=Date.now()
 try{
  await seedScene(page,save,{release:true})
  let latest=0
  const scan=(value:unknown):void=>{
   if(!value||typeof value!=='object')return
   for(const [key,item] of Object.entries(value)){
    if((key==='at'||key==='dueAt')&&typeof item==='number')latest=Math.max(latest,item)
    else if(item&&typeof item==='object')scan(item)
   }
  }
  scan(save)
  const now=await page.evaluate(()=>Date.now())
  if(latest>now)await page.clock.fastForward(latest-now+1000)
  await playChapter3(page,info,'phone-home')
 }finally{
  console.log('LONG_CHECKPOINT_METRICS',JSON.stringify({elapsedMs:Date.now()-started,journal:samples.filter(x=>x.kind==='journal').length,maxJournalChars:Math.max(0,...samples.map(x=>x.chars??0)),maxJournalMs:Math.max(0,...samples.filter(x=>x.kind==='journal').map(x=>x.ms)),quota:samples.filter(x=>x.quota).length,idb:samples.filter(x=>x.kind==='idb').length,maxIdbMs:Math.max(0,...samples.filter(x=>x.kind==='idb').map(x=>x.ms)),longTasks:samples.filter(x=>x.kind==='longtask').length,maxLongTaskMs:Math.max(0,...samples.filter(x=>x.kind==='longtask').map(x=>x.ms))}))
 }
})

