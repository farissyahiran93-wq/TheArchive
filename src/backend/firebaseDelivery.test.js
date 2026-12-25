import {describe,expect,it,vi} from 'vitest'
import {createFirebaseDelivery} from '../../server/firebaseDelivery.mjs'

const entries=()=>({'runtime-2':{chapter:2,path:'runtime/a.json',sha256:'a'.repeat(64)}})
const request={authorization:'Bearer player',story:'greyhaven',chapter:2,asset:'runtime-2'}
const setup=(options={})=>{
 const sign=vi.fn(async path=>'https://storage.googleapis.com/'+path)
 return {sign,deliver:createFirebaseDelivery({entries,sign,verify:async()=>({uid:'player'}),access:async()=>true,...options})}
}
describe('Firebase protected delivery',()=>{
 it('signs only the pinned object after identity and access',async()=>{
  const {deliver,sign}=setup()
  expect(await deliver(request)).toEqual({status:200,body:{url:'https://storage.googleapis.com/chapter-02/runtime/a.json',expiresIn:120,sha256:'a'.repeat(64)}})
  expect(sign).toHaveBeenCalledExactlyOnceWith('chapter-02/runtime/a.json')
 })
 it('never signs unknown, mismatched, unauthenticated or locked requests',async()=>{
  for(const change of [{story:'other'},{asset:'../secret'},{asset:'runtime-3'},{asset:'constructor'},{chapter:1},{chapter:'2'}]){
   const {deliver,sign}=setup()
   expect((await deliver({...request,...change})).status).toBe(404)
   expect(sign).not.toHaveBeenCalled()
  }
  const cases=[[{verify:async()=>{throw Error('x')}},401],[{access:async()=>{throw Error('Forbidden')}},403],
   [{access:async()=>false},403],[{access:async()=>{throw Error('unavailable')}},503]]
  for(const [options,status] of cases){
   const {deliver,sign}=setup(options)
   expect((await deliver(request)).status).toBe(status)
   expect(sign).not.toHaveBeenCalled()
  }
 })
 it('does not reveal signing errors',async()=>{
  const result=await setup({sign:async()=>{throw Error('private key')}}).deliver(request)
  expect(result).toEqual({status:503,body:{error:'Content unavailable'}})
 })
})
