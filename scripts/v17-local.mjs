// Serve only the two isolated builds. Never expose the workspace or private delivery roots.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
import handler from '../api/firebase.mjs'
import {firebaseServices,identity} from '../server/firebaseAdmin.mjs'
import {episodeAccess} from '../server/firebaseAccess.mjs'
import {hash} from '../server/firebaseSave.mjs'
import {runtimeManifest} from '../server/runtimeManifest.mjs'
if(process.env.VITE_FIREBASE_PROJECT_ID!=='demo-thearchive')throw Error('Demo project required')
const {db}=firebaseServices()
const directory='dist-ssr/v17-private/'
const raw=await readFile(directory+'runtime-manifest.json','utf8')
const manifest=runtimeManifest(raw,hash(raw))
const grey=db.doc('stories/greyhaven')
if(!(await grey.get()).exists)await grey.create({version:'V13',episodes:5,free:1,schema:1,status:'published',released:{1:true}})
const origin='http://localhost:4398'
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'}
export const server=createServer(async(req,res)=>{
 try{
  if(req.headers.host!=='localhost:4398')throw Error()
  const path=new URL(req.url,origin).pathname
  if(path==='/api/demo-opening'&&req.method==='POST'&&req.headers.origin===origin){
   const ctx=await identity(req.headers.authorization)
   await episodeAccess(ctx,'greyhaven',1)
   const item=manifest[req.headers['x-asset']]
   if(item?.chapter!==1)throw Error()
   const data=await readFile(directory+'chapter-01/'+item.path)
   if(hash(data)!==item.sha256)throw Error()
   res.setHeader('X-Content-SHA256',item.sha256)
   res.setHeader('Cache-Control','private, no-store')
   res.setHeader('Content-Type','application/octet-stream')
   return res.end(data)
  }
  if(path==='/api/firebase'&&req.headers.origin===origin){
   let body=''
   req.setEncoding('utf8')
   for await(const part of req){body+=part;if(body.length>4500000)throw Error()}
   req.body=JSON.parse(body)
   res.status=code=>{res.statusCode=code;return res}
   res.json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
   return await handler(req,res)
  }
  if(req.method!=='GET'||path.startsWith('/api/'))throw Error()
  const admin=/^\/admin(?:\/|$)/.test(path)
  const file=extname(path)?(admin?path.slice(6):path):'/index.html'
  if(!/^\/[\w./-]+$/.test(file)||file.includes('..')||!Object.hasOwn(mime,extname(file)))throw Error()
  const bytes=await readFile('dist-ssr/'+(admin?'v17-admin':'v17-player')+file)
  res.setHeader('Content-Type',mime[extname(file)])
  res.setHeader('Cache-Control','no-store')
  res.end(bytes)
 }catch{res.writeHead(404);res.end()}
}).listen(4398,'127.0.0.1',()=>console.log(origin+'/login'))
