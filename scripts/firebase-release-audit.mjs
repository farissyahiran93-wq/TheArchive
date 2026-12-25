// Content gate for the Firebase player. It inspects what will actually be published.
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,lstatSync} from 'node:fs'
import {markers} from './audit-public-soft-launch.mjs'
import {checkHistoricalLines} from './verify-v151.mjs'
import {loadPaidManifest} from '../server/v15Manifest.mjs'
import * as release from '../server/firebaseRelease.mjs'

const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
const json=path=>JSON.parse(readFileSync(path,'utf8'))
const apartment='src/stories/apartment307/'
const platform=['firebase','google','integrations','manifest','staffChallenge','storageKey','storyService'].map(n=>'src/platform/'+n+'.ts')
const secrets=/BEGIN [A-Z ]*PRIVATE KEY|FIREBASE_SERVICE_ACCOUNT_JSON|firebase-admin|SUPABASE_SECRET_KEY|sb_secret_[\w-]{16,}|sourceMappingURL=|\/owner-entry\/|QA Testing Mode|v14_qa_entry/

// Why a module may not ship in the public player, or null when it may.
export function moduleFailure(source,allowed,copies,read=readFileSync){
 if(source.startsWith(apartment+'app/')){
  const rel=source.slice(apartment.length+4)
  if(!Object.hasOwn(copies,rel)||/^narrative\/chapters\//.test(rel))return source+': not approved for the public player'
  // compared without line endings: a Windows checkout may have turned LF into CRLF
  return sha(Buffer.from(read(source).toString('utf8').replace(/\r\n/g,'\n')))===copies[rel]?null:source+': differs from the synced Apartment 307 copy'
 }
 if(source.startsWith('src/')?!allowed.has(source)||/^src\/(?:admin|content|game|ui)\//.test(source):/^(?:server|api|docs)\//.test(source))
  return source+': not approved for the public player'
 return null
}

export function auditFirebasePlayer(shell,graphPath='dist-ssr/v17-inventory/public-module-graph.json',delivery='dist-ssr/v15-delivery/'){
 const failures=[]
 const prior=json('docs/V15_1_INVENTORY.json'),graph=json(graphPath)
 const allowed=new Set([...prior.entries.filter(e=>e.classification==='PUBLIC').map(e=>e.source),...platform,
  // Save transport only. These modules hold no story content.
  ...['cloudCheckpoint','registrationQueue','sameJson'].map(n=>'src/backend/'+n+'.ts'),
  // Apartment 307 (lazy chunk): the host modules, plus the app exactly as scripts/sync-apartment307.mjs copied it.
  // Its chapters, media entries and ending travel in private packages; the copy holds none of them.
  ...['adapter.tsx','chapters.ts','session.ts','manifest.generated.ts'].map(n=>apartment+n)])
 const copies=json(apartment+'SOURCE.json').copies??{}
 const media=new Map(json('docs/V12_MEDIA_INVENTORY.json').entries
  .filter(e=>['COMMON_PUBLIC','CHAPTER_01_PUBLIC'].includes(e.classification)&&e.path.startsWith('public/')).map(e=>[e.path.slice(7),e.sha256]))
 const manifest=loadPaidManifest(release.paid,release.paidSha256)
 const hidden=new Set(prior.entries.filter(e=>e.classification==='PRIVATE').map(e=>e.sha256))
 const prose=new Set()
 const collect=value=>{
  if(typeof value==='string'&&value.trim().length>=24&&/\p{L} \p{L}/u.test(value))prose.add(value.trim())
  else if(value&&typeof value==='object')Object.values(value).forEach(collect)
 }
 for(const item of Object.values(manifest)){
  const bytes=readFileSync(delivery+'chapter-0'+item.chapter+'/'+item.path)
  if(sha(bytes)!==item.sha256)failures.push(item.path+': private package differs from its pin')
  hidden.add(item.sha256)
  if(item.kind==='story')collect(JSON.parse(bytes).sections)
 }
 if(prose.size<1500)failures.push('Protected narrative list is incomplete')
 const chunks=new Set()
 for(const chunk of graph.chunks){
  chunks.add(chunk.file)
  if(sha(readFileSync(shell+'/'+chunk.file))!==chunk.sha256)failures.push(chunk.file+': differs from the module graph')
  for(const source of chunk.modules){const failure=moduleFailure(source,allowed,copies);if(failure)failures.push(failure)}
 }
 const texts=[]
 for(const item of readdirSync(shell,{recursive:true})){
  const path=shell+'/'+item,name=item.replaceAll('\\','/'),stat=lstatSync(path)
  if(stat.isDirectory())continue
  if(!stat.isFile()){failures.push(name+': not a regular file');continue}
  const bytes=readFileSync(path),digest=sha(bytes)
  if(hidden.has(digest))failures.push(name+': protected episode asset')
  if(name.endsWith('.js')){if(!chunks.has(name))failures.push(name+': unknown script')}
  else if(!name.endsWith('.css')&&name!=='index.html'&&media.get(name)!==digest)failures.push(name+': not a reviewed public asset')
  if(!/\.(?:js|css|html|svg)$/.test(name))continue
  const text=bytes.toString('utf8')
  texts.push(text)
  if(secrets.test(text))failures.push(name+': private or debugging material')
  if(markers.some(line=>text.includes(line))||[...prose].some(line=>text.includes(line)))failures.push(name+': protected story text')
 }
 if(!texts.length)failures.push('Empty player')
 try{checkHistoricalLines(texts)}catch(e){failures.push(e.message)}
 return failures
}
