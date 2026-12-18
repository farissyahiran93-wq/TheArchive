// Produce an upload proposal only. Never read credentials or change release approvals.
import {readFileSync as read,writeFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {runtimeManifest} from '../server/runtimeManifest.mjs'
import {loadPaidManifest} from '../server/v15Manifest.mjs'
const staging='qtzltlqzayvcvnsgsdjw', production='pekrbzxfcxtcrdpvvxaw'
const root='dist-ssr/staging-readonly/player/dist-ssr/',dir=root+'v15-delivery/'
const sha=x=>createHash('sha256').update(x).digest('hex')
const inv=JSON.parse(read('docs/V15_1_INVENTORY.json'))
const runtime=read(dir+'runtime-manifest.json','utf8')
const manifest={...runtimeManifest(runtime,sha(runtime)),...loadPaidManifest(read(dir+'manifest.json','utf8'),inv.paidManifest)}
const objects=[]
for(const {id,kind,chapter,sha256} of inv.protectedAssets){
 const entry=manifest[id]
 assert.ok(entry.chapter===chapter&&entry.kind===kind)
 const path='chapter-0'+chapter+'/'+entry.path
 const bytes=read(dir+path)
 assert.ok(sha(bytes)===entry.sha256&&!bytes.includes(production))
 if(kind==='runtime'){
  const payload=JSON.parse(bytes)
  assert.ok(payload.code.includes(staging)&&!(/sb_secret_|service_role_key|QA Testing Mode/.test(payload.code)))
  const original=JSON.parse(read('dist-ssr/v15-delivery/chapter-0'+chapter+'/runtime/'+sha256+'.json'))
  assert.deepEqual(payload.media,original.media)
  assert.ok(payload.css===original.css)
 }else assert.equal(entry.sha256,sha256)
 objects.push({id,kind,chapter,path,bytes:bytes.length,sha256:entry.sha256})
}
assert.equal(objects.length,61)
assert.equal(new Set(objects.map(x=>x.path)).size,61)
const shell=root+'public-soft-launch-candidate/'
const files={}
let configured=false
for(const file of readdirSync(shell,{recursive:true,withFileTypes:true}).filter(x=>x.isFile())){
 const name=file.parentPath.replaceAll('\\','/').replace(/\/?$/,'/')+file.name
 const bytes=read(name)
 assert.ok(!bytes.includes(production)&&!objects.some(x=>x.sha256===sha(bytes)))
 if(name.endsWith('.js')&&bytes.includes(staging))configured=true
 files[name.slice(shell.length)]=sha(bytes)
}
assert.ok(configured)
assert.equal(Object.keys(files).length,inv.artifactEntries.length)
for(const item of inv.artifactEntries)if(!/\.js$|^index\.html$/.test(item.path))assert.equal(files[item.path],item.sha256)
const proposal={staging,runtimeManifest:sha(runtime),paidManifest:inv.paidManifest,objects,files}
writeFileSync('docs/V151_STAGING_PROPOSAL.json',JSON.stringify(proposal,null,2)+'\n')
for(let n=1;n<=5;n++){
 const rows=objects.filter(x=>x.chapter===n)
 console.log(n,rows.length,rows.reduce((a,x)=>a+x.bytes,0),Math.max(...rows.map(x=>x.bytes)))
}
