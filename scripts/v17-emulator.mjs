import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {initializeApp} from 'firebase/app'
import {getAuth,connectAuthEmulator,GoogleAuthProvider,signInWithCredential,signOut} from 'firebase/auth'
import {identity,firebaseServices} from '../server/firebaseAdmin.mjs'
import {dispatch} from '../server/firebasePlatform.mjs'
import {pack,unpack} from '../server/firebaseSave.mjs'
import {episodeAccess} from '../server/firebaseAccess.mjs'
import {createProtectedDelivery} from '../server/protectedDelivery.mjs'
import handler from '../api/firebase.mjs'
import {gzipSync,gunzipSync} from 'node:zlib'
const projectId='demo-thearchive'
Object.assign(process.env,{ARCHIVE_BACKEND:'firebase',VITE_BACKEND:'firebase',VITE_FIREBASE_PROJECT_ID:projectId,
 FIREBASE_AUTH_EMULATOR_HOST:'127.0.0.1:9099',FIRESTORE_EMULATOR_HOST:'127.0.0.1:8080'})
const {db,auth}=firebaseServices()
const client=getAuth(initializeApp({apiKey:'demo-only',projectId}))
connectAuthEmulator(client,'http://127.0.0.1:9099')
const call=(ctx,op,p)=>dispatch(ctx,op,p)
const id=()=>crypto.randomUUID()
async function login(role){
 const sub=id()
 const credential=GoogleAuthProvider.credential(JSON.stringify({sub,email:sub+'@example.invalid',email_verified:true}))
 const {user}=await signInWithCredential(client,credential)
 if(role){
  await auth.setCustomUserClaims(user.uid,{role})
  await db.collection('adminUsers').doc(user.uid).set({role,active:true})
 }
 const header='Bearer '+await user.getIdToken(true)
 const ctx=await identity(header)
 const [first,second]=await Promise.all([call(ctx,'v16_account'),call(ctx,'v16_account')])
 assert.equal(first.id,second.id)
 assert.equal(first.role,role?.toLowerCase()??'player')
 assert.match(first.id,/^TA-[0-9A-F]{8}$/)
 await call(ctx,'v14_profile',{p_name:'Detective',role:'OWNER'})
 await signOut(client)
 assert.equal(client.currentUser,null)
 return {...ctx,header,id:first.id}
}
try{
 const player=await login(),admin=await login('ADMIN'),owner=await login('OWNER')
 await assert.rejects(identity('Bearer invalid'))
 await assert.rejects(call(player,'dashboard',{section:'players'}))
 await assert.rejects(call({...admin,claim:'OWNER'},'dashboard',{section:'overview'}))
 for(const path of ['users/'+player.uid,'users/'+owner.uid,'adminUsers/'+player.uid,'stories/greyhaven','payments/test','playerIds/test']){
  for(const method of ['GET','PATCH']){
   const response=await fetch('http://127.0.0.1:8080/v1/projects/'+projectId+'/databases/(default)/documents/'+path,{
    method,headers:{Authorization:player.header,'Content-Type':'application/json'},body:method==='PATCH'?'{"fields":{}}':undefined})
   assert.equal(response.status,403)
  }
 }
 console.log('Google mock, duplicate profile, role mismatch, rules and signout passed')
 for(const story of ['greyhaven','fixture-north'])await db.collection('stories').doc(story).set({
  status:'published',version:story==='greyhaven'?'V13':'1',episodes:5,schema:1,free:1,scenes:{1:10,2:10},released:{1:true,2:true}})
 const manage=(ctx,action,target,params={})=>call(ctx,'manage',{action,target,reason:'synthetic review',...params})
 await assert.rejects(manage(admin,'settings','main',{value:true}))
 await manage(owner,'settings','main',{value:true})
 await manage(owner,'product','greyhaven',{episode:0,value:true,currency:'MYR',price:500})
 const order=ctx=>call(ctx,'v16_order',{p_id:id(),p_episode:0,p_story:'greyhaven'})
 await assert.rejects(manage(admin,'approve',await order(admin),{reference:id()}))
 const ref=await order(player),reference=id()
 await Promise.all([1,2].map(()=>manage(admin,'approve',ref,{reference})))
 assert.equal((await call(player,'v16_account')).chapters.length,5)
 assert.equal(await episodeAccess(player,'greyhaven',1),true)
 await assert.rejects(episodeAccess(player,'greyhaven',2))
 let signs=0
 const deliver=createProtectedDelivery({projectUrl:'https://fixture.invalid',publicKey:'public',serviceKey:'fixture',paid:true,
  manifest:{'runtime-2':{story:'greyhaven',chapter:2,path:'runtime/demo.json',kind:'runtime',sha256:'a'.repeat(64)}},
  firebaseAccess:async(header,story,n)=>episodeAccess(await identity(header),story,n).catch(()=>false),
  fetcher:async(url,options)=>{
   assert.match(url.pathname,/^\/storage\/v1\/object\/sign\/chapter-02\//)
   assert.equal(JSON.parse(options.body).expiresIn,60)
   signs++
   return Response.json({signedURL:url.pathname.slice('/storage/v1'.length)+'?token=demo'})
  }})
 const ticket={chapter:2,story:'greyhaven',asset:'runtime-2',authorization:player.header}
 assert.equal((await deliver(ticket)).status,403)
 assert.equal(signs,0)
 await manage(admin,'verify',player.id,{episode:1})
 assert.equal(await episodeAccess(player,'greyhaven',2),true)
 assert.equal((await deliver(ticket)).status,200)
 assert.equal(signs,1)
 await manage(admin,'revoke',player.id,{episode:2})
 await assert.rejects(episodeAccess(player,'greyhaven',2))
 await manage(admin,'approve',ref,{reference})
 assert.equal((await call(player,'v16_account')).chapters.includes(2),false)
 await manage(admin,'reject',await order(player))
 const duplicate=await order(player)
 await assert.rejects(manage(admin,'approve',duplicate,{reference}))
 assert.equal((await db.doc('orders/'+duplicate).get()).get('state'),'pending')
 await manage(owner,'suspend',player.id)
 await assert.rejects(call(player,'v16_account'),/Forbidden/)
 await manage(owner,'restore',player.id)
 assert.equal((await call(admin,'dashboard',{section:'players',player:player.id}))[0].uid,player.uid)
 assert.ok((await call(admin,'dashboard',{section:'payments',currency:'MYR'}))[0].minor>=500)
 console.log('Owner, review, bundle, replay and revoke passed')
 await manage(owner,'payment','main',{value:{method:'DuitNow',bank:'Synthetic Bank',accountName:'AFS Studio',account:'000123',note:'Synthetic only'}})
 assert.equal((await call(player,'v16_account')).payment.accountName,'AFS Studio')
 const claimed=await order(player),paid='SYN-'+id().slice(0,8)
 await call(player,'v16_order_claim',{p_order:claimed,p_reference:paid,p_note:'synthetic transfer'})
 await assert.rejects(call(admin,'v16_order_claim',{p_order:claimed,p_reference:'SYN12345'}),/Forbidden/)
 const queue=await call(admin,'dashboard',{section:'queue'})
 assert.equal(queue[0].id,claimed)
 assert.equal(queue[0].reference,paid)
 assert.equal(JSON.stringify(queue).includes(player.uid),false)
 assert.ok((await call(owner,'dashboard',{section:'overview',offset:-480}))[0].awaitingReview>=1)
 await manage(admin,'approve',claimed,{reference:paid})
 assert.equal((await call(admin,'dashboard',{section:'payment-history'}))[0].id,claimed)
 assert.ok((await call(owner,'dashboard',{section:'overview',offset:-480}))[0].revenueMonth.MYR>=500)
 assert.equal((await call(admin,'dashboard',{section:'player-search',query:player.id}))[0].id,player.id)
 assert.equal((await call(admin,'dashboard',{section:'player-profile',player:player.id}))[0].orders.some(o=>o.id===claimed),true)
 assert.equal((await call(admin,'dashboard',{section:'audit-logs'}))[0].action,'approve')
 console.log('Payment report, queue, overview, history, player profile and audit order passed')
 const run=id()
 const start=await call(player,'v12_start_game',{p_request_id:run})
 assert.equal(start[0].playthrough_id,run)
 let revision=0
 for(const n of [1,3,5]){
  const state=JSON.parse(readFileSync('dist-ssr/qa-entries/'+n+'.json')).save
  state.cloudRegistrationRequest=run
  const params={p_playthrough:run,p_request:id(),p_expected_revision:revision,p_save_version:1,p_save_data:state,episode:n,scene:n*10-9}
  const op='v12_write_save'
  assert.equal(await call(player,op,params),++revision)
  assert.equal(await call(player,op,params),revision)
  await assert.rejects(call(player,op,{...params,p_request:id()}),/Conflict/)
  assert.deepEqual((await call(player,'v12_read_save',{p_playthrough:run}))[0].save_data,state)
  assert.deepEqual(await call(owner,'v12_read_save',{p_playthrough:run}),[])
  console.log('Episode',n,Buffer.byteLength(JSON.stringify(state)),pack(state).snapshot.length)
 }
 const story='fixture-north'
 const draft={p_owner:player.uid,p_story:story,p_request:id(),p_run:null,p_revision:0,p_episode:1,p_scene:1,p_version:1,p_snapshot:{story,clue:true}}
 await assert.rejects(call(player,'v16_save',{...draft,p_episode:2}),/Forbidden/)
 // Staff test any chapter without purchase: saves in a paid chapter and every Greyhaven episode.
 assert.equal((await call(admin,'v16_save',{...draft,p_owner:admin.uid,p_request:id(),p_episode:2})).revision,1)
 assert.equal(await episodeAccess(admin,'greyhaven',5),true)
 assert.deepEqual((await call(admin,'v16_account')).access['fixture-north'],[1,2,3,4,5])
 await assert.rejects(call(player,'v16_save',{...draft,p_scene:11}))
 const initial=await call(player,'v16_save',draft)
 assert.deepEqual(await call(player,'v16_save',draft),initial)
 await assert.rejects(call(player,'v16_save',{...draft,p_request:id()}),/Conflict/)
 await assert.rejects(call(player,'v16_save',{...draft,p_snapshot:{story,clue:false}}),/Conflict/)
 assert.equal((await call(player,'v15_read_save',{p_story:story})).snapshot.clue,true)
 const restart={...draft,p_request:id(),p_restart:{run:initial.run,revision:1},p_snapshot:{story,clue:false}}
 assert.notEqual((await call(player,'v16_save',restart)).run,initial.run)
 await assert.rejects(call(player,'v16_save',{...restart,p_request:id()}),/Conflict/)
 const settings={captions:true,volume:25}
 await call(player,'story_settings',{p_story:story,update:settings})
 assert.deepEqual(await call(player,'story_settings',{p_story:story}),settings)
 assert.equal(await call(player,'story_settings',{p_story:'greyhaven'}),null)
 assert.equal(await call(owner,'story_settings',{p_story:story}),null)
 assert.equal((await call(player,'v16_account')).progress.chapter,5)
 const old=JSON.parse(readFileSync('artifacts/v12-engineering-qa/v10-chapter2-controlled-copy.json'))
 assert.deepEqual(unpack(pack(old)),old)
 const request=old.cloudRegistrationRequest
 await call(player,'v12_start_game',{p_request_id:request})
 async function endpoint(op,params){
  const req={method:'POST',headers:{authorization:player.header},body:{op,compressed:gzipSync(JSON.stringify(params)).toString('base64')}}
  const res={setHeader(){},status(n){assert.equal(n,200);return this},json(value){return value}}
  return handler(req,res)
 }
 const write={p_request:id(),p_save_version:1,p_expected_revision:0,p_playthrough:request,p_save_data:old,episode:2,scene:20}
 assert.equal((await endpoint('v12_write_save',write)).data,1)
 const restored=await endpoint('v12_read_save',{p_playthrough:request})
 assert.deepEqual(JSON.parse(gunzipSync(Buffer.from(restored.compressed,'base64')))[0].save_data,old)
 const race=await Promise.allSettled([1,2].map(()=>call(player,'v12_write_save',{...write,p_request:id(),p_expected_revision:1})))
 assert.equal(race.filter(result=>result.status==='fulfilled').length,1)
 assert.equal(race.find(result=>result.status==='rejected').reason.message,'Conflict')
 console.log('Historical',Buffer.byteLength(JSON.stringify(old)),pack(old).snapshot.length)
 console.log('Independent stories, conflicts, isolation and historical checkpoint passed')
}finally{await db.terminate();process.exitCode??=0}
