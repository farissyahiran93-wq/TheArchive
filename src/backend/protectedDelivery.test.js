import { describe, expect, it, vi } from 'vitest'
import { createProtectedDelivery } from '../../server/protectedDelivery.mjs'
const options={projectUrl:'https://example.supabase.co',publicKey:'public',serviceKey:'secret',manifest:{scene:{chapter:2,path:'story/scene.json'}},progressionCheck:async()=>true}
const response=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'content-type':'application/json'}})
describe('protected content delivery',()=>{
 it('rejects cross-story requests and mismatched manifest entries before signing',async()=>{
  const fetcher=vi.fn()
  const request={authorization:'Bearer test',asset:'scene',chapter:2}
  expect((await createProtectedDelivery({...options,fetcher})({...request,story:'synthetic'})).status).toBe(404)
  const manifest={scene:{...options.manifest.scene,story:'synthetic'}}
  expect((await createProtectedDelivery({...options,manifest,fetcher})(request)).status).toBe(404)
  expect(fetcher).not.toHaveBeenCalled()
 })
 it('denies absent sessions, unlisted assets and path traversal before signing',async()=>{
  const fetcher=vi.fn(); const deliver=createProtectedDelivery({...options,fetcher})
  expect((await deliver({chapter:2,asset:'scene'})).status).toBe(401)
  expect((await deliver({authorization:'Bearer token',chapter:2,asset:'../secret'})).status).toBe(400)
  expect((await deliver({authorization:'Bearer token',chapter:3,asset:'scene'})).status).toBe(404)
  expect(fetcher).not.toHaveBeenCalled()
 })
 it('fails closed on invalid identity and chapter denial',async()=>{
  const fetcher=vi.fn().mockResolvedValueOnce(response({},401)).mockResolvedValueOnce(response({id:'player'})).mockResolvedValueOnce(response(false))
  const deliver=createProtectedDelivery({...options,fetcher})
  expect((await deliver({authorization:'Bearer token',chapter:2,asset:'scene'})).status).toBe(401)
  expect((await deliver({authorization:'Bearer token',chapter:2,asset:'scene'})).status).toBe(403)
  expect(fetcher).toHaveBeenCalledTimes(3)
 })
 it('checks each player session independently and never signs for an unauthorized player',async()=>{
  const fetcher=vi.fn().mockResolvedValueOnce(response({id:'player-a'})).mockResolvedValueOnce(response(false))
   .mockResolvedValueOnce(response({id:'player-b'})).mockResolvedValueOnce(response(true)).mockResolvedValueOnce(response({signedURL:'/object/sign/chapter-02/story/scene.json?token=test'}))
  const deliver=createProtectedDelivery({...options,fetcher})
  expect((await deliver({authorization:'Bearer player-a',chapter:2,asset:'scene'})).status).toBe(403)
  expect((await deliver({authorization:'Bearer player-b',chapter:2,asset:'scene'})).status).toBe(200)
  expect(fetcher.mock.calls[1][1].headers.authorization).toBe('Bearer player-a')
  expect(fetcher.mock.calls[3][1].headers.authorization).toBe('Bearer player-b')
  expect(fetcher).toHaveBeenCalledTimes(5)
 })
 it('does not return privileged keys in error responses',async()=>{
  const deliver=createProtectedDelivery({...options,fetcher:vi.fn().mockRejectedValue(new Error('secret'))})
  expect(JSON.stringify(await deliver({authorization:'Bearer token',chapter:2,asset:'scene'}))).not.toContain('secret')
 })
 it('fails closed when trusted progression is missing or denies entry',async()=>{
  const fetcher=vi.fn().mockImplementation(async()=>response(true))
  const missing=createProtectedDelivery({...options,progressionCheck:undefined,fetcher})
  expect((await missing({authorization:'Bearer token',chapter:2,asset:'scene'})).status).toBe(503)
  const denied=createProtectedDelivery({...options,progressionCheck:async()=>false,fetcher})
  expect((await denied({authorization:'Bearer token',chapter:2,asset:'scene'})).status).toBe(403)
  expect(fetcher).toHaveBeenCalledTimes(4)
 })
 it('issues a short-lived URL only after identity and access checks',async()=>{
  const fetcher=vi.fn().mockResolvedValueOnce(response({id:'player'})).mockResolvedValueOnce(response(true)).mockResolvedValueOnce(response({signedURL:'/object/sign/chapter-02/story/scene.json?token=test'}))
  const deliver=createProtectedDelivery({...options,fetcher})
  const result=await deliver({authorization:'Bearer token',chapter:2,asset:'scene'})
  expect(result).toEqual({status:200,body:{url:'https://example.supabase.co/storage/v1/object/sign/chapter-02/story/scene.json?token=test',expiresIn:60}})
  expect(JSON.parse(fetcher.mock.calls[2][1].body)).toEqual({expiresIn:60})
 })
 it('uses trusted paid checks for each asset and refuses the wrong signed object',async()=>{
  const fetcher=vi.fn().mockResolvedValueOnce(response({id:'player'})).mockResolvedValueOnce(response(false))
   .mockResolvedValueOnce(response({id:'player'})).mockResolvedValueOnce(response(true))
   .mockResolvedValueOnce(response({signedURL:'/object/sign/chapter-04/media/wrong.mp4?token=test'}))
   .mockResolvedValueOnce(response({id:'player'})).mockResolvedValueOnce(response(true))
   .mockResolvedValueOnce(response({signedURL:'/object/sign/chapter-04/media/scene.mp4?token=test'}))
  const deliver=createProtectedDelivery({...options,paid:true,manifest:{'paid-video':{chapter:4,path:'media/scene.mp4'}},fetcher})
  const request={authorization:'Bearer token',chapter:4,asset:'paid-video',owned:true,previousComplete:true}
  expect((await deliver(request)).status).toBe(403)
  expect((await deliver(request)).status).toBe(503)
  expect(await deliver(request)).toEqual({status:200,body:{url:'https://example.supabase.co/storage/v1/object/sign/chapter-04/media/scene.mp4?token=test',expiresIn:60}})
  expect(fetcher.mock.calls[1][0].pathname).toBe('/rest/v1/rpc/v15_delivery')
  expect(JSON.parse(fetcher.mock.calls[1][1].body)).toEqual({p_story:'greyhaven',p_chapter:4})
 })
})




