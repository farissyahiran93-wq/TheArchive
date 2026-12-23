import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
import {randomBytes,createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const code=randomBytes(24).toString('hex')
const child=spawn(process.execPath,['scripts/private-owner-qa.mjs'],{env:{...process.env,ARCHIVE_QA_CODE:code,ARCHIVE_QA_V151_TEST:'1'},windowsHide:true})
const origin='http://127.0.0.1:4397'
try{
 await Promise.race([once(child.stdout,'data'),once(child,'exit').then(()=>{throw Error('Private launcher failed to start')})])
 assert.equal((await fetch(origin+'/owner-entry/1')).status,403)
 const auth=await fetch(origin+'/session',{method:'POST',headers:{origin},body:new URLSearchParams({code}),redirect:'manual'})
 assert.equal(auth.status,303)
 const headers={cookie:auth.headers.get('set-cookie').split(';')[0]}
 assert.equal((await fetch(origin,{headers})).status,200)
 const approved=JSON.parse(readFileSync('docs/V15_QA_CHECKPOINT_HASHES.json','utf8'))
 assert.equal(approved.length,5)
 for(const row of approved){
  const response=await fetch(origin+'/owner-entry/'+row.chapter,{headers})
  assert.equal(response.status,200)
  assert.equal(createHash('sha256').update(new Uint8Array(await response.arrayBuffer())).digest('hex'),row.sha256)
 }
 console.log('Private entry denied without session, authenticated launcher and all five hashes passed')
}finally{child.kill()}
