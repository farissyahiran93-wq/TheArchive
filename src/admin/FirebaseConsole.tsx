import {useCallback,useEffect,useState,type FormEvent,type ReactNode} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'

const sections=['overview','players','stories','payments','entitlements','audit-logs','settings']
const actions:Record<string,string[]>={
 players:['suspend','restore'],stories:['publication','episode','product'],
 payments:['approve','reject'],entitlements:['grant','revoke','verify'],settings:['settings']
}
type Row=Record<string,unknown>&{cursor?:string}
const labels:Record<string,string>={cursor:'Document ID',players:'Registered accounts',logins7days:'Signed in within 7 days',
 lastLogin:'Last sign-in',ordersEnabled:'Manual orders enabled',id:'Player ID',minor:'Approved revenue',price:'Amount',uid:'Firebase UID'}
function display(k:string,value:unknown,row:Row):ReactNode{
 if(value===null)return '—'
 if(typeof value==='boolean')return value?'Yes':'No'
 if((k==='minor'||k==='price')&&typeof value==='number')return String(row.currency)+' '+(value/100).toFixed(2)
 if(k==='login'&&typeof value==='number')return new Date(value*1000).toLocaleString()
 if(Array.isArray(value))return value.join(', ')
 if(typeof value==='object'&&value){
  if('_seconds' in value)return new Date(Number(value._seconds)*1000).toLocaleString()
  return <ul>{Object.entries(value).map(([name,entry])=><li key={name}>{name} · {display(name,entry,value as Row)}</li>)}</ul>
 }
 return String(value)
}
export function FirebaseConsole({client,logout,owner}:{client:SupabaseClient;logout:()=>Promise<void>;owner:boolean}){
 const section=location.pathname.split('/')[2]||'overview'
 const [rows,setRows]=useState<Row[]>([])
 const [player,setPlayer]=useState('')
 const [currency,setCurrency]=useState('')
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 const [action,setAction]=useState(actions[section]?.[0]??'')
 const load=useCallback(async(after?:string,player='',currency='')=>{
  setBusy(true)
  setMessage('')
  try{
   const {data,error}=await client.rpc('dashboard',{section,after,player,currency})
   if(error)throw Error()
   setRows(data)
   if(!data.length)setMessage('No matching records.')
  }catch{setRows([]);setMessage('Unable to load records. Check permissions and search fields.')}
  finally{setBusy(false)}
 },[client,section])
 useEffect(()=>{if(section!=='entitlements')queueMicrotask(()=>void load())},[load,section])
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault()
  if(busy)return
  const values=new FormData(event.currentTarget)
  const field=(k:string)=>String(values.get(k)??'').trim()
  const target=field('target')||field('story')||'main'
  if(!confirm('Confirm '+action+' for '+target+'?'))return
  setBusy(true)
  try{
   const {error}=await client.rpc('manage',{action,target,reason:field('reason'),story:field('story')||'greyhaven',
    episode:Number(field('episode')),reference:field('reference'),price:Number(field('price')),currency:field('currency'),
    value:action==='publication'?field('value'):field('value')==='enabled'})
   if(error)throw Error()
   await load(undefined,section==='entitlements'?target:'')
   setMessage('Change confirmed. Review the audit log for details.')
  }catch{setMessage('Change unconfirmed. Check permissions and audit history.')}
  finally{setBusy(false)}
 }
 return <>
  <nav className="firebase-nav">{sections.map(name=><a key={name} aria-current={section===name?'page':undefined} href={name==='overview'?'/admin':'/admin/'+name}>{name.replace('-',' ')}</a>)}</nav>
  <button onClick={()=>void client.auth.getSession().then(({data})=>{
   if(data.session){sessionStorage.setItem('player-view',data.session.user.id);location.assign('/home')}
  })}>Player view</button>
  <button onClick={()=>void logout()}>Sign out</button>
  <h2>{owner?'Owner':'Administrator'} · {section.replace('-',' ')}</h2>
  {['players','entitlements'].includes(section)&&<label>Player ID<input value={player} onChange={e=>setPlayer(e.target.value.trim())}/></label>}
  {section==='payments'&&<label>Revenue by currency (leave blank for orders)<input maxLength={3} value={currency} onChange={e=>setCurrency(e.target.value.toUpperCase())}/></label>}
  <button disabled={busy} onClick={()=>void load(undefined,player,currency)}>Search or refresh</button>
  <p role="status">{busy?'Checking records…':message}</p>
  <div className="admin-metrics">{rows.map((row,i)=><article key={row.cursor??i} style={{overflowWrap:'anywhere'}}>
   {Object.entries(row).map(([k,v])=><div key={k}><b>{labels[k]??k}</b> {display(k,v,row)}</div>)}
  </article>)}</div>
  {rows.length===20&&<button disabled={busy} onClick={()=>void load(rows.at(-1)?.cursor,player,currency)}>Next page</button>}
  {actions[section]&&(owner||['payments','entitlements'].includes(section))&&<form onSubmit={e=>void submit(e)}>
   <h3>Review change</h3>
   <select aria-label="Action" value={action} onChange={e=>setAction(e.target.value)}>{actions[section].map(a=><option key={a}>{a}</option>)}</select>
   {['players','entitlements','payments'].includes(section)&&<label>{section==='payments'?'Order document ID':'Player ID'}<input required name="target"/></label>}
   {['stories','entitlements'].includes(section)&&<label>Story ID<input name="story" required defaultValue="greyhaven"/></label>}
   {['episode','grant','revoke','verify','product'].includes(action)&&<label>Episode {action==='product'?'(0 for bundle)':''}<input type="number" required name="episode" min={action==='product'?0:1}/></label>}
   {action==='product'&&<><label>Currency<input name="currency" required pattern="[A-Z]{3}"/></label><label>Price in minor units<input required name="price" type="number" min="1"/></label></>}
   {action==='approve'&&<label>Unique payment reference<input name="reference" required pattern={'[a-zA-Z0-9_\\-]+'}/></label>}
   {['stories','settings'].includes(section)&&<label>{section==='settings'?'Manual orders':'State'}<select name="value">{(action==='publication'?['archived','published']:['disabled','enabled']).map(n=><option key={n}>{n}</option>)}</select></label>}
   <label>{action==='verify'?'Independent completion evidence':'Reason'}<input name="reason" required minLength={5} maxLength={300}/></label>
   <button disabled={busy}>Review change</button>
  </form>}
 </>
}
