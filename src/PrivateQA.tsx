import { useEffect, useEffectEvent, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { publicBackendConfig } from './backend/config'
import { bindAccount } from './backend/accountScope'
import './account.css'
import './ui/main-menu-private.css'

const local = import.meta.env.VITE_OWNER_PREVIEW==='true' && location.origin==='http://127.0.0.1:4397'
const config = publicBackendConfig(import.meta.env.VITE_QA_SUPABASE_URL,import.meta.env.VITE_QA_SUPABASE_ANON_KEY)
const client = config && createClient(config.url,config.publishableKey,{
  auth:{flowType:'pkce',storageKey:'greyhaven-private-qa'}
})

export default function PrivateQA({restart}:{restart:number}) {
  const [chapter,setChapter] = useState(0)
  const [error,setError] = useState('')
  const [busy,setBusy] = useState(false)
  const [game,setGame] = useState<React.ReactNode>()
  async function start(n:number) {
    if ((!client && !local) || busy) return
    setBusy(true)
    setError('')
    try {
      const user = local ? {id:'owner'} : (await client!.auth.getUser()).data.user
      if (!user) {
        const {error} = await client!.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin}})
        if (error) throw error
        return
      }
      const entry = local ? await fetch('/owner-entry/'+n,{cache:'no-store'}).then(response=>response.json())
        : (await client!.rpc('v14_qa_entry',{p_chapter:n})).data
      if (!entry || entry.chapter!==n || !Number.isFinite(entry.capturedAt)) throw Error()
      const existing = sessionStorage.getItem('gh-qa-run')
      const run = existing && existing.startsWith('qa-'+user.id+'-'+n+'-') ? existing : 'qa-'+user.id+'-'+n+'-'+crypto.randomUUID()
      bindAccount(client ?? undefined,run,'')
      const {prepareReplay,sceneVisited,sceneComplete} = await import('./game/sceneLibrary')
      const {restoreEmptyDevice} = await import('./game/save')
      const scene = 10*(n-1)+1
      const save = prepareReplay(entry,Date.now(),scene)
      if (!save.deliveredEvents.includes('TA-V13-CAMPAIGN') || !sceneVisited(save,scene) || sceneComplete(save,scene)) throw Error()
      delete save.cloudRegistrationRequest
      save.cloudSyncSuspended = true
      if (existing!==run) await restoreEmptyDevice(save)
      sessionStorage.setItem('gh-qa-run',run)
      sessionStorage.setItem('gh-qa-chapter',String(n))
      const {default:Game} = await import('./GameEntry')
      client?.auth.onAuthStateChange((_event,session)=>{
        if (session?.user.id !== user.id) location.reload()
      })
      setChapter(n)
      setGame(<Game/>)
    } catch {
      setError('Access denied or checkpoint unavailable. Reload to retry.')
    } finally {setBusy(false)}
  }
  const restartChapter = useEffectEvent(start)
  useEffect(()=>{
    if (Number.isInteger(restart) && restart>=1 && restart<=5) queueMicrotask(()=>void restartChapter(restart))
  },[restart])
  function exit() {
    sessionStorage.removeItem('gh-qa-run')
    sessionStorage.removeItem('gh-qa-chapter')
    if (client) void client.auth.signOut({scope:'local'}).then(()=>location.reload())
    else location.reload()
  }
  if (game) return <>{game}<details className="gh-account gh-profile qa-tools">
    <summary>QA Testing Mode · {chapter}</summary>
    <button onClick={()=>{
      sessionStorage.removeItem('gh-qa-run')
      location.reload()
    }}>Restart Current Chapter</button>
    <button onClick={exit}>Exit QA Session</button>
  </details></>
  return <section className="gh-account">
    <strong>Greyhaven · QA Testing Mode</strong>
    {!client && !local && <p>Private QA project required.</p>}
    {[1,2,3,4,5].map(n=>
      <button key={n} disabled={(!client && !local) || busy} onClick={()=>void start(n)}>Play From This Chapter · {n}</button>)}
    <button onClick={exit}>Exit QA Session</button>
    <p role="status">{error}</p>
  </section>
}
