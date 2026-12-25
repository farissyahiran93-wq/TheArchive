// Offline evidence collection. Never grants a new module or build approval.
// The graph and generated file digests below need an independent review on change.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { loadPaidManifest } from '../server/v15Manifest.mjs'
import { runtimeManifest } from '../server/runtimeManifest.mjs'
import ts from 'typescript'

const read=p=>readFileSync(p,'utf8')
const json=p=>JSON.parse(read(p))
const hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex')
const graphFile='artifacts/v151-inventory/public-module-graph.json'
const graph=json(graphFile)
const shell='dist-ssr/public-soft-launch-candidate/'
const delivery='dist-ssr/v15-delivery/'
const releases=runtimeManifest(read(delivery+'runtime-manifest.json'),hash(delivery+'runtime-manifest.json'))
const paid=loadPaidManifest(read(delivery+'manifest.json'),hash(delivery+'manifest.json'))
const original=json('docs/V12_CONTENT_INVENTORY.json')
const prior=new Map(original.entries.map(x=>[x.source,x]))
const old=json('docs/V15_BOUNDARY_EVIDENCE.json').blockers
const baseline=new Map(json('docs/V15_MODULE_REVIEW.json').rows.map(x=>[x.path,x]))
const members=new Set(graph.chunks.flatMap(c=>c.modules))
const notes={'src/platform/ArchiveHome.tsx':'Guest preview of the public Greyhaven premise and sign-in dialog only.','src/platform/home.css':'Guest presentation only.',
 'index.html':'TheArchive title, viewport, icon and app mount. Vite selects the public entry.',
 'src/main.public.tsx':'React mount imports Account only.',
 'src/Account.tsx':'Google PKCE, profile, consent to restore, session checks and locked episode controls. No game import.',
 'src/account.css':'Presentation of login, profile and access dialog. Uses the approved investigation poster.',
 'src/backend/accountScope.ts':'Binds one owner per page, refuses unscoped public use.',
 'src/backend/config.ts':'Checks project URL and rejects secret or non-anon JWT keys.',
 'src/backend/playerBackend.ts':'Player session and own save RPC adapter. No entitlement writer or admin credentials.',
 'src/backend/syncJournal.ts':'Locally journals revision and identity checks for restore and retry.',
 'src/platform/episode.ts':'Public titles and untrusted save routing hint. GameSave is a type-only reference.',
 'src/platform/runtime.ts':'Verifies session, ticket origin, exact digest path, bytes and package identity before import. No embedded game.',
 'src/platform/Library.tsx':'Discovery cards, navigation and unavailable placeholders.',
 'src/platform/library.css':'Platform presentation. No script, admin or external data loader.',
 'src/platform/stories.ts':'Approved public premise, account/story scope and catalog filter.'
}
const virtual={
 '\0rolldown/runtime.js':'Bundler interoperability helpers for CommonJS and ES modules.',
 '\0vite/modulepreload-polyfill.js':'Browser module preload support for links.',
 '\0vite/preload-helper.js':'Vite dependency preloading for the two lazy restore helpers.'
}
Object.assign(notes,{
  "src/platform/google.ts": "PKCE client, public configuration only. Shared origin and storage key.",
  "src/platform/integrations.ts": "Compiled adapter registry, verified data packets only. Empty extra catalogue.",
  "src/platform/manifest.ts": "Version, path, slug, episode and digest validators. No packet bodies.",
  "src/platform/storageKey.ts": "Greyhaven legacy and per-story owner key namespaces.",
  "src/platform/storyService.ts": "Caller session checks, journal, revision and receipt validation. No privileged RPC."
})
const expectedArtifacts={
  "index.html": "5071e62f73d55b81448507c298f6635cdaf7885215ef42e113649a7b5befede6",
  "assets/index-1PIrF3k_.js": "c1112fd370ee78db7630bf20533e740b2aae49767f11b649a070d959a9dc027b",
  "assets/index-BlTXNYUR.css": "eaad15f47827dfb129c456f22461258088ea0f25548a3f93351651a6bf625be0",
  "assets/playerBackend-B9XsxQTt.js": "1bddf6d9b7dcd7527d455052e4669bdea4edde938da8f101c340a44ede0c390b",
  "assets/syncJournal-AIZq6NCa.js": "90b1a18391e508ef08021e0503d19d1278edb73bb20525e09f9dbdee3a2da49d"
}
if(hash(graphFile)!=='97551b0a10478049c5a525bb0d570a9c8dc446a5530afcabda54ee4bf30a5b0f'||
   hash('package-lock.json')!=='2b70e18b27edc08246f29fdcfe87382c3f044d47ccf7c31ceb9d197edf640129')throw Error('Review changed graph and lock')
