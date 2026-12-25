import {beforeEach,describe,expect,it,vi} from 'vitest'
import {Db,Stamp} from './fakeFirestore.js'

vi.mock('firebase-admin/firestore',async()=>(await import('./fakeFirestore.js')).firestoreMock())
const {dispatch}=await import('../../server/firebasePlatform.mjs')
const {episodeAccess,storyMedia}=await import('../../server/firebaseAccess.mjs')
const {createFirebaseDelivery}=await import('../../server/firebaseDelivery.mjs')

const sha=c=>c.repeat(64)
const story='apartment307',version='A1'
let db,player,admin,fakeAdmin
function person(uid,id,extra={}){db.store.set('users/'+uid,{uid,id,name:id,status:'active',complete:true,login:1,created:new Stamp(1),lastLogin:new Stamp(1),...extra});db.store.set('playerIds/'+id,{uid});return {db,uid,login:1}}
function setStory(extra={}){
 db.store.set('stories/'+story,{status:'published',version,episodes:5,free:1,schema:1,scenes:{1:10,2:10,3:10,4:10,5:10},released:{1:true,2:true,3:true},...extra})
 for(let n=1;n<=5;n++)db.store.set('stories/'+story+'/episodes/'+n,{version,sha256:sha(String(n)),
  media:n===1?{'avatars/ryan.jpg':{sha256:sha('a'),ext:'jpg'}}:{['calls/c'+n+'.mp3']:{sha256:sha('b'),ext:'mp3'}}})
}
const grant=(uid,n)=>db.store.set('users/'+uid+'/entitlements/'+story+'_'+n,{story,episode:n,active:true})
const progress=(uid,episode,scene)=>db.store.set('users/'+uid+'/progress/'+story,{episode,scene,run:'r1',revision:1,created:new Stamp(1)})

beforeEach(()=>{
 db=new Db()
 player=person('u-player','TA-0000000A')
 admin={...person('u-admin','TA-0000000C'),claim:'ADMIN'}
 db.store.set('adminUsers/u-admin',{role:'ADMIN',active:true})
 fakeAdmin={...person('u-fake','TA-0000000E'),claim:'ADMIN'} // claim without an active staff record
 setStory()
 db.store.set('stories/greyhaven',{status:'published',version:'V13',episodes:5,free:1,released:{1:true,2:true,3:true,4:true,5:true}})
})

describe('chapter access for an additional story',()=>{
 it('opens the free chapter and returns its package digest',async()=>{
  expect(await episodeAccess(player,story,1,version)).toBe(sha('1'))
 })
 it('needs purchase and the player\'s own finished previous chapter, not staff verification',async()=>{
  await expect(episodeAccess(player,story,2,version)).rejects.toThrow('Forbidden')
  grant('u-player',2)
  await expect(episodeAccess(player,story,2,version)).rejects.toThrow('Forbidden')
  progress('u-player',1,9)
  await expect(episodeAccess(player,story,2,version)).rejects.toThrow('Forbidden')
  progress('u-player',1,10)
  expect(await episodeAccess(player,story,2,version)).toBe(sha('2'))
  progress('u-player',4,1)
  expect(await episodeAccess(player,story,2,version)).toBe(sha('2'))
 })
 it('keeps unreleased chapters, other versions and testing stories closed to players',async()=>{
  grant('u-player',2);grant('u-player',3);grant('u-player',4);progress('u-player',3,10)
  await expect(episodeAccess(player,story,4,version)).rejects.toThrow('Forbidden')
  await expect(episodeAccess(player,story,1,'A0')).rejects.toThrow('Forbidden')
  setStory({status:'testing'})
  await expect(episodeAccess(player,story,1,version)).rejects.toThrow('Forbidden')
 })
 it('lets staff test every chapter of both stories without purchase, release or progress',async()=>{
  setStory({status:'testing',released:{}})
  for(let n=1;n<=5;n++)expect(await episodeAccess(admin,story,n,version)).toBe(sha(String(n)))
  expect(await episodeAccess(admin,'greyhaven',5)).toBe(true)
  await expect(episodeAccess(admin,story,6,version)).rejects.toThrow('Forbidden')
  await expect(episodeAccess(admin,story,2,'A0')).rejects.toThrow('Forbidden')
 })
 it('does not treat a role claim without an active staff record as staff',async()=>{
  setStory({status:'testing'})
  await expect(episodeAccess(fakeAdmin,story,1,version)).rejects.toThrow('Forbidden')
  setStory()
  await expect(episodeAccess(fakeAdmin,story,2,version)).rejects.toThrow('Forbidden')
  await expect(episodeAccess(fakeAdmin,'greyhaven',2)).rejects.toThrow('Forbidden')
 })
})

