import type { SupabaseClient } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'

type Player = {
  id:string; name:string; email:string; registered:string; active:string; saved:string
  scene:number; chapter_no:number; access:number[]; completed:number[]
}

export function PlayerManagement({client}:{client:SupabaseClient}) {
  const [metrics,setMetrics] = useState<{registered:number;recent:number;active:number;paid:number;completed:Record<number,number>|null}>()
  useEffect(()=>{
    let active = true
    void client.rpc('v14_metrics').then(({data,error})=>{
      if (active && !error) setMetrics(data)
    })
    return ()=>{active=false}
  },[client])
  const [history,setHistory] = useState<{player:string;rows:{created_at:string;admin_id:string;action:string;reference:string;verified:string;reason:string;access:number[];previous:number[]}[]}>()
  const [catalog,setCatalog] = useState<{id:string;title:string;status:string;sort_order:number}[]>([])
  async function loadCatalog(id?:string,order?:number) {
    const {data,error} = await client.rpc('v15_catalog',{p_story:id??null,p_order:order??null})
    if (error) return setMessage('Catalog unavailable.')
    setCatalog(data)
  }
  async function loadHistory(player:string) {
    const {data,error} = await client.rpc('v15_history',{p_story:'greyhaven',p_id:player})
    if (error) return setMessage('History unavailable.')
    setHistory({player,rows:data})
  }
  const [players,setPlayers] = useState<Player[]>([])
  const [page,setPage] = useState(0)
  const [message,setMessage] = useState('')
  const [busy,setBusy] = useState(false)
  const [query,setQuery] = useState({q:'',chapter:0,progress:0})
  const chapters = [2,3,4,5]

  async function search(index:number) {
    setBusy(true)
    const {data,error} = await client.rpc('v14_search',{...query,page_no:index})
    setBusy(false)
    setPage(index)
    setPlayers(error ? [] : data)
    setMessage(error ? 'Unable to load players.' : data.length ? '' : 'No players found.')
  }

  async function change(player:Player,chapter:number,form:HTMLFormElement) {
    const grant = !player.access.includes(chapter)
    const fields = new FormData(form)
    const verified = fields.has('verified')
    if (grant && !verified) return setMessage('Verify the payment first.')
    const proposed = chapter===0 ? chapters : grant ? [...player.access,chapter].sort() : player.access.filter(n=>n!==chapter)
    if (!window.confirm(['Greyhaven',player.name,player.id,chapter ? 'Chapter '+chapter : 'Chapters 2–5',
      'Current access · '+(player.access.join(', ') || 'Free only'),
      'Proposed access · '+(proposed.join(', ') || 'Free only')].join('\n'))) return
    setBusy(true)
    const {error} = await client.rpc('v15_admin_change',{
      p_story:'greyhaven',
      p_id:player.id,p_chapter:chapter,p_grant:grant,p_expected:player.access,
      p_verified:verified,p_reference:fields.get('reference'),p_remark:fields.get('remark')
    })
    setBusy(false)
    if (error) return setMessage('Update failed. Refresh the search and check permissions.')
    setHistory(undefined)
    form.reset()
    await search(page)
    setMessage('Access updated for '+player.id)
  }

  async function verifyCompletion(player:Player, episode:number) {
    const evidence=window.prompt('Greyhaven Episode '+episode+' · '+player.id+' · Enter the independent completion review reference. A save or payment alone is insufficient.')
    if (!evidence || evidence.trim().length<5) return
    if(!window.confirm('Confirm independently verified completion of Greyhaven Episode '+episode+' for '+player.id+'?')) return
    setBusy(true)
    const {error}=await client.rpc('v151_verify_completion',{p_story:'greyhaven',p_id:player.id,p_episode:episode,p_evidence:evidence})
    setBusy(false)
    if(error)return setMessage('Verification failed. Check previous reviews and access.')
    setHistory(undefined)
    await search(page)
    setMessage('Completion review recorded for '+player.id)
  }

  return <section><h2>Story catalog</h2>
    <button onClick={()=>void loadCatalog()}>View catalog</button>
    {catalog.map(story=><form key={story.id} onSubmit={event=>{
      event.preventDefault()
      const order = Number(new FormData(event.currentTarget).get('order'))
      if(window.confirm('Change display order for '+story.title+' to '+order+'?'))void loadCatalog(story.id,order)
    }}>
      <label>{story.title} · {story.status} · Display order <input type="number" required name="order" defaultValue={story.sort_order}/></label>
      <button>Save order</button>
    </form>)}
    <h2>Player Management</h2><h3>Greyhaven</h3>
    {metrics && <>
      <p>Registered {metrics.registered} · New in 7 days {metrics.recent} · Active in 7 days {metrics.active} · Verified paid {metrics.paid}</p>
      <p>Verified completions · {[1,...chapters].map(n=>'Chapter '+n+' · '+(metrics.completed?.[n] ?? 0)).join(' / ')} · Story {metrics.completed?.[5] ?? 0}</p>
    </>}
    <form onSubmit={event=>{event.preventDefault();void search(0)}}>
      <input aria-label="Player ID, name or email" placeholder="Player ID, name or email" onChange={e=>setQuery({...query,q:e.target.value.trim()})}/>
      {(['chapter','progress'] as const).map(key=><label key={key}>{key==='chapter'?'Paid access':'Progress'}
        <select onChange={e=>setQuery({...query,[key]:Number(e.target.value)})}><option value="0">Any</option>
        {(key==='chapter'?chapters:[1,...chapters]).map(n=><option key={n} value={n}>Chapter {n}</option>)}</select>
      </label>)}
      <button disabled={busy}>Search</button>
    </form><p role="status">{message}</p>
    {players.map(player=><details key={player.id}>
      <summary>{player.id} · {player.name} · {player.email}</summary>
      <p>Registered {player.registered} · Last active {player.active} · Saved {player.saved || 'Never'}</p>
      <p>Greyhaven · {player.scene ? 'Started' : 'Not started'} · Episode {player.chapter_no} · Scene {player.scene} · Completed {player.completed.join(', ') || 'None'} · Story {player.completed.includes(5)?'complete':'in progress'}</p>
      <button onClick={()=>void loadHistory(player.id)}>Payment and access history</button>
      {history?.player===player.id && (history.rows.length ? history.rows.map((row,i)=>
        <p key={i}>{row.created_at} · {row.action} · {row.admin_id} · {row.previous.join(', ')||'Free'} → {row.access.join(', ')||'Free'}
        {row.verified==='true'?' · Verified ':''} {row.reference} {row.reason}</p>) : <p>No recorded changes.</p>)}
      {[1,...chapters].filter(n=>!player.completed.includes(n) && (n===1 || player.access.includes(n)&&player.completed.includes(n-1))).map(n=>
        <button key={n} disabled={busy} onClick={()=>void verifyCompletion(player,n)}>Verify completion of Episode {n}</button>)}
      <form onSubmit={event=>event.preventDefault()}>
        <label><input type="checkbox" name="verified"/>Payment verified</label>
        <input name="reference" placeholder="Payment reference" maxLength={120}/>
        <input name="remark" placeholder="Administrative remark" maxLength={500}/>
        {[...chapters,0].map(n=><button key={n} disabled={busy || n===0 && player.access.length===4} type="button"
          onClick={e=>void change(player,n,e.currentTarget.form!)}>
          {n===0?'Unlock All Greyhaven Episodes':(player.access.includes(n)?'Revoke':'Unlock')+' Greyhaven Episode '+n}
        </button>)}
      </form>
    </details>)}
    <button disabled={busy || !page} onClick={()=>void search(page-1)}>Previous</button>
    <button disabled={busy || players.length<25} onClick={()=>void search(page+1)}>Next</button>
  </section>
}
