import test from 'node:test'
import assert from 'node:assert/strict'
import {verifyDeployment} from './prepare-vercel-player.mjs'
import {createProtectedDelivery} from '../server/protectedDelivery.mjs'
test('Firebase selection stops legacy deployment before any network request',async()=>{
 for(const key of ['VITE_BACKEND','ARCHIVE_BACKEND'])
  await assert.rejects(verifyDeployment({[key]:'firebase',VERCEL_ENV:'production'},()=>assert.fail()),/Firebase release review required/)
})
test('deployment rejects target mismatch, absent readiness or nullable result',async()=>{
 const env={VERCEL_ENV:'production',SUPABASE_URL:'https://pekrbzxfcxtcrdpvvxaw.supabase.co',VITE_PLATFORM_V16:'true',V16_CALLBACK_ORIGIN:'https://www.thearchivegame.space',SUPABASE_SECRET_KEY:'test'}
 for(const key of ['SUPABASE_URL','VITE_PLATFORM_V16','V16_CALLBACK_ORIGIN'])await assert.rejects(verifyDeployment({...env,[key]:'wrong'},()=>assert.fail()),/Unexpected/)
 for(const value of [null,false,'true',{}])await assert.rejects(verifyDeployment(env,async()=>Response.json(value)),/not ready/)
 await verifyDeployment(env,async()=>Response.json(true))
})
test('only approved caller ticket can cause scoped package signing',async()=>{
 let signs=0,allow=false
 const hash='a'.repeat(64)
 const input={story:'fixture-north',chapter:2,version:'1',authorization:'Bearer test',asset:'story-package'}
 const deliver=createProtectedDelivery({projectUrl:'https://example.invalid',paid:true,publicKey:'public',serviceKey:'private',manifest:{},fetcher:async(url,opt)=>{
  if(url.pathname==='/auth/v1/user')return Response.json({id:'fixture',is_anonymous:false})
  if(url.pathname==='/rest/v1/rpc/v16_ticket'){
   assert.equal(opt.headers.authorization,input.authorization)
   assert.deepEqual(JSON.parse(opt.body),{p_story:input.story,p_chapter:2,p_version:'1'})
   return Response.json(allow?hash:null)
  }
  signs++
  const path='/object/sign/chapter-01/stories/fixture-north/1/episodes/2/'+hash+'.json'
  assert.equal(url.pathname,'/storage/v1'+path)
  assert.equal(opt.headers.apikey,'private')
  return Response.json({signedURL:path+'?token=test'})
 }})
 assert.equal((await deliver(input)).status,403)
 assert.equal((await deliver({...input,version:'../x'})).status,404)
 assert.equal(signs,0)
 allow=true
 assert.equal((await deliver(input)).body.sha256,hash)
 assert.equal(signs,1)
})