const packages=json('package-lock.json').packages
const libraries=['lucide-react','react','react-dom','scheduler','tslib','idb','lz-string','iceberg-js','@supabase/auth-js','@supabase/functions-js','@supabase/phoenix','@supabase/postgrest-js','@supabase/realtime-js','@supabase/storage-js','@supabase/supabase-js']
const dependencies=Object.keys(graph.importers).filter(p=>p.startsWith('node_modules/')).sort().map(path=>{
 const pkg=path.split('/').slice(1,path.startsWith('node_modules/@')?3:2).join('/')
 const origin='node_modules/'+pkg
 const lock=packages[origin]
 if(!libraries.includes(pkg)||!lock?.integrity||json(origin+'/package.json').version!==lock.version)throw Error('Review '+path)
 return {path,sha256:hash(path),origin:pkg,version:lock.version,integrity:lock.integrity,importers:graph.importers[path],
   classification:'third-party dependency',verification:'Installed version matches pinned lock. File and containing output pinned independently.'}
})
const files=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
 if(entry.isSymbolicLink())throw Error('Unexpected symlink')
 const path=dir+'/'+entry.name
 return entry.isDirectory()?files(path):[path]
})
const media=json('docs/V12_MEDIA_INVENTORY.json').entries.filter(x=>['COMMON_PUBLIC','CHAPTER_01_PUBLIC'].includes(x.classification)&&x.path.startsWith('public/'))
const approved=new Map(media.map(x=>[x.path,x.sha256]))
const artifactEntries=files(shell.slice(0,-1)).sort().map(p=>{
 const path=p.slice(shell.length),sha256=hash(p)
 if((expectedArtifacts[path]??approved.get('public/'+path))!==sha256)throw Error('Unreviewed output '+path)
 return {path,sha256,classification:'PUBLIC',review:expectedArtifacts[path]?'EXACT_SHELL_DIGEST':'EXISTING_MEDIA_ALLOWLIST',sources:graph.chunks.find(c=>c.file===path)?.modules??[]}
})
const outputs=new Set(artifactEntries.map(x=>x.sha256))
const protectedAssets=Object.entries({...paid,...releases}).map(([id,item])=>{
 const path='chapter-0'+item.chapter+'/'+item.path
 if(hash(delivery+path)!==item.sha256||outputs.has(item.sha256))throw Error('Incorrect private bytes '+path)
 return {id,...item,object:path,verification:'Private object digest verified. Absent from public outputs.'}
})
const buildInputs=[...original.buildInputs,'scripts/inventory-v151.mjs','scripts/package-v15-private.mjs','scripts/package-v151.mjs','scripts/verify-v151.mjs','scripts/v151-historical-fingerprints.json']
const paths=[...original.scope.flatMap(files),...buildInputs].sort()
const entries=paths.map(source=>{
 const sha256=hash(source)
 const published=members.has(source)
 const previous=prior.get(source)
 const code=/\.[cm]?[jt]sx?$/.test(source)
 const imports=code?ts.preProcessFile(read(source),true,true).importedFiles.map(x=>x.fileName):[]
 const origin=source.startsWith('docs/')?'source archive':source.startsWith('public/')?'static media':'repository'
 let classification='PRIVATE',category='restricted narrative',reason='Game content and presentation remain outside the shell. Distribution restricted to authorized runtime packages.'
 if(published){
   if(!notes[source])throw Error('Unexpected module '+source)
   classification='PUBLIC';category='verified public application';reason=notes[source]
 }else if(approved.get(source)===sha256){
   classification='PUBLIC';category='verified public media';reason='Exact V12 reviewed path and SHA-256.'
 }else {
   if(outputs.has(sha256))throw Error('Private bytes in public output '+source)
   if (/^(?:server|api)\/|^src\/admin\//.test(source))category='privileged server or administration'
   else if(/(?:\.test\.|PrivateQA|main\.qa|fixture\.ts)/.test(source))category='QA only'
   else if(source.startsWith('public/')||source.startsWith('src/assets/'))category='protected media'
   else if(source.startsWith('src/game/')||source.startsWith('src/backend/'))category='shared game engine'
   else if(buildInputs.includes(source)||source.startsWith('scripts/')||source.startsWith('docs/')){classification='EXCLUDED';category='build input or archive'}
   reason='Excluded from pinned shell graph and static artifact hashes. '+(previous?.sha256===sha256&&previous.classification==='PRIVATE'?previous.reason:'No permission for public distribution.')
   if(!previous&&!['src/admin/PlatformConsole.tsx','src/game/journalCompression.ts','src/platform/v16.test.ts','src/game/blueBoat.test.ts','src/ui/blue-boat.css','src/ui/BlueBoatCall.tsx','src/content/scene07R2.ts','src/content/scene07R2Cues.json'].includes(source)&&!/^(?:src\/platform\/(?:runtimeMedia.ts|episodeRuntime.tsx)|src\/admin\/main.tsx|src\/backend\/v151Delivery.test.js|server\/runtimeManifest.mjs|scripts\/)/.test(source))throw Error('Review new source '+source)
 }
 return {source,sha256,origin,classification,category,reason,imports,importers:graph.importers[source],action:classification==='PUBLIC'?'Re-review changes to source, dependencies or output.':'Keep out of all public artifacts.',verification:published?'Matched reviewed shell graph':classification==='PUBLIC'?'Approved static bytes':'Absent from shell'}
})
const virtualModules=Object.entries(virtual).map(([source,reason])=>{
 const chunks=graph.chunks.filter(x=>x.modules.includes(source))
 if(chunks.length!==1)throw Error('Unexpected helper '+source)
 return {source,classification:'PUBLIC',reason,origin:source.slice(1).split('/')[0],file:chunks[0].file,sha256:chunks[0].sha256,hashScope:'emitted containing chunk'}
})
const current=new Map([...entries,...virtualModules].map(x=>[x.source,x]))
const findings=[...baseline].map(([path,row])=>{
 const entry=current.get(path)
 if(!entry)throw Error(path)
 return {path,previousHash:row.sha256,previousChunks:row.files,wasBlocked:old.some(x=>x.path===path),category:entry.category??'generated runtime',sha256:entry.sha256,
   action:entry.action??'Recheck runtime with every toolchain change.',verification:entry.verification??'Exact emitted chunk pinned',evidence:entry.reason}
})
const report={reviewState:'PENDING',version:'16',graph:hash(graphFile),buildInputs,entries,artifactEntries,virtualModules,dependencies,protectedAssets,
  paidManifest:hash(delivery+'manifest.json'),runtimeManifest:hash(delivery+'runtime-manifest.json'),findings}
writeFileSync('dist-ssr/16-review-candidate.json',JSON.stringify(report,null,2)+'\n')
console.log({entries:entries.length,artifacts:artifactEntries.length,dependencies:dependencies.length,protectedAssets:protectedAssets.length,previouslyBlocked:findings.filter(f=>f.wasBlocked).length})
