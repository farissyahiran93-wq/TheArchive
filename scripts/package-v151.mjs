// Offline build only. Nothing under this directory is a public hosting root.
import { build, createServer } from 'vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { episodeRegistry } from '../vite.config.ts'
import { runtimeManifest } from '../server/runtimeManifest.mjs'
import { loadPaidManifest } from '../server/v15Manifest.mjs'

process.env.NODE_ENV='production'
const qaOpening=process.argv.includes('--qa-opening')
// Firebase runtimes keep their own local-save namespace, so they are separate pinned packages.
const firebase=process.argv.includes('--firebase')
if(firebase)Object.assign(process.env,{VITE_BACKEND:'firebase',VITE_FIREBASE_PROJECT_ID:'thearchive-ad91f',
  VITE_CLOUD_REGISTRATION_ENABLED:'true',VITE_PLATFORM_V16:'true'})
const delivery='dist-ssr/v15-delivery/'
const root=qaOpening?(process.argv.includes('--firebase-demo')?'dist-ssr/v17-private/':'dist-ssr/playwright-opening/'):delivery
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const raw=readFileSync(delivery+'manifest.json','utf8')
const assets=loadPaidManifest(raw,sha(raw))
const releases={}, media={}, graphs={}
// Never overwrite delivery artifacts when testing the current free episode.
if(qaOpening){
  const previous=readFileSync(delivery+'runtime-manifest.json','utf8')
  for(const [id,entry] of Object.entries(runtimeManifest(previous,sha(previous)))){
    if(entry.chapter!==1)releases[id]=entry
  }
}
const server=await createServer({configFile:false,appType:'custom',server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}})
const {masterChapterMetadata}=await server.ssrLoadModule('/src/content/masterChapterMetadata.ts')
const registry=await server.ssrLoadModule('/src/game/chapterContentRegistry.ts')
await server.close()

function limitedRegistry(chapter) {
  const values={}
  for(const [key,data] of Object.entries(registry)){
    const number=Number(key[7])
    if(!Number.isInteger(number))throw Error('Review new registry export '+key)
    values[key]=number<=chapter ? data : Array.isArray(data)?[]:{}
  }
  values.chapter3V13Documents=Object.fromEntries(Object.entries(registry.chapter3V13Documents)
    .filter(([id])=>Number(id.slice(4,6))<=chapter*10))
  return Object.entries(values).map(([name,data])=>'export const '+name+'='+JSON.stringify(data)).join(';\n')
}

