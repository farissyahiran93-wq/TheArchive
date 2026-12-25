import {googleClient,googleLogin,platformV16} from './platform/google'
import {firebaseMode} from './platform/firebase'
import { useEffect, useRef, useState } from 'react'
import { bindAccount } from './backend/accountScope'
import { loadRuntime, localSummary, syncBeforeLogout } from './platform/runtime'
import { episodeOf, episodeTitles } from './platform/episode'
import {additional} from './platform/integrations'
import { Library } from './platform/Library'
import { ArchiveHome } from './platform/ArchiveHome'
import './account.css'

type Game = Awaited<ReturnType<typeof loadRuntime>>
function Investigation({game,chapters,start}:{game:Game;chapters:number[];start:boolean}) {
  const host=useRef<HTMLDivElement>(null)
  const initial=useRef(chapters)
  useEffect(()=>game.mount(host.current!,initial.current,start),[game,start])
  return <><style>{game.css}</style><div ref={host}/></>
}
function configure() {
  try { return googleClient() } catch { return undefined }
}
const client = configure()
const verificationFailed = 'Unable to verify account. Check your connection and retry.'
const profileUnavailable = 'Google sign-in succeeded, but the player profile service is unavailable. Contact support.'
type Extra = Awaited<ReturnType<typeof additional.open>>
function OtherStory({game}:{game:Extra}){
 const host=useRef<HTMLDivElement>(null)
 useEffect(()=>game.mount(host.current!),[game])
 return <div ref={host}/>
}
type Profile = {
  staffView?:boolean
  orders?:PlayerOrder[]
  payment?:PaymentDetails|null
  access?:Record<string,number[]>
  positions?:Record<string,{episode:number;scene:number}>
  products?:{story_id:string;episode:number;price_minor:number;currency:string}[]
  name: string | null
  id: string
  chapters: number[]
  catalog?:{id:string;status:string;sort_order:number}[]
  registered?:string
  active?:string
  progress?: { scene: number; chapter: number; saved?: string }
}

