// Offline only. No upload or publishing. Output is outside every public build.
import {createServer} from 'vite'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {extname} from 'node:path'
const digest=b=>createHash('sha256').update(b).digest('hex')
const out='dist-ssr/v15-delivery'
const manifest={}
const server=await createServer({configFile:false,appType:'custom',server:{middlewareMode:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true}})
try {
 const campaign=await server.ssrLoadModule('/src/game/chapterContentRegistry.ts')
 const two=await server.ssrLoadModule('/src/game/chapter2ContentRegistry.ts')
 const {chapter2Warning}=await server.ssrLoadModule('/src/content/chapter2Warning.ts')
 const {chapter3V13Documents:documents}=campaign
 const mediaFiles=readdirSync('public/media',{recursive:true}).map(p=>p.replaceAll('\\','/')).sort()
 for(const chapter of [2,3,4,5]){
  const bucket=out+'/chapter-0'+chapter
  const media={}
  function store(id,kind,bytes,extension){
   const sha256=digest(bytes)
   const path=kind+'/'+sha256+extension
   mkdirSync(bucket+'/'+kind,{recursive:true})
   writeFileSync(bucket+'/'+path,bytes)
   const key='paid-'+chapter+'-'+id
   if(Object.hasOwn(manifest,key)) throw Error('Duplicate '+key)
   manifest[key]={story:'greyhaven',chapter,kind,path,sha256}
   return key
  }
  const files=chapter===5?readdirSync('src/assets/chapter5-v12').filter(f=>f.endsWith('.mp4')).sort():
   mediaFiles.filter(f=>f.includes('ch0'+chapter+'_')||chapter===3&&f.endsWith('/telephone-ambience.mp3'))
  if(files.length!==[0,0,4,6,4,32][chapter])throw Error('Review media inventory '+chapter)
  for(const file of files){
   const source=(chapter===5?'src/assets/chapter5-v12/':'public/media/')+file
   media[file]=store(digest(file).slice(0,24),'media',readFileSync(source),extname(file))
  }
  const {groupDiscussion,lucasBackup,backupCapture,v13OtherCopy,v13AddedEntry,v13FinalActs,v13Episode2Documents,recoveredAudio}=two
  const sections=chapter===2?{chapter2Warning:{chapter2Warning},groupDiscussion,lucasBackup,backupCapture,v13OtherCopy,v13AddedEntry,v13FinalActs,v13Episode2Documents,recoveredAudio}:{
   scenes:campaign['chapter'+chapter+'V13Screenplay'],
   evidence:campaign['chapter'+chapter+'Evidence'],
   documents:Object.fromEntries(Object.entries(documents).filter(([key])=>Math.ceil(Number(key.slice(4,6))/10)===chapter)),
   ...(chapter===3?{voice:campaign.chapter3VoiceScripts}:{decisionIds:campaign['chapter'+chapter+'V13DecisionIds']}),
   ...(chapter===5?{deliveries:campaign.chapter5V13Deliveries,cinematic:campaign.chapter5CinematicEvidence}:{})
  }
  if(Object.values(sections).some(v=>v==null)||chapter>2&&(sections.scenes.length!==10||sections.scenes.some(([scene],i)=>scene!==10*(chapter-1)+i+1)))throw Error('Review narrative '+chapter)
  store('narrative','story',Buffer.from(JSON.stringify({story:'greyhaven',chapter,version:1,media,sections})),'.json')
 }
 const serialized=JSON.stringify(manifest)
 writeFileSync(out+'/manifest.json',serialized)
 console.log('Private assets',Object.keys(manifest).length,'manifest SHA256',digest(serialized))
} finally {await server.close()}