describe('chapter media',()=>{
 it('returns a listed file of an accessible chapter only',async()=>{
  expect(await storyMedia(player,story,1,version,'avatars/ryan.jpg')).toEqual({sha256:sha('a'),ext:'jpg'})
  await expect(storyMedia(player,story,2,version,'calls/c2.mp3')).rejects.toThrow('Forbidden')
  await expect(storyMedia(player,story,1,version,'avatars/missing.jpg')).rejects.toThrow('Not found')
  for(const name of ['../secret.jpg','/abs.jpg','a//b.jpg','constructor','toString',''])
   await expect(storyMedia(player,story,1,version,name)).rejects.toThrow()
  await expect(storyMedia(player,'greyhaven',1,'V13','x.png')).rejects.toThrow('Not found')
  expect(await storyMedia(admin,story,2,version,'calls/c2.mp3')).toEqual({sha256:sha('b'),ext:'mp3'})
 })
})

describe('delivery of additional story objects',()=>{
 const setup=(options={})=>{
  const sign=vi.fn(async path=>'https://storage.googleapis.com/bucket/'+path)
  return {sign,deliver:createFirebaseDelivery({verify:async h=>{if(h!=='Bearer ok')throw Error('x');return player},sign,...options})}
 }
 it('signs the pinned package and media paths after the access check',async()=>{
  const {deliver,sign}=setup()
  const pkg=await deliver({authorization:'Bearer ok',story,version,chapter:1,asset:'story-package'})
  expect(pkg).toEqual({status:200,body:{url:'https://storage.googleapis.com/bucket/stories/apartment307/A1/episodes/1/'+sha('1')+'.json',expiresIn:120,sha256:sha('1'),ext:'json'}})
  const media=await deliver({authorization:'Bearer ok',story,version,chapter:1,asset:'story-media',name:'avatars/ryan.jpg'})
  expect(media.body.url).toBe('https://storage.googleapis.com/bucket/stories/apartment307/A1/media/'+sha('a')+'.jpg')
  expect(sign).toHaveBeenCalledTimes(2)
 })
 it('refuses locked chapters, bad requests and missing sign-in without signing anything',async()=>{
  const cases=[[{chapter:2,asset:'story-package'},403],[{chapter:2,asset:'story-media',name:'calls/c2.mp3'},403],
   [{chapter:1,asset:'story-media',name:'../x'},404],[{chapter:1,asset:'story-media',name:'nope.jpg'},404],
   [{chapter:1,asset:'story-package',version:'../x'},404],[{chapter:'1',asset:'story-package'},404],[{chapter:1,asset:'runtime-1'},404],
   [{chapter:1,asset:'story-package',story:'Bad Story'},404],[{chapter:1,asset:'story-package',authorization:'Bearer no'},401]]
  for(const [change,status] of cases){
   const {deliver,sign}=setup()
   expect((await deliver({authorization:'Bearer ok',story,version,...change})).status,JSON.stringify(change)).toBe(status)
   expect(sign).not.toHaveBeenCalled()
  }
 })
 it('reports an unavailable access check as 503 and never treats Greyhaven as an additional story',async()=>{
  const {deliver}=setup({access:async()=>{throw Error('database down')}})
  expect((await deliver({authorization:'Bearer ok',story,version,chapter:1,asset:'story-package'})).status).toBe(503)
  const grey=setup()
  expect((await grey.deliver({authorization:'Bearer ok',story:'greyhaven',version:'V13',chapter:1,asset:'story-package'})).status).toBe(404)
 })
})

describe('cloud saves and account for staff testing',()=>{
 const save=(ctx,episode,scene)=>dispatch(ctx,'v16_save',{p_owner:ctx.uid,p_story:story,p_request:'req'+episode+scene+ctx.uid.length,p_run:null,p_revision:0,
  p_version:1,p_episode:episode,p_scene:scene,p_snapshot:{story,chapter:episode}})
 it('lets staff save in a testing story\'s paid chapter while players stay limited',async()=>{
  setStory({status:'testing',released:{1:true}})
  expect((await save(admin,3,4)).revision).toBe(1)
  await expect(save(player,1,1)).rejects.toThrow()
  setStory()
  await expect(save(player,2,1)).rejects.toThrow('Forbidden')
  expect((await save(player,1,1)).revision).toBe(1)
 })
 it('lists testing stories and every episode to staff, and free plus purchased episodes to players',async()=>{
  setStory({status:'testing'})
  const staffAccount=await dispatch(admin,'v16_account')
  expect(staffAccount.catalog.map(s=>s.id).sort()).toEqual(['apartment307','greyhaven'])
  expect(staffAccount.access).toEqual({apartment307:[1,2,3,4,5],greyhaven:[1,2,3,4,5]})
  expect(staffAccount.chapters).toEqual([1,2,3,4,5])
  const before=await dispatch(player,'v16_account')
  expect(before.catalog.map(s=>s.id)).toEqual(['greyhaven'])
  setStory();grant('u-player',3)
  const after=await dispatch(player,'v16_account')
  expect(after.access.apartment307).toEqual([1,3])
  expect(after.access.greyhaven).toEqual([1])
  expect(after.chapters).toEqual([1])
 })
})
