import {registerHooks} from 'node:module'
import test from 'node:test'
import a from 'node:assert/strict'
import {registry,verifyManifest} from './src/platform/manifest.ts'
import {isolateLiveBackend} from './tests/e2e/isolated-live-backend.ts'
registerHooks({resolve(s,c,next){return next(s==='./storageKey'?s+'.ts':s,c)}})
const {storyService}=await import('./src/platform/storyService.ts')
const story={id:'north',slug:'north',adapter:'fixture',manifestVersion:1,saveSchema:1,runtimeApi:{min:1,max:1},title:'N',description:'N',genre:'Mystery',cover:'/case.png',available:true,status:'published',contentVersion:'1',order:1,episodes:[{number:1,scenes:2,free:true,sha256:'a'.repeat(64)}]}
const adapters=new Map([['fixture',()=>{}]])
test('two stories',()=>a.equal(registry([story,{...story,id:'east',slug:'east'}],adapters).size,2))
for(const [name,p] of Object.entries({version:{manifestVersion:2},runtime:{runtimeApi:{min:2,max:3}},hash:{episodes:[{number:1,scenes:1,free:true}]}}))test(name,()=>a.throws(()=>verifyManifest({...story,...p})))
test('duplicate slug',()=>a.throws(()=>registry([story,{...story,id:'east'}],adapters)))
function setup(){
 const state={user:'a',calls:[],offline:true},m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}
 const api={auth:{getSession:async()=>({data:{session:{user:{id:state.user}}}})},rpc:async(n,p)=>{state.calls.push(p);return state.offline?{error:{code:'40001'}}:{data:{story:p.p_story,revision:p.p_revision+1,run:'x',request:p.p_request}}}}
 state.open=(owner='a',id='north')=>storyService(api,owner,{...story,id},storage)
 return state
}
test('legacy adapter protected',()=>a.throws(()=>setup().open('a','greyhaven')))
test('wrong owner fails before RPC',async()=>{let s=setup();await a.rejects(s.open('b').save(null,1,1,{}),/original/);a.equal(s.calls.length,0)})
test('conflict preserves draft across story and account switches',async()=>{let s=setup(),v=s.open();await a.rejects(v.save(null,1,1,{key:1}),/Newer/);await a.rejects(v.save(null,1,2,{}),/pending/);a.equal(await s.open('a','east').pending(),null);s.user='b';a.equal(await s.open('b').pending(),null);s.user='a';a.equal((await v.pending()).snapshot.key,1)})
test('retry reuses request and clears confirmed draft',async()=>{let s=setup(),v=s.open();await a.rejects(v.save(null,1,1,{}));s.offline=false;await v.retry();a.deepEqual(s.calls[0],s.calls[1]);a.equal(await v.pending(),null)})
for(const [name,url] of Object.entries({production:'https://pekrbzxfcxtcrdpvvxaw.supabase.co',staging:'https://qtzltlqzayvcvnsgsdjw.supabase.co',local:'http://127.0.0.1:54321'}))test('guard '+name,async()=>{Object.assign(process.env,{VITE_SUPABASE_URL:url,VITE_SUPABASE_ANON_KEY:'fake',QA_DISPOSABLE_ORIGIN:url});const result=isolateLiveBackend({context:()=>({route:()=>{}})});if(name==='local')a.equal(await result,url);else await a.rejects(result,/non-disposable/)})
