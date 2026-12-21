import assert from 'node:assert/strict'
import {readFileSync as read, writeFileSync, mkdirSync, mkdtempSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {createHash} from 'node:crypto'
import {tmpdir} from 'node:os'

const plan=JSON.parse(read('docs/V151_STAGING_PROPOSAL.json'))
assert.equal(plan.staging,'qtzltlqzayvcvnsgsdjw')
assert.equal(read('supabase/.temp/project-ref','utf8').trim(),'pekrbzxfcxtcrdpvvxaw')
assert.equal(read('dist-ssr/staging-readonly/supabase/.temp/project-ref','utf8').trim(),plan.staging)
const root='dist-ssr/staging-readonly/player/dist-ssr/'
const dir=mkdtempSync(join(tmpdir(),'archive-preview-'))
function put(name,data,hash){
 assert.match(name,/^[\w./-]+$/)
 assert.ok(!name.includes('..')&&!name.startsWith('/'))
 if(hash)assert.equal(createHash('sha256').update(data).digest('hex'),hash)
 assert.ok(!data.includes('pekrbzxfcxtcrdpvvxaw')&&!/sb_secret_[a-zA-Z0-9_-]+/.test(data.toString()))
 mkdirSync(dirname(join(dir,name)),{recursive:true})
 writeFileSync(join(dir,name),data,{flag:'wx'})
}
assert.equal(Object.keys(plan.files).length,60)
for(const [name,hash] of Object.entries(plan.files))put('player/'+name,read(root+'public-soft-launch-candidate/'+name),hash)
for(const file of ['protectedDelivery','runtimeManifest','v15Manifest']){
 const path='server/'+file+'.mjs'
 put(path,read(path))
}
const config={SUPABASE_URL:'https://'+plan.staging+'.supabase.co'}
for(const [file,key,pin,hash] of [
 ['manifest','V15_PAID_ASSET_MANIFEST','V15_MANIFEST_SHA256',plan.paidManifest],
 ['runtime-manifest','V151_RUNTIME_MANIFEST','V151_RUNTIME_SHA256',plan.runtimeManifest]
]){
 const data=read(root+'v15-delivery/'+file+'.json','utf8')
 assert.equal(createHash('sha256').update(data).digest('hex'),hash)
 config[key]=data
 config[pin]=hash
}
put('api/protected-content.mjs',`const config={...${JSON.stringify(config)},
 SUPABASE_PUBLISHABLE_KEY:process.env.ARCHIVE_STAGING_PUBLIC,
 SUPABASE_SECRET_KEY:process.env.VERCEL_ENV==='preview'?process.env.ARCHIVE_STAGING_SERVER:undefined}
`+read('api/protected-content.mjs','utf8').replaceAll('process.env.','config.'))
put('verify.mjs',`import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
assert.equal(process.env.VERCEL_ENV,'preview')
const files=${JSON.stringify(plan.files)}
assert.equal(readdirSync('player',{recursive:true,withFileTypes:true}).filter(f=>!f.isDirectory()).length,Object.keys(files).length)
for(const [name,hash] of Object.entries(files))assert.equal(createHash('sha256').update(readFileSync('player/'+name)).digest('hex'),hash)
`)
put('vercel.json',JSON.stringify({framework:null,installCommand:'',buildCommand:'node verify.mjs',outputDirectory:'player',headers:JSON.parse(read('vercel.json')).headers}))
put('package.json',JSON.stringify({private:true,type:'module'}))
put('.vercel/project.json',JSON.stringify({orgId:'team_pcv3oxFk3k1b5aCQyV4qPQ6l',projectId:'prj_cusY7j3E9QzU7YKEFRkS42bGgt1b',projectName:'the-archive'}))
console.log(dir)