for (let chapter=1;chapter<=(qaOpening?1:5);chapter++){
  const audio=chapter===1?[...[1,2,3,4].map(n=>'ch01_s10_sophie_call_0'+n+'.mp3'),'leberch-suspense-586318.mp3']:
    chapter===4?['yevhenastafiev-suspenseful-suspenseful-music-629127.mp3']:[]
  for(const file of audio){
    const name='audio/v13-calls/'+file
    const bytes=readFileSync('public/media/'+name)
    const sha256=sha(bytes), path='media/'+sha256+'.mp3'
    const bucket=root+'chapter-0'+chapter+'/'
    mkdirSync(bucket+'media',{recursive:true})
    writeFileSync(bucket+path,bytes)
    const id='runtime-'+chapter+'-'+sha256.slice(0,24)
    releases[id]={story:'greyhaven',chapter,kind:'audio',sha256,path}
    media[name]=id
  }
  if(chapter>1){
    const asset=assets['paid-'+chapter+'-narrative']
    const bytes=readFileSync(root+'chapter-0'+chapter+'/'+asset.path)
    if(sha(bytes)!==asset.sha256)throw Error('Stale narrative')
    const packet=JSON.parse(bytes)
    if(packet.story!=='greyhaven'||packet.chapter!==chapter)throw Error('Wrong narrative')
    for(const [path,id] of Object.entries(packet.media)){
      const item=assets[id]
      if(item?.chapter!==chapter||item.kind!=='media'||media[path]||
        sha(readFileSync(root+'chapter-0'+chapter+'/'+item.path))!==item.sha256)throw Error('Invalid media '+path)
      media[path]=id
    }
  }
  const limit={
    name:'episode-content-limit', enforce:'pre',
    load(id){
      const path=id.replaceAll('\\','/')
      if(path.endsWith('/content/masterChapterMetadata.public.ts'))
        return 'export const masterChapterMetadata='+JSON.stringify(masterChapterMetadata.map(x=>x.number<=chapter?x:{...x,scenes:[]}))
      if(path.endsWith('/game/chapterContentRegistry.ts'))return limitedRegistry(chapter)
      if(path.endsWith('/ui/CinematicRescueMedia.tsx') && chapter<5)return 'export const CinematicRescueMedia=()=>null'
    },
    transform(code,id){
      const path=id.replaceAll('\\','/')
      if(path.endsWith('/game/chapter3.ts')&&chapter<5)
        return code.replace("'Rowan Bell'","'Unknown Number'").replace("id==='TA-S48-OPEN'&&text===\"He's alive.\"||",'')
      if(path.endsWith('/ui/Chapter3Chat.tsx')&&chapter<4)
        return code.replaceAll('Adrian Ellis','Cipher').replace('June Ellis’s younger sibling.','').replace('It was from the campus festival. I remember how relaxed we were that day.','')
      if(chapter===5 && path.endsWith('/ui/CinematicRescueMedia.tsx')){
        const source=code.replace(/const approved = import\.meta\.glob[\s\S]+?\nconst checkpointParts/,
          'const approved=new Set('+JSON.stringify(Object.keys(media).filter(k=>k.endsWith('.mp4')))+')\nconst asset=(file:string)=>approved.has(file)?file:undefined\nconst checkpointParts')
        if(source===code)throw Error('Review cinematic media imports')
        return source
      }
      if(path.endsWith('/ui/Chapter3Trace.tsx')&&chapter<5){
        const start='export function Chapter'+(chapter+1)+'Ending('
        if(!code.includes(start))throw Error('Review ending split')
        return code.split(start)[0]+(chapter===3?'export const Chapter4Ending=()=>null;':'')+'export const Chapter5Ending=()=>null'
      }
    },
  }
  const result=await build({configFile:false,...(firebase?{envDir:false}:{}),publicDir:false,mode:'public-soft-launch',logLevel:'error',
    plugins:[limit,episodeRegistry(chapter),react()],
    define:{'import.meta.env.VITE_RUNTIME_EPISODE':JSON.stringify(String(chapter)),
      'import.meta.env.VITE_FINAL_RELEASE':'"true"','import.meta.env.VITE_PROTECTED_CHAPTER2_PILOT':'"false"'},
    build:{write:false,modulePreload:false,cssCodeSplit:false,rolldownOptions:{
      input:'src/platform/episodeRuntime.tsx',preserveEntrySignatures:'strict',output:{codeSplitting:false,format:'es'}}}})
  const js=result.output.find(x=>x.type==='chunk')
  const css=result.output.find(x=>x.fileName.endsWith('.css'))
  if(!js||!css||js.imports.length||js.dynamicImports.some(id=>id!==js.fileName)||/\bimport\s*\(/.test(js.code)||result.output.length!==2||
    /v14_qa_entry|Play From This Chapter|\/owner-entry\/|greyhaven-admin-auth|PRIVATE QA|QA Testing Mode/i.test(js.code))
    throw Error('Unexpected runtime '+chapter+' '+result.output.map(x=>x.fileName))
  graphs[chapter]=Object.keys(js.modules).map(id=>id.replaceAll('\\','/').split('/src/').at(-1)).filter(p=>!p.includes('node_modules')).sort()
  const bytes=JSON.stringify({story:'greyhaven',chapter,code:js.code,css:css.source,media})
  const sha256=sha(bytes), path='runtime/'+sha256+'.json'
  const bucket=root+'chapter-0'+chapter+'/'
  mkdirSync(bucket+'runtime',{recursive:true})
  writeFileSync(bucket+path,bytes)
  releases['runtime-'+chapter]={story:'greyhaven',chapter,kind:'runtime',sha256,path}
  console.log('Episode',chapter,sha256,Object.keys(media).length,'media')
}
const manifest=JSON.stringify(releases)
runtimeManifest(manifest,sha(manifest))
if(firebase){
  // The server reads this committed pin. Upload the packages before deploying it.
  mkdirSync('dist-ssr/firebase-release',{recursive:true})
  const pin=(name,text)=>'export const '+name+'='+JSON.stringify(text)+'\nexport const '+name+'Sha256='+JSON.stringify(sha(text))+'\n'
  writeFileSync('server/firebaseRelease.mjs','// Generated by scripts/package-v151.mjs --firebase. Object digests only, no story content.\n'+
    "export const bucket='thearchive-ad91f-greyhaven-private'\n"+pin('paid',raw)+pin('runtime',manifest))
  for(const entry of Object.values(releases)){
    if(entry.kind!=='runtime')continue
    mkdirSync('dist-ssr/firebase-release/chapter-0'+entry.chapter+'/runtime',{recursive:true})
    writeFileSync('dist-ssr/firebase-release/chapter-0'+entry.chapter+'/'+entry.path,readFileSync(root+'chapter-0'+entry.chapter+'/'+entry.path))
  }
  console.log('Firebase runtime manifest SHA256',sha(manifest))
}else{
writeFileSync(root+'runtime-manifest.json',manifest)
writeFileSync(root+'runtime-graphs.json',JSON.stringify(graphs,null,2))
console.log('Runtime manifest SHA256',sha(manifest))
}
