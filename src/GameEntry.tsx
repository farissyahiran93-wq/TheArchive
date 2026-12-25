import { flushCheckpoint } from './game/flushCheckpoint'
import { TraceRecoveryPreview } from './ui/TraceRecoveryPreview'
import { cloudRegistrationEnabled, queueCloudRegistration, syncCloudName, syncCloudSave, syncCloudProgress, syncArchivedCloudSaves, loadTesterScene11 } from './backend/cloudRegistration'
import { developmentToolsEnabled } from './game/development'
import { canContinueCampaign, compatibilityFixturesEnabled, isLegacyOpeningFixture } from './game/campaign'
import { useEffect, useRef, useState } from 'react'
import { App as NativeApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import App from './App'
import { flushGameWrites, resumeRuntime, startSceneReplay, suspendRuntime, useGameStore } from './game/store'
import { MainMenu, type MenuPage } from './ui/MainMenu'
import './ui/main-menu.css'

export default function GameEntry({startEpisode}:{startEpisode?:number}={}) {
  const { save, ready, recoveryRequired, hydrate, saveError } = useGameStore()
  const legacy = isLegacyOpeningFixture()
  const gameplayTest = compatibilityFixturesEnabled && new URLSearchParams(location.search).has('gameplaytest')
  const [playing,setPlaying]=useState(legacy || gameplayTest)
  const [page,setPage]=useState<MenuPage>('main')
  useEffect(() => {
    if (page === 'chapters') window.dispatchEvent(new Event('account-refresh'))
  }, [page])
  const [session,setSession]=useState(0)
  const [error,setError]=useState('')
  const [cloudNameWarning,setCloudNameWarning]=useState('')
  const [cloudSaveWarning,setCloudSaveWarning]=useState('')
  const [cloudArchiveWarning,setCloudArchiveWarning]=useState('')
  const [chapterLoadWarning,setChapterLoadWarning]=useState('')
  const scene11Loaded=useRef(false)
  const cloudSaveInFlight=useRef(false)
  const chapter1Complete=save.deliveredEvents?.includes('TA-CH01-COMPLETE') ?? false
  const cloudWarning=cloudNameWarning||cloudSaveWarning||cloudArchiveWarning
  const [startScene,setStartScene]=useState<number | undefined>()
  const [exitPrompt,setExitPrompt]=useState(false)
  useEffect(()=>{void hydrate()},[hydrate])
  useEffect(()=>{
    if (import.meta.env.MODE === 'public-soft-launch' || import.meta.env.VITE_PROTECTED_CHAPTER2_PILOT !== 'true' || !ready || recoveryRequired || save.masterScene10?.phase!=='complete' || !chapter1Complete || scene11Loaded.current) return
    let active=true
    const load=()=>{void loadTesterScene11().then(()=>{if(active){scene11Loaded.current=true;setChapterLoadWarning('');useGameStore.getState().tick()}}).catch(()=>{if(active)setChapterLoadWarning('Chapter 2 content is unavailable. Your progress remains saved.')})}
    load();window.addEventListener('online',load)
    return()=>{active=false;window.removeEventListener('online',load)}
  },[ready,recoveryRequired,save.masterScene10?.phase,chapter1Complete])
  useEffect(()=>{
    if (!cloudRegistrationEnabled || !ready || recoveryRequired || !save.cloudRegistrationRequest) return
    const requestId=save.cloudRegistrationRequest
    const retry=()=>{void (async()=>{
      await flushGameWrites()
      const current=useGameStore.getState()
      if (!current.recoveryRequired && current.save.cloudRegistrationRequest===requestId) await queueCloudRegistration(requestId)
    })().catch(()=>undefined)}
    retry(); window.addEventListener('online', retry); const timer=window.setInterval(retry,30000)
    return()=>{window.removeEventListener('online', retry);window.clearInterval(timer)}
  },[ready,recoveryRequired,save.cloudRegistrationRequest])
  useEffect(()=>{
    if (import.meta.env.MODE === 'public-soft-launch' || !cloudRegistrationEnabled || !ready || recoveryRequired || !save.cloudRegistrationRequest || !save.player?.name) return
    const requestId=save.cloudRegistrationRequest, name=save.player.name
    const retry=()=>{void (async()=>{
      await flushGameWrites()
      const current=useGameStore.getState()
      if (!current.recoveryRequired && current.save.cloudRegistrationRequest===requestId && current.save.player?.name===name) { await syncCloudName(requestId,name); setCloudNameWarning('') }
    })().catch(()=>setCloudNameWarning('Cloud sync needs attention. Progress remains saved on this device.'))}
    retry(); window.addEventListener('online', retry); const timer=window.setInterval(retry,30000)
    return()=>{window.removeEventListener('online', retry);window.clearInterval(timer)}
  },[ready,recoveryRequired,save.cloudRegistrationRequest,save.player?.name])
  useEffect(()=>{
    if (!cloudRegistrationEnabled || !ready || recoveryRequired || !save.cloudRegistrationRequest) return
    const requestId=save.cloudRegistrationRequest
    let active=true
    let acknowledgedRevision = -1
    // The primary save is durable. Sample its latest revision on the retry
    // cadence instead of creating a concurrent cloud task for every update.
    const retry=()=>{
      if(cloudSaveInFlight.current)return
      const state=useGameStore.getState()
      if(state.recoveryRequired || state.save.cloudRegistrationRequest!==requestId || (state.save.saveRevision??0)===acknowledgedRevision)return
      cloudSaveInFlight.current=true
      void (async()=>{
        await flushGameWrites()
        const current=useGameStore.getState()
        if (!active || current.recoveryRequired || current.save.cloudRegistrationRequest!==requestId)return
        await syncCloudSave(requestId,current.save)
        await syncCloudProgress(requestId,current.save)
        acknowledgedRevision=current.save.saveRevision??0
        if(active)setCloudSaveWarning('')
      })().catch(()=>{if(active)setCloudSaveWarning('Cloud sync needs attention. Progress remains saved on this device.')})
        .finally(()=>{cloudSaveInFlight.current=false})
    }
    retry(); window.addEventListener('online', retry); const timer=window.setInterval(retry,30000)
    return()=>{active=false;window.removeEventListener('online', retry);window.clearInterval(timer)}
  },[ready,recoveryRequired,save.cloudRegistrationRequest])
  useEffect(()=>{
    if (!cloudRegistrationEnabled || !ready || recoveryRequired) return
    const retry=()=>{void syncArchivedCloudSaves().then(()=>setCloudArchiveWarning('')).catch(()=>setCloudArchiveWarning('An earlier playthrough could not sync. It remains saved on this device.'))}
    retry(); window.addEventListener('online', retry)
    return()=>window.removeEventListener('online', retry)
  },[ready,recoveryRequired,save.cloudRegistrationRequest])
  // Keep one native listener mounted across the menu and gameplay, so Android
  // never falls back to closing the activity during a React screen change.
  useEffect(()=>{
    if(!Capacitor.isNativePlatform())return
    let active=true
    const listener=NativeApp.addListener('backButton',()=>{if(active)setExitPrompt(true)})
    return()=>{active=false;void listener.then(handle=>handle.remove())}
  },[])
  useEffect(()=>{
  if(playing)return
    const back=()=>setPage(p=>p==='scenes'?'chapters':'main')
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))back()}
    window.addEventListener('keydown',key);window.addEventListener('popstate',back)
    return()=>{window.removeEventListener('keydown',key);window.removeEventListener('popstate',back)}
  },[playing])
  const enter=()=>{if(!compatibilityFixturesEnabled&&!canContinueCampaign(useGameStore.getState().save))return;setStartScene(undefined);resumeRuntime();const current=useGameStore.getState().save;if(cloudRegistrationEnabled&&!current.cloudRegistrationRequest&&!current.cloudSyncSuspended)useGameStore.getState().attachCloudRegistration(crypto.randomUUID());setSession(s=>s+1);setPlaying(true)}
  const started=useRef(false)
  useEffect(()=>{
    if (!ready || recoveryRequired || !startEpisode || started.current || import.meta.env.MODE!=='public-soft-launch') return
    started.current=true
    const store=useGameStore.getState()
    const before=store.save
    if (startEpisode===2) store.startV13Episode2()
    if (startEpisode===3) store.chapter3Action({type:'start-private-v13'})
    if (startEpisode===4) store.chapter4Action({type:'start-private-v13'})
    if (startEpisode===5) store.chapter5Action({type:'start-private-v13'})
    const startedEpisode=useGameStore.getState().save!==before
    void flushGameWrites().then(()=>{
      if (!startedEpisode) setError('Finish the previous episode on this investigation first.')
      else { resumeRuntime(); setPlaying(true) }
    })
  },[ready,recoveryRequired,startEpisode])
  async function saveBeforeExit() {
    try {
      await flushCheckpoint()
      setCloudSaveWarning('')
      return true
    } catch {
      setCloudSaveWarning('Save not confirmed. Check your connection and retry before leaving.')
      return false
    }
  }
  const leave=()=>{
    suspendRuntime()
    setPage('main')
    setPlaying(false)
    void saveBeforeExit()
  }
  const exitDialog=exitPrompt&&<div className="native-exit-backdrop" role="dialog" aria-modal="true" aria-labelledby="native-exit-title"><div><h2 id="native-exit-title">Do you want to leave the game?</h2><p>Your progress is saved on this device.</p><button onClick={()=>setExitPrompt(false)}>CANCEL</button><button onClick={()=>{void saveBeforeExit().then(ok=>{if(ok)void NativeApp.exitApp();else setExitPrompt(false)})}}>LEAVE GAME</button></div></div>
  // Reuse the existing recoverable-save screen, preserving its backup controls.
  if(recoveryRequired)return <><App/>{exitDialog}</>
  if(!ready)return <><div className="boot-message">Opening GREYHAVEN…</div>{exitDialog}</>
  if(developmentToolsEnabled&&!playing&&new URLSearchParams(location.search).has('trace-recovery-preview'))return <TraceRecoveryPreview/>
  const cloudNotice=(cloudRegistrationEnabled && cloudWarning || chapterLoadWarning) ? <div className="cloud-sync-notice" role="status">{cloudWarning||chapterLoadWarning}<button aria-label="Dismiss cloud notice" onClick={()=>{setCloudNameWarning('');setCloudSaveWarning('');setCloudArchiveWarning('');setChapterLoadWarning('')}}>×</button></div> : null
  if(playing)return <><App key={session} beforeExit={saveBeforeExit} onMenu={leave} onChapterSelect={developmentToolsEnabled ? ()=>{suspendRuntime();setPage('chapters');setPlaying(false)} : undefined} startScene={startScene}/>{cloudNotice}{exitDialog}</>
  return <><MainMenu save={save} page={page} onPage={setPage} error={error||saveError||cloudWarning||undefined} onContinue={enter} onBeginChapter2={()=>{if(!compatibilityFixturesEnabled)return;if(!useGameStore.getState().save.chapter2Access)useGameStore.getState().continueChapter2();enter()}} onRestore={async key=>useGameStore.getState().restoreHistorical(key)} onNewGame={async()=>{
    setError('')
    const previous = useGameStore.getState().save.cloudRegistrationRequest
    if (previous) await queueCloudRegistration(previous).catch(()=>undefined)
    const requestId = cloudRegistrationEnabled ? crypto.randomUUID() : undefined
    const ok=await useGameStore.getState().restartStory(requestId)
    if (ok && requestId) void queueCloudRegistration(requestId).catch(()=>undefined)
    if(ok){enter()}else setError(useGameStore.getState().saveError??'Could not start a new investigation.')
    return ok
  }} onReplay={async number=>{setError('');await startSceneReplay(number);setStartScene(number);setSession(s=>s+1);setPlaying(true)}}/>{exitDialog}</>
}






