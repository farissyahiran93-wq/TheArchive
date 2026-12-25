import {Fragment,useCallback,useEffect,useState,type FormEvent,type ReactNode} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'

// Staff console for the Firebase backend. Every action is authorized again by the API (role, MFA, audit log).
const sections=[['overview','Overview'],['payments','Payments'],['players','Players'],['stories','Stories'],['audit-logs','Audit log'],['settings','Settings']] as const
type Section=typeof sections[number][0]|'entitlements'
type Order={id:string;state:string;story?:string;episode?:number;episodes?:number[];price?:number;currency?:string;player?:string;name?:string|null
 created?:string|null;reviewed?:string|null;reference?:string|null;note?:string;claimed?:string|null}
type Review={id:string;state:string;reason?:string;reviewed?:string|null;reference?:string|null;player?:string|null;name?:string|null
 story?:string|null;episode?:number|null;price?:number|null;currency?:string|null}
type Overview={players:number;logins7days:number;newPlayers7days?:number;awaitingReview?:number;awaitingPayment?:number;approvedMonth?:number
 revenueMonth?:Record<string,number>;recent?:{player?:string;story?:string;episode?:number;price?:number;currency?:string;reference?:string|null;reviewed?:string|null}[]}
type Player={id:string;name:string|null;status?:string;avatar?:string|null;created?:string|null;lastLogin?:string|null}
type Profile=Player&{entitlements:{story:string;episode:number;active:boolean;order:string|null}[];orders:Order[]
 progress:{story:string;episode:number|null;scene:number|null;saved:string|null}[]}
type Payment={method:string;bank:string;accountName:string;account:string;note:string}
type Story={cursor?:string;status?:string;version?:string;episodes?:number;free?:number;sales?:boolean;released?:Record<string,boolean>
 products?:Record<string,{enabled:boolean;price:number;currency:string}>}
type Log={cursor?:string;action:string;target?:string;story?:string;episode?:number|null;reason?:string;actor?:string;created?:string|null;value?:unknown}
type Call=<T>(op:string,params?:Record<string,unknown>)=>Promise<T>
type Notify=(text:string,tone?:'ok'|'error')=>void

// Operator's time zone for "this month" (e.g. -480 for Malaysia), read once rather than during render.
const offset=new Date().getTimezoneOffset()
const money=(minor?:number|null,currency?:string|null)=>minor==null||!currency?'—':currency+' '+(minor/100).toFixed(2)
const item=(episode?:number|null)=>episode?'Episode '+episode:'All paid episodes'
const titles:Record<string,string>={greyhaven:'Greyhaven',apartment307:'Apartment 307'}
const title=(story?:string|null)=>story?titles[story]??story:'—'
const date=(iso?:string|null)=>iso?new Date(iso).toLocaleString():'—'
function ago(iso?:string|null){
 if(!iso)return '—'
 const s=Math.round((Date.now()-new Date(iso).getTime())/1000)
 if(s<60)return 'just now'
 const units:[number,string][]=[[86400*30,'month'],[86400,'day'],[3600,'hour'],[60,'min']]
 for(const [size,name] of units)if(s>=size){const n=Math.floor(s/size);return n+' '+name+(n>1&&name!=='min'?'s':'')+' ago'}
 return '—'
}
const when=(iso?:string|null)=><time dateTime={iso??undefined} title={date(iso)}>{ago(iso)}</time>
function failure(error:unknown){
 const code=(error as {code?:string})?.code
 if(code==='40001')return 'That reference was already used, or the record changed. Refresh and check again.'
 if(code==='403')return 'Not allowed. Staff cannot review their own orders, and some actions are owner-only.'
 if(code==='401')return 'Your session expired. Sign in again.'
 return 'The change was not saved. Check the fields and try again.'
}
const sectionOf=(path:string):Section=>{
 const name=path.split('/')[2]||'overview'
 return name==='entitlements'||sections.some(([n])=>n===name)?name as Section:'overview'
}

