import { test } from '@playwright/test'
import { beginScene01 } from '../../src/game/scene01'
import { newGame,type GameSave } from '../../src/game/types'
import { seedScene } from './scene01-helper'
import { playChapter3 } from './chapter3-playthrough'

test.use({viewport:{width:390,height:844},reducedMotion:'reduce'})
test('Chapter 3 plays from the Chapter 2 ending through all 100 decisions', { tag: '@production' },async({page},info)=>{
 test.setTimeout(240000)
 const now=Date.now(),base=beginScene01({...newGame(),masterOpening:true},now)
 const save:GameSave={...base,traceCampaign:{completed:8},player:{name:'Alex',pronouns:'they/them'},
  deliveredEvents:['TA-CH02-COMPLETE','TA-CH03-ELIGIBLE','TA-S20-COMPLETE'],
  masterScene04:{version:1,revision:'v8',traceInstalled:true,opened:false,beat:10,messages:[],status:'accepted',inspected:false,complete:true,preview:false},
  masterScene05:{version:1,campaignV9:true,beat:10,messages:[],packageStatus:'installed',inspected:false,risksRead:false,opened:true,selected:true,recovered:true,read:[],saved:[],complete:true},
  chapter2Finale:{scene:20,sessions:{},recordOrder:[],audioAligned:[],audioSeconds:0,audioRead:true,revision:true,disclosures:{},draftEvidence:{}},
 }
 const samples: {kind:string;ms:number;chars?:number;quota?:boolean}[]=[]
 await page.exposeFunction('recordV12Metrics',(sample:{kind:string;ms:number;chars?:number;quota?:boolean})=>samples.push(sample))
 await page.addInitScript(() => {
  const report=(kind:string,ms:number,chars?:number,quota?:boolean)=>{void (window as Window & {recordV12Metrics:(v:unknown)=>Promise<void>}).recordV12Metrics({kind,ms,chars,quota})}
  const clock=performance.now.bind(performance)
  const set=Storage.prototype.setItem
  Storage.prototype.setItem=function(key,value){if(key!=='the-archive-reboot:pending-save:v1')return set.call(this,key,value);const t=clock();let quota=false;try{return set.call(this,key,value)}catch(e){quota=true;throw e}finally{report('journal',clock()-t,value.length,quota)}}
  const put=IDBObjectStore.prototype.put
  IDBObjectStore.prototype.put=function(...args){const t=clock(),r=put.apply(this,args);r.addEventListener('success',()=>report('idb',clock()-t));return r}
  try {new PerformanceObserver(list=>{for(const e of list.getEntries())report('longtask',e.duration)}).observe({entryTypes:['longtask']})} catch { /* unavailable */ }
 })
 await seedScene(page,save,{release:true})
 try { await playChapter3(page,info) } finally { console.log("Scene 21–30 aggregate metrics:",JSON.stringify({samples:samples.length,journal:samples.filter(x=>x.kind==='journal').length,maxJournalChars:Math.max(0,...samples.map(x=>x.chars??0)),maxJournalMs:Math.max(0,...samples.filter(x=>x.kind==='journal').map(x=>x.ms)),quota:samples.filter(x=>x.quota).length,idb:samples.filter(x=>x.kind==='idb').length,maxIdbMs:Math.max(0,...samples.filter(x=>x.kind==='idb').map(x=>x.ms)),longTasks:samples.filter(x=>x.kind==='longtask').length,maxLongTaskMs:Math.max(0,...samples.filter(x=>x.kind==='longtask').map(x=>x.ms))})) }
})
