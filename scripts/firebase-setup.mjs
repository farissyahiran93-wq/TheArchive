// Prepare the live Firebase project from the owner's computer, using the existing Firebase CLI login.
//   node scripts/firebase-setup.mjs           shows what is missing and changes nothing
//   node scripts/firebase-setup.mjs --apply   uploads runtimes, sets CORS, releases Greyhaven, publishes the deny rules
// It never deletes anything, never touches player saves and never touches Supabase.
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {origins,objects,problems} from './firebase-readiness.mjs'
import {bucket} from '../server/firebaseRelease.mjs'

const apply=process.argv.includes('--apply')
const project='thearchive-ad91f'
if(process.env.FIRESTORE_EMULATOR_HOST||process.env.FIREBASE_AUTH_EMULATOR_HOST)throw Error('Close the emulator settings first')
const require=createRequire(import.meta.url)
const lib=join(execSync('npm root -g',{encoding:'utf8'}).trim(),'firebase-tools','lib')
const cli=require(join(lib,'auth')),api=require(join(lib,'apiv2')),account=cli.getGlobalDefaultAccount()
if(!account)throw Error('Run "firebase login" first')
cli.setActiveAccount({},account)
console.log('Project',project,'as',account.user.email,apply?'(apply)':'(check only)')

async function call(url,{method='GET',body,type='application/json',missing}={}){
 const res=await fetch(url,{method,headers:{Authorization:'Bearer '+await api.getAccessToken(),'x-goog-user-project':project,...(body?{'Content-Type':type}:{})},body})
 if(res.status===404&&missing)return
 if(!res.ok)throw Error(method+' '+new URL(url).pathname+' failed: '+res.status+' '+(await res.text()).slice(0,300))
 return res.json()
}
const storage='https://storage.googleapis.com/storage/v1/b/'+bucket
const documentUrl='https://firestore.googleapis.com/v1/projects/'+project+'/databases/(default)/documents/stories/greyhaven'
const rulesUrl='https://firebaserules.googleapis.com/v1/projects/'+project
const authUrl='https://identitytoolkit.googleapis.com/admin/v2/projects/'+project+'/config'

const decode=v=>'integerValue' in v?Number(v.integerValue):'mapValue' in v?decodeFields(v.mapValue.fields):Object.values(v)[0]
const decodeFields=(fields={})=>Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,decode(v)]))
const encode=v=>typeof v==='boolean'?{booleanValue:v}:Number.isInteger(v)?{integerValue:String(v)}:typeof v==='string'?{stringValue:v}:
 {mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,encode(x)]))}}

async function state(){
 const meta=await call(storage)
 const names=new Set()
 let token=''
 do{
  const page=await call(storage+'/o?fields=items(name),nextPageToken&maxResults=1000'+(token?'&pageToken='+encodeURIComponent(token):''))
  for(const item of page.items??[])names.add(item.name)
  token=page.nextPageToken
 }while(token)
 const doc=await call(documentUrl,{missing:true})
 return {meta,names,story:doc&&decodeFields(doc.fields)}
}
const local=readFileSync('firestore.rules','utf8')
async function liveRules(){
 const release=await call(rulesUrl+'/releases/cloud.firestore',{missing:true})
 if(!release)return
 const set=await call('https://firebaserules.googleapis.com/v1/'+release.rulesetName)
 return set.source.files.map(f=>f.content).join('\n')
}
const same=(a='',b='')=>a.replace(/\s+/g,'')===b.replace(/\s+/g,'')

let now=await state()
if(now.meta.iamConfiguration?.publicAccessPrevention!=='enforced')console.log('Note: public access prevention is not enforced on the bucket')
if(apply){
 for(const name of objects().filter(name=>!now.names.has(name))){
  const file=['dist-ssr/firebase-release/','dist-ssr/v15-delivery/'].map(root=>root+name).find(path=>{try{readFileSync(path);return true}catch{return false}})
  if(!file)throw Error('Build the packages first: npm run firebase:release')
  const bytes=readFileSync(file)
  if(!name.includes(createHash('sha256').update(bytes).digest('hex')))throw Error('Changed file '+file)
  const type=name.endsWith('.json')?'application/json':name.endsWith('.mp4')?'video/mp4':name.endsWith('.png')?'image/png':'audio/mpeg'
  // ifGenerationMatch=0 refuses to overwrite an existing object.
  await call('https://storage.googleapis.com/upload/storage/v1/b/'+bucket+'/o?uploadType=media&ifGenerationMatch=0&name='+encodeURIComponent(name),{method:'POST',type,body:bytes})
  console.log('Uploaded',name)
 }
 if(problems({...now,cors:now.meta.cors}).some(p=>p.startsWith('Bucket CORS'))){
  await call(storage+'?fields=cors',{method:'PATCH',body:JSON.stringify({cors:[...(now.meta.cors??[]),{origin:origins,method:['GET'],responseHeader:['Content-Type'],maxAgeSeconds:3600}]})})
  console.log('Bucket CORS updated')
 }
 const wanted={status:'published',version:'V13',schema:1,episodes:5,free:1,released:{1:true,2:true,3:true,4:true,5:true}}
 if(Object.entries(wanted).some(([k,v])=>JSON.stringify(now.story?.[k])!==JSON.stringify(v))){
  // Field masks keep prices, sales and sort order that staff already set.
  await call(documentUrl+'?'+Object.keys(wanted).map(k=>'updateMask.fieldPaths='+k).join('&'),{method:'PATCH',body:JSON.stringify({fields:encode(wanted).mapValue.fields})})
  console.log('Greyhaven published with five episodes')
 }
 if(!same(await liveRules(),local)){
  const {name}=await call(rulesUrl+'/rulesets',{method:'POST',body:JSON.stringify({source:{files:[{name:'firestore.rules',content:local}]}})})
  const release={name:'projects/'+project+'/releases/cloud.firestore',rulesetName:name}
  if(await call(rulesUrl+'/releases/cloud.firestore',{missing:true}))await call(rulesUrl+'/releases/cloud.firestore',{method:'PATCH',body:JSON.stringify({release})})
  else await call(rulesUrl+'/releases',{method:'POST',body:JSON.stringify(release)})
  console.log('Firestore rules published')
 }
 const domains=(await call(authUrl)).authorizedDomains??[]
 const add=origins.map(o=>new URL(o).hostname).filter(d=>!domains.includes(d))
 if(add.length){
  await call(authUrl+'?updateMask=authorizedDomains',{method:'PATCH',body:JSON.stringify({authorizedDomains:[...domains,...add]})})
  console.log('Sign-in domains added',add.join(', '))
 }
 now=await state()
}
const left=problems({...now,cors:now.meta.cors})
if(!same(await liveRules(),local))left.push('Firestore deny rules are not published')
const domains=(await call(authUrl)).authorizedDomains??[]
for(const o of origins)if(!domains.includes(new URL(o).hostname))left.push('Sign-in domain missing: '+new URL(o).hostname)
console.log(left.length?'NOT READY\n- '+left.join('\n- '):'READY. '+objects().length+' private objects, five episodes, CORS, rules and sign-in domains confirmed.')
process.exitCode=left.length?1:0
