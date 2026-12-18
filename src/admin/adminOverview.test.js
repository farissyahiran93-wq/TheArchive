// @vitest-environment node
import { expect, it, vi } from 'vitest'
import { createAdminOverview } from '../../server/adminOverview.mjs'
const id='11111111-1111-4111-8111-111111111111'
const token=(aal='aal2',anonymous=false)=>'Bearer '+['header',Buffer.from(JSON.stringify({sub:id,aal,is_anonymous:anonymous})).toString('base64url'),'signature'].join('.')
function setup({role='ADMIN',anonymous=false}={}) {
 const fetcher=vi.fn(async (url,options)=>{
  const u=new URL(url)
  if(u.pathname==='/auth/v1/user')return Response.json({id,is_anonymous:anonymous})
  if(u.pathname.endsWith('/admin_users'))return Response.json(role?[{role}]:[])
  if(u.pathname.endsWith('/player_entitlements'))return Response.json([{player_id:'22222222-2222-4222-8222-222222222222'}])
  if(options.method==='HEAD')return new Response(null,{status:200,headers:{'content-range':'0-0/7'}})
  return new Response(null,{status:500})
 })
 return {fetcher,run:createAdminOverview({projectUrl:'https://example.supabase.co',publicKey:'public',serviceKey:'secret',fetcher})}
}
it('requires a verified administrator and MFA before querying data',async()=>{
 const {run,fetcher}=setup()
 expect((await run({authorization:''})).status).toBe(401)
 expect((await run({authorization:token('aal1')})).status).toBe(403)
 expect(fetcher.mock.calls.filter(([url])=>String(url).includes('/players'))).toHaveLength(0)
 const invalid=setup({role:''});expect((await invalid.run({authorization:token()})).status).toBe(403)
 const anonymous=setup({anonymous:true});expect((await anonymous.run({authorization:token()})).status).toBe(403)
})
it('returns actual aggregate counts and excludes tester identities',async()=>{
 const {run,fetcher}=setup();expect(await run({authorization:token()})).toEqual({status:200,body:{players:7,playthroughs:7,dailyActive:7,weeklyActive:7,chapterStarts:14,chapterCompletions:7,completionRate:0.5,chapter2Interest:7,fullGameInterest:7}})
 const heads=fetcher.mock.calls.filter(([,options])=>options.method==='HEAD')
 expect(heads).toHaveLength(8)
 const progress=heads.map(([url])=>new URL(url)).filter(url=>url.pathname.endsWith('/chapter_progress'))
 expect(progress).toHaveLength(2)
 for(const url of progress){
  expect(url.searchParams.get('select')).toBe('playthrough_id,playthroughs!inner(players!inner(id))')
  expect(url.searchParams.get('playthroughs.players.is_test_player')).toBe('eq.false')
 }
 expect(heads.every(([url])=>String(url).includes('not.in.'))).toBe(true)
})
it('fails closed if counts or tester exclusion cannot be verified',async()=>{
 const fetcher=vi.fn(async url=>String(url).endsWith('/auth/v1/user')?Response.json({id,is_anonymous:false}):String(url).includes('/admin_users')?Response.json([{role:'ADMIN'}]):new Response(null,{status:500}))
 const run=createAdminOverview({projectUrl:'https://example.supabase.co',publicKey:'public',serviceKey:'secret',fetcher})
 expect((await run({authorization:token()})).status).toBe(503)
})
