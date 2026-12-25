// Supplemental local evidence. This never approves or replaces the release inventory.
import {readFileSync,readdirSync,lstatSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const json=f=>JSON.parse(readFileSync(f,'utf8'))
const prior=json('docs/V15_1_INVENTORY.json')
const baseline=json('docs/V16_LOCAL_BASELINE.json')
for(const {file,sha256} of baseline.migrations)assert.equal(hash(file),sha256)
const demo=process.argv.includes('--firebase-demo')
const graphPath=demo?'dist-ssr/v17-inventory/public-module-graph.json':'artifacts/v151-inventory/public-module-graph.json'
const graph=json(graphPath)
const shell=demo?'dist-ssr/v17-player/':'dist-ssr/v16-public/'
const delivery='dist-ssr/v15-delivery/'
const approved=new Set(prior.entries.filter(e=>e.classification==='PUBLIC').map(e=>e.source))
const extra=['google','integrations','manifest','storageKey','storyService'].map(s=>'src/platform/'+s+'.ts')
if(demo)extra.push('src/platform/firebase.ts')
const privateHashes=new Set(prior.entries.filter(e=>e.classification==='PRIVATE').map(e=>e.sha256))
for(const row of prior.protectedAssets){
 assert.equal(hash(delivery+row.object),row.sha256)
 privateHashes.add(row.sha256)
}
const inputs={}
for(const c of graph.chunks){
 assert.equal(hash(shell+c.file),c.sha256)
 if(demo){
  assert.ok(!c.modules.some(m=>/firebase-admin|^server\/|^api\//.test(m)))
  assert.doesNotMatch(readFileSync(shell+c.file,'utf8'),/BEGIN PRIVATE KEY|FIREBASE_SERVICE_ACCOUNT_JSON|adminAuditLogs|firebase-admin/)
 }
 for(const m of c.modules.filter(x=>x.startsWith('src/'))){
  assert.ok(approved.has(m)||extra.includes(m),m)
  assert.doesNotMatch(m,/^src\/(admin|content|game|ui)\//)
  inputs[m]=hash(m)
 }
}
const outputs={}
for(const item of readdirSync(shell,{recursive:true})){
 const file=shell+item,stat=lstatSync(file)
 if(stat.isDirectory())continue
 assert.ok(stat.isFile())
 const name=item.replaceAll('\\','/')
 const digest=hash(file)
 outputs[name]=digest
 assert.ok(!privateHashes.has(digest),name)
 if(name.endsWith('.js'))assert.ok(graph.chunks.some(c=>c.file===name))
 else if(name!=='index.html'&&!name.endsWith('.css'))assert.equal(prior.artifactEntries.find(x=>x.path===name)?.sha256,digest,name)
 if(/\.(js|css|html)$/.test(name))assert.ok(!/sb_secret_[a-zA-Z0-9_-]+|V151_RUNTIME_MANIFEST|v16_console|v16_decide|fixture-north|\/owner-entry\//.test(readFileSync(file,'utf8')),name)
}
const candidate={reviewState:'PENDING',graph:hash(graphPath),inputs,outputs}
const prefix=demo?'dist-ssr/v17':'dist-ssr/v16'
writeFileSync(prefix+'-graph.json',JSON.stringify(graph))
writeFileSync(prefix+'-local-inventory.json',JSON.stringify(candidate,null,2))
console.log(baseline.migrations.length,'unchanged migrations',Object.keys(inputs).length,'source modules',Object.keys(outputs).length,'outputs',prior.protectedAssets.length,'private assets verified')
