// Additional offline checks for the owner workspace. Never refresh approval hashes.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import ts from 'typescript'

const read=file=>readFileSync(file,'utf8')
const json=file=>JSON.parse(read(file))
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')
const checkpoints=json('docs/V15_QA_CHECKPOINT_HASHES.json')
assert.deepEqual(checkpoints.map(x=>x.chapter),[1,2,3,4,5])
for(const {chapter,sha256} of checkpoints)
  assert.equal(digest(readFileSync('dist-ssr/qa-entries/'+chapter+'.json')),sha256,'Changed checkpoint '+chapter)

const inventory=json('docs/V15_1_INVENTORY.json')
const graphFile='artifacts/v151-inventory/public-module-graph.json'
assert.equal(digest(readFileSync(graphFile)),inventory.graph)
const prose=new Set()
function collect(value){
  if(typeof value==='string'&&value.trim().length>=24&&/\p{L} \p{L}/u.test(value))prose.add(value.trim())
  else if(value&&typeof value==='object')Object.values(value).forEach(collect)
}
const stories=inventory.protectedAssets.filter(x=>x.kind==='story')
assert.deepEqual(stories.map(x=>x.chapter).sort(),[2,3,4,5])
for(const story of stories){
  const bytes=readFileSync('dist-ssr/v15-delivery/'+story.object)
  assert.equal(digest(bytes),story.sha256)
  collect(JSON.parse(bytes).sections)
}
assert.ok(prose.size>=1938)
const root='dist-ssr/public-soft-launch-candidate/'
const files=readdirSync(root,{recursive:true}).filter(f=>/\.m?js$/i.test(f)).map(f=>f.replaceAll('\\','/'))
assert.deepEqual(files.sort(),json(graphFile).chunks.map(x=>x.file).sort())
for(const file of files){
  const source=ts.createSourceFile(file,read(root+file),ts.ScriptTarget.Latest,true,ts.ScriptKind.JS)
  assert.equal(source.parseDiagnostics.length,0,'Invalid JS in '+file)
  function inspect(node){
    if(ts.isStringLiteralLike(node)||ts.isTemplateLiteralToken(node)){
      const value=node.text.trim()
      assert.ok(!prose.has(value),'Protected literal in '+file+' '+digest(value))
    }
    ts.forEachChild(node,inspect)
  }
  inspect(source)
}
console.log('Five unchanged QA checkpoints.',files.length,'player scripts and',prose.size,'protected lines. No exact decoded matches.')
