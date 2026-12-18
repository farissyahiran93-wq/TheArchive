// Loopback only. No URL or header logging. Keep server keys out of the static directory.
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import handler from '../api/protected-content.mjs'
import {checkPlayerConfig} from './prepare-vercel-player.mjs'
const root='dist-ssr/staging-readonly/player/dist-ssr/'
const plan=JSON.parse(readFileSync('docs/V151_STAGING_PROPOSAL.json'))
const host='127.0.0.1:4184'
const origin='http://'+host
assert.ok(plan.staging==='qtzltlqzayvcvnsgsdjw'&&process.env.SUPABASE_URL==='https://'+plan.staging+'.supabase.co')
process.env.V15_PAID_ASSET_MANIFEST=readFileSync(root+'v15-delivery/manifest.json','utf8')
process.env.V15_MANIFEST_SHA256=plan.paidManifest
process.env.V151_RUNTIME_MANIFEST=readFileSync(root+'v15-delivery/runtime-manifest.json','utf8')
process.env.V151_RUNTIME_SHA256=plan.runtimeManifest
await checkPlayerConfig(process.env,plan)
const staticFiles=new Map()
for(const [file,pin] of Object.entries(plan.files)){
 assert.ok(!file.includes('..')&&!file.includes('\\')&&/\.(html|js|css|png|jpg|jpeg|svg|webp|mp3|wav|woff2)$/i.test(file))
 const bytes=readFileSync(root+'public-soft-launch-candidate/'+file)
 assert.equal(createHash('sha256').update(bytes).digest('hex'),pin)
 staticFiles.set('/'+file,bytes)
}
const types={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',svg:'image/svg+xml',webp:'image/webp',mp3:'audio/mpeg',wav:'audio/wav',woff2:'font/woff2'}
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Content-Type-Options','nosniff')
 const fail=code=>res.writeHead(code).end()
 try{
  if(req.headers.host!==host||req.headers.origin&&req.headers.origin!==origin)return fail(403)
  let path=decodeURIComponent(new URL(req.url,origin).pathname)
  if(path==='/api/protected-content'){
   if(req.method!=='POST'||req.headers.origin!==origin)return fail(403)
   let body=''
   for await(const chunk of req){body+=chunk;if(body.length>4096)return fail(413)}
   req.body=JSON.parse(body)
   res.status=code=>{res.statusCode=code;return res}
   res.json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
   return await handler(req,res)
  }
  if(path==='/')path='/index.html'
  if(!['HEAD','GET'].includes(req.method)||!staticFiles.has(path))return fail(404)
  res.setHeader('Content-Type',types[path.split('.').pop()])
  res.end(staticFiles.get(path))
 }catch{if(!res.headersSent)fail(400);else res.end()}
}).listen(4184,'127.0.0.1',()=>console.log('Staging login ready on '+origin+'/'))
