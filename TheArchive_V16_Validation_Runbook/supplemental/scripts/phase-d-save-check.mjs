import assert from 'node:assert/strict'
export async function run(db){
const q=async(sql,args=[])=>(await db.query(sql,args)).rows
const as=n=>db.exec("reset role; set test.uid='00000000-0000-4000-8000-00000000000"+n+"'; set test.aal='aal2'; set role authenticated")
await db.exec('reset role;set role service_role')
console.log('ready',await q('select v16_ready()'))
await as(1)
const profile=async()=> (await q("select v15_profile()->>'id' id"))[0].id
const a=await profile()
const [{playthrough_id:p}]=await q("select * from v12_start_game(gen_random_uuid())")
const id=crypto.randomUUID(),state={scene:3,story:'greyhaven'}
const write=(req=id,rev=0)=>q('select v12_write_save($1,$2,$3,1,$4) rev',[p,req,rev,JSON.stringify(state)])
const read=()=>q('select revision,save_data from v12_read_save($1)',[p])
const first=await write()
assert.deepEqual(await write(),first)
await assert.rejects(write(crypto.randomUUID()),e=>e.code==='40001')
await as(2)
assert.notEqual(await profile(),a)
assert.deepEqual(await read(),[])
await assert.rejects(write(crypto.randomUUID(),1),e=>e.code==='42501')
await as(1)
assert.equal(await profile(),a)
assert.deepEqual((await read())[0].save_data,state)
console.log('save/read/retry/conflict/account separation OK')
}
