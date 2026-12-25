// Firebase-only delivery. The caller proves identity and access before any object is signed.
import {getApp} from 'firebase-admin/app'
import {getStorage} from 'firebase-admin/storage'
import {identity} from './firebaseAdmin.mjs'
import {episodeAccess,storyMedia} from './firebaseAccess.mjs'
import {runtimeManifest} from './runtimeManifest.mjs'
import {loadPaidManifest} from './v15Manifest.mjs'
import * as release from './firebaseRelease.mjs'

const lifetime=120
let assets
function manifest(){
 return assets??=Object.freeze({...loadPaidManifest(release.paid,release.paidSha256),...runtimeManifest(release.runtime,release.runtimeSha256)})
}
async function signObject(path){
 const [url]=await getStorage(getApp('archive')).bucket(release.bucket).file(path)
  .getSignedUrl({version:'v4',action:'read',expires:Date.now()+lifetime*1000})
 return url
}
const reply=(status,body)=>({status,body})
// Additional stories keep their objects under stories/<id>/<version>/: one package per chapter, media by digest.
function additional({verify,access,media,sign}){
 return async({authorization,story,chapter,asset,version,name})=>{
  if(typeof story!=='string'||!/^[a-z][a-z0-9-]{0,63}$/.test(story)||!['story-package','story-media'].includes(asset)||
   typeof version!=='string'||!/^[a-zA-Z0-9_-][a-zA-Z0-9._-]{0,63}$/.test(version)||!Number.isInteger(chapter)||chapter<1||chapter>100)
   return reply(404,{error:'Not found'})
  let ctx
  try{ctx=await verify(authorization)}catch{return reply(401,{error:'Authentication required'})}
  let path,sha256,ext
  try{
   if(asset==='story-package'){
    sha256=await access(ctx,story,chapter,version)
    ext='json'
    path='stories/'+story+'/'+version+'/episodes/'+chapter+'/'+sha256+'.json'
   }else{
    ({sha256,ext}=await media(ctx,story,chapter,version,name))
    path='stories/'+story+'/'+version+'/media/'+sha256+'.'+ext
   }
   if(typeof sha256!=='string'||!/^[a-f0-9]{64}$/.test(sha256))return reply(404,{error:'Not found'})
  }catch(e){
   return e.message==='Forbidden'?reply(403,{error:'Access denied'}):['Not found','Invalid request'].includes(e.message)?reply(404,{error:'Not found'}):reply(503,{error:'Access check unavailable'})
  }
  try{return reply(200,{url:await sign(path),expiresIn:lifetime,sha256,ext})}
  catch{return reply(503,{error:'Content unavailable'})}
 }
}
export function createFirebaseDelivery({verify=identity,access=episodeAccess,media=storyMedia,sign=signObject,entries=manifest}={}){
 const other=additional({verify,access,media,sign})
 return async request=>{
  const {authorization,story,chapter,asset}=request
  if(story!=='greyhaven'&&asset!=null&&['story-package','story-media'].includes(asset))return other(request)
  if(story!=='greyhaven'||typeof asset!=='string'||!/^(?:paid|runtime)-[1-5](?:-[a-f0-9]{24})?$/.test(asset))
   return reply(404,{error:'Not found'})
  const items=entries()
  const item=Object.hasOwn(items,asset)?items[asset]:undefined
  if(!item||item.chapter!==chapter)return reply(404,{error:'Not found'})
  let ctx
  try{ctx=await verify(authorization)}catch{return reply(401,{error:'Authentication required'})}
  try{
   if(await access(ctx,story,chapter)!==true)return reply(403,{error:'Access denied'})
  }catch(e){
   return e.message==='Forbidden'?reply(403,{error:'Access denied'}):reply(503,{error:'Access check unavailable'})
  }
  try{return reply(200,{url:await sign('chapter-0'+chapter+'/'+item.path),expiresIn:lifetime,sha256:item.sha256})}
  catch{return reply(503,{error:'Content unavailable'})}
 }
}