export default function Account() {
  const [playing,setPlaying] = useState<{game:Game;start:boolean}>()
  const running = useRef<Game | undefined>(undefined)
  const accountId = useRef('')
  const [selected,select] = useState(0)
  const [localPosition,setPosition] = useState<string>()
  const [extra,setExtra]=useState<Extra>()
  const [extraUnlock,setExtraUnlock]=useState<{story:string;title:string;episode:number}>()
  const [profile,setProfile] = useState<Profile>()
  const [ready,setReady] = useState(false)
  const [editing,setEditing] = useState(false)
  const [notice,setNotice] = useState('')
  const [avatar,setAvatar] = useState('')
  const [suggestion,setSuggestion] = useState('')
  const [restore,setRestore] = useState(false)
  const [busy,setBusy] = useState(false)

  useEffect(() => {
    if (!client) return
    const api = client
    let active = true
    let owner = ''
    let sequence = 0
    let previousProfile = false
    let previous = ''
    async function refresh() {
      const request = ++sequence
      let failureNotice = verificationFailed
      let denied = false
      try {
        const {data} = await api.auth.getSession()
        if (!data.session) {
          if (owner) { location.reload(); return }
          if (active) {
            setReady(true)
            if (/[?#&]error(?:_code|_description)?=/.test(location.href)) setNotice('Google sign-in cancelled. Please try again.')
          }
          return
        }
        const {data:{user}} = await api.auth.getUser()
        if (!user || user.is_anonymous || user.app_metadata.provider !== 'google') {denied = true; throw Error()}
        if (user.id !== data.session.user.id || (owner && user.id !== owner)) {
          location.reload()
          return
        }
        const {data:record,error} = await api.rpc(platformV16?'v16_account':'v15_profile')
        const current = await api.auth.getSession()
        if (current.data.session?.user.id !== user.id) {
          location.reload()
          return
        }
        if (!active || request !== sequence) return
        // PostgREST could not resolve the profile RPC. Auth has already verified this Google user.
        if (error?.code === 'PGRST202') failureNotice = profileUnavailable
        // Only an actual answer may end a session. A timeout or outage is not a refusal.
        denied = error ? ['401','403'].includes(error.code) : true
        if(firebaseMode&&['admin','owner'].includes(record?.role)&&sessionStorage.getItem('player-view')===user.id){
          record.role='player'
          record.staffView=true
        }
        if (!error && platformV16 && ['admin','owner','challenge'].includes(record?.role)) {
          location.assign('/admin')
          return
        }
        if (error || !record?.id || record.story !== 'greyhaven' || (platformV16 && record.role!=='player')) throw Error()
        owner = user.id
        accountId.current = owner
        if (running.current && Array.from({length:running.current.chapter-1},(_,i)=>i+2).some(n=>!record.chapters.includes(n))) {
          select(running.current.chapter)
          running.current=undefined
          setPlaying(undefined)
        }
        bindAccount(api,owner,record.name ?? '')
        const photo = String(user.user_metadata.avatar_url ?? '')
        setAvatar(/^https:\/\/lh[0-9]+\.googleusercontent\.com\//.test(photo) ? photo : '')
        setSuggestion(String(user.user_metadata.full_name ?? '').slice(0,40))
        const access = JSON.stringify(record.chapters)
        if (previous && previous !== access) {
          setNotice('Your chapter access has been updated.')
          window.setTimeout(()=>setNotice(current=>current==='Your chapter access has been updated.'?'':current),4500)
        }
        previous = access
        if (!previousProfile && record.name) {
          const local = await localSummary()
          if (!active || request !== sequence) return
          if (local.empty && record.progress?.saved && import.meta.env.VITE_CLOUD_REGISTRATION_ENABLED === 'true') setRestore(true)
          if (local.started) setPosition('Episode '+local.chapter)
        }
        previousProfile = true
        setNotice(current => current === verificationFailed || current === profileUnavailable ? '' : current)
        setExtra(current=>record.catalog?.some((s:{id:string;version:string;status:string})=>s.id===current?.id &&
          s.version===current?.version && s.status==='published')?current:undefined)
        setProfile(record)
        setReady(true)
      } catch {
        if (active && request === sequence) {
          setNotice(failureNotice)
          setReady(true)
          if (firebaseMode && running.current && !denied) {
            window.setTimeout(()=>{if (active && request === sequence) void refresh()},15000)
            return
          }
          running.current=undefined
          setPlaying(undefined)
          setExtra(undefined)
          setProfile(undefined)
        }
      }
    }
    const subscription = api.auth.onAuthStateChange((event,session) => {
      if (event === 'SIGNED_OUT' || (owner && session?.user.id !== owner)) location.reload()
    })
    async function returnHome() {
      try {setPosition(await running.current?.flush())}
      catch {window.alert('Save not confirmed. Check your connection and retry before leaving.');return}
      running.current=undefined
      select(0)
      setPlaying(undefined)
      void refresh()
    }
    window.addEventListener('archive-home',returnHome)
    function openAccess(event:Event) {
      const episode = (event as CustomEvent).detail
      select([2,3,4,5].includes(episode)?episode:2)
      void refresh()
    }
    window.addEventListener('chapter-access',openAccess)
    void refresh()
    window.addEventListener('focus',refresh)
    window.addEventListener('account-refresh',refresh)
    const timer = window.setInterval(refresh,firebaseMode?300000:60000)
    return () => {
      window.removeEventListener('archive-home',returnHome)
      active = false
      window.removeEventListener('chapter-access',openAccess)
      subscription.data.subscription.unsubscribe()
      window.removeEventListener('focus',refresh)
      window.removeEventListener('account-refresh',refresh)
      clearInterval(timer)
    }
  },[])

  if (!client) return <ArchiveHome login={<span role="status">Google sign-in is unavailable. Contact support.</span>}/>
  if (!ready) return <ArchiveHome login={<span role="status">Checking account…</span>}/>
  const api = client
  async function run(action: () => Promise<void>) {
    setBusy(true)
    setNotice('')
    try { await action() } catch(error) {
      const code=(error as {code?:string})?.code
      setNotice(code==='auth/popup-blocked'?'Allow pop-ups for Google sign-in.':code==='auth/popup-closed-by-user'?'Google sign-in cancelled.':code==='auth/network-request-failed'?'Check your connection and sign in again.':'Action failed. Please retry.')
    }
    finally { setBusy(false) }
  }
  const feedback = <p role="status">{notice}</p>
  if (!profile) return <ArchiveHome login={
    <button disabled={busy} onClick={()=>void run(async()=>{
      await googleLogin(api)
    })}>Continue with Google{firebaseMode&&import.meta.env.VITE_FIREBASE_PROJECT_ID==='demo-thearchive'?' (local simulation)':''}</button>} notice={notice && <>{feedback}
    <button onClick={()=>location.reload()}>Retry</button></>}/>
  const progress = profile.progress
  const logout = <button disabled={busy} onClick={()=>void run(async()=>{
    try {
      if (running.current) await running.current.flush()
      else if (firebaseMode && accountId.current) await syncBeforeLogout(accountId.current)
    } catch {
      setNotice('Save not confirmed. Check your connection and retry sign out.')
      return
    }
    if(firebaseMode)sessionStorage.removeItem('player-view')
    const {error} = await api.auth.signOut({scope:'local'})
    if (error) throw error
  })}>Sign out</button>
  if (!profile.name || editing) return <main className="gh-account">
    <strong>THEARCHIVE</strong><h1>{profile.name ? 'Edit name' : 'Welcome, Detective.'}</h1>
    <form onSubmit={event=>{
      event.preventDefault()
      const name = String(new FormData(event.currentTarget).get('name')).trim().normalize('NFC')
      if (!name || /[<>\p{Cc}\p{Cf}]/u.test(name)) return setNotice('Choose a valid display name.')
      void run(async()=>{
        const {error} = await api.rpc('v14_profile',{p_name:name})
        if (error) throw error
        location.reload()
      })
    }}><label>In-game name <input required name="name" maxLength={40} defaultValue={profile.name ?? suggestion}/></label>
    <button disabled={busy}>Save name</button></form>{feedback}{logout}</main>
  const restorePrompt = restore && <aside className="archive-profile"><h3>Cloud save found</h3>
    <progress aria-label="Story position" max={50} value={progress?.scene ?? 0}/>
    <p>Last saved · {progress?.saved}</p>
    <button disabled={busy} onClick={()=>void run(async()=>{
      const {PlayerBackend} = await import('./backend/playerBackend')
      const backend = new PlayerBackend(api)
      const runs = await backend.playthroughs()
      const latest = runs.sort((a,b)=>Date.parse(b.last_active_at)-Date.parse(a.last_active_at))[0]
      const remote = await backend.readSave(latest.playthrough_id)
      if (!remote || !progress?.saved || Date.parse(remote.updated_at) !== Date.parse(progress.saved)) throw Error()
      const snapshot = remote.save_data as {cloudRegistrationRequest?:string;saveRevision?:number}
      if (!snapshot?.cloudRegistrationRequest) throw Error()
      const identity = await backend.profile()
      if (!identity) throw Error()
      const {restoreEmptyDevice}=await loadRuntime(api,accountId.current,profile.name!,episodeOf(snapshot))
      const {SyncJournal} = await import('./backend/syncJournal')
      await new SyncJournal().attach(identity.player_id,latest.playthrough_id,remote.revision,snapshot.saveRevision ?? 0)
      await restoreEmptyDevice(remote.save_data)
      location.reload()
    })}>Restore cloud save</button>
    <button disabled={busy} onClick={()=>setRestore(false)}>Open menu</button>{logout}</aside>
  const account = <div className="archive-profile">
    <h2>{avatar ? <img src={avatar} referrerPolicy="no-referrer" alt="" width={36} height={36}/> : profile.name.slice(0,1).toUpperCase()} · {profile.name}</h2>
    <button onClick={()=>setEditing(true)}>Edit name</button>
    <p>Player ID · {profile.id}</p>
    {profile.staffView&&<a href="/admin">Administration</a>}
    <OrderHistory orders={profile.orders}/>
    <button onClick={()=>void run(async()=>{await navigator.clipboard.writeText(profile.id);setNotice('ID copied.')})}>Copy Player ID</button>
    {profile.registered && <p>Joined · {new Date(profile.registered).toLocaleDateString()}</p>}
    {profile.active && <p>Last active · {new Date(profile.active).toLocaleString()}</p>}
    <h3>Greyhaven</h3>
    <p>Chapter {progress?.chapter ?? 1} · Scene {progress?.scene ?? 1} of 50</p>
    <p>Last saved · {progress?.saved ? new Date(progress.saved).toLocaleString() : 'No cloud save'}</p>
    <p>Chapter 1 · Free</p>
    {[2,3,4,5].map(n=><p key={n}>Chapter {n} · {profile.chapters.includes(n)?'Unlocked':'Locked'}</p>)}
    {!restore && [2,3,4,5].map(n=><button key={n} onClick={()=>select(n)}>Episode {n} · {episodeTitles[n]}</button>)}
    {platformV16 && profile.products?.map(p=><button key={p.story_id+p.episode} disabled={busy} onClick={()=>void run(async()=>{
      if(!confirm('Request manual verification for '+p.story_id+' · '+(p.episode||'Full story')+'?'))return
      const {data,error}=await api.rpc('v16_order',{p_id:crypto.randomUUID(),p_story:p.story_id,p_episode:p.episode})
      if(error)throw error
      setNotice('Pending manual verification · '+data)
    })}>{p.story_id} · {p.episode?'Episode '+p.episode:'Full story'} · {p.currency} {(p.price_minor/100).toFixed(2)}</button>)}
    <button onClick={()=>window.dispatchEvent(new Event('account-refresh'))}>Refresh Access</button>{logout}{feedback}
    </div>
  const position = localPosition ?? (progress?.scene ? 'Episode '+progress.chapter+' · Scene '+progress.scene : undefined)
  function openStory(requested?:number) {
    if (busy || restore || !profile?.name) return
    const name=profile.name
    void run(async()=>{
      await running.current?.flush()
      const local=await localSummary()
      const chapter=Math.max(requested??1,local.chapter)
      if (chapter>1) select(chapter)
      try {
        const game=await loadRuntime(api,accountId.current,name,chapter)
        if ((await api.auth.getSession()).data.session?.user.id!==accountId.current) throw Error()
        running.current=game
        setPlaying({game,start:chapter>local.chapter})
        select(0)
      } catch {
        setNotice(chapter>1?'Access could not be verified. Check previous episode approvals, release availability and your connection. Your save is unchanged.':'Unable to load Greyhaven. Check your connection and try again.')
      }
    })
  }
  const unlocked=profile.chapters.includes(selected)
  return <>
    {extra ? <><div className="gh-extra-bar"><button onClick={()=>setExtra(undefined)}>‹ Library</button><span>{additional.stories.find(s=>s.id===extra.id)?.title}</span></div><OtherStory game={extra}/></> : playing ? <Investigation game={playing.game} start={playing.start} chapters={profile.chapters}/> :
      <Library positions={profile.positions} catalog={profile.catalog ?? []} position={position} profile={account} restore={restorePrompt} open={id=>{if((restore&&id==='greyhaven')||busy)return
        if(id==='greyhaven')openStory()
        else if(platformV16)void run(async()=>setExtra(await additional.open(id,api,accountId.current,profile.id,localStorage,{
          access:profile.access?.[id]??[],
          requestAccess:episode=>setExtraUnlock({story:id,title:additional.stories.find(s=>s.id===id)?.title??id,episode})})))}}/>}
    {!!selected && <div className="gh-account episode-access" role="dialog" aria-modal="true" aria-labelledby="episode-title">
      <section>
        <small>GREYHAVEN · EPISODE {selected}</small>
        <h1 id="episode-title">{episodeTitles[selected]}</h1>
        <strong>{unlocked?'Unlocked':'Episode locked'}</strong>
        <p>Unique Player ID · {profile.id}</p>
        <button disabled={busy} onClick={()=>void run(async()=>{await navigator.clipboard.writeText(profile.id);setNotice('Player ID copied.')})}>Copy Player ID</button>
        {unlocked?<><p>Previous episodes must be completed and verified.</p>
          <button disabled={busy} onClick={()=>openStory(selected)}>Start or continue Episode {selected}</button></>:
          <EpisodePurchase call={async(op,params)=>{const {error}=await api.rpc(op,params);if(error)throw error}} episode={selected} playerId={profile.id} products={platformV16?profile.products:undefined} orders={profile.orders}
            payment={profile.payment} busy={busy} run={run} copy={(text,label)=>void run(async()=>{await navigator.clipboard.writeText(text);setNotice(label)})}
            fallback={import.meta.env.VITE_PAYMENT_INSTRUCTIONS?.trim() || 'Provide your Player ID to the administrator for manual access approval.'}/>}
        <button disabled={busy} onClick={()=>window.dispatchEvent(new Event('account-refresh'))}>Refresh Access</button>
        <button disabled={busy} onClick={()=>{select(0);if(playing)window.dispatchEvent(new Event('archive-home'))}}>Return to story menu</button>
        {playing&&<button disabled={busy} onClick={()=>select(0)}>Close</button>}
        {feedback}
      </section>
    </div>}
    {extraUnlock && <div className="gh-account episode-access" role="dialog" aria-modal="true" aria-labelledby="extra-episode-title">
      <section>
        <small>{extraUnlock.title.toUpperCase()} · CHAPTER {extraUnlock.episode}</small>
        <h1 id="extra-episode-title">Chapter {extraUnlock.episode}</h1>
        <strong>{profile.access?.[extraUnlock.story]?.includes(extraUnlock.episode)?'Unlocked':'Chapter locked'}</strong>
        <EpisodePurchase story={extraUnlock.story} call={async(op,params)=>{const {error}=await api.rpc(op,params);if(error)throw error}}
          episode={extraUnlock.episode} playerId={profile.id} products={profile.products} orders={profile.orders} payment={profile.payment} busy={busy} run={run}
          copy={(text,label)=>void run(async()=>{await navigator.clipboard.writeText(text);setNotice(label)})}
          fallback={import.meta.env.VITE_PAYMENT_INSTRUCTIONS?.trim() || 'Provide your Player ID to the administrator for manual access approval.'}/>
        <button disabled={busy} onClick={()=>window.dispatchEvent(new Event('account-refresh'))}>Refresh Access</button>
        <button disabled={busy} onClick={()=>setExtraUnlock(undefined)}>Close</button>
        {feedback}
      </section>
    </div>}
    {busy && !selected && <output className="gh-update">Checking account and story access…</output>}
    {notice && !selected && <output className="gh-update">{notice}</output>}
  </>
}

// ---------- Manual payment: details, "I've paid" report and order status ----------
type PaymentDetails = {method:string;bank:string;accountName:string;account:string;note:string}
type PlayerOrder = {
  id:string;state:string;story?:string;episode?:number;price?:number;currency?:string
  created?:string|null;reference?:string|null;note?:string;claimed?:string|null
}
type Product = {story_id:string;episode:number;price_minor:number;currency:string}

const money = (minor?:number,currency?:string) => minor===undefined||!currency ? '' : currency+' '+(minor/100).toFixed(2)
const itemLabel = (episode?:number) => episode ? 'Episode '+episode : 'All paid episodes'
/** Same rule as the server: spaces are ignored, then 4–40 letters, numbers, - or _. */
const cleanReference = (value:string) => value.replace(/\s+/g,'')
const validReference = (value:string) => /^[A-Za-z0-9_-]{4,40}$/.test(cleanReference(value))

function orderStatus(order:PlayerOrder) {
  if (order.state==='approved') return 'Approved'
  if (order.state==='rejected') return 'Not approved'
  return order.reference ? 'Payment reported · waiting for approval' : 'Waiting for payment'
}
const refresh = () => window.dispatchEvent(new Event('account-refresh'))

/** The player's own orders for this story, newest first. Shown in the profile. */
export function OrderHistory({orders}:{orders?:PlayerOrder[]}) {
  if (!orders?.length) return null
  return <section className="gh-orders" aria-label="Purchases">
    <h3>Purchases</h3>
    <ul>{orders.map(o=><li key={o.id} data-state={o.state}>
      <span>{itemLabel(o.episode)}{o.price!==undefined?' · '+money(o.price,o.currency):''}</span>
      <strong>{orderStatus(o)}</strong>
      {o.reference&&<small>Ref {o.reference}</small>}
    </li>)}</ul>
  </section>
}

/**
 * Locked-episode purchase: choose an item, pay by the owner's published method, then report the transfer reference.
 * An administrator checks the transfer and approves; access opens on the next account refresh.
 */
export function EpisodePurchase({story='greyhaven',call,episode,playerId,products,orders,payment,busy,run,copy,fallback}:{
  story?:string;call:(op:string,params:Record<string,unknown>)=>Promise<void>;episode:number;playerId:string;products?:Product[];orders?:PlayerOrder[];payment?:PaymentDetails|null
  busy:boolean;run:(action:()=>Promise<void>)=>Promise<void>;copy:(text:string,label:string)=>void;fallback:string
}) {
  const [reference,setReference] = useState('')
  const [note,setNote] = useState('')
  const [editing,setEditing] = useState(false)
  const covers = (n?:number) => n===episode || n===0
  const options = (products??[]).filter(p=>p.story_id===story&&covers(p.episode))
  const mine = (orders??[]).filter(o=>(o.story??'greyhaven')===story&&covers(o.episode))
  const open = mine.find(o=>o.state==='pending')
  const rejected = !open && mine[0]?.state==='rejected'
  if (!payment || (!open && !options.length)) return <p className="payment-instructions">{fallback}</p>

  if (!open) return <div className="gh-purchase">
    {rejected&&<p className="gh-purchase-warning">Your last payment report was not approved. Check the amount and reference, then try again or contact support.</p>}
    <p>Choose what to unlock. You will see how to pay on the next step.</p>
    {options.map(p=><button key={p.episode} disabled={busy} onClick={()=>void run(async()=>{
      await call('v16_order',{p_id:crypto.randomUUID(),p_story:story,p_episode:p.episode})
      refresh()
    })}>Unlock {itemLabel(p.episode).toLowerCase()} · {money(p.price_minor,p.currency)}</button>)}
  </div>

  const report = !open.reference || editing
  return <div className="gh-purchase">
    <ol className="gh-steps">
      <li>
        <b>Pay {money(open.price,open.currency)}</b> for {itemLabel(open.episode).toLowerCase()}
        <dl className="gh-paydetails">
          <dt>Method</dt><dd>{payment.method}</dd>
          {payment.bank&&<><dt>Bank</dt><dd>{payment.bank}</dd></>}
          <dt>Account name</dt><dd>{payment.accountName}</dd>
          <dt>Account / ID</dt><dd><span>{payment.account}</span>
            <button type="button" className="gh-copy" onClick={()=>copy(payment.account,'Account number copied.')}>Copy</button></dd>
          <dt>Transfer note</dt><dd><span>{playerId}</span>
            <button type="button" className="gh-copy" onClick={()=>copy(playerId,'Player ID copied.')}>Copy</button></dd>
        </dl>
        {payment.note&&<p className="gh-paynote">{payment.note}</p>}
      </li>
      <li>
        <b>Report your payment</b>
        {report ? <form onSubmit={e=>{
          e.preventDefault()
          if (busy || !validReference(reference)) return
          void run(async()=>{
            await call('v16_order_claim',{p_order:open.id,p_reference:cleanReference(reference),p_note:note.trim()})
            setEditing(false)
            refresh()
          })
        }}>
          <label>Transaction reference<input value={reference} onChange={e=>setReference(e.target.value)} maxLength={60}
            placeholder="As shown in your bank or e-wallet receipt" autoComplete="off" required aria-invalid={!!reference&&!validReference(reference)}/></label>
          {!!reference&&!validReference(reference)&&<small role="alert">Use 4–40 letters, numbers, - or _.</small>}
          <label>Note (optional)<input value={note} onChange={e=>setNote(e.target.value)} maxLength={200} placeholder="e.g. paid from Maybank at 9:15 pm"/></label>
          <button disabled={busy||!validReference(reference)}>I've paid</button>
          {editing&&<button type="button" disabled={busy} onClick={()=>setEditing(false)}>Cancel</button>}
        </form> : <div className="gh-reported">
          <p>Payment reported · Ref <b>{open.reference}</b></p>
          <p>An administrator will check it and unlock the episode. Tap Refresh Access to see the result.</p>
          <button type="button" disabled={busy} onClick={()=>{setReference(open.reference??'');setNote(open.note??'');setEditing(true)}}>Change reference</button>
        </div>}
      </li>
    </ol>
  </div>
}