export function FirebaseConsole({client,logout,owner}:{client:SupabaseClient;logout:()=>Promise<void>;owner:boolean}){
 const [section,setSection]=useState<Section>(()=>sectionOf(location.pathname))
 const [notice,setNotice]=useState<{text:string;tone:'ok'|'error'}>()
 const [badge,setBadge]=useState(0)
 const [focus,setFocus]=useState('')
 const call=useCallback(async<T,>(op:string,params:Record<string,unknown>={})=>{
  const {data,error}=await client.rpc(op,params)
  if(error)throw Object.assign(Error(op),{code:(error as {code?:string}).code})
  return data as T
 },[client]) as Call
 const notify:Notify=useCallback((text,tone='ok')=>setNotice({text,tone}),[])
 const go=(name:Section,player='')=>{
  setFocus(player)
  setSection(name)
  setNotice(undefined)
  history.pushState(null,'',name==='overview'?'/admin':'/admin/'+name)
 }
 useEffect(()=>{
  const back=()=>setSection(sectionOf(location.pathname))
  addEventListener('popstate',back)
  return ()=>removeEventListener('popstate',back)
 },[])
 const refreshBadge=useCallback(()=>{
  call<Overview[]>('dashboard',{section:'overview',offset}).then(([o])=>setBadge(o?.awaitingReview??0)).catch(()=>{})
 },[call])
 useEffect(()=>{refreshBadge()},[refreshBadge])
 const shared={call,notify,owner,refreshBadge,go}
 return <div className="adm">
  <aside className="adm-side">
   <p className="adm-role">{owner?'Owner':'Administrator'}</p>
   <nav aria-label="Administration">{sections.map(([name,label])=><a key={name} href={name==='overview'?'/admin':'/admin/'+name}
    aria-current={section===name||(name==='players'&&section==='entitlements')?'page':undefined}
    onClick={e=>{e.preventDefault();go(name)}}>{label}{name==='payments'&&badge>0&&<span className="adm-badge" aria-label={badge+' to review'}>{badge}</span>}</a>)}</nav>
   <div className="adm-side-foot">
    <button className="adm-ghost" onClick={()=>void client.auth.getSession().then(({data})=>{
     if(data.session){sessionStorage.setItem('player-view',data.session.user.id);location.assign('/home')}
    })}>Player view</button>
    <button className="adm-ghost" onClick={()=>void logout()}>Sign out</button>
   </div>
  </aside>
  <section className="adm-main" aria-live="polite">
   {notice&&<div className={'adm-notice adm-'+notice.tone} role={notice.tone==='error'?'alert':'status'}>{notice.text}
    <button className="adm-x" aria-label="Dismiss" onClick={()=>setNotice(undefined)}>×</button></div>}
   {section==='overview'&&<OverviewView {...shared}/>}
   {section==='payments'&&<PaymentsView {...shared}/>}
   {(section==='players'||section==='entitlements')&&<PlayersView key={focus} {...shared} initial={focus}/>}
   {section==='stories'&&<StoriesView {...shared}/>}
   {section==='audit-logs'&&<AuditView {...shared}/>}
   {section==='settings'&&<SettingsView {...shared}/>}
  </section>
 </div>
}
type Shared={call:Call;notify:Notify;owner:boolean;refreshBadge:()=>void;go:(name:Section,player?:string)=>void}

function useRows<T>(call:Call,section:string,params:Record<string,unknown>={}){
 const [rows,setRows]=useState<T[]>()
 const [error,setError]=useState(false)
 const key=JSON.stringify(params)
 const load=useCallback(async()=>{
  setError(false)
  try{setRows(await call<T[]>('dashboard',{section,...JSON.parse(key)}))}
  catch{setError(true);setRows([])}
 },[call,section,key])
 useEffect(()=>{queueMicrotask(()=>void load())},[load])
 return {rows,error,load}
}
const Loading=({rows,error,empty}:{rows?:unknown[];error:boolean;empty:string})=>
 error?<p className="adm-empty">Unable to load. Check your access and connection, then refresh.</p>:
 !rows?<p className="adm-empty">Loading…</p>:!rows.length?<p className="adm-empty">{empty}</p>:null
