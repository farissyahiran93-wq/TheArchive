import { readdir,readFile,writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { basename,extname,relative,resolve } from 'node:path'
import ts from 'typescript'
import { classifyReviewedArtifact, classifyReviewedShared, classifySource } from './v12-classification.mjs'
const root=process.cwd(), paths=[]
async function walk(dir){for(const e of await readdir(dir,{withFileTypes:true})){const p=resolve(dir,e.name);if(e.isSymbolicLink())throw Error(`Symlink requires review: ${p}`);if(e.isDirectory())await walk(p);else paths.push(p)}}
const roots=['src','public','api','server','docs/sources','docs/narrative']
const buildInputs=['index.html','vite.config.ts','package.json','package-lock.json','tsconfig.json','tsconfig.app.json','tsconfig.node.json','scripts/audit-public-soft-launch.mjs','scripts/inventory-v12-content.mjs','scripts/v12-classification.mjs','scripts/v12-private-module-graph.mjs','scripts/report-v12-content.mjs']
await Promise.all(roots.map(walk))
paths.push(...buildInputs.map(file=>resolve(file)))
let graph
try { graph=JSON.parse(await readFile('artifacts/v12-inventory/public-module-graph.json','utf8')) } catch { graph=undefined }
const graphModules=new Set(graph?.chunks?.flatMap(chunk=>chunk.modules)??[])
let privateGraph
try { privateGraph=JSON.parse(await readFile('artifacts/v12-inventory/private-module-graph.json','utf8')) } catch { privateGraph=undefined }
const privateModules=new Set(privateGraph?.modules??[])
const reviewed=JSON.parse(await readFile('docs/V12_MEDIA_INVENTORY.json','utf8'))
const media=new Map(reviewed.entries.map(e=>[e.path,e]))
const records=[]
for(const p of paths.sort()){
 const path=relative(root,p).replaceAll('\\','/'),bytes=await readFile(p),hash=createHash('sha256').update(bytes).digest('hex'),ext=extname(p).toLowerCase(),item=media.get(path)
 const kind=/\.(ts|tsx|js|jsx|mjs)$/.test(ext)?'source':/\.(png|jpe?g|webp|gif|svg)$/.test(ext)?'image':/\.(mp3|wav|ogg|m4a|aac)$/.test(ext)?'audio':/\.(mp4|mov|webm)$/.test(ext)?'video':ext==='.json'?'data':'other'
 let imports=[]
 if(kind==='source')imports=ts.preProcessFile(bytes.toString('utf8'),true,true).importedFiles.map(x=>x.fileName)
 let classification='UNCLASSIFIED',reason='No completed content and spoiler review.',chapter=null,scene=null
 if(item && item.sha256===hash){
  if(['COMMON_PUBLIC','CHAPTER_01_PUBLIC'].includes(item.classification)){classification=item.classification==='COMMON_PUBLIC'?'SHARED':'PUBLIC';reason='Existing hash-bound media allowlist; human media approval may remain pending.'}
  else if(['CHAPTER_02_PRIVATE','CHAPTER_03_PRIVATE','SHARED_PRIVATE'].includes(item.classification)){classification='PRIVATE';reason='Existing private media classification.'}
  if(item.nameHint)chapter=item.nameHint
  if (/^public\/media\/portraits\/(?:june|rowan|vivian)(?:-avatar)?\.webp$/.test(path) && item.classification==='REVIEW_REQUIRED') {
   classification='PRIVATE';reason='Hash-bound dormant portrait of a future character; story bible requires an authored introduction and spoiler review. Human media approval remains pending.'
  }
 }
 if(path==='src/content/scene10Final.ts'){classification='PRIVATE';reason='Excluded historical narrative contains protected future reference.'}
 const policy=classifySource(path,bytes.toString('utf8'),imports)??classifyReviewedShared(path,hash,graphModules,privateGraph?.sourceHashes?.[path]===hash?privateModules:new Set())
 if(policy){classification=policy.classification;reason=policy.reason;chapter=policy.chapter??chapter}
 if(classification==='UNCLASSIFIED' && (path.startsWith('docs/sources/') || path.startsWith('docs/narrative/')) && graph && !graphModules.has(path)){
  classification='EXCLUDED';reason='Pinned historical source archive; not present in the observed public build module graph.'
 }
 if(path.startsWith('scripts/') && graph && !graphModules.has(path)){
  classification='EXCLUDED';reason='Node build or audit tool; absent from the observed public runtime module graph.'
 }
 if(classification==='UNCLASSIFIED'){
  const included=graphModules.has(path)?'Included in observed public module graph.':'Not observed in public graph or static inclusion requires separate review.'
  if(path.startsWith('src/content/'))reason=`Narrative content, ownership and reveal gates have not been reviewed. ${included}`
  else if(path.startsWith('src/ui/') && ext==='.css')reason=`Stylesheet declarations, generated output and any asset references have not been reviewed. ${included}`
  else if(path.startsWith('src/ui/'))reason=`UI text, embedded narrative and imported providers have not been reviewed. ${included}`
  else if(path.startsWith('src/game/'))reason=`State transitions, embedded content and imported story providers have not been reviewed. ${included}`
  else if(path.startsWith('public/'))reason='No hash-bound public/private classification and content, privacy and spoiler review for this asset.'
  else if(path.startsWith('docs/narrative/'))reason=`Archived narrative content and its public import require ownership, spoiler and provenance review. ${included}`
  else if(path.startsWith('src/'))reason=`Source content and production dependencies have not been reviewed. ${included}`
  else reason='Build input and its influence on public output have not been reviewed.'
  if(path==='src/content/masterScene05.ts')reason='Current Chapter 1 authority permits the incomplete June fragment after Scene 5 TRACE Level 1; remaining mixed historical branches and public guards still need review. Included in observed public graph.'
  if(path==='src/content/campaignRecoveryDialogue.ts')reason='Current Chapter 1 authority permits the incomplete June fragment after Scene 5 TRACE Level 1; remaining mixed recovery dialogue and public guards still need review. Included in observed public graph.'
 }
 const match=basename(path).match(/(?:ch(?:apter)?0?([1-5])[_-]?s(?:cene)?(\d{1,2})|ch0?([1-5])_s(\d{1,2}))/i)
 if(match){chapter=chapter??`chapter-${match[1]??match[3]}`;scene=Number(match[2]??match[4])}
 records.push({id:path,source:path,sha256:hash,bytes:bytes.length,kind,chapter,scene,classification,required:'UNKNOWN',dependencies:imports,artifact:item&&['PUBLIC','SHARED'].includes(classification)?path.slice(7):null,buildInclusion:graphModules.has(path)?'PUBLIC_GRAPH':path.startsWith('public/')?'STATIC_ALLOWLIST_OR_EXCLUDED':graph?'NOT_IN_OBSERVED_GRAPH':'GRAPH_UNAVAILABLE',review:policy?.review??(item?.classification==='REVIEW_REQUIRED'?'HUMAN_MEDIA_REVIEW_REQUIRED':classification==='UNCLASSIFIED'?'REVIEW_REQUIRED':'EXISTING_CLASSIFICATION'),reason})
}
const counts=Object.fromEntries(['PUBLIC','PRIVATE','SHARED','EXCLUDED','UNCLASSIFIED'].map(k=>[k,records.filter(x=>x.classification===k).length]))
const artifactRoot=resolve('dist-ssr/public-soft-launch-candidate'),artifactPaths=[]
async function walkArtifacts(dir){for(const e of await readdir(dir,{withFileTypes:true})){const p=resolve(dir,e.name);if(e.isSymbolicLink())throw Error(`Artifact symlink requires review: ${p}`);if(e.isDirectory())await walkArtifacts(p);else artifactPaths.push(p)}}
try { await walkArtifacts(artifactRoot) } catch(error) { if(error.code!=='ENOENT')throw error }
const artifactEntries=[]
for(const p of artifactPaths.sort()){
 const path=relative(artifactRoot,p).replaceAll('\\','/'),bytes=await readFile(p),hash=createHash('sha256').update(bytes).digest('hex')
 const source=media.get(`public/${path}`),approved=source&&source.sha256===hash&&['COMMON_PUBLIC','CHAPTER_01_PUBLIC'].includes(source.classification)
 let privateHash
 try{privateHash=createHash('sha256').update(await readFile(resolve('dist-ssr/private-full-game',path))).digest('hex')}catch{/* No matching private artifact. */}
 const reviewed=classifyReviewedArtifact(path,hash,privateHash)
 artifactEntries.push({path,sha256:hash,bytes:bytes.length,classification:approved?(source.classification==='COMMON_PUBLIC'?'SHARED':'PUBLIC'):reviewed?.classification??'UNCLASSIFIED',review:reviewed?.review??(approved?'EXISTING_MEDIA_ALLOWLIST':'REVIEW_REQUIRED'),reason:approved?'Hash and path match existing media allowlist.':reviewed?.reason??'Generated or other artifact requires content and dependency review.',sources:graph?.chunks?.find(chunk=>chunk.file===path)?.modules??[]})
}
const artifactCounts=Object.fromEntries(['PUBLIC','PRIVATE','SHARED','EXCLUDED','UNCLASSIFIED'].map(k=>[k,artifactEntries.filter(x=>x.classification===k).length]))
const virtualModules=[...graphModules].filter(path=>path.startsWith('\0')).sort().map(id=>({id,classification:'UNCLASSIFIED',reason:'Bundler-generated virtual module; generated code and dependency provenance have not been reviewed.'}))
await writeFile('docs/V12_CONTENT_INVENTORY.json',JSON.stringify({version:2,status:'INCOMPLETE_REVIEW_REQUIRED',scope:roots,buildInputs,notes:['File-level inventory; dynamic imports, embedded content and item-level chapter/scene require review.','Any unclassified entry prevents declaring the release inventory complete.','Artifact snapshot applies to the observed public candidate; other build inputs require separate reconciliation.'],counts,artifactCounts,entries:records,artifactEntries,virtualModules},null,2)+'\n')
console.log(JSON.stringify({entries:records.length,counts,artifactEntries:artifactEntries.length,artifactCounts}))
