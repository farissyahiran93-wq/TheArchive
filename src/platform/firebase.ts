import {initializeApp} from 'firebase/app'
import {getAuth,GoogleAuthProvider,connectAuthEmulator,onAuthStateChanged,signInWithCredential,signOut,type User} from 'firebase/auth'
import type {SupabaseClient} from '@supabase/supabase-js'
import {episodeOf} from './episode'
import {googleWithTotp} from './staffChallenge'

export const firebaseMode=import.meta.env.VITE_BACKEND==='firebase'
const config={
 apiKey:import.meta.env.VITE_FIREBASE_API_KEY,
 projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID,
 authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
 storageBucket:import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
 messagingSenderId:import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
 appId:import.meta.env.VITE_FIREBASE_APP_ID,
}
export type FirebaseProfile={uid:string;id:string;name:string|null;complete:boolean;schema:1;status:'active'|'suspended';avatar:string|null;created:unknown;lastLogin:unknown}
export type FirebaseSave={uid:string;story:string;run:string;episode:number;scene:number;version:number;revision:number;request:string;checkpoint:string;saved:unknown;snapshot:Uint8Array}
export type Order={uid:string;story:string;episodes:number[];price:number;currency:string;state:'pending'|'approved'|'rejected'}
export type Role='OWNER'|'ADMIN'|'PLAYER'
export type StoryRecord={
 version:string;schema:number;episodes:number;free:number;status:'published'|'archived'
 released:Record<number,boolean>;scenes?:Record<number,number>;sales?:boolean
 products?:Record<number,{price:number;currency:string;enabled:boolean}>
}
export type FirebaseDocuments={
 users:FirebaseProfile;playerIds:{uid:string};stories:StoryRecord
 episodes:{version:string;sha256:string};storyVersions:{story:string;version:string}
 saves:FirebaseSave;progress:Omit<FirebaseSave,'snapshot'>
 receipts:{fingerprint:string;revision:number;result:{story:string;run:string;request:string;revision:number}}
 entitlements:{story:string;episode:number;active:boolean;order?:string;actor?:string}
 preferences:{settings?:{captions:boolean;volume:number};detective?:string}
 completions:{verified:boolean;actor:string;evidence:string}
 orders:Order;payments:Order&{reference:string;order:string;actor:string}
 paymentReviews:{state:'approved'|'rejected';actor:string;order:string;reason:string}
 adminUsers:{role:Role;active:boolean};adminAuditLogs:{action:string;target:string;actor?:string;reason?:string}
 platformSettings:{ordersEnabled:boolean}
}

function player(user:User){
 return {id:user.uid,is_anonymous:user.isAnonymous,app_metadata:{provider:user.providerData.some(p=>p.providerId==='google.com')?'google':''},
  user_metadata:{avatar_url:user.photoURL,full_name:user.displayName}}
}
export function checkpointPosition(state:Record<string,unknown>){
 const episode=episodeOf(state)
 const chapter=state['chapter'+episode] as {scene?:number}|undefined
 const opening=(state.prologue as {scene01?:{privateScene03?:unknown;groupComplete?:boolean;groupScript?:unknown;invitation?:string}})?.scene01
 const second=(state.chapter2Finale??state.chapter2Recovery) as {scene?:number}|undefined
 const scene=chapter?.scene??(episode===1?Array.from({length:7},(_,i)=>10-i).find(n=>state['masterScene'+String(n).padStart(2,'0')])??
  (opening?.privateScene03?3:opening?.groupScript||opening?.invitation==='joined'?2:1):
  second?.scene??((state.chapter2Discussion as {lucas?:unknown})?.lucas?13:state.chapter2Discussion?12:11))
 return {episode,scene}
}
let singleton:SupabaseClient|undefined
export function firebaseClient(){
 if(singleton)return singleton
 if(!firebaseMode||Object.values(config).some(v=>!v))throw Error('Missing Firebase configuration')
 const demo=config.projectId==='demo-thearchive'
 if(demo?!['localhost','127.0.0.1'].includes(location.hostname):config.projectId!=='thearchive-ad91f'||import.meta.env.VITE_FIREBASE_LIVE!=='approved')throw Error('Invalid project')
 const auth=getAuth(initializeApp(config,'archive'))
 if(demo)connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true})
 let pending=false
 let bound=''
 async function current(){
  await auth.authStateReady()
  const user=auth.currentUser
  if(user&&bound&&bound!==user.uid)throw Error('Account changed')
  if(user)bound=user.uid
  return user
 }
 // Translate only the operations consumed by the pinned V16 runtime.
 const bridge={
  auth:{
   async getSession(){
    const u=await current()
    return {data:{session:u?{user:player(u),access_token:await u.getIdToken()}:null},error:null}
   },
   async getUser(){const u=await current();return {data:{user:u?player(u):null}}},
   onAuthStateChange(fn:(event:string,session:unknown)=>void){
    let initial=true
    const unsubscribe=onAuthStateChanged(auth,u=>{
     if(!initial||bound&&bound!==u?.uid)fn(u?'SIGNED_IN':'SIGNED_OUT',u?{user:player(u)}:null)
     initial=false
    })
    return {data:{subscription:{unsubscribe}}}
   },
   async signInWithOAuth(){
    if(pending)return {error:null}
    pending=true
    try{
     const provider=new GoogleAuthProvider()
     provider.setCustomParameters({prompt:'select_account'})
     if(demo){
      const sub=sessionStorage.getItem('demo-sub')||crypto.randomUUID()
      sessionStorage.setItem('demo-sub',sub)
      const token=JSON.stringify({sub,email:sub+'@example.invalid',email_verified:true})
      await signInWithCredential(auth,GoogleAuthProvider.credential(token))
     }else await googleWithTotp(auth,provider)
     location.reload()
     return {error:null}
    }finally{pending=false}
   },
   async signOut(){await signOut(auth);return {error:null}}
  },
  async rpc(op:string,params:Record<string,unknown>={}){
   const user=await current()
   if(!user)throw Error('Sign in required')
   if(op==='v12_write_save')params={...params,...checkpointPosition(params.p_save_data as Record<string,unknown>)}
   let body=JSON.stringify({op,params})
   if(body.length>500000){
    const stream=new Blob([JSON.stringify(params)]).stream().pipeThrough(new CompressionStream('gzip'))
    const bytes=new Uint8Array(await new Response(stream).arrayBuffer())
    let binary=''
    for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192))
    body=JSON.stringify({op,compressed:btoa(binary)})
   }
   const send=async(force:boolean)=>fetch('/api/firebase',{method:'POST',redirect:'error',cache:'no-store',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+await user.getIdToken(force)},body})
   let res=await send(false)
   if(res.status===401)res=await send(true)
   if(user!==auth.currentUser)throw Error('Account changed')
   if(!res.ok)return {data:null,error:{code:res.status===409?'40001':String(res.status)}}
   const result=await res.json()
   if(result.compressed){
    const bytes=Uint8Array.from(atob(result.compressed),c=>c.charCodeAt(0))
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    return {data:await new Response(stream).json(),error:null}
   }
   return {data:result.data,error:null}
  }
 }
 singleton=bridge as unknown as SupabaseClient
 return singleton
}
