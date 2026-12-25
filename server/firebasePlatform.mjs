import {AggregateField,FieldPath,Timestamp} from 'firebase-admin/firestore'
import {check,key,hash,timestamp,iso,saveAction} from './firebaseSave.mjs'

export async function principal(ctx,initialize=false){
 const {db,uid,claim,login,avatar}=ctx
 const user=db.collection('users').doc(uid)
 return db.runTransaction(async t=>{
  const existing=(await t.get(user)).data()
  let role='player'
  if(claim==='OWNER'||claim==='ADMIN'){
   const staff=(await t.get(db.collection('adminUsers').doc(uid))).data()
   if(staff?.active===true&&staff.role===claim)role=claim.toLowerCase()
  }
  if(existing){
   check(existing.status==='active','Forbidden')
   if(initialize&&login>existing.login)t.update(user,{login,lastLogin:timestamp()})
   return {...existing,role}
  }
  check(initialize,'Forbidden')
  for(let i=0;i<5;i++){
   const id='TA-'+crypto.randomUUID().slice(0,8).toUpperCase()
   const index=db.collection('playerIds').doc(id)
   if((await t.get(index)).exists)continue
   const profile={uid,id,status:'active',name:null,complete:false,schema:1,login,
    avatar:typeof avatar==='string'&&/^https:\/\/lh\d+\.googleusercontent\.com\//.test(avatar)?avatar.slice(0,1024):null}
   t.create(index,{uid})
   t.create(user,{...profile,created:timestamp(),lastLogin:timestamp()})
   return {...profile,role}
  }
  throw Error('Collision')
 })
}

async function account({db,uid},profile){
 const user=db.collection('users').doc(uid)
 const [stories,progress,access,history]=await Promise.all([
  db.collection('stories').where('status','==','published').limit(50).get(),
  user.collection('progress').limit(50).get(),user.collection('entitlements').limit(200).get(),
  db.collection('orders').where('uid','==',uid).limit(30).get()])
 const positions=Object.fromEntries(progress.docs.map(d=>[d.id,{episode:d.get('episode'),scene:d.get('scene')}]))
 const latest=progress.docs.find(d=>d.id==='greyhaven')?.data()
 const products=[]
 const catalog=stories.docs.map(doc=>{
  const s=doc.data()
  if(s.sales)for(const [n,item] of Object.entries(s.products??{})){
   if(item.enabled)products.push({story_id:doc.id,episode:Number(n),currency:item.currency,price_minor:item.price})
  }
  return {id:doc.id,status:s.status,version:s.version,sort_order:s.order??1}
 })
 const chapters=[1,...access.docs.filter(d=>d.get('story')==='greyhaven'&&d.get('active')).map(d=>d.get('episode'))]
 return {id:profile.id,name:profile.name,role:profile.role,story:'greyhaven',catalog,positions,products,chapters,
  registered:iso(profile.created),active:iso(profile.lastLogin),orders:history.docs.map(d=>({id:d.id,state:d.get('state')})),
  progress:latest&&{chapter:latest.episode,scene:latest.scene,saved:iso(latest.saved)}}
}

async function order({db,uid},p,profile){
 const story=key(p.p_story),episode=p.p_episode
 const id=hash(JSON.stringify([uid,key(p.p_id)]))
 const ref=db.collection('orders').doc(id)
 return db.runTransaction(async t=>{
  const previous=(await t.get(ref)).data()
  if(previous){
   check(previous.story===story&&previous.episode===episode,'Conflict')
   return id
  }
  const s=(await t.get(db.collection('stories').doc(story))).data()
  check(profile.complete&&s?.status==='published'&&s.sales&&Number.isInteger(episode)&&
    (episode===0||episode>s.free&&episode<=s.episodes))
  check((await t.get(db.doc('platformSettings/main'))).get('ordersEnabled')===true)
  const item=s.products?.[episode]
  check(item?.enabled&&Number.isSafeInteger(item.price)&&item.price>0)
  const episodes=episode?[episode]:Array.from({length:s.episodes-s.free},(_,i)=>s.free+i+1)
  check(episodes.length>0&&episodes.length<=100)
  t.create(ref,{uid,story,episode,episodes,player:profile.id,price:item.price,currency:item.currency,state:'pending',created:timestamp()})
  return id
 })
}

async function manage({db,uid},profile,p){
 const action=p.action,reason=p.reason?.trim()
 check(typeof reason==='string'&&reason.length>=5&&reason.length<=300)
 const target=key(p.target)
 const owner=profile.role==='owner'
 const log=db.collection('adminAuditLogs').doc()
 return db.runTransaction(async t=>{
  const staff=(await t.get(db.collection('adminUsers').doc(uid))).data()
  check(staff?.active&&staff.role===profile.role.toUpperCase(),'Forbidden')
  const story=key(p.story??'greyhaven'),episode=p.episode
  const storyRef=db.collection('stories').doc(story)
  const s=(await t.get(storyRef)).data()
  const validEpisode=Number.isInteger(episode)&&episode>=1&&episode<=s?.episodes
  if(action==='approve'||action==='reject'){
   const ref=db.collection('orders').doc(target)
   const row=(await t.get(ref)).data()
   check(row&&row.uid!==uid,'Forbidden')
   const state=action==='approve'?'approved':'rejected'
   if(row.state===state)return true
   check(row.state==='pending','Conflict')
   const review={state,actor:uid,reason,reviewed:timestamp(),order:target}
   t.update(ref,{state,reviewed:timestamp()})
   t.create(db.collection('paymentReviews').doc(target),review)
   if(action==='approve'){
    const reference=key(p.reference).toUpperCase()
    t.create(db.collection('payments').doc(hash(reference)),{...row,...review,reference})
    for(const n of row.episodes)t.set(db.doc('users/'+key(row.uid)+'/entitlements/'+key(row.story)+'_'+n),
      {story:row.story,episode:n,active:true,order:target,updated:timestamp()})
   }
  }else if(['grant','revoke','verify','suspend','restore'].includes(action)){
   const recipient=(await t.get(db.collection('playerIds').doc(target))).get('uid')
   check(recipient&&recipient!==uid,'Forbidden')
   const user=db.collection('users').doc(key(recipient))
   check((await t.get(user)).exists)
   if(action==='suspend'||action==='restore'){
    check(owner&&!(await t.get(db.collection('adminUsers').doc(recipient))).exists,'Forbidden')
    t.update(user,{status:action==='suspend'?'suspended':'active'})
   }else{
    check(validEpisode)
    if(action==='verify')t.set(user.collection('completions').doc(story+'_'+episode),{verified:true,actor:uid,evidence:reason,updated:timestamp()})
    else{
     check(episode>s.free)
     t.set(user.collection('entitlements').doc(story+'_'+episode),{story,episode,active:action==='grant',updated:timestamp(),actor:uid})
    }
   }
  }else{
   check(owner,'Forbidden')
   if(action==='settings'){
    check(typeof p.value==='boolean')
    t.set(db.doc('platformSettings/main'),{ordersEnabled:p.value})
   }else if(action==='publication'){
    check(['published','archived'].includes(p.value)&&s)
    t.update(storyRef,{status:p.value})
   }else if(action==='episode'){
    check(validEpisode&&typeof p.value==='boolean')
    t.update(storyRef,{['released.'+episode]:p.value})
   }else if(action==='product'){
    check((episode===0||validEpisode&&episode>s.free)&&Number.isSafeInteger(p.price)&&p.price>0&&
     typeof p.currency==='string'&&/^[A-Z]{3}$/.test(p.currency)&&typeof p.value==='boolean')
    t.update(storyRef,{['products.'+episode]:{enabled:p.value,price:p.price,currency:p.currency},sales:true})
   }else throw Error('Forbidden')
  }
  t.create(log,{action,target,story,episode:episode??null,reason,actor:uid,created:timestamp(),value:p.value??null})
  return true
 })
}

async function dashboard({db},profile,p){
 const section=p.section
 if(section==='overview'){
  const players=db.collection('users')
  const [total,active]=await Promise.all([players.count().get(),players.where('lastLogin','>=',Timestamp.fromMillis(Date.now()-604800000)).count().get()])
  return [{players:total.data().count,logins7days:active.data().count}]
 }
 if(section==='payments'&&p.currency){
  check(/^[A-Z]{3}$/.test(p.currency))
  const result=await db.collection('payments').where('currency','==',p.currency).aggregate({minor:AggregateField.sum('price')}).get()
  return [{currency:p.currency,...result.data()}]
 }
 const paths=new Map([['players','users'],['stories','stories'],['payments','orders'],['audit-logs','adminAuditLogs'],['settings','platformSettings']])
 let path=paths.get(section)
 if(section==='entitlements'||section==='players'&&p.player){
  const uid=(await db.collection('playerIds').doc(key(p.player)).get()).get('uid')
  if(!uid)return []
  if(section==='players')return [(await db.collection('users').doc(uid).get()).data()]
  path='users/'+key(uid)+'/entitlements'
 }
 check(path)
 let query=db.collection(path).orderBy(FieldPath.documentId()).limit(20)
 if(p.after)query=query.startAfter(key(p.after))
 return (await query.get()).docs.map(d=>({...d.data(),cursor:d.id}))
}

export async function dispatch(ctx,op,p={}){
 const {db,uid}=ctx
 const profile=await principal(ctx,op==='v16_account'||op==='v16_role')
 const user=db.collection('users').doc(uid)
 switch(op){
  case 'v16_role':return profile.role
  case 'v16_account':return account(ctx,profile)
  case 'v14_profile':{
   if(p.p_name!==undefined){
    check(typeof p.p_name==='string')
    const name=p.p_name.trim().normalize('NFC')
    check(name.length&&name.length<=40&&!/[<>\p{Cc}\p{Cf}]/u.test(name))
    await user.update({name,complete:true})
    return {id:profile.id,name}
   }
   return {id:profile.id,name:profile.name}
  }
  case 'v12_current_profile':return [{player_id:uid,public_player_id:profile.id,display_name:profile.name}]
  case 'story_settings':{
   const story=key(p.p_story)
   check((await db.collection('stories').doc(story).get()).get('status')==='published','Forbidden')
   const ref=user.collection('preferences').doc(story)
   if(p.update===undefined)return (await ref.get()).get('settings')??null
   const {captions,volume}=p.update
   check(typeof captions==='boolean'&&Number.isInteger(volume)&&volume>=0&&volume<=100)
   await ref.set({settings:{captions,volume}},{merge:true})
   return {captions,volume}
  }
  case 'v12_register_interest':
   check(p.p_consent===true&&['CHAPTER_2','FULL_GAME'].includes(p.p_interest))
   await user.collection('preferences').doc('greyhaven').set({[p.p_interest]:true},{merge:true})
   return true
  case 'v12_update_name':
   await user.collection('preferences').doc('greyhaven').set({detective:String(p.p_name).slice(0,40)},{merge:true})
   return true
  case 'v12_log_trace':case 'v12_log_progress':{
   const run=key(p.p_playthrough),event=key(p.p_event_id)
   check(typeof p.p_event_type==='string'&&/^[a-z_]{1,64}$/.test(p.p_event_type)&&Number.isInteger(p.p_chapter)&&
    p.p_chapter>=1&&p.p_chapter<=5&&(p.p_scene==null||Number.isInteger(p.p_scene))&&(p.p_level==null||Number.isInteger(p.p_level)))
   await user.collection('events').doc(hash(JSON.stringify([run,event]))).set({run,event,type:p.p_event_type,
    chapter:p.p_chapter,scene:p.p_scene??null,level:p.p_level??null})
   return true
  }
  case 'v12_start_game':case 'v12_list_playthroughs':case 'v12_read_save':case 'v12_write_save':
  case 'v15_read_save':case 'v16_save':return saveAction(ctx,op,p)
  case 'v16_order':return order(ctx,p,profile)
  case 'dashboard':case 'manage':
   check(profile.role==='admin'||profile.role==='owner','Forbidden')
   return op==='dashboard'?dashboard(ctx,profile,p):manage(ctx,profile,p)
  default:throw Error('Forbidden')
 }
}