function Head({title,children,sub}:{title:string;children?:ReactNode;sub?:ReactNode}){
 return <header className="adm-head"><div><h2>{title}</h2>{sub&&<p>{sub}</p>}</div><div className="adm-head-actions">{children}</div></header>
}

// ---------- Overview ----------
function OverviewView({call,go}:Shared){
 const {rows,error,load}=useRows<Overview>(call,'overview',{offset})
 const o=rows?.[0]
 const revenue=Object.entries(o?.revenueMonth??{})
 return <>
  <Head title="Overview" sub="Players and payments at a glance."><button onClick={()=>void load()}>Refresh</button></Head>
  <Loading rows={rows} error={error} empty="No data yet."/>
  {o&&<>
   <div className="adm-cards">
    <button className="adm-card adm-card-alert" data-zero={!o.awaitingReview} onClick={()=>go('payments')}>
     <span>Payments to review</span><strong>{o.awaitingReview??0}</strong><small>Player reported a transfer</small></button>
    <div className="adm-card"><span>Waiting for payment</span><strong>{o.awaitingPayment??0}</strong><small>Order made, no report yet</small></div>
    <div className="adm-card"><span>Revenue this month</span><strong>{revenue.length?revenue.map(([c,n])=><span key={c}>{money(n,c)}</span>):money(0,'MYR')}</strong>
     <small>{o.approvedMonth??0} approved payment{o.approvedMonth===1?'':'s'}</small></div>
    <div className="adm-card"><span>Players</span><strong>{o.players}</strong><small>{o.newPlayers7days??0} new this week</small></div>
    <div className="adm-card"><span>Active players</span><strong>{o.logins7days}</strong><small>Signed in within 7 days</small></div>
   </div>
   <h3 className="adm-sub">Recent approved payments</h3>
   {o.recent?.length?<table className="adm-table"><thead><tr><th>Player</th><th>Item</th><th>Amount</th><th>Reference</th><th>Approved</th></tr></thead>
    <tbody>{o.recent.map((r,i)=><tr key={i}><td><button className="adm-link" onClick={()=>go('players',r.player)}>{r.player}</button></td><td>{title(r.story)} · {item(r.episode)}</td>
     <td>{money(r.price,r.currency)}</td><td><code>{r.reference??'—'}</code></td><td>{when(r.reviewed)}</td></tr>)}</tbody></table>:
    <p className="adm-empty">No payments approved this month.</p>}
  </>}
 </>
}

