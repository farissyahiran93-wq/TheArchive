// Local copy of the Vercel routes, backed by the Auth and Firestore emulators. Synthetic data only.
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
Object.assign(process.env,{ARCHIVE_BACKEND:'firebase',VITE_BACKEND:'firebase',VITE_FIREBASE_PROJECT_ID:'demo-thearchive',
 FIREBASE_AUTH_EMULATOR_HOST:'127.0.0.1:9099',FIRESTORE_EMULATOR_HOST:'127.0.0.1:8080'})
const {default:api}=await import('../../api/firebase.mjs')
const {firebaseServices}=await import('../../server/firebaseAdmin.mjs')
const {createFirebaseDelivery}=await import('../../server/firebaseDelivery.mjs')
const {bucket}=await import('../../server/firebaseRelease.mjs')
await firebaseServices().db.doc('stories/greyhaven').set({status:'published',version:'V13',schema:1,episodes:5,free:1,released:{1:true,2:true,3:true,4:true,5:true}})
const deliver=createFirebaseDelivery({sign:async path=>'https://storage.googleapis.com/'+bucket+'/'+path+'?X-Goog-Signature=local'})
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.wav':'audio/wav','.mp3':'audio/mpeg'}
createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost:4398').pathname
  res.status=code=>{res.statusCode=code;return res}
  res.json=data=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(data))}
  if(path.startsWith('/api/')){
   let body=''
   req.setEncoding('utf8')
   for await(const part of req)body+=part
   if(body.length>4500000)return res.status(413).end()
   req.body=JSON.parse(body)
   if(path==='/api/firebase')return await api(req,res)
   if(path!=='/api/protected-content')return res.status(404).end()
   const {status,body:result}=await deliver({...req.body,authorization:req.headers.authorization})
   return res.status(status).json(result)
  }
  const admin=/^\/admin(?:\/|$)/.test(path)
  const file=extname(path)?(admin?path.slice(6):path):'/index.html'
  if(file.includes('..'))throw Error()
  const bytes=await readFile('dist-ssr/fb-test-'+(admin?'admin':'player')+file)
  res.setHeader('Content-Type',types[extname(file)]??'application/octet-stream')
  res.end(bytes)
 }catch(e){if(!e.code)console.error(e);res.writeHead(404);res.end()}
}).listen(4398,'127.0.0.1',()=>console.log('ready'))
