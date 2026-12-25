import {useCallback,useEffect,useState,type FormEvent} from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import {PlayerManagement} from './PlayerManagement'
import {FirebaseConsole} from './FirebaseConsole'

type Report={
 role:'admin'|'owner';players:number;runs:number;events:number
 stories:{id:string;status:string;version:string;episodes:number;sales:boolean}[]
 products:{story_id:string;episode:number;currency:string;price_minor:number;enabled:boolean}[]
 payments:{id:string;support_id:string;story_id:string;episode:number;price_minor:number;currency:string;state:string;reference:string}[]
 audit:{created_at:string;action:string;reason:string}[]
}
export function PlatformConsole({client,logout,owner=false}:{client:SupabaseClient;logout:()=>Promise<void>;owner?:boolean}){
 if(import.meta.env.VITE_BACKEND==='firebase')return <FirebaseConsole client={client} logout={logout} owner={owner}/>
 return <LegacyConsole client={client} logout={logout}/>
}
function LegacyConsole({client,logout}:{client:SupabaseClient;logout:()=>Promise<void>}){
 const [report,setReport]=useState<Report>()
 const [status,setStatus]=useState('Verifying operator access…')
 const [busy,setBusy]=useState(false)
 const load=useCallback(async()=>{
  setReport(undefined)
  try{
   const {data,error}=await client.rpc('v16_console')
   if(error||!['owner','admin'].includes(data?.role))throw Error()
   setReport(data)
   setStatus('')
  }catch{setStatus('Unable to verify administrator access. Check your session.')}
 },[client])
 useEffect(()=>{queueMicrotask(()=>void load());window.addEventListener('focus',load);return()=>window.removeEventListener('focus',load)},[load])
 async function act(event:FormEvent<HTMLFormElement>,command:string,target:string){
  event.preventDefault()
  const f=new FormData(event.currentTarget)
  const text=(key:string)=>String(f.get(key)??'').trim()
  const reason=text('reason')
  const change=text('change')
  if(!reason||busy||!confirm('Confirm '+command+' · '+(target||text('user'))+' · '+change+'?'))return
  setBusy(true)
  try{
   const value=command==='publication'?{status:change}:command==='administrator'?{active:change==='enable'}:
     command==='sales'?{enabled:change==='enable'}:{episode:Number(text('episode')),currency:text('currency'),price:Number(text('price')),enabled:change==='enable'}
   const {error}=command==='payment'?await client.rpc('v16_decide',{p_id:target,p_state:change,p_ref:text('reference'),p_reason:reason}):
     await client.rpc('v16_manage',{p_action:command,p_story:target||text('user'),p_value:value,p_reason:reason})
   if(error)throw error
   await load()
  }catch{setStatus('Change not confirmed. Refresh and check the audit history.')}
  finally{setBusy(false)}
 }
 function controls(values:string[]){
  return <><select name="change" aria-label="Action">{values.map(v=><option key={v}>{v}</option>)}</select>
   <input name="reason" required maxLength={500} placeholder="Reason" aria-label="Reason"/>
   <button disabled={busy}>Review change</button></>
 }
 return <>
  <button onClick={()=>void logout()}>Sign out</button>
  <button disabled={busy} onClick={()=>void load()}>Refresh</button>
  <p role="status">{status}</p>
  {report&&<>
   <h2>Overview · {report.role}</h2>
   <p>{report.players} non-test profiles · {report.runs} total playthroughs · {report.events} analytics events</p>
   <PlayerManagement client={client}/>
   <h2>Stories and episode settings</h2>
   {!report.stories?.length&&<p>No stories registered.</p>}
   {report.stories?.map(s=><section key={s.id}>
    <h3>{s.id} · {s.version}</h3><p>{s.status} · {s.episodes} episodes · sales {s.sales?'on':'off'}</p>
    {report.products?.filter(p=>p.story_id===s.id).map(p=><p key={p.episode}>{p.episode||'Bundle'} · {p.price_minor} minor units {p.currency} · {p.enabled?'enabled':'disabled'}</p>)}
    {report.role==='owner'&&<>
     <form onSubmit={e=>void act(e,'publication',s.id)}>Publication {controls(['draft','coming-soon','published','archived'])}</form>
     <form onSubmit={e=>void act(e,'sales',s.id)}>Accept orders {controls(['disable','enable'])}</form>
     <form onSubmit={e=>void act(e,'product',s.id)}>Product
      <input type="number" name="episode" placeholder="Episode (0 for bundle)" min={0} max={s.episodes} required/>
      <input name="price" placeholder="Price in minor units" type="number" min={1} required/>
      <input name="currency" placeholder="Currency" pattern="[A-Z]{3}" required/>{controls(['disable','enable'])}</form>
    </>}
   </section>)}
   <h2>Payment verification</h2>
   {!report.payments?.length&&<p>No payment requests.</p>}
   {report.payments?.map(p=><section key={p.id}>
    <p>{p.id} · {p.support_id} · {p.story_id} · {p.episode||'Bundle'} · {p.price_minor} minor units {p.currency} · {p.state}</p>
    {['approved','pending'].includes(p.state)&&<form onSubmit={e=>void act(e,'payment',p.id)}>
     <label>Independently verified reference<input name="reference" required defaultValue={p.reference??''} readOnly={p.state==='approved'}/></label>
     {controls(p.state==='approved'?['revoked']:['rejected','approved'])}</form>}
   </section>)}
   {report.role==='owner'&&<form onSubmit={e=>void act(e,'administrator','')}><h2>Administrator access</h2>
    <input name="user" placeholder="Verified account UUID" required/>{controls(['disable','enable'])}</form>}
   <h2>Recent audit activity</h2>
   {!report.audit?.length&&<p>No audit entries.</p>}
   {report.audit?.map((a,i)=><p key={i}>{a.created_at} · {a.action} · {a.reason}</p>)}
  </>}
 </>
}