// ---------- Payments ----------
function PaymentsView(shared:Shared){
 const [tab,setTab]=useState<'queue'|'history'>('queue')
 return <>
  <Head title="Payments" sub="Check each transfer in your bank or e-wallet before approving. Approving unlocks the episodes at once.">
   <div className="adm-tabs" role="tablist">{(['queue','history'] as const).map(t=><button key={t} role="tab" aria-selected={tab===t} onClick={()=>setTab(t)}>{t==='queue'?'To review':'History'}</button>)}</div>
  </Head>
  {tab==='queue'?<Queue {...shared}/>:<History {...shared}/>}
 </>
}
function Queue({call,notify,refreshBadge,go}:Shared){
 const {rows,error,load}=useRows<Order>(call,'queue')
 const [all,setAll]=useState(false)
 const shown=(rows??[]).filter(o=>all||o.reference)
 const unreported=(rows??[]).length-(rows??[]).filter(o=>o.reference).length
 const done=async()=>{await load();refreshBadge()}
 return <>
  <div className="adm-toolbar">
   <label className="adm-check"><input type="checkbox" checked={all} onChange={e=>setAll(e.target.checked)}/> Include orders without a payment report ({unreported})</label>
   <button onClick={()=>void done()}>Refresh</button>
  </div>
  <Loading rows={rows} error={error} empty="No pending orders."/>
  {rows&&!!rows.length&&!shown.length&&<p className="adm-empty">No reported payments to review. {unreported} order{unreported===1?' is':'s are'} waiting for the player to pay.</p>}
  <div className="adm-queue">{shown.map(o=><OrderCard key={o.id} order={o} call={call} notify={notify} go={go} done={done}/>)}</div>
 </>
}
function OrderCard({order:o,call,notify,go,done}:{order:Order;call:Call;notify:Notify;go:Shared['go'];done:()=>Promise<void>}){
 const [mode,setMode]=useState<'approve'|'reject'>()
 const [reference,setReference]=useState((o.reference??'').toUpperCase())
 const [reason,setReason]=useState('')
 const [busy,setBusy]=useState(false)
 const validRef=/^[A-Za-z0-9_-]{1,128}$/.test(reference.replace(/\s+/g,''))
 function open(next:'approve'|'reject'){setMode(next);setReason(next==='approve'?'Transfer found in bank statement':'Transfer not found')}
 async function submit(e:FormEvent){
  e.preventDefault()
  if(busy||!mode)return
  setBusy(true)
  try{
   await call('manage',{action:mode,target:o.id,reason:reason.trim(),...mode==='approve'&&{reference:reference.replace(/\s+/g,'').toUpperCase()}})
   notify(mode==='approve'?(o.name??o.player)+' · '+item(o.episode)+' unlocked.':'Order rejected. The player can submit again.')
   await done()
  }catch(error){notify(failure(error),'error')}
  finally{setBusy(false)}
 }
 return <article className="adm-order" data-reported={!!o.reference}>
  <div className="adm-order-top">
   <div><button className="adm-link adm-strong" onClick={()=>go('players',o.player)}>{o.name||'Unnamed player'}</button> <code>{o.player}</code></div>
   <strong className="adm-amount">{money(o.price,o.currency)}</strong>
  </div>
  <p className="adm-order-item">{title(o.story)} · {item(o.episode)} · ordered {when(o.created)}</p>
  {o.reference?<div className="adm-claim"><span>Reported reference</span><code>{o.reference}</code>
   {o.note&&<q>{o.note}</q>}<small>reported {when(o.claimed)}</small></div>:
   <p className="adm-muted">No payment reported yet.</p>}
  {!mode?<div className="adm-actions">
   <button className="adm-primary" onClick={()=>open('approve')}>Approve</button>
   <button className="adm-danger" onClick={()=>open('reject')}>Reject</button>
  </div>:<form className="adm-review" onSubmit={e=>void submit(e)}>
   {mode==='approve'&&<label>Payment reference (must be unique)<input value={reference} onChange={e=>setReference(e.target.value)} required
    aria-invalid={!validRef} placeholder="Bank or e-wallet transaction ID"/></label>}
   <label>{mode==='approve'?'Note for the audit log':'Reason (kept in the audit log)'}<input value={reason} onChange={e=>setReason(e.target.value)} required minLength={5} maxLength={300}/></label>
   <div className="adm-actions">
    <button className={mode==='approve'?'adm-primary':'adm-danger'} disabled={busy||reason.trim().length<5||(mode==='approve'&&!validRef)}>
     {busy?'Saving…':mode==='approve'?'Confirm and unlock '+item(o.episode).toLowerCase():'Confirm rejection'}</button>
    <button type="button" className="adm-ghost" disabled={busy} onClick={()=>setMode(undefined)}>Cancel</button>
   </div>
  </form>}
 </article>
}
function History({call,go}:Shared){
 const {rows,error,load}=useRows<Review>(call,'payment-history')
 return <>
  <div className="adm-toolbar"><span className="adm-muted">Latest 40 reviews</span><button onClick={()=>void load()}>Refresh</button></div>
  <Loading rows={rows} error={error} empty="No payments reviewed yet."/>
  {!!rows?.length&&<table className="adm-table"><thead><tr><th>Result</th><th>Player</th><th>Item</th><th>Amount</th><th>Reference</th><th>Reason</th><th>Reviewed</th></tr></thead>
   <tbody>{rows.map(r=><tr key={r.id}><td><span className={'adm-pill adm-'+r.state}>{r.state}</span></td>
    <td>{r.player?<button className="adm-link" onClick={()=>go('players',r.player??'')}>{r.name||r.player}</button>:'—'}</td><td>{title(r.story)} · {item(r.episode)}</td>
    <td>{money(r.price,r.currency)}</td><td><code>{r.reference??'—'}</code></td><td>{r.reason}</td><td>{when(r.reviewed)}</td></tr>)}</tbody></table>}
 </>
}

