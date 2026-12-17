// @vitest-environment node
import {createHash} from 'node:crypto'
import {afterEach,expect,it,vi} from 'vitest'
import handler from '../../api/protected-content.mjs'
import {runtimeManifest} from '../../server/runtimeManifest.mjs'

const sha=s=>createHash('sha256').update(s).digest('hex')
const manifest={}
for(const chapter of [1,2,3,4,5]){
  const sha256=sha(String(chapter))
  manifest['runtime-'+chapter]={story:'greyhaven',kind:'runtime',chapter,sha256,path:'runtime/'+sha256+'.json'}
}
for(const chapter of [1,1,1,1,1,4]){
  const sha256=sha('track'+Object.keys(manifest).length)
  manifest['runtime-'+chapter+'-'+sha256.slice(0,24)]={story:'greyhaven',kind:'audio',chapter,sha256,path:'media/'+sha256+'.mp3'}
}
const raw=JSON.stringify(manifest)
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs()})

it('rejects incomplete, moved and tampered executable manifests',()=>{
  expect(()=>runtimeManifest(raw+' ',sha(raw))).toThrow()
  for(const input of ['{}',raw.replace('runtime/','../'),raw.replace('greyhaven','other'),raw.replace('.mp3','.js')])
    expect(()=>runtimeManifest(input,sha(input))).toThrow()
})

it.each([1,2,3,4,5])('signs only the verified account runtime for episode %i',async chapter=>{
  for(const [key,value] of Object.entries({SUPABASE_URL:'https://example.supabase.co',SUPABASE_PUBLISHABLE_KEY:'anon',
    SUPABASE_SECRET_KEY:'backend-only',V151_RUNTIME_MANIFEST:raw,V151_RUNTIME_SHA256:sha(raw)}))vi.stubEnv(key,value)
  let grant=false,valid=true
  let signs=0
  vi.stubGlobal('fetch',async(url,options)=>{
    if(url.pathname==='/auth/v1/user')return Response.json({id:'normal',is_anonymous:!valid})
    if(url.pathname==='/rest/v1/rpc/v151_runtime'){
      expect(options.headers.authorization).toBe('Bearer player')
      expect(JSON.parse(options.body)).toEqual({p_story:'greyhaven',p_chapter:chapter})
      return Response.json(grant)
    }
    const path='/object/sign/chapter-0'+chapter+'/'+manifest['runtime-'+chapter].path
    expect(url.pathname).toBe('/storage/v1'+path)
    signs++
    return Response.json({signedURL:path+'?token=expiring'})
  })
  async function request(overrides={},authorization='Bearer player'){
    const res={setHeader:vi.fn(),status:vi.fn().mockReturnThis(),json:vi.fn()}
    await handler({method:'POST',headers:{authorization},body:{story:'greyhaven',chapter,asset:'runtime-'+chapter,
      owner:'admin',tester:true,entitled:true,save:{completed:true},...overrides}},res)
    const body=res.json.mock.calls[0][0]
    expect(JSON.stringify(body)).not.toContain('backend-only')
    if(body.url)expect(body.sha256).toBe(manifest['runtime-'+chapter].sha256)
    return res.status.mock.calls[0][0]
  }
  expect(await request({},'')).toBe(401)
  expect(await request({story:'other'})).toBe(404)
  expect(await request({chapter:chapter===2?3:2})).toBe(404)
  expect(await request()).toBe(403)
  grant=true
  valid=false
  expect(await request()).toBe(401)
  valid=true
  expect(await request()).toBe(200)
  grant=false
  expect(await request()).toBe(403)
  expect(signs).toBe(1)
})
