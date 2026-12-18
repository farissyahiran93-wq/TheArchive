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
const notes={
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
const expectedArtifacts={
 'index.html':'774d4c923da4822f2111ad74711e4c3ce8042c9aa402f82fc823f5794b26941c',
 'assets/index-CdBcmtrB.js':'da54b230de8da24ec67fd06d832a9eb2467adb1f94737927fb1ad71e6a93906b',
 'assets/index-CdQb3Lst.css':'9c76010e9203d060079b71db908410f8858518e0edfa717a730298d30a92cc44',
 'assets/playerBackend-BQbNZOFW.js':'2a4dfdff2cdd4b2f8ddfbd5d97d616ddab5c429794127f9435ec5b3eb7c6867c',
 'assets/syncJournal-ByoGDMgc.js':'32b35ad9153ddb9626b4a9dd98efac7fa8f39f63a51c975e6208826c79b55f77'
}
if(hash(graphFile)!=='7f3d5bfac1542821427e99aad1e45229578d19d05a6c780059da7d1114a6d473'||
   hash('package-lock.json')!=='2b70e18b27edc08246f29fdcfe87382c3f044d47ccf7c31ceb9d197edf640129')throw Error('Review changed graph and lock')
const packages=json('package-lock.json').packages
const libraries=['react','react-dom','scheduler','tslib','idb','lz-string','iceberg-js','@supabase/auth-js','@supabase/functions-js','@supabase/phoenix','@supabase/postgrest-js','@supabase/realtime-js','@supabase/storage-js','@supabase/supabase-js']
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
const buildInputs=[...original.buildInputs,'scripts/inventory-v151.mjs','scripts/package-v15-private.mjs','scripts/package-v151.mjs','scripts/verify-v151.mjs']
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
   if(!previous&&!/^(?:src\/platform\/(?:runtimeMedia.ts|episodeRuntime.tsx)|src\/admin\/main.tsx|src\/backend\/v151Delivery.test.js|server\/runtimeManifest.mjs|scripts\/)/.test(source))throw Error('Review new source '+source)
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
const report={version:'15.1',graph:hash(graphFile),buildInputs,entries,artifactEntries,virtualModules,dependencies,protectedAssets,
  paidManifest:hash(delivery+'manifest.json'),runtimeManifest:hash(delivery+'runtime-manifest.json'),findings}
writeFileSync('dist-ssr/151-review-candidate.json',JSON.stringify(report,null,2)+'\n')
console.log({entries:entries.length,artifacts:artifactEntries.length,dependencies:dependencies.length,protectedAssets:protectedAssets.length,previouslyBlocked:findings.filter(f=>f.wasBlocked).length})