// ---------- Players ----------
function PlayersView({call,notify,owner,initial,go}:Shared&{initial:string}){
 const [query,setQuery]=useState(initial)
 const [search,setSearch]=useState(initial)
 const [selected,setSelected]=useState(initial)
 const {rows,error}=useRows<Player>(call,'player-search',{query:search})
 return <>
  <Head title="Players" sub="Search by Player ID (TA-…) or by the start of a player name. Names are case-sensitive."/>
  <form className="adm-search" onSubmit={e=>{e.preventDefault();setSearch(query.trim());setSelected('')}}>
   <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="TA-1234ABCD or name" aria-label="Search players" maxLength={40}/>
   <button className="adm-primary">Search</button>
   {search&&<button type="button" className="adm-ghost" onClick={()=>{setQuery('');setSearch('');setSelected('')}}>Clear</button>}
  </form>
  <div className="adm-split" data-open={!!selected}>
   <div>
    {!search&&<h3 className="adm-sub">Newest players</h3>}
    <Loading rows={rows} error={error} empty="No players found."/>
    {!!rows?.length&&<table className="adm-table adm-rows"><thead><tr><th>Player</th><th>Status</th><th>Joined</th><th>Last active</th></tr></thead>
     <tbody>{rows.map(p=><tr key={p.id} aria-selected={selected===p.id} onClick={()=>setSelected(p.id)}>
      <td><span className="adm-who">{p.avatar?<img src={p.avatar} alt="" referrerPolicy="no-referrer"/>:<i>{(p.name??'?').slice(0,1).toUpperCase()}</i>}
       <span><b>{p.name||'Unnamed'}</b><code>{p.id}</code></span></span></td>
      <td><span className={'adm-pill adm-'+p.status}>{p.status}</span></td><td>{when(p.created)}</td><td>{when(p.lastLogin)}</td></tr>)}</tbody></table>}
   </div>
   {selected&&<PlayerProfile key={selected} id={selected} call={call} notify={notify} owner={owner} close={()=>setSelected('')} go={go}/>}
  </div>
 </>
}
function PlayerProfile({id,call,notify,owner,close}:{id:string;call:Call;notify:Notify;owner:boolean;close:()=>void;go:Shared['go']}){
 const {rows,error,load}=useRows<Profile>(call,'player-profile',{player:id})
 const {rows:stories}=useRows<Story>(call,'stories')
 const [pending,setPending]=useState<{action:string;episode?:number;story?:string}>()
 const [reason,setReason]=useState('')
 const [busy,setBusy]=useState(false)
 const p=rows?.[0]
 const owns=(story:string,n:number)=>p?.entitlements.some(e=>e.story===story&&e.episode===n&&e.active)
 const shown=(stories??[]).filter(s=>s.cursor&&Number.isSafeInteger(s.episodes))
 const labels:Record<string,string>={grant:'Give access to',revoke:'Remove access to',verify:'Mark completed:',suspend:'Suspend account',restore:'Restore account'}
 function ask(action:string,episode?:number,story?:string){setPending({action,episode,story});setReason(action==='grant'?'Manual access granted':action==='revoke'?'Access removed':action==='verify'?'Completion verified':'')}
 async function submit(e:FormEvent){
  e.preventDefault()
  if(!pending||busy)return
  setBusy(true)
  try{
   await call('manage',{action:pending.action,target:id,reason:reason.trim(),story:pending.story??'greyhaven',episode:pending.episode})
   notify('Saved: '+labels[pending.action]+(pending.episode?' '+title(pending.story)+' episode '+pending.episode:'')+' for '+(p?.name??id)+'.')
   setPending(undefined)
   await load()
  }catch(error){notify(failure(error),'error')}
  finally{setBusy(false)}
 }
 return <aside className="adm-profile" aria-label="Player profile">
  <button className="adm-x" aria-label="Close profile" onClick={close}>×</button>
  <Loading rows={rows} error={error} empty="Player not found."/>
  {p&&<>
   <div className="adm-profile-head">{p.avatar?<img src={p.avatar} alt="" referrerPolicy="no-referrer"/>:<i>{(p.name??'?').slice(0,1).toUpperCase()}</i>}
    <div><h3>{p.name||'Unnamed player'}</h3><code>{p.id}</code> <span className={'adm-pill adm-'+p.status}>{p.status}</span></div></div>
   <dl className="adm-facts"><dt>Joined</dt><dd>{date(p.created)}</dd><dt>Last active</dt><dd>{date(p.lastLogin)}</dd>
    {p.progress.map(x=><Fragment key={x.story}><dt>{title(x.story)}</dt><dd>{'Episode '+(x.episode??'—')+' · Scene '+(x.scene??'—')}{x.saved&&<small> · saved {ago(x.saved)}</small>}</dd></Fragment>)}
    {!p.progress.length&&<><dt>Progress</dt><dd>Not started</dd></>}</dl>
   {shown.map(st=>{const sid=st.cursor!,free=st.free??0
    return <Fragment key={sid}><h4>{title(sid)} episodes</h4>
     <ul className="adm-episodes">{Array.from({length:st.episodes!},(_,i)=>i+1).map(n=>n<=free?<li key={n}><span>Episode {n}</span><b>Free</b></li>:
      <li key={n}><span>Episode {n}</span>{owns(sid,n)?<b className="adm-yes">Unlocked</b>:<b className="adm-no">Locked</b>}
       <span className="adm-mini">{owns(sid,n)?<button onClick={()=>ask('revoke',n,sid)}>Remove</button>:<button onClick={()=>ask('grant',n,sid)}>Give access</button>}
        {sid==='greyhaven'&&<button onClick={()=>ask('verify',n-1,sid)} title={'Lets the player continue past episode '+(n-1)}>Verify ep. {n-1}</button>}</span></li>)}</ul></Fragment>})}
   {pending&&<form className="adm-review" onSubmit={e=>void submit(e)}>
    <p><b>{labels[pending.action]}{pending.episode?' '+title(pending.story)+' episode '+pending.episode:''}</b></p>
    <label>{pending.action==='verify'?'Completion evidence':'Reason (kept in the audit log)'}<input value={reason} onChange={e=>setReason(e.target.value)} required minLength={5} maxLength={300} autoFocus/></label>
    <div className="adm-actions"><button className={['revoke','suspend'].includes(pending.action)?'adm-danger':'adm-primary'} disabled={busy||reason.trim().length<5}>{busy?'Saving…':'Confirm'}</button>
     <button type="button" className="adm-ghost" onClick={()=>setPending(undefined)}>Cancel</button></div>
   </form>}
   <h4>Purchases</h4>
   {p.orders.length?<ul className="adm-history">{p.orders.map(o=><li key={o.id}><span className={'adm-pill adm-'+o.state}>{o.state==='pending'&&o.reference?'reported':o.state}</span>
    <span>{title(o.story)} · {item(o.episode)} · {money(o.price,o.currency)}</span>{o.reference&&<code>{o.reference}</code>}<small>{ago(o.created)}</small></li>)}</ul>:<p className="adm-muted">No purchases.</p>}
   {owner&&<div className="adm-actions adm-account">{p.status==='suspended'?<button className="adm-primary" onClick={()=>ask('restore')}>Restore account</button>:
    <button className="adm-danger" onClick={()=>ask('suspend')}>Suspend account</button>}</div>}
  </>}
 </aside>
}

