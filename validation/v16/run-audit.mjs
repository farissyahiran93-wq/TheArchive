import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {spawnSync} from 'node:child_process'
const root=fileURLToPath(new URL('../../',import.meta.url))
const cwd=resolve(root,'dist-ssr/v16-frozen-c52025f6')
for(const path of ['docs/V16_INVENTORY.json', ...['audit-v16','verify-v16','inventory-v16','check-v16-audit'].map(n=>'scripts/'+n+'.mjs')]){
 const authority=resolve(root,path.startsWith('docs/')?path:'validation/v16/'+path)
 assert.ok(readFileSync(resolve(cwd,path)).equals(readFileSync(authority)),path+' differs from isolated V16 inputs')
}
for(const args of [['scripts/audit-v16.mjs','dist-ssr/public-soft-launch-candidate'],['scripts/check-v16-audit.mjs']]){
 const result=spawnSync(process.execPath,args,{cwd,stdio:'inherit',windowsHide:true})
 if(result.error) throw result.error
 if(result.status!==0)process.exit(1)
}
