import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { runtimeManifest } from '../server/runtimeManifest.mjs'
import { loadPaidManifest } from '../server/v15Manifest.mjs'

const read=path=>readFileSync(path,'utf8')
const sha=path=>createHash('sha256').update(readFileSync(path)).digest('hex')
const digest=text=>createHash('sha256').update(text).digest('hex')

// Keep checking lines removed from the reviewed narrative without publishing their text.
export function checkHistoricalLines(texts) {
  const raw=read('scripts/v151-historical-fingerprints.json')
  if(digest(raw)!=='3b5dec29ff6f7a880fd0adc03583fdf497b272e44e8e437ffeba90003ecf07d9')
    throw Error('Changed historical narrative fingerprints')
  const rows=JSON.parse(raw)
  const prefixes=Map.groupBy(rows,row=>row[0])
  for(const text of texts) {
    for(let i=0;i+24<=text.length;i++){
      const candidates=prefixes.get(digest(text.slice(i,i+24)))
      if(candidates?.some(([,length,hash])=>digest(text.slice(i,i+length))===hash))
        throw Error('Historical protected narrative in shell')
    }
  }
  return rows.length
}

// Additional checks. Public graph, path, asset and secret detection still run independently.
export function verifyBoundary(snapshot, graph, publicText, outputHashes, firebaseDemo=false) {
  const errors=[]
  const root='dist-ssr/v15-delivery/'
  const graphPath=firebaseDemo?'dist-ssr/v17-inventory/public-module-graph.json':'artifacts/v151-inventory/public-module-graph.json'
  if(snapshot.version!==(firebaseDemo?'17-demo':'15.1')||snapshot.graph!==sha(graphPath))
    errors.push('Unreviewed shell dependency graph')
  const lock=JSON.parse(read('package-lock.json')).packages
  const dependencies=new Map(snapshot.dependencies.map(x=>[x.path,x]))
  const nodes=Object.keys(graph.importers).filter(p=>p.startsWith('node_modules/'))
  if(nodes.length!==dependencies.size||dependencies.size!==snapshot.dependencies.length)errors.push('Dependency inventory mismatch')
  for(const path of nodes){
    const row=dependencies.get(path)
    if(!row||path.includes('..')||!path.startsWith('node_modules/'+row.origin+'/')||
      path.slice(('node_modules/'+row.origin+'/').length).includes('node_modules/')||
      !row.integrity||sha(path)!==row.sha256||
      lock['node_modules/'+row.origin]?.integrity!==row.integrity||
      lock['node_modules/'+row.origin]?.version!==row.version||
      JSON.parse(read('node_modules/'+row.origin+'/package.json')).version!==row.version)
      errors.push(path+': dependency provenance changed')
  }
  const runtime=runtimeManifest(read(root+'runtime-manifest.json'),snapshot.runtimeManifest)
  const paid=loadPaidManifest(read(root+'manifest.json'),snapshot.paidManifest)
  const manifest={...runtime,...paid}
  const inventory=new Map(snapshot.protectedAssets.map(x=>[x.id,x]))
  if(inventory.size!==61||inventory.size!==snapshot.protectedAssets.length||Object.keys(manifest).length!==inventory.size)
    errors.push('Protected inventory incomplete')
  const prose=new Set()
  function collect(value){
    if(typeof value==='string'&&value.trim().length>=24&&/\p{L} \p{L}/u.test(value))prose.add(value.trim())
    else if(value&&typeof value==='object')Object.values(value).forEach(collect)
  }
  for(const [id,entry] of Object.entries(manifest)){
    const object='chapter-0'+entry.chapter+'/'+entry.path
    const row=inventory.get(id)
    if(!row||row.object!==object||row.sha256!==entry.sha256||row.chapter!==entry.chapter||row.kind!==entry.kind||
      row.story!==entry.story||sha(root+object)!==entry.sha256||outputHashes.has(entry.sha256))errors.push(id+': invalid or exposed private asset')
    if(!['runtime','story'].includes(entry.kind))continue
    const payload=JSON.parse(read(root+object))
    if(payload.story!=='greyhaven'||payload.chapter!==entry.chapter)errors.push(id+': wrong package scope')
    const keys=Object.values(payload.media)
    for(const key of keys){
      const item=manifest[key]
      if(!item||!['media','audio'].includes(item.kind)||item.chapter>entry.chapter||
        (entry.kind==='story'&&item.chapter!==entry.chapter))errors.push(id+': unauthorized media reference')
    }
    if(entry.kind==='story'){
      collect(payload.sections)
      if(keys.length!==[0,0,4,6,4,32][entry.chapter])errors.push(id+': incomplete media')
    }else{
      const expected=Object.entries(manifest).filter(([,x])=>['media','audio'].includes(x.kind)&&x.chapter<=entry.chapter)
      if(expected.length!==keys.length||expected.some(([key])=>!keys.includes(key)))errors.push(id+': runtime media mismatch')
      if(entry.chapter===3 && /June Ellis['’]s younger sibling\.|Adrian Ellis profile/.test(payload.code))
        errors.push(id+': early identity disclosure')
      if(!payload.code||!payload.css||/owner-entry|Play From This Chapter|v14_qa_entry|greyhaven-admin-auth|QA Testing Mode|PRIVATE QA|sb_secret_|v15_admin_change/i.test(payload.code))
        errors.push(id+': invalid or privileged runtime')
    }
  }
  const archived=checkHistoricalLines(publicText)
  if(prose.size+archived<1938 || archived!==73 ||
     digest(JSON.stringify([...prose].sort()))!=='8e46c89eb80e3a7d3ab9b035cdf63715b578391787b20f53e187f5f119eac356')
    errors.push('Protected narrative inventory incomplete or changed')
  for(const text of publicText) {
    if(/v151_verify_completion|v15_admin_change|\/owner-entry\/|greyhaven-private-qa|sourceMappingURL=/.test(text))
      errors.push('Privileged or debugging reference in shell')
    for(const line of prose)if(text.includes(line)){errors.push('Protected narrative fingerprint in shell');break}
  }
  return errors
}