// ---------- Stories ----------
function StoriesView({call,notify,owner}:Shared){
 const {rows,error,load}=useRows<Story>(call,'stories')
 const [form,setForm]=useState<{story:string;action:'publication'|'episode'|'product'}>()
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault()
  if(!form)return
  const v=new FormData(e.currentTarget),f=(k:string)=>String(v.get(k)??'').trim()
  try{
   await call('manage',{action:form.action,target:form.story,story:form.story,reason:f('reason'),episode:Number(f('episode')),
    price:Math.round(Number(f('price'))*100),currency:f('currency').toUpperCase(),value:form.action==='publication'?f('value'):f('value')==='enabled'})
   notify('Story updated.');setForm(undefined);await load()
  }catch(error){notify(failure(error),'error')}
 }
 return <>
  <Head title="Stories" sub={owner?'Publication, episode release and prices.':'Only the owner can change stories.'}><button onClick={()=>void load()}>Refresh</button></Head>
  <Loading rows={rows} error={error} empty="No stories."/>
  <div className="adm-stories">{rows?.map(s=><article key={s.cursor} className="adm-story">
   <header><h3>{s.cursor}</h3><span className={'adm-pill adm-'+s.status}>{s.status}</span></header>
   <dl className="adm-facts"><dt>Version</dt><dd>{s.version??'—'}</dd><dt>Episodes</dt><dd>{s.episodes??'—'} ({s.free??0} free)</dd>
    <dt>Released</dt><dd>{Object.entries(s.released??{}).filter(([,on])=>on).map(([n])=>n).join(', ')||'—'}</dd>
    <dt>Sales</dt><dd>{s.sales?'On':'Off'}</dd></dl>
   {!!Object.keys(s.products??{}).length&&<table className="adm-table"><thead><tr><th>Product</th><th>Price</th><th>On sale</th></tr></thead>
    <tbody>{Object.entries(s.products??{}).map(([n,pr])=><tr key={n}><td>{item(Number(n))}</td><td>{money(pr.price,pr.currency)}</td><td>{pr.enabled?'Yes':'No'}</td></tr>)}</tbody></table>}
   {owner&&<div className="adm-actions">{(['publication','episode','product'] as const).map(a=><button key={a} className="adm-ghost" onClick={()=>setForm({story:s.cursor??'',action:a})}>
    {a==='publication'?'Publish / archive':a==='episode'?'Release episode':'Set price'}</button>)}</div>}
   {form&&form.story===s.cursor&&<form className="adm-review" onSubmit={e=>void submit(e)}>
    {form.action!=='publication'&&<label>Episode {form.action==='product'&&'(0 = all paid episodes)'}<input name="episode" type="number" required min={form.action==='product'?0:1} max={s.episodes}/></label>}
    {form.action==='product'&&<><label>Currency<input name="currency" required pattern="[A-Za-z]{3}" defaultValue="MYR"/></label>
     <label>Price<input name="price" type="number" required min="0.01" step="0.01" placeholder="5.00"/></label></>}
    <label>{form.action==='publication'?'State':form.action==='episode'?'Released':'On sale'}<select name="value">
     {(form.action==='publication'?['published','archived']:['enabled','disabled']).map(n=><option key={n}>{n}</option>)}</select></label>
    <label>Reason<input name="reason" required minLength={5} maxLength={300}/></label>
    <div className="adm-actions"><button className="adm-primary">Save</button><button type="button" className="adm-ghost" onClick={()=>setForm(undefined)}>Cancel</button></div>
   </form>}
  </article>)}</div>
 </>
}

