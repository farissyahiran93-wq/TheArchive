// Independent negative evidence only. No approvals or inventory edits.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {loadPaidManifest} from '../server/v15Manifest.mjs'
import ts from 'typescript'
const read=p=>readFileSync(p,'utf8')
const sha=b=>createHash('sha256').update(b).digest('hex')
const root='dist-ssr/v15-delivery/'
const publicRoot='dist-ssr/public-soft-launch-candidate/'
const raw=read(root+'manifest.json')
const assets=loadPaidManifest(raw,sha(raw))
const inventory=JSON.parse(read('docs/V12_CONTENT_INVENTORY.json'))
const matrix=JSON.parse(read('docs/V15_MODULE_REVIEW.json'))
const graph=JSON.parse(read('artifacts/v12-inventory/public-module-graph.json'))
const paid=new Map(),media=new Set()
function collect(v,chapter){
 if(typeof v==='string'&&v.trim().length>=24&&/\p{L} \p{L}/u.test(v)){
  const key=sha(v.trim())
  if(!paid.has(key))paid.set(key,new Set())
  paid.get(key).add(chapter)
 }else if(v&&typeof v==='object')for(const child of Object.values(v))collect(child,chapter)
}
for(const [id,asset] of Object.entries(assets)){
 const bytes=readFileSync(root+'chapter-0'+asset.chapter+'/'+asset.path)
 if(sha(bytes)!==asset.sha256)throw Error('Asset mismatch '+id)
 if(asset.kind==='media'){media.add(asset.sha256);continue}
 const payload=JSON.parse(bytes)
 if(payload.chapter!==asset.chapter||payload.story!==asset.story)throw Error('Story mismatch')
 collect(payload.sections,asset.chapter)
 for(const key of Object.values(payload.media))if(assets[key]?.chapter!==asset.chapter||assets[key].kind!=='media')throw Error('Media reference mismatch')
}
function inspect(file){
 const code=read(file)
 const hits=new Set()
 function walk(node){
  if(ts.isStringLiteralLike(node)||ts.isJsxText(node)){
   const key=sha(node.text.trim())
   if(paid.has(key))hits.add(key)
  }
  ts.forEachChild(node,walk)
 }
 walk(ts.createSourceFile(file,code,ts.ScriptTarget.Latest))
 return [...hits]
}
const emitted=new Set(),hits=[]
for(const chunk of graph.chunks){
 const path=publicRoot+chunk.file
 if(sha(readFileSync(path))!==chunk.sha256)throw Error('Stale graph')
 for(const key of inspect(path)){
  emitted.add(key)
  hits.push({chunk:chunk.file,sha256:key,episodes:[...paid.get(key)]})
 }
}
const mediaHits=inventory.artifactEntries.filter(x=>media.has(x.sha256))
const entries=new Map(inventory.entries.map(x=>[x.source,x]))
const blockers=[]
for(const row of matrix.rows){
 if(!row.files.length)continue
 const entry=entries.get(row.path)
 if(row.sha256&&sha(readFileSync(row.path))!==row.sha256)throw Error('Stale source '+row.path)
 if(row.sha256&&row.sha256===entry?.sha256&&['SHARED','PUBLIC'].includes(entry.classification))continue
 const overlaps=row.sha256?inspect(row.path):[]
 const shipped=overlaps.filter(x=>emitted.has(x))
 const remediation=shipped.length?'Resolve matching emitted dialogue against free episode authorship before approval':
 !row.sha256?'Inspect generated runtime and pin toolchain and emitted identity':
 row.protectedReferences.length?'Isolate later episode identifiers or establish type-only removal':
 row.media.length?'Verify referenced media against approved public bytes and delivery paths':
 row.proseCount?'Review remaining dialogue, including fragments and dynamic joins, against Episode 1 sources':
 'Verify imports, dynamic values and runtime privileges before pinning exact source hash'
 blockers.push({path:row.path,category:row.category,sha256:row.sha256,files:row.files,overlaps,shipped,remediation})
}
const report={manifest:sha(raw),assets:Object.keys(assets).length,uniqueProse:paid.size,hits,mediaHits,blockers}
writeFileSync('docs/V15_BOUNDARY_EVIDENCE.json',JSON.stringify(report,null,2)+'\n')
console.log({assets:report.assets,uniqueProse:paid.size,hits:hits.length,mediaHits:mediaHits.length,blockers:blockers.length})
if(hits.length||mediaHits.length||blockers.length)process.exitCode=1
