// Evidence collection only. Never writes an approval or changes the release gate.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import ts from 'typescript'
const read = file=>readFileSync(file,'utf8')
const sha = bytes=>createHash('sha256').update(bytes).digest('hex')
const graph=JSON.parse(read('artifacts/v12-inventory/public-module-graph.json'))
const inventory=JSON.parse(read('docs/V12_CONTENT_INVENTORY.json'))
const entries=new Map(inventory.entries.map(item=>[item.source,item]))
const baseline=JSON.parse(read('docs/V15_MODULE_BASELINE.json'))
const chunks=new Map()
for(const chunk of graph.chunks){
  const bytes=readFileSync('dist-ssr/public-soft-launch-candidate/'+chunk.file)
  if(sha(bytes)!==chunk.sha256) throw Error('Rebuild candidate first')
  chunks.set(chunk.file,bytes.toString('utf8'))
}
function literals(path,code){
  const source=ts.createSourceFile(path,code,ts.ScriptTarget.Latest)
  const strings=new Set()
  function visit(node){
    if(ts.isStringLiteralLike(node)||ts.isJsxText(node)) {
      const value=node.text.trim()
      if(value.length>=32 && /[a-z]+ [a-z]+/i.test(value)) strings.add(value)
    }
    ts.forEachChild(node,visit)
  }
  visit(source)
  return [...strings]
}
const sensitive=new Map()
const matches=[]
for(const name of readdirSync('src/content').filter(name=>/^(chapter[2-5]|campaignEvidence|recoveredAudio).*\.ts$/.test(name)&&!name.includes('.test.'))){
  const file='src/content/'+name
  for(const value of literals(file,read(file))){
    sensitive.set(value,file)
    for(const [chunk,code] of chunks)if(code.includes(value)) matches.push({chunk,file,sha256:sha(value)})
  }
}
const paths=new Set([...baseline,...graph.chunks.flatMap(c=>c.modules).filter(path=>!['PUBLIC','SHARED'].includes(entries.get(path)?.classification))])
const rows=[]
for(const path of paths){
  const files=graph.chunks.filter(c=>c.modules.includes(path)).map(c=>c.file)
  if(path.startsWith('\0')){
    rows.push({path,files,category:'bundler runtime',blocker:'Virtual source needs generated-code review and a pinned bundler identity.'})
    continue
  }
  const bytes=readFileSync(path)
  const code=bytes.toString('utf8')
  const imports=ts.preProcessFile(code,true,true).importedFiles.map(i=>i.fileName)
  const texts=literals(path,code)
  const overlap=texts.filter(t=>sensitive.has(t)).map(t=>({sha256:sha(t),file:sensitive.get(t)}))
  const indicators={
    protectedReferences:[...new Set(code.match(/TA-S(?:1[1-9]|[234]\d|50)-[\w-]+|ch0[2-5]_s\d+|chapter[2-5]\w*Screenplay\w*/g))],
    media:[...new Set(code.match(/[\w./-]+\.(?:mp3|wav|mp4|webp|jpg|png)\b/g))],
    qa:/v14_qa_entry|gh-qa-run|owner-entry|Play From This Chapter/.test(code),
    privileged:/service_role|SUPABASE_SECRET_KEY|v15_admin_change|v14_require_admin/.test(code)
  }
  let category='public application'
  if(path.startsWith('src/game/'))category='shared engine'
  if(path.startsWith('src/content/'))category='narrative or metadata'
  if(indicators.media.length)category='media reference'
  if(indicators.protectedReferences.length)category='later episode references'
  if(overlap.length)category='overlap with protected source'
  if(indicators.qa)category='QA reference'
  if(indicators.privileged)category='privileged reference'
  const entry=entries.get(path)
  const digest=sha(bytes)
  const reviewed=entry?.sha256===digest && ['PUBLIC','SHARED'].includes(entry.classification)
  rows.push({path,files,sha256:digest,category,imports,proseCount:texts.length,overlap,...indicators,
    disposition:reviewed?entry.reason:'Blocked pending exact review of '+category+' and dependencies. Static indicators do not establish runtime disclosure.'})
}
writeFileSync('docs/V15_MODULE_REVIEW.json',JSON.stringify({baseline:baseline.length,matches,rows},null,2)+'\n')
console.log({rows:rows.length,matches:matches.length})
