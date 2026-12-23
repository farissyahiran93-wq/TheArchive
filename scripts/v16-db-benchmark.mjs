// Compare the legacy service and receipted service in the same ephemeral database.
import {randomUUID} from 'node:crypto'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export async function measure(db,receipts){
 const story='fixture-benchmark'
 if(!receipts)await db.exec("insert into story_catalog(id,title,version,status,episodes,free_episodes,sort_order) values('fixture-benchmark','Benchmark','1','published',1,1,9)")
 else await db.exec(`update story_catalog set manifest='{"id":"fixture-benchmark","saveSchema":1,"episodes":[{"scenes":1}]}' where id='fixture-benchmark'`)
 await db.exec("set test.uid='00000000-0000-4000-8000-000000000001';set role authenticated")
 const read=async()=> (await db.query("select v15_read_save($1) checkpoint",[story])).rows[0].checkpoint
 let previous=await read()
 const cases=[1,3,5].map(n=>['Episode '+n,'dist-ssr/qa-entries/'+n+'.json'])
 cases.push(['Historical','artifacts/v12-engineering-qa/v10-chapter2-controlled-copy.json'])
 for(const [name,file] of cases){
  const payload=JSON.stringify({story,state:JSON.parse(readFileSync(file,'utf8'))})
  const samples=[]
  for(let i=0;i<4;i++){
   const revision=previous?.revision??0
   const start=performance.now()
   if(receipts)await db.query('select v16_save($6,$1,$2,$3,$4,1,1::smallint,1,$5)',[story,randomUUID(),previous.run_id,revision,payload,"00000000-0000-4000-8000-000000000001"])
   else await db.query('select v15_write_save($1,$2,1,1::smallint,1,$3)',[story,revision,payload])
   const saved=performance.now()
   previous=await read()
   const end=performance.now()
   assert.equal(previous.revision,revision+1)
   assert.deepEqual(previous.snapshot,JSON.parse(payload))
   if(i)samples.push([saved-start,end-saved])
  }
  console.log(receipts?'V16':'V15',name,...[0,1].map(i=>samples.map(a=>a[i]).sort((a,b)=>a-b)[1].toFixed(2)))
 }
 await db.exec('reset role')
}
