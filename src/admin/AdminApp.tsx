import {googleClient,googleLogin,platformV16} from '../platform/google'
import {PlatformConsole} from './PlatformConsole'
import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { publicBackendConfig } from '../backend/config'
import './admin.css'
import { PlayerManagement } from './PlayerManagement'

type Overview = {players:number;playthroughs:number;dailyActive:number;weeklyActive:number;chapterStarts:number;chapterCompletions:number;completionRate:number|null;chapter2Interest:number;fullGameInterest:number}
function configureAdmin() {
  try {if(platformV16)return googleClient()??null;const config=publicBackendConfig(import.meta.env.VITE_SUPABASE_URL,import.meta.env.VITE_SUPABASE_ANON_KEY)
   return config ? createClient(config.url,config.publishableKey,{auth:{storageKey:'greyhaven-admin-auth',persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}}) : null
  } catch {return null}
 }
const client=configureAdmin()

export default function AdminApp() {
 const [operator,setOperator]=useState(false)
 const [owner,setOwner]=useState(false)
 const [email,setEmail]=useState(''),[password,setPassword]=useState(''),[code,setCode]=useState('')
 const [factor,setFactor]=useState(''),[enrollment,setEnrollment]=useState<{id:string;qr:string;secret:string}>(),[overview,setOverview]=useState<Overview>(),[status,setStatus]=useState(''),[busy,setBusy]=useState(false)
 async function load(){
  if(!client)return
  const {data,error}=await client.auth.getSession()
  if(error||!data.session)return
  if(platformV16){
   const role=await client.rpc('v16_role')
   if(role.error||!['admin','owner','challenge'].includes(role.data))throw Error('Administrator access required.')
   if(import.meta.env.VITE_BACKEND==='firebase'){setOwner(role.data==='owner');setOperator(true);return}
  }
  const assurance=await client.auth.mfa.getAuthenticatorAssuranceLevel()
  if(assurance.error)throw assurance.error
  if(assurance.data.currentLevel!=='aal2'){
   const factors=await client.auth.mfa.listFactors()
   if(factors.error)throw factors.error
   const verified=factors.data.totp.find(item=>item.status==='verified')
   if(!verified){setFactor('enroll');return}
   setFactor(verified.id);return
  }
  setFactor('')
  if(platformV16){setOperator(true);return}
  const response=await fetch('/api/admin-overview',{headers:{authorization:`Bearer ${data.session.access_token}`},cache:'no-store'})
  if(!response.ok)throw new Error(response.status===403?'This account is not authorized for administration.':'Administration data is unavailable.')
  const value:unknown=await response.json()
  const keys=['players','playthroughs','dailyActive','weeklyActive','chapterStarts','chapterCompletions','chapter2Interest','fullGameInterest'] as const
  if(!value||typeof value!=='object'||!keys.every(key=>key in value&&typeof (value as Record<string,unknown>)[key]==='number')||!('completionRate' in value)||(value.completionRate!==null&&typeof value.completionRate!=='number'))throw new Error('Unexpected server response.')
  setOverview(value as Overview)
 }
 useEffect(()=>{
  let active=true
  queueMicrotask(()=>{
   if(active)void load().catch(error=>{
    if(active)setStatus(error instanceof Error?error.message:'Unable to load administration.')
   })
  })
  const listener=client?.auth.onAuthStateChange((event)=>{
   if(event==='SIGNED_OUT'||(platformV16&&event==='SIGNED_IN')){
    setOperator(false)
    if(event==='SIGNED_IN')setTimeout(()=>{if(active)void load().catch(()=>setStatus('Check your session.'))},0)
   }
  })
  return ()=>{active=false;listener?.data.subscription.unsubscribe()}
 },[]) // eslint-disable-line react-hooks/exhaustive-deps
 async function signIn(event:React.FormEvent){event.preventDefault();if(!client)return;setBusy(true);setStatus('');setOverview(undefined)
  try {const result=await client.auth.signInWithPassword({email:email.trim(),password});if(result.error)throw result.error;setPassword('');await load()}
  catch {setStatus('Unable to sign in or verify administrative access.')}finally{setBusy(false)}
 }
 async function enroll(){if(!client)return;setBusy(true);setStatus('')
  try {const result=await client.auth.mfa.enroll({factorType:'totp',friendlyName:'TheArchive admin'});if(result.error)throw result.error
   const {id,totp}=result.data
   if(!totp.qr_code.startsWith('data:image/svg+xml;utf-8,') && !totp.qr_code.startsWith('data:image/svg+xml;base64,'))throw new Error('Invalid QR response')
   setEnrollment({id,qr:totp.qr_code,secret:totp.secret})
  } catch {setStatus('Unable to start authenticator setup. Try again or contact the project owner.') } finally {setBusy(false)}
 }
 async function verify(event:React.FormEvent){event.preventDefault();if(!client||!factor)return;setBusy(true);setStatus('')
  try {const result=await client.auth.mfa.challengeAndVerify({factorId:enrollment?.id ?? factor,code:code.trim()});if(result.error)throw result.error;setCode('');setEnrollment(undefined);await load()}
  catch {setStatus('Unable to verify the authenticator or administrative access.')}finally{setBusy(false)}
 }
 async function logout(){setOperator(false);if(client)await client.auth.signOut();setFactor('');setEnrollment(undefined);setOverview(undefined);setPassword('');setCode('');setStatus('')}
 return <main className="admin-shell"><header><p>AFS STUDIO</p><h1>THEARCHIVE Administration</h1><a href="/">Return to game</a></header>
  {!client?<p role="alert">Administration configuration is unavailable.</p>:operator?<PlatformConsole owner={owner} client={client} logout={logout}/>:overview?<><PlayerManagement client={client}/><div className="admin-heading"><h2>Overview</h2><button onClick={()=>void logout()}>Sign out</button></div><p>Counts exclude marked test players and active tester entitlements. Anonymous identities are not a count of individual people.</p><div className="admin-metrics"><article><span>Unique player identities</span><strong>{overview.players}</strong></article><article><span>Playthroughs</span><strong>{overview.playthroughs}</strong></article><article><span>Active identities · last 24 hours</span><strong>{overview.dailyActive}</strong></article><article><span>Active identities · last 7 days</span><strong>{overview.weeklyActive}</strong></article><article><span>Chapter 1 started · playthroughs</span><strong>{overview.chapterStarts}</strong></article><article><span>Chapter 1 completed · playthroughs</span><strong>{overview.chapterCompletions}</strong></article><article><span>Chapter 1 completion rate</span><strong>{overview.completionRate===null?'—':`${(overview.completionRate*100).toFixed(1)}%`}</strong></article><article><span>Chapter 2 interest · identities</span><strong>{overview.chapter2Interest}</strong></article><article><span>Full game interest · identities</span><strong>{overview.fullGameInterest}</strong></article></div></>:factor==='enroll'&&!enrollment?<section><h2>Set up an authenticator</h2><p>Add a TOTP authenticator before accessing administration. Only approved administrators can access records after setup.</p><button disabled={busy} onClick={()=>void enroll()}>Start setup</button><button onClick={()=>void logout()}>Sign out</button></section>:factor?<form onSubmit={event=>void verify(event)}><h2>{enrollment?'Set up an authenticator':'Authenticator verification'}</h2>{enrollment&&<><p>Scan this code in your authenticator app, or enter the setup key there. Keep it private.</p><img src={enrollment.qr} alt="Authenticator setup QR code"/><details><summary>Show setup key</summary><code>{enrollment.secret}</code></details></>}<label>Authenticator code<input inputMode="numeric" autoComplete="one-time-code" value={code} onChange={e=>setCode(e.target.value)} required/></label><button disabled={busy}>Verify</button><button type="button" onClick={()=>void logout()}>Sign out</button></form>:platformV16?<button onClick={()=>void googleLogin(client,true).catch(()=>setStatus('Google login failed.'))}>Continue with Google</button>:<form onSubmit={event=>void signIn(event)}><h2>Administrator sign in</h2><label>Email<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label><button disabled={busy}>Sign in</button></form>}
  {status&&<p role="alert">{status}</p>}
 </main>
}
