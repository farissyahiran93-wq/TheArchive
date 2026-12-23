import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import lz from 'lz-string'
import {compressJournal} from '../src/game/journalCompression.ts'
const usage=()=>{const {heapUsed,arrayBuffers}=process.memoryUsage();return heapUsed+arrayBuffers}
const cases=[1,3,5].map(n=>['Episode '+n,'dist-ssr/qa-entries/'+n+'.json'])
cases.push(['Historical','artifacts/v12-engineering-qa/v10-chapter2-controlled-copy.json'])
for(const [name,file] of cases){
 const source=JSON.parse(readFileSync(file,'utf8'))
 const samples=[]
 for(let i=0;i<4;i++){
  const start=performance.now(), value=JSON.stringify(source), serialized=performance.now()
  const old=lz.compressToUTF16(value), previous=performance.now()
  const mem=usage()
  const result=compressJournal(value), end=performance.now()
  const delta=usage()-mem
  const restored=JSON.parse(lz.decompressFromUTF16(result)), finish=performance.now()
  assert.equal(result,old)
  assert.equal(JSON.stringify(restored),value)
  if(i)samples.push([Buffer.byteLength(value),result.length*2,serialized-start,previous-serialized,end-previous,finish-end,delta])
 }
 console.log(name,samples[0].map((_,i)=>+samples.map(x=>x[i]).sort((a,b)=>a-b)[1].toFixed(2)).join(' '))
}
