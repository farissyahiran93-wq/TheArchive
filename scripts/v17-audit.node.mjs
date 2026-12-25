import test from 'node:test'
import assert from 'node:assert/strict'
import {cp,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {audit} from './audit-public-soft-launch.mjs'
import {firebaseInventory} from './v17-audit-inventory.mjs'
import {verifyBoundary} from './verify-v151.mjs'

const baseline=await readFile('docs/V15_1_INVENTORY.json')
const demo=firebaseInventory(baseline)
const graph=JSON.parse(await readFile('dist-ssr/v17-inventory/public-module-graph.json','utf8'))
test('demo inherits all protected pins and does not grant any legacy private source public status',()=>{
 const prior=JSON.parse(baseline)
 assert.deepEqual(demo.protectedAssets,prior.protectedAssets)
 assert.equal(demo.runtimeManifest,prior.runtimeManifest)
 assert.equal(demo.paidManifest,prior.paidManifest)
 for(const old of prior.entries)assert.equal(demo.entries.find(e=>e.source===old.source)?.classification,old.classification)
 assert.throws(()=>firebaseInventory(Buffer.concat([baseline,Buffer.from(' ')])),/baseline/)
})
test('changing a nested Firebase dependency or its lock provenance fails',()=>{
 const nested=demo.dependencies.find(row=>row.origin==='@firebase/app/node_modules/idb')
 assert.ok(nested)
 for(const k of ['origin','sha256','integrity','version']){
  const changed=structuredClone(demo)
  changed.dependencies.find(row=>row.path===nested.path)[k]='@firebase/app'
  assert.ok(verifyBoundary(changed,graph,[],new Set(),true).includes(nested.path+': dependency provenance changed'))
 }
})
test('a renamed private asset, mutated chunk, injected admin credential and untracked JS are rejected together',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'archive-v17-'))
 try{
  await cp('dist-ssr/v17-player',dir,{recursive:true})
  const chunk=graph.chunks[0].file
  await writeFile(join(dir,chunk),'FIREBASE_SERVICE_ACCOUNT_JSON')
  await writeFile(join(dir,'added.js'),'export {}')
  await cp('dist-ssr/v15-delivery/'+demo.protectedAssets.find(a=>a.chapter===2).object,join(dir,'unexpected.bin'))
  const failures=await audit(dir,true)
  for(const reason of [chunk+': privileged backend material',chunk+': public module graph does not match artifact',
   chunk+': missing or changed in public artifact inventory','added.js: JavaScript artifact absent from public module graph',
   'unexpected.bin: matches later-chapter media fingerprint'])assert.ok(failures.includes(reason),reason)
 }finally{await rm(dir,{recursive:true,force:true})}
})