// ---------- Audit log ----------
function AuditView({call}:Shared){
 const {rows,error,load}=useRows<Log>(call,'audit-logs')
 return <>
  <Head title="Audit log" sub="Latest 50 staff actions."><button onClick={()=>void load()}>Refresh</button></Head>
  <Loading rows={rows} error={error} empty="No staff actions yet."/>
  {!!rows?.length&&<table className="adm-table"><thead><tr><th>When</th><th>Action</th><th>Target</th><th>Reason</th><th>Staff</th></tr></thead>
   <tbody>{rows.map(l=><tr key={l.cursor}><td>{when(l.created)}</td><td><span className="adm-pill">{l.action}</span></td>
    <td><code>{l.target}</code>{l.episode?' · ep. '+l.episode:''}</td><td>{l.reason}</td><td><code title={l.actor}>{l.actor?.slice(0,8)}</code></td></tr>)}</tbody></table>}
 </>
}

// ---------- Settings ----------
const emptyPayment:Payment={method:'',bank:'',accountName:'',account:'',note:''}
function SettingsView({call,notify,owner}:Shared){
 const {rows,error,load}=useRows<{cursor?:string;ordersEnabled?:boolean;payment?:Payment}>(call,'settings')
 const main=rows?.find(r=>r.cursor==='main')
 const [draft,setDraft]=useState<Payment>()
 const [busy,setBusy]=useState(false)
 const payment=draft??{...emptyPayment,...main?.payment}
 const set=(k:keyof Payment)=>(e:{target:{value:string}})=>setDraft({...payment,[k]:e.target.value})
 async function save(action:'settings'|'payment',value:unknown,reason:string){
  setBusy(true)
  try{await call('manage',{action,target:'main',reason,value});notify(action==='payment'?'Payment details saved. Players see them on locked episodes.':'Orders '+(value?'enabled':'disabled')+'.');setDraft(undefined);await load()}
  catch(error){notify(failure(error),'error')}
  finally{setBusy(false)}
 }
 const ready=!!(payment.method.trim()&&payment.account.trim()&&payment.accountName.trim())
 return <>
  <Head title="Settings" sub={owner?'How players pay for episodes.':'Only the owner can change settings.'}/>
  <Loading rows={rows} error={error} empty="Settings have not been created yet. Save them below."/>
  {rows&&<>
   <section className="adm-panel">
    <div><h3>Accept orders</h3><p className="adm-muted">When on, locked episodes show prices, your payment details and the “I've paid” form.</p></div>
    <button className={main?.ordersEnabled?'adm-switch on':'adm-switch'} role="switch" aria-checked={!!main?.ordersEnabled} disabled={!owner||busy||(!main?.ordersEnabled&&!main?.payment)}
     onClick={()=>void save('settings',!main?.ordersEnabled,main?.ordersEnabled?'Orders paused by owner':'Orders opened by owner')}><span/>{main?.ordersEnabled?'On':'Off'}</button>
    {!main?.payment&&<p className="adm-muted">Save payment details first.</p>}
   </section>
   <form className="adm-panel adm-payment" onSubmit={e=>{e.preventDefault();if(ready)void save('payment',payment,'Payment details updated')}}>
    <div><h3>Payment details</h3><p className="adm-muted">Shown to players with their Player ID as the transfer note.</p></div>
    <fieldset disabled={!owner||busy}>
     <label>Method<input value={payment.method} onChange={set('method')} maxLength={80} required placeholder="DuitNow / bank transfer"/></label>
     <label>Bank (optional)<input value={payment.bank} onChange={set('bank')} maxLength={80} placeholder="Maybank"/></label>
     <label>Account name<input value={payment.accountName} onChange={set('accountName')} maxLength={80} required/></label>
     <label>Account number or DuitNow ID<input value={payment.account} onChange={set('account')} maxLength={60} required/></label>
     <label className="adm-wide">Note for players (optional)<textarea value={payment.note} onChange={set('note')} maxLength={300} rows={3} placeholder="Put your Player ID in the transfer note. Approval usually takes a few hours."/></label>
    </fieldset>
    {owner&&<div className="adm-actions"><button className="adm-primary" disabled={busy||!ready||!draft}>Save payment details</button>
     {draft&&<button type="button" className="adm-ghost" onClick={()=>setDraft(undefined)}>Discard changes</button>}</div>}
   </form>
  </>}
 </>
}
