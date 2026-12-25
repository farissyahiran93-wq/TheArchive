// Firebase-only delivery. The caller proves identity and access before any object is signed.
import {getApp} from 'firebase-admin/app'
import {getStorage} from 'firebase-admin/storage'
import {identity} from './firebaseAdmin.mjs'
import {episodeAccess} from './firebaseAccess.mjs'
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
export function createFirebaseDelivery({verify=identity,access=episodeAccess,sign=signObject,entries=manifest}={}){
 return async({authorization,story,chapter,asset})=>{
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
