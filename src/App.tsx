import { V11Trace } from './ui/V11Trace'
import { phoneNotices, type PhoneNotice } from './game/phonePresentation'
import { BulletinBrowser } from './ui/BulletinBrowser'
import { v8ArticleAvailable, v8PrivateNextDue } from './game/openingPrivateV8'
import { isLegacyOpeningFixture } from './game/campaign'
import { investigationBoardAvailable } from './game/masterCaseFile'
import { InvestigationBoardApp } from './ui/MasterCaseFile'
import { MasterTrace } from './ui/MasterTrace'
import { canOpenPublisherInquiry, canOpenScene6Register, hasPublisherReceipt, investigationLocksApply } from './game/investigationAccess'
import { GuidanceDot } from './ui/GuidanceDot'
import { guidanceTarget } from './game/guidance'
import { bulletinLinkReceived } from './game/trace'
import { handlePhoneBack, usePhoneBack } from './ui/usePhoneBack'
import { archiveInstalled, alignedArticle } from './game/archiveOrigin'
import { ArchivePackageSecurity } from './ui/VersionHistoryConversation'
import type { PublicationPage } from './ui/PublicationReference'
import { PublicStoryBrowser } from './ui/PublicStory'
import { armStoryTick } from './game/storyTimer'
import { Chapter1Investigation } from './ui/Chapter1Investigation'
import { FinaleCallOverlay } from './ui/FinaleCallOverlay'
import { chapter1Active, chapter1NextDue } from './game/chapter1'
import { playtestEnabled } from './game/playtest'
import { useEffect, useRef, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import { ArrowRight, Download } from 'lucide-react'
import { useGameStore, runtimeGeneration } from './game/store'
import { readMenuPreferences } from './game/menuPreferences'
import type { Pronouns } from './game/types'
import type { AppId } from './content/phone'
import { storyClockByScene } from './content/e01Slice'
import { downloadBackup } from './game/save'
import { markDevActivity, sampleDevTelemetry } from './game/devTelemetry'
import { HomeScreen } from './ui/HomeScreen'
import { accessNextDue } from './game/chapter2Access'
import { AccessArchive, AccessInstallation } from './ui/Chapter2Access'
import { LockScreen } from './ui/LockScreen'
import { Messenger } from './ui/Messenger'
import { BulletinSlice } from './ui/BulletinSlice'
import { PhoneShell } from './ui/PhoneShell'
import { chapter3Due } from './game/chapter3'
import { actNextDue } from './game/chapter2Finale'
import { PhoneNotifications } from './ui/PhoneNotifications'
import './ui/phone-interaction.css'
import { UtilityApp } from './ui/UtilityApps'
import { useAppearance } from './ui/useAppearance'
import { useAudioPreferences, usePhoneAudio } from './ui/usePhoneAudio'
import { OpeningPrologue } from './ui/OpeningPrologue'
import { CaseNavigation } from './ui/CaseNavigation'
import type { FollowupContact } from './content/characterFollowups'
import './App.css'
import './ui/phone-polish.css'
import './ui/maps-bulletin.css'
import './ui/ios-overhaul.css'
import './ui/mirror.css'
import './ui/settings-polish.css'

/** Development-only entrance for regression tests that exercise authentic pre-v4 saves. */
function LegacySetup({ onFinish }: { onFinish: (name: string, pronouns?: Pronouns) => void }) {
  const [name, setName] = useState('')
  const [pronouns, setPronouns] = useState<Pronouns | ''>('')
  const clean = name.trim().replace(/\s+/g, ' ')
  const valid = clean.length >= 2 && clean.length <= 24
  return <main className="setup"><p className="eyebrow">UNKNOWN NUMBER / GREYHAVEN</p><h1>Someone is trying to reach you.</h1><p>Sophie Mercer has left you a message about her missing brother. Choose your display name to open the conversation.</p><form onSubmit={event => { event.preventDefault(); if (valid) onFinish(clean, pronouns || undefined) }}><label htmlFor="player-name">Your name</label><input id="player-name" maxLength={24} placeholder="Display name" value={name} onChange={event => setName(event.target.value)}/><label htmlFor="pronouns">Pronouns <span>(optional)</span></label><select id="pronouns" value={pronouns} onChange={event => setPronouns(event.target.value as Pronouns | '')}><option value="">Choose later</option><option>she/her</option><option>he/him</option><option>they/them</option><option>prefer not to say</option></select><button className="primary-button" disabled={!valid}>Set up phone <ArrowRight size={19}/></button></form></main>
}

function TracePending({ onHome }: { onHome: () => void }) {
  const [boardOpen, setBoardOpen] = useState(false)
  usePhoneBack(() => setBoardOpen(false), boardOpen)
  if (boardOpen) return <InvestigationBoardApp embedded onHome={() => setBoardOpen(false)}/>
  return <section className="opening-screen" aria-label="TRACE"><h2>TRACE</h2><p>Data recovery interface</p><p>Status: Not connected<br/>Source: Pending verification<br/>Recovered: 0%</p><p>Return to Unknown to discuss the archive.</p><button className="opening-choice" onClick={() => setBoardOpen(true)}>Open Investigation Board</button><button className="opening-primary" onClick={onHome}>HOME</button></section>
}

export default function App({ onMenu, onChapterSelect, startScene, beforeExit }: { beforeExit?: () => Promise<boolean>; onMenu?: () => void; onChapterSelect?: () => void; startScene?: number } = {}) {
  const { save, ready, saveError, recoveryRequired, recoveryRaw, hydrate, reloadPersisted, tick } = useGameStore()
  const installationSeen=useRef(false)
  const v13Campaign = save.deliveredEvents.includes('TA-V13-CAMPAIGN')
  const [entered, setEntered] = useState(startScene!==undefined)
  const masterReplay=!!save.prologue?.scene01?.masterScene01
  const [requestedApp, setApp] = useState<AppId | null>(startScene!==undefined ? masterReplay ? startScene===10?null:'messages' : startScene >= 5 ? 'archive' : 'messages' : null)
  const app = v13Campaign && requestedApp === 'archive' ? 'files' : requestedApp
  const [messagesThread, setMessagesThread] = useState<'ana' | 'noah' | 'professional' | 'desk' | 'unknown' | 'maya' | 'sophie' | FollowupContact | 'group' | 'eli-lucas' | 'maya-lucas' | 'hayes' | 'unknown-number' | 'daniel' | null>(startScene!==undefined ? masterReplay&&[4,5,6,14,15,19].includes(startScene)?'unknown':startScene===12||startScene===20?'group':startScene===13?'lucas':startScene===16?'ana':startScene===17?'eli':startScene===18?'maya':masterReplay&&[8,9].includes(startScene)?'maya':startScene === 2 ? 'group' : 'sophie' : null)
  const [messageOpenRevision,setMessageOpenRevision]=useState(0)
  const [openingHome, setOpeningHome] = useState(false)
  const [publicArticleOpen,setPublicArticleOpen]=useState(false)
  const [publicationTrail,setPublicationTrail]=useState<PublicationPage[]>(['article'])
  const [exitPrompt,setExitPrompt]=useState(false)
  const [leaving,setLeaving]=useState(false)
  const legacyTestMode = isLegacyOpeningFixture()
  const openingActive = !save.prologue?.scene01 && !!save.player && !!save.prologue && save.prologue.dialogueVersion !== 4 && save.prologue.stage !== 'complete' && !openingHome
  const { appearance, setAppearance, theme } = useAppearance()
  const { preferences: audio, setPreferences: setAudio } = useAudioPreferences()
  const soundEvents = [
    ...save.notifications,
    ...(save.prologue?.messages.filter(message => message.sender === 'sophie') ?? []),
    ...(save.prologue?.social?.messages.filter(message => ['sophie','maya','lucas'].includes(message.sender)) ?? []),
    ...save.messages.filter(message => message.sender === 'maya'),
  ]
  const finaleCallPhase=save.chapter1?.inventoryFinaleV2?.phase
  const finaleCallAudioFocus=['ringing','voicemail','call-first','call-second','warning','ending'].includes(finaleCallPhase??'')
  const recoveryAudioFocus=app==='archive'&&save.masterScene05?.traceView==='audio'
  const quietCall=save.chapter4?.blueBoat&&!save.chapter5&&save.chapter4.turn>=2
  usePhoneAudio(recoveryAudioFocus||quietCall?{...audio,effects:false,music:false}:finaleCallAudioFocus?{...audio,music:false}:audio, soundEvents, ready)
  const authoredOpening = !!save.prologue?.scene01
  const criticalCall=['call-first','call-second','warning'].includes(save.chapter1?.inventoryFinaleV2?.phase??'')
  const nextDue = criticalCall?Infinity:Math.min(chapter3Due(save),v8PrivateNextDue(save),actNextDue(save),save.chapter2Recovery?.queue[0]?.dueAt??Infinity,save.chapter2Recovery?.readyAt??Infinity,save.chapter2Discussion?.group.queue[0]?.dueAt??Infinity,save.chapter2Discussion?.lucas?.queue[0]?.dueAt??Infinity,save.chapter2Warning?.queue[0]?.dueAt??Infinity,save.lucasPhoto?.pending?.dueAt??Infinity,save.masterScene04?.pending?.dueAt??Infinity,save.masterScene05?.pending?.dueAt??Infinity,save.masterScene05?.importStartedAt!==undefined&&!save.masterScene05.importComplete?save.masterScene05.importStartedAt+4000:Infinity,save.masterScene06?.pending?.dueAt??Infinity,save.masterScene07?.chat?.pending?.dueAt??Infinity,save.masterScene07?.privacy?.pending?.dueAt??Infinity,save.masterScene08?.pending?.[0]?.dueAt??Infinity,save.masterScene09?.pending?.[0]?.dueAt??Infinity,save.masterScene09?.disclosure?.pending?.[0]?.dueAt??Infinity,chapter1NextDue(save), accessNextDue(save,playtestEnabled), (save.prologue?.scene01 ? save.prologue.scene01.queue : [...save.pendingEvents.filter(event => save.prologue?.flow !== 'mirror-first' || event.id.startsWith('OPEN-V4-')), ...(save.prologue?.queue ?? []), ...(save.prologue?.social?.queue ?? []), ...(save.prologue?.recoverySequence?.queue ?? [])]).reduce((earliest, event) => Math.min(earliest, event.dueAt), Infinity))
  const openingImmediate = save.settings.reduceMotion || readMenuPreferences().reduceMotion || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches)

  useEffect(() => { void hydrate() }, [hydrate])
  useEffect(() => {
    if (ready && entered && app === 'messages' && !openingActive && !publicArticleOpen && messagesThread && messagesThread !== 'professional' && messagesThread !== 'desk') {
      useGameStore.getState().readPhoneThread(messagesThread)
    }
  }, [ready, entered, app, openingActive, publicArticleOpen, messagesThread, save.notifications, save.prologue, save.masterScene04, save.masterScene05, save.masterScene06, save.chapter3, save.chapter4, save.chapter5])
  useEffect(() => {
    if (ready && entered && save.prologue?.scene01?.masterScene01 && save.prologue.scene01.privateScene03?.complete && !save.prologue.scene01.privateV8 && !save.masterScene04) useGameStore.getState().masterScene04Action({type:'start'})
  }, [ready,entered,save.prologue?.scene01?.masterScene01,save.prologue?.scene01?.privateScene03?.complete,save.prologue?.scene01?.privateV8,save.masterScene04])
  useEffect(() => {
    if(save.chapter2Access?.phase==='installing')installationSeen.current=true
    if (!save.chapter2Access?.installCompleted||!installationSeen.current) return
    installationSeen.current=false
    const frame = requestAnimationFrame(() => { setApp(null); setMessagesThread(null) })
    return () => cancelAnimationFrame(frame)
  }, [save.chapter2Access?.installCompleted,save.chapter2Access?.phase])
  useEffect(() => {
    if (!ready || recoveryRequired || !Number.isFinite(nextDue)) return
    const immediate=!!(openingImmediate&&!authoredOpening&&save.prologue?.dialogueVersion!==4&&(save.prologue?.queue?.length||save.prologue?.social?.queue?.length))
    const generation = runtimeGeneration()
    return armStoryTick(nextDue,()=>{if(runtimeGeneration()===generation)tick()},immediate)
  }, [save.prologue?.scene01?.privateV8, save.chapter2Finale, save.chapter1?.flags.length, save.pendingEvents.length, save.chapter2Access?.recovery?.readyAt, save.chapter2Access?.story?.revision, ready, recoveryRequired, nextDue, tick, openingImmediate, authoredOpening, save.prologue?.dialogueVersion, save.prologue?.queue?.length, save.prologue?.social?.queue?.length])
  useEffect(() => {
    const onVisible = () => { if (document.visibilityState === 'visible'&&!['call-first','call-second','warning'].includes(useGameStore.getState().save.chapter1?.inventoryFinaleV2?.phase??'')) tick() }
    document.addEventListener('visibilitychange', onVisible)
    return () => document.removeEventListener('visibilitychange', onVisible)
  }, [tick])
  const back=()=>{
    const current=useGameStore.getState().save
    if(current.chapter1?.archiveOrigin?.securityOpen){useGameStore.getState().originAction({type:'cancel'});return}
    if(publicArticleOpen){
      if(current.chapter1?.publicStory?.tooltip){useGameStore.getState().publicStoryAction({type:'close-tooltip'});return}
      if(publicationTrail.length>1)setPublicationTrail(t=>t.slice(0,-1));else {setPublicArticleOpen(false);if(current.chapter1?.versionHistory?.revision)useGameStore.getState().versionHistoryAction({type:'back'})}
      return
    }
    if(handlePhoneBack())return
    if(app==='archive'&&current.chapter1?.versionHistory?.revision&&current.chapter1.versionHistory.panel!=='home'){useGameStore.getState().versionHistoryAction({type:'back'});return}
    if(app==='archive'&&current.chapter1?.archiveOrigin&&current.chapter1.publicStory?.panel==='index'){useGameStore.getState().originAction({type:'close-index'});return}
    if(app){setApp(null);setMessagesThread(null)}else setExitPrompt(true)
  }
  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') back() }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  })
  useEffect(() => {
    if (!import.meta.env.DEV || !ready || !save.player || recoveryRequired) return
    const mark = () => markDevActivity()
    const sample = () => sampleDevTelemetry(useGameStore.getState().save,app,document.visibilityState === 'visible')
    mark()
    sample()
    document.addEventListener('pointerdown',mark)
    document.addEventListener('keydown',mark)
    document.addEventListener('visibilitychange',sample)
    const timer = window.setInterval(sample,5000)
    return () => { sample(); window.clearInterval(timer); document.removeEventListener('pointerdown',mark); document.removeEventListener('keydown',mark); document.removeEventListener('visibilitychange',sample) }
  }, [ready,save.player,save.e01?.sceneId,save.e01?.e01Complete,app,recoveryRequired])

  if (!ready) return <div className="boot-message">Opening GREYHAVEN…</div>
  if (recoveryRequired) return <div className="boot-message"><div className="recovery"><h1>Save needs attention</h1><p>{saveError}</p><p>Your stored progress has not been overwritten. Download a copy before choosing to reload; any unsaved changes in this tab may be lost.</p>{recoveryRaw !== undefined && <button className="primary-button" onClick={() => void downloadBackup(recoveryRaw)}><Download size={18}/> Download local backup</button>}<button className="recovery-secondary" onClick={() => void reloadPersisted()}>Reload stored save</button></div></div>

  const onHome = () => { if (save.chapter2Access?.phase === 'installing') return; useGameStore.getState().publicStoryAction({type:'device'});setPublicArticleOpen(false); setApp(null); setMessagesThread(null); if (save.prologue && save.prologue.dialogueVersion !== 4 && save.prologue.stage !== 'complete') setOpeningHome(true) }
  const messageNoticeIds = new Set(phoneNotices(save).filter(notice => !['archive','mail','alerts'].includes(notice.thread)).map(notice => notice.id))
  const unread = save.messages.filter(message => message.sender === 'fixture' && message.delivery !== 'read').length + save.notifications.filter(item => !item.read && (messageNoticeIds.has(item.id) || item.id === 'OPEN-GROUP-ADD' || item.id === 'OPEN-V4-FIRST-CONTACT' || item.id.startsWith('TA-S04-') || (/^TA-S(?:1[1-9]|20)-/.test(item.id)) || item.id === 'TA-S03-FIRST-MESSAGE' || item.id.startsWith('OPEN-SECOND-') || item.id.startsWith('OPEN-S01-') || item.id.startsWith('OPEN-V4-') && item.id !== 'OPEN-V4-PENDING-RECOVERY' || item.id.startsWith('OPEN-GROUP-') || item.id.startsWith('ARC-E01-') || item.id.startsWith('C2-') || item.id.startsWith('CH1-') || item.id.startsWith('OPEN-VH-'))).length
  const archiveUnlocked = !v13Campaign && (save.traceCampaign?.flow==='v11' ? !!save.masterScene04?.traceInstalled : !!save.masterScene04?.traceInstalled || !!save.masterScene05?.opened || save.masterScene05?.packageStatus === 'installed' || archiveInstalled(save) || !!save.prologue?.scene01 && save.prologue.scene01.scriptRevision !== 'final-2026-10-23' && (chapter1Active(save) || !!save.prologue.scene01.privateScene03?.complete) || !save.prologue?.scene01 && (save.knowledge.player.includes('archive.invitation.accepted') || !!save.prologue?.restored || save.prologue?.dialogueVersion === 4 && ['recovery','mirror','found','complete'].includes(save.prologue.stage)))
  const storyTime = save.prologue?.scene01 ? new Date(save.prologue.scene01.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : save.prologue && save.prologue.stage !== 'complete'
    ? (save.prologue.stage === 'chat' ? save.prologue.social && ['second','done'].includes(save.prologue.social.phase) ? '08:45' : '08:41' : save.prologue.stage === 'group' ? '08:44' : save.prologue.stage === 'recovery' ? '08:46' : '08:49')
    : save.e01 ? storyClockByScene[save.e01.sceneId] ?? storyClockByScene['E01-S12'] : '08:41'
  const beforeCase = !save.player || !!save.prologue && save.prologue.stage !== 'complete'
  const firstUnread = save.notifications.some(item => item.id === 'OPEN-V4-FIRST-CONTACT' && !item.read)
  const useOptionalArticle = !!save.storyDate && v8ArticleAvailable(save)
  const openPublicArticle = () => {setPublicationTrail(['article']);if(useOptionalArticle){useGameStore.getState().openBulletinArticle();setPublicArticleOpen(true);return}useGameStore.getState().versionHistoryAction({type:'panel',panel:'public'});useGameStore.getState().publicStoryAction({type:'open-article'});if(v8ArticleAvailable(useGameStore.getState().save)||useGameStore.getState().save.chapter1?.publicStory?.flags.includes('article-opened'))setPublicArticleOpen(true)}
  const content = !entered ? <LockScreen onContinue={() => { setEntered(true); if (!legacyTestMode) useGameStore.getState().startPhone() }} onOpenMessage={legacyTestMode ? undefined : () => { useGameStore.getState().openSophiePrivate(); setEntered(true); setMessagesThread('sophie'); setApp('messages') }} time={legacyTestMode ? storyTime : undefined} sophieWaiting={legacyTestMode && !save.player && !save.prologue || firstUnread} legacyTestMode={legacyTestMode}/> : legacyTestMode && !save.player && !save.prologue ? <LegacySetup onFinish={(name, pronouns) => useGameStore.getState().register(name, pronouns)}/> : openingActive ? <OpeningPrologue onHome={onHome}/> : publicArticleOpen && useOptionalArticle ? <BulletinBrowser date={save.storyDate!} close={()=>setPublicArticleOpen(false)}/> : publicArticleOpen ? <PublicStoryBrowser page={publicationTrail.at(-1)} onPage={page=>setPublicationTrail(t=>[...t,page])} onClose={()=>{if(publicationTrail.length>1)setPublicationTrail(t=>t.slice(0,-1));else {setPublicArticleOpen(false);if(save.chapter1?.versionHistory?.revision)useGameStore.getState().versionHistoryAction({type:'back'})}}}/> : app === 'board' && !save.prologue?.scene01?.masterScene01 && investigationBoardAvailable(save) ? <InvestigationBoardApp onHome={onHome}/> : app === 'archive' && save.traceCampaign?.flow==='v11' && save.masterScene04?.traceInstalled ? <V11Trace onHome={onHome}/> : app === 'archive' && save.masterScene04?.traceInstalled && !save.masterScene05 ? <TracePending onHome={onHome}/> : app === 'archive' && save.masterScene05?.packageStatus === 'installed' ? <MasterTrace onHome={onHome}/> : app === 'archive' && chapter1Active(save) ? <Chapter1Investigation onHome={onHome} onChapterSelect={onChapterSelect}/> : app === 'archive' && save.prologue?.scene01?.privateScene03?.complete ? <AccessArchive onHome={onHome}/> : save.prologue?.scene01 && app && !['messages','contacts','photos','notes','calendar','settings','alerts','calls','maps','files','mail'].includes(app) ? <Messenger onHome={onHome}/> : app === 'messages' ? <Messenger key={`${messagesThread ?? 'inbox'}:${messageOpenRevision}`} onHome={onHome} initialThread={messagesThread} onThreadChange={setMessagesThread}/> : app === 'archive' && !save.prologue?.scene01 && save.prologue?.dialogueVersion === 4 && ['recovery','mirror'].includes(save.prologue.stage) ? <OpeningPrologue onHome={onHome}/> : app === 'bulletin' && !legacyTestMode ? <Messenger onHome={onHome}/> : app === 'bulletin' && !beforeCase ? <BulletinSlice back={onHome}/> : app ? <UtilityApp app={app} back={onHome} appearance={appearance} setAppearance={setAppearance} audio={audio} setAudio={setAudio} onMenu={onMenu} onRestart={() => { setEntered(false); setApp(null); setMessagesThread(null); setOpeningHome(false) }}/> : <HomeScreen onMenu={onMenu} name={save.player?.name ?? 'Your'} open={id => { if (!legacyTestMode && id === 'bulletin') {if(bulletinLinkReceived(useGameStore.getState().save))openPublicArticle();return} if (!legacyTestMode && id === 'search' || save.prologue?.scene01 && id==='bulletin') return; if (id === 'archive' && !archiveUnlocked && !(!save.prologue?.scene01 && save.prologue?.dialogueVersion === 4 && ['recovery','mirror'].includes(save.prologue.stage))) return; if (save.prologue?.stage === 'mirror' && id === 'archive' && save.prologue.dialogueVersion !== 4) { setOpeningHome(false); setApp(null); return } setApp(id) }} unread={unread} alertsUnread={save.notifications.filter(item => item.id === 'OPEN-V4-PENDING-RECOVERY' && !item.read).length} archiveBadge={alignedArticle(save)?save.chapter1?.archiveOrigin?.installed&&!save.chapter1.archiveOrigin.initialInspected?1:0:save.chapter1?.publicStory?.flags.includes('index-available')&&!save.chapter1.publicStory.flags.includes('index-opened')?1:0} archiveUnlocked={archiveUnlocked} bulletinEnabled={legacyTestMode} scene01Mode={!!save.prologue?.scene01} onContinueInvestigation={!save.prologue?.scene01 && !legacyTestMode && save.prologue?.restored && save.prologue.stage === 'complete' ? () => { useGameStore.getState().continueMessageFlow(); setApp('archive') } : undefined} storyMode={legacyTestMode && !!save.e01 && !beforeCase} onLock={() => setEntered(false)}/>

  const guidance=guidanceTarget(save)
  return <PhoneShell homeGuidance={<GuidanceDot save={save} active={!!guidance&&entered&&!openingActive&&guidance.app!==(publicArticleOpen?'bulletin':app)}/>} onHome={onHome} onExitRequest={()=>setExitPrompt(true)} isHome={!app && !openingActive && !publicArticleOpen && entered} theme={theme} reduceMotion={save.settings.reduceMotion || readMenuPreferences().reduceMotion} storyTime={save.prologue?.scene01 || !legacyTestMode && !save.prologue ? undefined : storyTime} surface={!entered ? 'lock' : !app && !openingActive && !publicArticleOpen ? 'home' : 'app'} screenKey={!entered ? 'lock' : openingActive ? 'opening' : app ?? 'home'} overlay={<>{!v13Campaign&&<><ArchivePackageSecurity/><FinaleCallOverlay openScene={()=>setApp('archive')}/></>}{save.chapter2Access?.phase === 'installing' && <AccessInstallation/>}{legacyTestMode ? undefined : <PhoneNotifications save={save} activeThread={entered && app === 'messages' && !openingActive && !publicArticleOpen ? messagesThread as PhoneNotice['thread'] | null : null} onDismiss={notice => { if (notice.id === 'CH1-SENDER-FIRST') useGameStore.getState().actIAction('later') }} onOpen={notice => { if(notice.id==='CH1-S06-LEAD')useGameStore.getState().correctionsDeskAction({type:'enter'});if(notice.id==='CH1-S07-LEAD')useGameStore.getState().sourceAction(7,{type:'enter'});if(notice.id==='EV-S07-NORA-PRO-REPLY-001'&&useGameStore.getState().save.chapter1?.byline?.flowRevision==='2026-10-31'){useGameStore.getState().sourceAction(7,{type:'thread',thread:'professional'});setMessagesThread('professional');setMessageOpenRevision(value=>value+1);setEntered(true);setApp('messages');return} if(notice.id==='EV-S07-NORA-PRO-REPLY-001'||notice.id==='EV-S08-CIVIC-ROUTE-REPLY-001'||notice.id==='EV-S09-SERIES-DESK-REPLY-001'||notice.id==='EV-S10-CATALOGUE-DESK-REPLY-001'){const n=notice.id.includes('S10')?10:notice.id.includes('S07')?7:notice.id.includes('S08')?8:9;useGameStore.getState().sourceAction(n,{type:'enter'});useGameStore.getState().sourceAction(n,{type:'thread',thread:n===7?'professional':'civic'})} if(notice.id==='EV-S06-DESK-REPLY-001'&&notice.thread!=='mail'){useGameStore.getState().correctionsDeskAction({type:'enter'});useGameStore.getState().correctionsDeskAction({type:'thread',thread:'desk'})} setPublicArticleOpen(false);if (notice.thread === 'sophie') useGameStore.getState().openSophiePrivate(); setEntered(true); if (notice.thread === 'archive') setApp(v13Campaign?'files':'archive'); else if (notice.thread === 'mail') setApp('mail'); else if (notice.thread === 'alerts') setApp('alerts'); else { setMessagesThread(notice.thread); setMessageOpenRevision(value=>value+1); setApp('messages') } }}/> }{exitPrompt&&<div className="access-modal" role="dialog" aria-modal="true" aria-label="Exit game confirmation"><div><h2>Are you sure you want to exit the game?</h2><p>Your progress is saved on this device.</p><button className="opening-choice" disabled={leaving} onClick={()=>setExitPrompt(false)}>CANCEL</button>{onMenu&&<button className="opening-choice" disabled={leaving} onClick={onMenu}>MAIN MENU</button>}<button className="opening-primary" disabled={leaving} onClick={async()=>{
    setLeaving(true)
    try {
      const saved = !beforeExit || await beforeExit()
      setExitPrompt(false)
      if (!saved) return
      if (Capacitor.isNativePlatform()) void CapacitorApp.exitApp()
      else {setEntered(false);setApp(null)}
    } finally {setLeaving(false)}
  }}>{leaving?'SAVING…':'EXIT GAME'}</button></div></div>}</>}>{saveError && <div className="save-error" role="alert">Save warning: {saveError}. Download a backup in Settings.</div>}<CaseNavigation.Provider value={{ openCaseFiles: () => {setPublicArticleOpen(false);setApp('files')}, openProfessional: () => {setPublicArticleOpen(false);setMessagesThread('professional');setMessageOpenRevision(value=>value+1);setApp('messages')}, openDesk: () => {setPublicArticleOpen(false);setMessagesThread('desk');setMessageOpenRevision(value=>value+1);setApp('messages')}, openMaya: () => { setMessagesThread('maya'); setApp('messages') }, openSophie: () => { setPublicArticleOpen(false);useGameStore.getState().openSophiePrivate(); setMessagesThread('sophie'); setApp('messages') }, openCharacter: contact => {setPublicArticleOpen(false); setMessagesThread(contact); setApp('messages') }, openBulletin: () => setApp(legacyTestMode ? 'bulletin' : 'messages'), openTraceTracker: () => {if(v13Campaign)return;if(!archiveInstalled(useGameStore.getState().save))return;useGameStore.getState().pauseSophiePrivate();useGameStore.getState().traceAction({type:'tab',tab:'tracker'});setPublicArticleOpen(false);setApp('archive')}, openArchive: () => {if(v13Campaign)return;const current=useGameStore.getState().save;if(current.masterScene05?.packageStatus!=='installed'&&!archiveInstalled(current)&&!(current.traceCampaign?.flow==='v11'&&current.masterScene04?.traceInstalled))return;setPublicArticleOpen(false);setApp('archive')}, openPublication: page=>{const current=useGameStore.getState().save;if(page==='register'&&!canOpenScene6Register(current)||page==='form'&&investigationLocksApply(current)&&!canOpenPublisherInquiry(current)&&!hasPublisherReceipt(current))return;useGameStore.getState().pauseSophiePrivate();if(page==='register'){useGameStore.getState().correctionsDeskAction({type:'enter'});useGameStore.getState().correctionsDeskAction({type:'panel',panel:'register'})}else if(page==='form'&&investigationLocksApply(useGameStore.getState().save)){useGameStore.getState().correctionsDeskAction({type:'panel',panel:'form'})}else if(page==='author'){useGameStore.getState().sourceAction(7,{type:'enter'});useGameStore.getState().sourceAction(7,{type:'panel',panel:'article'});useGameStore.getState().sourceAction(7,{type:'panel',panel:'profile'})}else useGameStore.getState().versionHistoryAction({type:'panel',panel:page==='article'?'public':page});setPublicationTrail([page]);setPublicArticleOpen(true)}, openPublicArticle, openCallThread: thread => {setPublicArticleOpen(false);setMessagesThread(thread);setMessageOpenRevision(value=>value+1);setApp('messages')}, openGroup: () => { setMessagesThread('group'); setApp('messages') } }}>{content}</CaseNavigation.Provider></PhoneShell>
}
