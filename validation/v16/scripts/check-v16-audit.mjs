import {audit} from './audit-v16.mjs'
import {appendFileSync,copyFileSync,cpSync,mkdtempSync,readFileSync,writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {join} from 'node:path'
const original='dist-ssr/public-soft-launch-candidate'
const path=mkdtempSync('dist-ssr/v16-negative-')
cpSync(original,path,{recursive:true})
assert.deepEqual(await audit(original),[])
const index=join(path,'index.html')
appendFileSync(index,'<!-- unapproved test bytes -->')
assert.ok((await audit(path)).some(s=>s.includes('index.html')&&s.includes('artifact inventory')))
copyFileSync(original+'/index.html',index)
writeFileSync(join(path,'unexpected.json'),'{}')
assert.ok((await audit(path)).some(s=>s.includes('unexpected.json')))
const manifest=JSON.parse(readFileSync('docs/V16_INVENTORY.json'))
assert.equal(manifest.protectedAssets.length,61)
console.log('Accepted pinned shell. Rejected changed index and unlisted object.')
