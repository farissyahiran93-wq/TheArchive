import {brotliCompressSync,brotliDecompressSync,constants} from 'node:zlib'
import {createHash} from 'node:crypto'
import {FieldValue} from 'firebase-admin/firestore'

export function check(ok,message='Invalid request'){if(!ok)throw Error(message)}
export function key(value){
 check(typeof value==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(value))
 return value
}
export const hash=value=>createHash('sha256').update(value).digest('hex')
export const timestamp=()=>FieldValue.serverTimestamp()
export const iso=time=>time?.toDate().toISOString()
// Staff (active admin or owner, MFA-verified) test every chapter of a published or testing story without purchase or release.
export const storyOpen=(config,staff)=>config?.status==='published'||!!staff&&config?.status==='testing'
async function requireStoryAccess(reader,user,config,story,episode,scene,staff=false){
 check(storyOpen(config,staff)&&episode<=config.episodes&&(staff||config.released?.[episode]===true),'Forbidden')
 check(Number.isSafeInteger(config.scenes?.[episode])&&scene<=config.scenes[episode])
 if(!staff&&episode>config.free){
  const grant=await reader.get(user.collection('entitlements').doc(story+'_'+episode))
  check(grant.get('active')===true,'Forbidden')
 }
}
export function pack(state){
 const raw=JSON.stringify(state)
 check(Buffer.byteLength(raw)<=24000000,'Snapshot too large')
 const snapshot=brotliCompressSync(raw,{params:{[constants.BROTLI_PARAM_QUALITY]:5}})
 check(snapshot.length<=900000,'Snapshot too large')
 return {snapshot,checkpoint:hash(raw)}
}
export function unpack(row){
 const raw=brotliDecompressSync(row.snapshot,{maxOutputLength:24000000})
 check(hash(raw)===row.checkpoint,'Invalid checkpoint')
 return JSON.parse(raw)
}
export async function saveAction({db,uid,staff},op,p){
 const user=db.collection('users').doc(uid)
 const grey=op.startsWith('v12_')
 const story=grey?'greyhaven':key(p.p_story)
 check(grey||story!=='greyhaven')
 const progress=user.collection('progress').doc(story)
 const runRef=id=>user.collection('saves').doc(hash(JSON.stringify([story,key(id)])))
 if(op==='v12_start_game'){
  const run=key(p.p_request_id)
  const ref=runRef(run)
  await db.runTransaction(async t=>{
   if(!(await t.get(ref)).exists)t.create(ref,{uid,story,run,created:timestamp(),revision:0})
  })
  return [{player_id:uid,playthrough_id:run,public_player_id:(await user.get()).get('id')}]
 }
 if(op==='v12_list_playthroughs'){
  const latest=(await progress.get()).data()
  return latest?[{playthrough_id:latest.run,last_active_at:iso(latest.saved),current_chapter:latest.episode,current_scene:latest.scene,status:'active',started_at:iso(latest.created)}]:[]
 }
 if(op==='v12_read_save'||op==='v15_read_save'){
  const run=grey?p.p_playthrough:(await progress.get()).get('run')
  if(!run&&!grey)return null
  const row=(await runRef(run).get()).data()
  if(!row?.revision)return grey?[]:null
  if(!grey)await db.runTransaction(async t=>{
   const config=(await t.get(db.collection('stories').doc(story))).data()
   await requireStoryAccess(t,user,config,story,row.episode,row.scene,staff)
  })
  const snapshot=unpack(row)
  return grey?[{revision:row.revision,save_version:row.version,updated_at:iso(row.saved),save_data:snapshot}]:
    {story_id:story,run_id:run,revision:row.revision,save_version:row.version,episode:row.episode,scene:row.scene,snapshot}
 }
 const request=key(p.p_request)
 const run=key(grey?p.p_playthrough:p.p_run??request)
 const expected=grey?p.p_expected_revision:p.p_revision
 const version=grey?p.p_save_version:p.p_version
 const state=grey?p.p_save_data:p.p_snapshot
 check(state&&typeof state==='object'&&!Array.isArray(state)&&Number.isSafeInteger(expected)&&expected>=0)
 check(grey?state.cloudRegistrationRequest===run&&state.schemaVersion===version&&version===1:
  p.p_owner===uid&&state.story===story)
 const episode=grey?p.episode:p.p_episode, scene=grey?p.scene:p.p_scene
 check(Number.isInteger(episode)&&episode>=1&&Number.isInteger(scene)&&scene>=1&&scene<=10000)
 const packed=pack(state)
 const fingerprint=hash(JSON.stringify([run,story,expected,version,episode,scene,packed.checkpoint,p.p_restart]))
 const receipt=user.collection('receipts').doc(hash(JSON.stringify([story,request])))
 const ref=runRef(run)
 return db.runTransaction(async t=>{
  const config=(await t.get(db.collection('stories').doc(story))).data()
  check((grey?config?.status==='published':storyOpen(config,staff))&&config.schema===version&&episode<=config.episodes)
  if(grey)check(episode<=5&&Math.ceil(scene/10)===episode)
  else{
   check(expected===0?p.p_run===null:!!p.p_run)
   await requireStoryAccess(t,user,config,story,episode,scene,staff)
  }
  const prior=(await t.get(receipt)).data()
  if(prior){
   check(prior.fingerprint===fingerprint,'Conflict')
   return grey?prior.revision:prior.result
  }
  const current=(await t.get(ref)).data()
  check((grey?current?.revision:current?.revision??0)===expected,'Conflict')
  const active=(await t.get(progress)).data()
  if(!grey){
   if(p.p_restart)check(expected===0&&active&&active.run===p.p_restart.run&&active.revision===p.p_restart.revision,'Conflict')
   else check(expected===0?!active:active?.run===run,'Conflict')
  }
  const revision=expected+1
  const row={uid,story,run,version,episode,scene,revision,request,saved:timestamp(),created:current?.created??timestamp(),checkpoint:packed.checkpoint}
  t.set(ref,{...row,snapshot:packed.snapshot})
  if(!active||active.run===run||!current||current.created.toMillis()>active.created.toMillis())t.set(progress,row)
  const result={story,run,revision,request}
  t.create(receipt,{fingerprint,revision,result,saved:timestamp()})
  return grey?revision:result
 })
}
