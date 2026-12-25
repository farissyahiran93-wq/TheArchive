import {principal} from './firebasePlatform.mjs'
import {key,check,storyOpen} from './firebaseSave.mjs'

export const isStaff=profile=>profile?.role==='admin'||profile?.role==='owner'

// Players: released chapters, free ones or purchased. Greyhaven also needs staff-verified completion of the previous
// episode; other stories need the player's own saved progress to reach the last scene of the previous chapter.
// Staff (active admin/owner with MFA, see principal and identity) open every chapter for testing.
export async function episodeAccess(ctx,story,chapter,version){
 const {db,uid}=ctx
 const profile=await principal(ctx)
 check(profile.complete&&!profile.test,'Forbidden')
 const staff=isStaff(profile)
 const grey=story==='greyhaven'
 const ref=db.collection('stories').doc(key(story))
 const s=(await ref.get()).data()
 check(storyOpen(s,staff)&&Number.isInteger(chapter)&&chapter>=1&&chapter<=s.episodes&&chapter<=100,'Forbidden')
 if(grey)check(s.episodes===5&&s.free===1&&s.version==='V13','Forbidden')
 else check(version===s.version,'Forbidden')
 if(!staff){
  const required=[]
  for(let n=1;n<=chapter;n++){
   check(s.released?.[n]===true,'Forbidden')
   if(n>s.free){
    required.push(db.doc('users/'+uid+'/entitlements/'+story+'_'+n))
    if(grey&&n>1)required.push(db.doc('users/'+uid+'/completions/'+story+'_'+(n-1)))
   }
  }
  if(required.length){
   const rows=await db.getAll(...required)
   for(const row of rows)check(row.get(row.ref.parent.id==='entitlements'?'active':'verified')===true,'Forbidden')
  }
  if(!grey&&chapter>1){
   const saved=(await db.doc('users/'+uid+'/progress/'+story).get()).data()
   const last=s.scenes?.[chapter-1]
   check(saved&&Number.isSafeInteger(last)&&(saved.episode>chapter-1||saved.episode===chapter-1&&saved.scene>=last),'Forbidden')
  }
 }
 if(grey)return true
 const episode=await ref.collection('episodes').doc(String(chapter)).get()
 check(episode.get('version')===version,'Forbidden')
 return episode.get('sha256')
}

// One media file of a chapter, after the same access check as the chapter package. Shared media belongs to chapter 1.
const mediaTypes=new Set(['jpg','png','webp','mp3','mp4'])
export async function storyMedia(ctx,story,chapter,version,name){
 check(story!=='greyhaven'&&typeof name==='string'&&/^[A-Za-z0-9_][A-Za-z0-9_./-]{0,159}$/.test(name)&&!name.includes('..')&&!name.includes('//'),'Not found')
 await episodeAccess(ctx,story,chapter,version)
 const media=(await ctx.db.collection('stories').doc(key(story)).collection('episodes').doc(String(chapter)).get()).get('media')
 const item=media&&Object.hasOwn(media,name)?media[name]:undefined
 check(item&&/^[a-f0-9]{64}$/.test(item.sha256)&&mediaTypes.has(item.ext),'Not found')
 return {sha256:item.sha256,ext:item.ext}
}
