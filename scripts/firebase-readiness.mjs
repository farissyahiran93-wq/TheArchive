// Read-only checks against the live project. A failing check stops the deployment.
import {initializeApp,cert} from 'firebase-admin/app'
import {getFirestore} from 'firebase-admin/firestore'
import {getStorage} from 'firebase-admin/storage'
import {runtimeManifest} from '../server/runtimeManifest.mjs'
import {loadPaidManifest} from '../server/v15Manifest.mjs'
import * as release from '../server/firebaseRelease.mjs'

export const origins=['https://www.thearchivegame.space','https://thearchivegame.space']
export const objects=()=>Object.values({...loadPaidManifest(release.paid,release.paidSha256),...runtimeManifest(release.runtime,release.runtimeSha256)})
 .map(item=>'chapter-0'+item.chapter+'/'+item.path)

export function problems({story,names,cors}){
 const found=[]
 if(story?.status!=='published'||story.version!=='V13'||story.schema!==1||story.episodes!==5||story.free!==1)found.push('Firestore stories/greyhaven is missing or has the wrong version')
 else for(const n of [1,2,3,4,5])if(story.released?.[n]!==true)found.push('Episode '+n+' is not released')
 const missing=objects().filter(name=>!names.has(name))
 if(missing.length)found.push(missing.length+' private objects are missing from the bucket, for example '+missing[0])
 for(const origin of origins)if(!cors?.some(rule=>rule.origin?.includes(origin)&&rule.method?.includes('GET')))found.push('Bucket CORS does not allow '+origin)
 return found
}
export async function checkLive(env){
 const app=initializeApp({projectId:'thearchive-ad91f',credential:cert(JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_JSON))},'readiness')
 const bucket=getStorage(app).bucket(release.bucket)
 const [story,[files],[metadata]]=await Promise.all([getFirestore(app).doc('stories/greyhaven').get(),bucket.getFiles(),bucket.getMetadata()])
 return problems({story:story.data(),names:new Set(files.map(f=>f.name)),cors:metadata.cors})
}
