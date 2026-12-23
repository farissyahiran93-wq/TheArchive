import {it,expect,vi,afterEach} from 'vitest'
import {compressToUTF16,decompressFromUTF16} from 'lz-string'
import type {SupabaseClient} from '@supabase/supabase-js'
import {compressJournal} from '../game/journalCompression'
import {integrations,type Adapter} from './integrations'
import {greyhaven} from './stories'
import {storyService} from './storyService'
import {verifyManifest} from './manifest'

afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals()})
it('matches historical LZ1 bytes across code units and dictionary growth',()=>{
 let seed=9
 const text=Array.from({length:100000},()=>String.fromCharCode((seed=Math.imul(seed,1664525)+1013904223)>>>16)).join('')
 for(const value of ['','a','\0\0','🚤☔'.repeat(1000),'__proto__',text,...Array.from({length:28},(_,i)=>text.slice(0,i))]){
  const encoded=compressJournal(value)
  expect(decompressFromUTF16(encoded)===value).toBe(true)
  expect(encoded===compressToUTF16(value)).toBe(true)
 }
})
const story={...greyhaven,id:'fixture-north',slug:'north',adapter:'fixture',status:'published' as const,contentVersion:'1',
 episodes:[{number:1,scenes:2,free:true,sha256:'a'.repeat(64)}]}
function fixture(){
 const store=new Map<string,string>()
 const storage={getItem:(k:string)=>store.get(k),setItem:(k:string,v:string)=>store.set(k,v),removeItem:(k:string)=>store.delete(k)} as unknown as Storage
 const rpc=vi.fn()
 const user={id:'one'}
 const api={auth:{getSession:async()=>({data:{session:{user,access_token:'test'}}})},rpc} as unknown as SupabaseClient
 return {api,user,storage,rpc,store}
}
it('recovers a lost acknowledgement with the same request and rejects another session',async()=>{
 const {api,user,storage,rpc,store}=fixture()
 const service=storyService(api,user.id,story,storage)
 rpc.mockRejectedValueOnce(Error('offline')).mockImplementationOnce((_,p)=>({data:{story:p.p_story,request:p.p_request,run:'abc',revision:1}}))
 await expect(service.save(null,1,1,{})).rejects.toThrow('offline')
 expect(store.size).toBe(1)
 user.id='other'
 await expect(service.retry()).rejects.toThrow('original')
 user.id='one'
 await service.retry()
 expect(rpc.mock.calls[0]).toEqual(rpc.mock.calls[1])
 expect(store.size).toBe(0)
})
it('rejects duplicate, unsupported and unpinned stories',()=>{
 expect(()=>integrations([story,story],new Map([['fixture',vi.fn()]]))).toThrow()
 expect(()=>verifyManifest({...story,runtimeApi:{min:2,max:2}})).toThrow()
 expect(()=>verifyManifest({...story,episodes:greyhaven.episodes})).toThrow()
})
it('passes verified data and the shared Player ID to a compiled story adapter',async()=>{
 const {api,user,storage}=fixture()
 const packet=JSON.stringify({story:story.id,version:'1',episode:1,data:{clue:1}})
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(packet))),n=>n.toString(16).padStart(2,'0')).join('')
 const host='https://fixture.invalid'
 vi.stubEnv('VITE_SUPABASE_URL',host)
 const ticket={url:host+'/storage/v1/object/sign/chapter-01/stories/fixture-north/1/episodes/1/'+hash+'.json?token=x',sha256:hash}
 vi.stubGlobal('fetch',vi.fn().mockResolvedValueOnce(Response.json(ticket)).mockResolvedValueOnce(new Response(packet)).mockResolvedValueOnce(Response.json(ticket)).mockResolvedValueOnce(new Response('{}')))
 const adapter:Adapter=async({load,playerId})=>{
  expect(playerId).toBe('shared')
  expect(await load(1)).toEqual({clue:1})
  return {mount:()=>()=>{}}
 }
 const demo=integrations([{...story,episodes:[{...story.episodes[0],sha256:hash}]}],new Map([['fixture',adapter]]))
 await demo.open(story.id,api,user.id,'shared',storage)
 await expect(demo.open(story.id,api,user.id,'shared',storage)).rejects.toThrow('verification')
})
it('retains a rejected local checkpoint after a stale write and refuses overwrites',async()=>{
 const {api,user,storage,rpc}=fixture()
 rpc.mockResolvedValue({error:{code:'40001'}})
 const service=storyService(api,user.id,story,storage)
 await expect(service.save(null,1,2,{key:'evidence'})).rejects.toThrow('Newer')
 expect(rpc.mock.calls[0][1].p_owner).toBe('one')
 await expect(service.save(null,1,1,{})).rejects.toThrow('pending')
 expect((await service.pending())?.snapshot.key).toBe('evidence')
 expect(await storyService(api,user.id,{...story,id:'another'},storage).pending()).toBeNull()
})
