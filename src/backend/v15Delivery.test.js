// @vitest-environment node
import {createHash} from 'node:crypto'
import {afterEach,expect,it,vi} from 'vitest'
import handler from '../../api/protected-content.mjs'
import {loadPaidManifest} from '../../server/v15Manifest.mjs'

const hash=value=>createHash('sha256').update(value).digest('hex')
const entries={}
for(const chapter of [2,3,4,5])for(const kind of ['story','media']){
 const sha256=hash(kind+chapter)
 const asset='paid-'+chapter+'-'+(kind==='story'?'narrative':sha256.slice(0,24))
 entries[asset]={story:'greyhaven',chapter,kind,sha256,path:kind+'/'+sha256+(kind==='story'?'.json':'.mp3')}
}
const raw=JSON.stringify(entries)
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals()})
it('requires a pinned, complete and content-addressed release',()=>{
 expect(()=>loadPaidManifest(raw+' ',hash(raw))).toThrow()
 for(const invalid of ['{}',raw.replace('story/','../'),raw.replace('greyhaven','other'),raw.replace('.json','.js')]){
  expect(()=>loadPaidManifest(invalid,hash(invalid))).toThrow()
 }
})
it.each(Object.entries(entries))('checks the current session on every request for %s',async(asset,entry)=>{
 for(const [name,value] of Object.entries({SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'public',SUPABASE_SECRET_KEY:'private',V15_PAID_ASSET_MANIFEST:raw,V15_MANIFEST_SHA256:hash(raw)}))vi.stubEnv(name,value)
 let permitted=true
 const fetcher=vi.fn(async(url,options)=>{
  expect(options.redirect).toBe('error')
  if(url.pathname==='/auth/v1/user')return Response.json({id:'user'})
  if(url.pathname==='/rest/v1/rpc/v15_delivery'){
   expect(options.headers.authorization).toBe('Bearer player')
   expect(JSON.parse(options.body)).toEqual({p_story:'greyhaven',p_chapter:entry.chapter})
   return Response.json(permitted)
  }
  const path='/object/sign/chapter-0'+entry.chapter+'/'+entry.path
  expect(url.pathname).toBe('/storage/v1'+path)
  expect(JSON.parse(options.body)).toEqual({expiresIn:60})
  return Response.json({signedURL:path+'?token=short'})
 })
 vi.stubGlobal('fetch',fetcher)
 const run=async(overrides={})=>{
  const res={setHeader:vi.fn(),status:vi.fn().mockReturnThis(),json:vi.fn()}
  await handler({method:'POST',headers:{authorization:'Bearer player'},body:{asset,chapter:entry.chapter,story:'greyhaven',owned:true,previousComplete:true,...overrides}},res)
  expect(res.setHeader).toHaveBeenCalledWith('Cache-Control','no-store, private')
  return res.status.mock.calls[0][0]
 }
 expect(await run({story:'other'})).toBe(404)
 expect(await run({chapter:entry.chapter===2?3:2})).toBe(404)
 expect(await run({asset:'ch2-candidate-narrative',chapter:2})).toBe(404)
 expect(fetcher).not.toHaveBeenCalled()
 expect(await run()).toBe(200)
 permitted=false
 expect(await run()).toBe(403)
 expect(fetcher).toHaveBeenCalledTimes(5)
})
