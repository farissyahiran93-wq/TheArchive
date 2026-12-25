import {principal} from './firebasePlatform.mjs'
import {key,check} from './firebaseSave.mjs'

export async function episodeAccess(ctx,story,chapter,version){
 const {db,uid}=ctx
 const profile=await principal(ctx)
 check(profile.complete&&!profile.test,'Forbidden')
 const ref=db.collection('stories').doc(key(story))
 const s=(await ref.get()).data()
 check(s?.status==='published'&&Number.isInteger(chapter)&&chapter>=1&&chapter<=s.episodes&&chapter<=100,'Forbidden')
 if(story==='greyhaven')check(s.episodes===5&&s.free===1&&s.version==='V13','Forbidden')
 else check(version===s.version,'Forbidden')
 const required=[]
 for(let n=1;n<=chapter;n++){
  check(s.released?.[n]===true,'Forbidden')
  if(n>s.free){
   required.push(db.doc('users/'+uid+'/entitlements/'+story+'_'+n))
   if(n>1)required.push(db.doc('users/'+uid+'/completions/'+story+'_'+(n-1)))
  }
 }
 if(required.length){
  const rows=await db.getAll(...required)
  for(const row of rows)check(row.get(row.ref.parent.id==='entitlements'?'active':'verified')===true,'Forbidden')
 }
 if(story==='greyhaven')return true
 const episode=await ref.collection('episodes').doc(String(chapter)).get()
 check(episode.get('version')===version,'Forbidden')
 return episode.get('sha256')
}
