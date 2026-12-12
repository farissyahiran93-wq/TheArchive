import { migrateV13BeforeCipher } from './v13Migration'
import { recordTraceTelemetry } from './cloudTelemetry'
import { markPhoneThreadRead, type PhoneNotice } from './phonePresentation'
import { chapter3Action, chapter4Action, chapter5Action, type Chapter3Action } from './chapter3'
import { campaignRecoveryAction, migrateCampaignRecovery, type CampaignRecoveryAction } from './campaignRecovery'
import { captureStoryDate } from './storyDate'
import { privateV8Action, tickPrivateV8, type PrivateV8Action } from './openingPrivateV8'
import { canContinueCampaign, compatibilityFixturesEnabled, isLegacyOpeningFixture } from './campaign'
import { developmentToolsEnabled } from './development'
import { originAction } from './archiveOrigin'
import { traceAction, type TraceAction } from './trace'
import { sourceAction, type SourceAction, type SourceScene, readingSource } from './sourceInvestigation'
import { correctionsDeskAction, resumeScene0607, type DeskAction } from './scene06'
import { starredNumberAction, type StarredAction } from './starredNumberV2'
import { lastCheckInAction, type LastCheckInAction } from './lastCheckInV2'
import { secondaryCardAction, type SecondaryCardAction } from './secondaryCardV2'
import { inventoryFinaleAction, type InventoryFinaleAction } from './inventoryFinaleV2'
import { versionHistoryAction, type VersionHistoryAction } from './scene05'
import { chapter1Action, type Chapter1Action } from './chapter1'
import { masterScene04Action, usesScene04ToolPreview, type MasterScene04Action } from './masterScene04'
import { masterScene05Action, type MasterScene05Action } from './masterScene05'
import { masterCaseFileAction, type MasterCaseFileAction } from './masterCaseFile'
import { masterScene06Action, type MasterScene06Action } from './masterScene06'
import { masterScene07Action, type MasterScene07Action } from './masterScene07'
import { masterScene08Action, type MasterScene08Action } from './masterScene08'
import { masterScene09Action, type MasterScene09Action } from './masterScene09'
import { finaleAction, type FinaleAction } from './chapter2Finale'
import { chapter2RecoveryAction, type Chapter2RecoveryAction } from './chapter2Recovery'
import { chapter2DiscussionAction, type DiscussionAction } from './chapter2Discussion'
import { beginV13PrivateEpisode2, chapter2WarningAction } from './chapter2Warning'
import { masterScene10Action, type MasterScene10Action } from './masterScene10'
import { advanceMasterContinuations } from './masterContinuations'
import { familyPhotoAction, type FamilyPhotoAction } from './familyPhoto'
import { lucasPhotoAction, type LucasPhotoAction } from './lucasPhoto'
import { playtestEnabled } from './playtest'
import { reunionAction } from './chapter2Reunion'
import { saveMirrorEvidence, linkMirrorEvidence, unlinkMirrorEvidence, navigateMirror } from './mirror'
import { continueFromChapter1, chapter2Access, type AccessAction } from './chapter2Access'
import { publicStoryAction, type PublicStoryAction, actIAction, draftActIChoice, draftGroupName, type ActIAction, beginScene01, beginScene02, deliverScene01, draftScene03Choice, markScene01Read, openScene03, pauseScene03, resumeScene02, scene01Invitation, sendScene01Choice } from './scene01'
import { continueMessageFlow, sendRecoveryReply, swapRecoveryCards, hintRecovery, assistRecovery, resetRecovery, verifyRecovery, retainRecovery } from './recoverySequence'
import { deliverPhoneOpeningEvent, deliverOpening, compareMirrorIndex, finishOpening, inspectMirrorDetail, revealMirrorHint, unlockMirrorRecord, inspectMirrorRecord, inspectRecoveryOffer, readDanielNote, replyToSophie, restoreDanielMirror, sendGroupChoice, markOpeningRead, startPhoneOpening, sendOpeningName, decidePendingRecovery } from './opening'
import type { MirrorArea, MirrorLockId } from '../content/opening'
import { create } from 'zustand'
import { dueEvent, enterFixture, markMessagesRead, registerPlayer, sendFixtureChoice } from './engine'
import { archiveAndReplaceGame, clearPendingSave, discardPendingSave, loadGame, restoreHistoricalSave, stagePendingSave, writeGame } from './save'
import { newGame, type GameSave, type Pronouns } from './types'
import { linkBoardPair, unlinkBoardPair, type BoardSourceId } from './board'
import { advanceSlice, answerComparison, answerEditor, beginSlice, inspectPreview, openSliceInbox, readBrief, readSliceMessages, recheckComparison, saveLead, sendS11Choice, sendTip, setS11Draft, setTipDraft, showComparisonHint } from './slice'
import { answerSourceStatus, askMayaAboutRow, closeShareWithoutSend, continueToEditorNote, continueToPermissionSheet, continueToShare, decideConnection, draftPhase03b, enterAfterEditor, enterPublicSources, inspectSourceStatus, onEditorChecked, openOptionalConnections, reopenConnections, sendPhase03b, showEditorHint, showSourceStatusHint } from './phase03b'
import { answerS20Approval, answerS22, classifyS21, finishS19, finishS23, finishS24, inspectS20Notice, labelS19Date, matchS23Source, openS23Result, placeS21Card, recordS19Observation, resetS21Order, setS23Query } from './phase03b'
import { checkS28, checkS30Role, citeS29, completeS30, finishS28, openS28Directory, openS28Page, recordS27Review, requestS28Correction, saveS29Finding, saveS30Question, selectS27Scope, submitS27Request } from './phase03b'
import { continuePublicWithoutTip, keepS26Private, openLateTip, openS25Checkin, openS26Frame, returnToFinding, returnToS27, viewS24Note } from './phase03b'
import { answerGroupFollowup, readFollowup, scheduleGroupProposal, scheduleMayaReferral, sendFollowupChoice, sendFollowupIntro } from './characterFollowups'
import type { FollowupContact } from '../content/characterFollowups'
import { captureSceneEntries, libraryScenesForSave, prepareReplay, sceneComplete, sceneVisited, snapshotKey } from './sceneLibrary'
import { normalizeSave } from './engine'

interface GameStore {
  traceAction: (action: TraceAction) => void
  sourceAction: (scene:SourceScene,action:SourceAction)=>void
  correctionsDeskAction: (action: DeskAction) => void
  starredNumberAction: (action: StarredAction) => void
  lastCheckInAction: (action: LastCheckInAction) => void
  secondaryCardAction: (action: SecondaryCardAction) => void
  inventoryFinaleV2Action: (action: InventoryFinaleAction) => void
  originAction: (action:Parameters<typeof originAction>[1])=>void
  versionHistoryAction: (action: VersionHistoryAction) => void
  publicStoryAction: (action: PublicStoryAction) => void
  actIAction: (action: ActIAction) => void
  draftActI: (choiceId: string) => void
  draftGroupName: (name: string) => void
  chapter1Action: (action: Chapter1Action) => void
  startV13Episode2: () => void
  continueChapter2: () => void
  accessAction: (action: AccessAction) => void
  sendScene01: (id: string, name?: string) => void
  scene01Invitation: (action: 'accept' | 'join' | 'dismiss' | 'show' | 'decline') => void
  masterScene04Action: (action: MasterScene04Action) => void
  masterScene05Action: (action: MasterScene05Action) => void
  masterCaseFileAction: (action: MasterCaseFileAction) => void
  masterScene06Action: (action: MasterScene06Action) => void
  masterScene07Action: (action: MasterScene07Action) => void
  masterScene08Action: (action: MasterScene08Action) => void
  masterScene09Action: (action: MasterScene09Action) => void
  chapter2FinaleAction: (action: FinaleAction) => void
  chapter2RecoveryAction: (action: Chapter2RecoveryAction) => void
  chapter2DiscussionAction: (action: DiscussionAction) => void
  chapter2WarningAction: (action: Parameters<typeof chapter2WarningAction>[1]) => void
  masterScene10Action: (action: MasterScene10Action) => void
  familyPhotoAction: (action: FamilyPhotoAction) => void
  lucasPhotoAction: (action: LucasPhotoAction) => void
  openSophiePrivate: () => void
  pauseSophiePrivate: () => void
  draftSophiePrivate: (choiceId: string) => void
  continueMessageFlow: () => void
  sendRecoveryReply: (id: string) => void
  swapRecoveryCards: (a: number, b: number) => void
  hintRecovery: () => void
  assistRecovery: () => void
  resetRecovery: () => void
  verifyRecovery: () => void
  retainRecovery: () => void
  save: GameSave
  ready: boolean
  saveError: string | null
  recoveryRequired: boolean
  recoveryRaw: unknown
  hydrate: () => Promise<void>
  reloadPersisted: () => Promise<void>
  register: (name: string, pronouns?: Pronouns) => void
  startPhone: () => void
  sendOpeningName: (name: string) => void
  decidePendingRecovery: (decision: 'accepted' | 'rejected' | 'retry') => void
  openFixture: () => void
  replySophie: (choice: string) => void
  sendGroup: (choice: string) => void
  readPhoneThread: (thread: PhoneNotice['thread']) => void
  readOpening: (thread: 'sophie' | 'group') => void
  readDanielNote: () => void
  inspectRecovery: () => void
  restoreMirror: () => void
  inspectMirror: (area: MirrorArea) => void
  inspectMirrorDetail: (area: MirrorArea, title: string) => void
  unlockMirror: (id: MirrorLockId, answer: string) => void
  mirrorHint: (id: MirrorLockId) => void
  saveMirrorEvidence: (id: string) => void
  linkMirrorEvidence: (a: string, b: string) => void
  unlinkMirrorEvidence: (key: string) => void
  navigateMirror: (id?: string) => void
  compareMirrorIndex: () => void
  finishOpening: () => void
  openBulletinArticle: () => void
  chapter3Action: (action:Chapter3Action) => void
  chapter4Action: (action:Chapter3Action) => void
  chapter5Action: (action:Chapter3Action) => void
  campaignRecoveryAction: (action: CampaignRecoveryAction) => void
  privateV8Action: (action: PrivateV8Action) => void
  tick: () => void
  send: (choiceId: string) => void
  readMessages: () => void
  setReduceMotion: (value: boolean) => void
  restartStory: (cloudRegistrationRequest?: string) => Promise<boolean>
  attachCloudRegistration: (requestId: string) => void
  restoreHistorical: (key:string) => Promise<boolean>
  beginEpisodeSlice: () => void
  nextSliceScene: () => void
  openBrief: () => void
  inspectPreview: () => void
  compare: (answer: string) => void
  recheckComparison: () => void
  hint: () => void
  saveLead: (choiceId: string) => void
  setTip: (mode: 'anonymous' | 'handle', handle: string) => void
  sendTip: () => void
  openSliceInbox: () => void
  sendS11: (choiceId: string) => void
  draftS11: (choiceId?: string) => void
  answerEditor: (answer: string) => void
  readSliceMessages: () => void
  sendFollowupIntro: (contact: FollowupContact) => void
  sendFollowupChoice: (contact: FollowupContact, choiceId: string) => void
  readFollowup: (contact: FollowupContact) => void
  editorHint: () => void
  enterAfterEditor: () => void
  askMayaAboutRow: () => void
  continueToShare: () => void
  draftPhase03b: (id?: string) => void
  sendPhase03b: () => void
  closeShareWithoutSend: () => void
  continueToEditorNote: () => void
  openOptionalConnections: () => void
  continueToPermissionSheet: () => void
  decideConnection: (kind: 'messages' | 'archive', accept: boolean) => void
  enterPublicSources: () => void
  reopenConnections: () => void
  inspectSourceStatus: (source: 'preview' | 'current' | 'notice') => void
  showSourceStatusHint: () => void
  answerSourceStatus: (answer: string) => void
  recordS19Observation: (answer: string) => void
  labelS19Date: (index: number, label: string) => void
  finishS19: () => void
  inspectS20Notice: () => void
  answerS20Approval: (answer: string) => void
  placeS21Card: (card: string) => void
  resetS21Order: () => void
  classifyS21: (answer: string) => void
  answerS22: (kind: 'alternative' | 'test', answer: string) => void
  setS23Query: (query: string) => void
  openS23Result: (id: string) => void
  matchS23Source: (id: string) => void
  finishS23: () => void
  finishS24: (viewed: boolean) => void
  viewS24Note: () => void
  selectS27Scope: (scope: 'redacted' | 'residents' | 'logs') => void
  submitS27Request: () => void
  recordS27Review: () => void
  requestS28Correction: () => void
  openS28Page: (page: number) => void
  openS28Directory: () => void
  checkS28: (kind: 'office' | 'lineage' | 'pages' | 'transfer', choice: string) => Promise<void>
  finishS28: () => Promise<void>
  citeS29: (source: string) => void
  saveS29Finding: () => void
  checkS30Role: () => void
  saveS30Question: (answer: string) => void
  completeS30: () => void
  openS25Checkin: () => void
  openS26Frame: () => void
  returnToS27: () => void
  keepS26Private: () => void
  continuePublicWithoutTip: () => void
  openLateTip: () => void
  returnToFinding: () => void
  linkBoardPair: (a: BoardSourceId, b: BoardSourceId) => void
  unlinkBoardPair: (key: string) => void
}

let writeQueue = Promise.resolve()
let queuedWrite: { save: GameSave; expectedRevision: number; receipt: ReturnType<typeof stagePendingSave> } | undefined
let writing = false
let hydration: Promise<void> | undefined
let restarting = false
let runtimeSuspended = false
let sessionGeneration = 0
const journalWarning = 'Temporary recovery backup unavailable; keep this screen open until saving finishes'
export function suspendRuntime() { runtimeSuspended = true; sessionGeneration++ }
export function resumeRuntime() { runtimeSuspended = false; sessionGeneration++ }
export const runtimeGeneration = () => sessionGeneration
export async function flushGameWrites() {
  do { await writeQueue } while (writing || queuedWrite)
}

function drainGameWrites() {
  if (writing) return
  writing = true
  writeQueue = (async () => {
    try {
      while (queuedWrite && !useGameStore.getState().recoveryRequired) {
        const next = queuedWrite
        queuedWrite = undefined
        await writeGame(next.save,next.expectedRevision,next.receipt)
        clearPendingSave(next.save.saveRevision ?? 0)
        if (!queuedWrite && useGameStore.getState().save.saveRevision === next.save.saveRevision && useGameStore.getState().saveError === journalWarning) {
          useGameStore.setState({ saveError: null })
        }
      }
    } catch (error) {
      queuedWrite = undefined
      useGameStore.setState({ saveError: error instanceof Error ? error.message : 'Save failed', recoveryRequired: true, recoveryRaw: useGameStore.getState().save })
    } finally {
      if (useGameStore.getState().recoveryRequired) queuedWrite = undefined
      writing = false
    }
  })()
}
/** Rewind the primary save atomically to an actual recorded scene entry. */
export async function startSceneReplay(number: number): Promise<void> {
  if (!developmentToolsEnabled) throw new Error('Scene replay is unavailable in this build.')
  if (restarting) throw new Error('Another save operation is active.')
  restarting=true
  suspendRuntime()
  try {
    await writeQueue
    const {save,recoveryRequired}=useGameStore.getState()
    if(recoveryRequired)throw new Error('Resolve the save warning before starting again.')
    if(!compatibilityFixturesEnabled&&!canContinueCampaign(save))throw new Error('This save can be exported or archived by starting a new game.')
    const scene=libraryScenesForSave(save).find(item=>item.number===number)
    if(!scene||!sceneVisited(save,number))throw new Error('This scene has not been discovered.')
    const id=snapshotKey(save,scene),entry=save.replayEntries?.[id]
    if(!entry||!Number.isFinite(entry.capturedAt)||entry.save.replayEntries)throw new Error('No reliable scene-entry checkpoint is available for this save.')
    const snapshot=normalizeSave(entry.save)
    if(!sceneVisited(snapshot,number)||sceneComplete(snapshot,number))throw new Error('The scene checkpoint cannot be used safely.')
    if(number===5&&snapshot.prologue?.scene01?.masterScene01&&!usesScene04ToolPreview(snapshot.masterScene04))throw new Error('This Scene 5 checkpoint uses the earlier archive-first story. Restart Scene 4 to create a compatible TRACE-first checkpoint.')
    const checkpoints:NonNullable<GameSave['replayEntries']>={}
    for(const item of libraryScenesForSave(save).filter(item=>item.number<=number)){const key=snapshotKey(save,item),checkpoint=save.replayEntries?.[key];if(checkpoint)checkpoints[key]=checkpoint}
    const revision=save.saveRevision??0
    const selected=normalizeSave({...prepareReplay({...entry,save:snapshot},Date.now(),number),settings:save.settings,replayEntries:checkpoints,saveRevision:revision+1})
    // Replay rewinds local state and must not replace an existing cloud playthrough.
    if (save.cloudRegistrationRequest || save.cloudSyncSuspended || selected.cloudRegistrationRequest) selected.cloudSyncSuspended = true
    delete selected.cloudRegistrationRequest
    await writeGame(selected,revision)
    discardPendingSave()
    useGameStore.setState({save:selected,saveError:null})
  } finally { restarting=false;resumeRuntime() }
}
function commit(next: GameSave) {
  if (restarting || runtimeSuspended) return
  if (useGameStore.getState().recoveryRequired) return
  const current = useGameStore.getState().save
  next = advanceMasterContinuations(next)
  if (next === current) return
  if (developmentToolsEnabled || !next.traceCampaign) next = captureSceneEntries(current, next)
  const expectedRevision = current.saveRevision ?? 0
  const revised = { ...next, saveRevision: expectedRevision+1 }
  const receipt = stagePendingSave(revised,expectedRevision)
  useGameStore.setState({ save: revised, saveError: receipt ? null : journalWarning })
  queuedWrite = { save: revised, expectedRevision: queuedWrite?.expectedRevision ?? expectedRevision, receipt }
  drainGameWrites()
}

export const useGameStore = create<GameStore>((set, get) => ({
  startV13Episode2: () => commit(beginV13PrivateEpisode2(get().save)),
  masterScene04Action: action => commit(masterScene04Action(get().save,action)),
  masterScene05Action: action => commit(masterScene05Action(get().save,action)),
  masterCaseFileAction: action => commit(masterCaseFileAction(get().save,action)),
  masterScene06Action: action => commit(masterScene06Action(get().save,action)),
  masterScene07Action: action => commit(masterScene07Action(get().save,action)),
  masterScene08Action: action => commit(masterScene08Action(get().save,action)),
  masterScene09Action: action => commit(masterScene09Action(get().save,action)),
  chapter2FinaleAction: action => commit(finaleAction(get().save, action)),
  chapter2RecoveryAction: action => commit(chapter2RecoveryAction(get().save, action)),
  chapter2DiscussionAction: action => commit(chapter2DiscussionAction(get().save, action)),
  chapter2WarningAction: action => commit(chapter2WarningAction(get().save, action)),
  masterScene10Action: action => commit(masterScene10Action(get().save,action)),
  familyPhotoAction: action => commit(familyPhotoAction(get().save,action)),
  lucasPhotoAction: action => commit(lucasPhotoAction(get().save,action)),
  traceAction: action => commit(traceAction(get().save,action)),
  chapter1Action: action => commit(chapter1Action(get().save, action)),
  continueChapter2: () => commit(continueFromChapter1(get().save, Date.now())),
  accessAction: action => commit(chapter2Access(get().save, action, Date.now(), playtestEnabled)),
  sourceAction: (scene,action) => commit(sourceAction(get().save,scene,action)),
  correctionsDeskAction: action => commit(correctionsDeskAction(get().save,action)),
  starredNumberAction: action => commit(starredNumberAction(get().save,action)),
  lastCheckInAction: action => commit(lastCheckInAction(get().save,action)),
  secondaryCardAction: action => commit(secondaryCardAction(get().save,action)),
  inventoryFinaleV2Action: action => commit(inventoryFinaleAction(get().save,action)),
  originAction: action => commit(originAction(get().save,action)),
  versionHistoryAction: action => commit(versionHistoryAction(get().save,action)),
  publicStoryAction: action => commit(publicStoryAction(get().save,action)),
  actIAction: action => commit(actIAction(get().save, action)),
  draftActI: choiceId => commit(draftActIChoice(get().save, choiceId)),
  draftGroupName: name => commit(draftGroupName(get().save, name)),
  sendScene01: (id, name) => commit(sendScene01Choice(get().save, id, name)),
  scene01Invitation: action => commit(scene01Invitation(get().save, action)),
  openSophiePrivate: () => commit(openScene03(get().save)),
  pauseSophiePrivate: () => commit(pauseScene03(get().save)),
  draftSophiePrivate: choiceId => commit(draftScene03Choice(get().save, choiceId)),
  continueMessageFlow: () => commit(continueMessageFlow(get().save)),
  sendRecoveryReply: id => commit(sendRecoveryReply(get().save, id)),
  swapRecoveryCards: (a, b) => commit(swapRecoveryCards(get().save, a, b)),
  hintRecovery: () => commit(hintRecovery(get().save)),
  assistRecovery: () => commit(assistRecovery(get().save)),
  resetRecovery: () => commit(resetRecovery(get().save)),
  verifyRecovery: () => commit(verifyRecovery(get().save)),
  retainRecovery: () => commit(retainRecovery(get().save)),
  save: newGame(), ready: false, saveError: null, recoveryRequired: false, recoveryRaw: undefined,
  hydrate: async () => {
    if (get().ready) return
    if (hydration) return hydration
    hydration = (async () => {
      const result = await loadGame()
      set({ save: result.save, ready: true, saveError: result.error ?? null, recoveryRequired: result.recoveryRequired ?? false, recoveryRaw: result.raw })
      if(!compatibilityFixturesEnabled&&!canContinueCampaign(result.save))return
    if(!result.recoveryRequired){const continued=advanceMasterContinuations(compatibilityFixturesEnabled?result.save:migrateV13BeforeCipher(migrateCampaignRecovery(result.save)));if(continued!==result.save){commit(continued);result.save=get().save}}
      if(!result.recoveryRequired){const migrated=resumeScene0607(result.save,Date.now());if(migrated!==result.save){commit(migrated);result.save=get().save}}
      if (!result.recoveryRequired && result.save.prologue?.scene01?.invitation === 'joined' && !result.save.prologue.scene01.groupScript && !result.save.prologue.scene01.masterScene01) { commit(beginScene02(result.save)); return }
      if (!result.recoveryRequired && result.save.prologue?.scene01?.nodeId === 'OPEN-S02-SOURCE-BOUNDARY') { commit(resumeScene02(result.save)); return }
      if (!result.recoveryRequired && (result.save.prologue?.scene01?.privateScene03?.reading || result.save.chapter1?.archiveOrigin?.reading || result.save.chapter1?.versionHistory?.reading || result.save.chapter1?.correctionsDesk?.reading || readingSource(result.save))) { commit(pauseScene03(result.save)); return }
    if (!result.recoveryRequired && result.save.chapter2Access?.story?.active) { commit(reunionAction(result.save,{type:'story-close',thread:result.save.chapter2Access.story.active},Date.now())); return }
      if (!result.recoveryRequired && !isLegacyOpeningFixture() && (result.save.prologue || result.save.player) && !result.save.prologue?.scene01) commit(beginScene01(result.save))
      else if (!result.recoveryRequired && !result.save.prologue?.scene01 && result.save.prologue?.dialogueVersion === 4 && result.save.prologue.stage === 'complete' && !result.save.e01) commit(beginSlice(result.save))
    })()
    try { await hydration } finally { hydration = undefined }
  },
  reloadPersisted: async () => {
    await writeQueue
    discardPendingSave()
    const result = await loadGame()
    set({ save: result.save, ready: true, saveError: result.error ?? null, recoveryRequired: result.recoveryRequired ?? false, recoveryRaw: result.raw })
    if(!compatibilityFixturesEnabled&&!canContinueCampaign(result.save))return
    if(!result.recoveryRequired){const continued=advanceMasterContinuations(compatibilityFixturesEnabled?result.save:migrateV13BeforeCipher(migrateCampaignRecovery(result.save)));if(continued!==result.save){commit(continued);result.save=get().save}}
      if(!result.recoveryRequired){const migrated=resumeScene0607(result.save,Date.now());if(migrated!==result.save){commit(migrated);result.save=get().save}}
    if (!result.recoveryRequired && result.save.prologue?.scene01?.invitation === 'joined' && !result.save.prologue.scene01.groupScript && !result.save.prologue.scene01.masterScene01) { commit(beginScene02(result.save)); return }
    if (!result.recoveryRequired && result.save.prologue?.scene01?.nodeId === 'OPEN-S02-SOURCE-BOUNDARY') { commit(resumeScene02(result.save)); return }
    if (!result.recoveryRequired && (result.save.prologue?.scene01?.privateScene03?.reading || result.save.chapter1?.archiveOrigin?.reading || result.save.chapter1?.versionHistory?.reading || result.save.chapter1?.correctionsDesk?.reading || readingSource(result.save))) { commit(pauseScene03(result.save)); return }
    if (!result.recoveryRequired && result.save.chapter2Access?.story?.active) { commit(reunionAction(result.save,{type:'story-close',thread:result.save.chapter2Access.story.active},Date.now())); return }
    if (!result.recoveryRequired && !isLegacyOpeningFixture() && (result.save.prologue || result.save.player) && !result.save.prologue?.scene01) commit(beginScene01(result.save))
    else if (!result.recoveryRequired && !result.save.prologue?.scene01 && result.save.prologue?.dialogueVersion === 4 && result.save.prologue.stage === 'complete' && !result.save.e01) commit(beginSlice(result.save))
  },
  register: (name, pronouns) => commit(registerPlayer(get().save, name, pronouns)),
  startPhone: () => {const current=get().save;const fresh=!current.player&&!current.prologue&&!current.chapter1&&!current.chapter2Access&&current.deliveredEvents.length===0&&current.pendingEvents.length===0;commit(startPhoneOpening(fresh?{...current,chapter1Edition:'ch01-v2-10',masterOpening:true,deliveredEvents:[...current.deliveredEvents,'TA-V13-CAMPAIGN'],traceCampaign:{completed:0,flow:'v11' as const}}:current))},
  sendOpeningName: name => commit(sendOpeningName(get().save, name)),
  decidePendingRecovery: decision => commit(decidePendingRecovery(get().save, decision)),
  openFixture: () => commit(enterFixture(get().save, Date.now())),
  replySophie: choice => commit(replyToSophie(get().save, choice)),
  sendGroup: choice => commit(choice === 'public' || choice === 'wait' && get().save.prologue?.social?.reactivation ? answerGroupFollowup(get().save, choice, Date.now()) : sendGroupChoice(get().save, choice)),
  readPhoneThread: thread => commit(markPhoneThreadRead(get().save, thread)),
  readOpening: thread => commit(get().save.prologue?.scene01 ? markScene01Read(get().save, thread) : markOpeningRead(get().save, thread)),
  readDanielNote: () => commit(readDanielNote(get().save)),
  inspectRecovery: () => commit(inspectRecoveryOffer(get().save)),
  restoreMirror: () => commit(restoreDanielMirror(get().save)),
  inspectMirror: area => commit(inspectMirrorRecord(get().save, area)),
  inspectMirrorDetail: (area, title) => commit(inspectMirrorDetail(get().save, area, title)),
  unlockMirror: (id, answer) => commit(unlockMirrorRecord(get().save, id, answer)),
  mirrorHint: id => commit(revealMirrorHint(get().save, id)),
  saveMirrorEvidence: id => commit(saveMirrorEvidence(get().save, id, Date.now())),
  linkMirrorEvidence: (a, b) => commit(linkMirrorEvidence(get().save, a, b)),
  unlinkMirrorEvidence: key => commit(unlinkMirrorEvidence(get().save, key)),
  navigateMirror: id => commit(navigateMirror(get().save, id)),
  compareMirrorIndex: () => commit(compareMirrorIndex(get().save)),
  finishOpening: () => commit(finishOpening(get().save)),
  openBulletinArticle: () => {
    const save=get().save
    if(!save.bulletinOpened&&save.prologue?.scene01?.messages.some(line=>line.attachment==='article'))
      commit({...save,bulletinOpened:true})
  },
  chapter3Action: action => commit(chapter3Action(get().save,action)),
  chapter4Action: action => commit(chapter4Action(get().save,action)),
  chapter5Action: action => commit(chapter5Action(get().save,action)),
  campaignRecoveryAction: action => {
    const current=get().save,now=Date.now()
    const next=campaignRecoveryAction(current,action,playtestEnabled,now)
    if(next!==current) { const updated=masterScene06Action(masterScene05Action(next,{type:'tick'},now),{type:'tick'},now); commit(recordTraceTelemetry(current,updated,action,()=>crypto.randomUUID())) }
  },
  privateV8Action: action => commit(privateV8Action(get().save,action,Date.now())),
  tick: () => {
    const current = get().save
    const now = Date.now()
    if (current.prologue?.scene01) {
      const opening = tickPrivateV8(deliverScene01(lucasPhotoAction(current, {type:'tick'}, now), now),now)
      const chapter = compatibilityFixturesEnabled ? chapter2Access(chapter1Action(opening, { type: 'tick' }, now), { type: 'tick' }, now, playtestEnabled) : opening
      const four = masterScene04Action(chapter, { type: 'tick' }, now)
      const five = masterScene05Action(masterScene05Action(four,{type:'import-tick'},now), { type: 'tick' }, now)
      const six = masterScene06Action(five, { type: 'tick' }, now)
      const seven = masterScene07Action(six, { type: 'tick' }, now)
      const eight = masterScene08Action(seven, { type: 'tick' }, now)
      const nine = masterScene09Action(eight, { type: 'tick' }, now)
      commit(chapter5Action(chapter4Action(chapter3Action(masterScene09Action(nine, { type: 'tick-disclosure' }, now),{type:'tick'},now),{type:'tick'},now),{type:'tick'},now))
      return
    }
    if (current.prologue?.flow === 'mirror-first') {
      const next = deliverOpening(current, now)
      commit(next === current ? deliverPhoneOpeningEvent(current, now) : next)
      return
    }
    const primed = scheduleGroupProposal(scheduleMayaReferral(current, now), now)
    const openingDue = Math.min(primed.prologue?.queue?.[0]?.dueAt ?? Infinity, primed.prologue?.social?.queue?.[0]?.dueAt ?? Infinity, primed.prologue?.recoverySequence?.queue[0]?.dueAt ?? Infinity)
    const eventDue = primed.pendingEvents.reduce((earliest, event) => Math.min(earliest, event.dueAt), Infinity)
    const delivered = primed.prologue?.dialogueVersion === 4
      ? openingDue <= eventDue ? deliverOpening(primed, now) : dueEvent(primed, now)
      : dueEvent(deliverOpening(primed, current.settings.reduceMotion || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches) ? Number.MAX_SAFE_INTEGER : now), now)
    const next = scheduleGroupProposal(delivered, now)
    if (next !== current) commit(next)
  },
  send: choiceId => commit(sendFixtureChoice(get().save, choiceId, Date.now())),
  readMessages: () => commit(markMessagesRead(get().save)),
  setReduceMotion: value => commit({ ...get().save, settings: { reduceMotion: value } }),
  attachCloudRegistration: requestId => {
    const current=get().save
    if (!current.cloudRegistrationRequest && !current.cloudSyncSuspended) commit({...current,cloudRegistrationRequest:requestId})
  },
  restartStory: async (cloudRegistrationRequest) => {
    if (restarting || get().recoveryRequired) return false
    restarting = true
    try {
      await writeQueue
      if (get().recoveryRequired) return false
      const current = get().save
      const revision = current.saveRevision ?? 0
      const fresh = { ...newGame(), deliveredEvents:['TA-V13-CAMPAIGN'], ...(cloudRegistrationRequest ? { cloudRegistrationRequest } : {}), storyDate: captureStoryDate(), traceCampaign: { completed: 0, flow:'v11' as const }, chapter1Edition:'ch01-v2-10' as const, masterOpening:true as const, saveRevision: revision + 1, settings: { reduceMotion: current.settings.reduceMotion } }
      await archiveAndReplaceGame(current, fresh)
      discardPendingSave()
      set({ save: fresh, saveError: null })
      return true
    } catch (error) {
      set({ saveError: error instanceof Error ? error.message : 'Restart failed' })
      return false
    } finally { restarting = false }
  },
  restoreHistorical: async key => {
    if(restarting||get().recoveryRequired)return false
    restarting=true
    try{
      await writeQueue
      const restored=await restoreHistoricalSave(key,get().save)
      discardPendingSave()
      set({save:restored,saveError:null})
    }catch(error){set({saveError:error instanceof Error?error.message:'Restore failed'});return false}
    finally{restarting=false}
    const continued=advanceMasterContinuations(get().save)
    if(continued!==get().save)commit(continued)
    return true
  },
  beginEpisodeSlice: () => commit(beginSlice(get().save)),
  nextSliceScene: () => commit(advanceSlice(get().save, Date.now())),
  openBrief: () => commit(readBrief(get().save)),
  inspectPreview: () => commit(inspectPreview(get().save, Date.now())),
  compare: answer => commit(answerComparison(get().save, answer)),
  recheckComparison: () => commit(recheckComparison(get().save)),
  hint: () => commit(showComparisonHint(get().save)),
  saveLead: choiceId => commit(saveLead(get().save, choiceId, Date.now())),
  setTip: (mode, handle) => commit(setTipDraft(get().save, mode, handle)),
  sendTip: () => commit(sendTip(get().save, Date.now())),
  openSliceInbox: () => commit(openSliceInbox(get().save)),
  sendS11: choiceId => commit(sendS11Choice(get().save, choiceId, Date.now())),
  draftS11: choiceId => commit(setS11Draft(get().save, choiceId)),
  answerEditor: answer => { const now = Date.now(); commit(scheduleMayaReferral(onEditorChecked(answerEditor(get().save, answer), now), now)) },
  readSliceMessages: () => commit(readSliceMessages(get().save)),
  sendFollowupIntro: contact => commit(sendFollowupIntro(get().save, contact, Date.now())),
  sendFollowupChoice: (contact, choiceId) => commit(sendFollowupChoice(get().save, contact, choiceId, Date.now())),
  readFollowup: contact => commit(readFollowup(get().save, contact)),
  editorHint: () => commit(showEditorHint(get().save)),
  enterAfterEditor: () => commit(enterAfterEditor(get().save, Date.now())),
  askMayaAboutRow: () => commit(askMayaAboutRow(get().save, Date.now())),
  continueToShare: () => commit(continueToShare(get().save, Date.now())),
  draftPhase03b: id => commit(draftPhase03b(get().save, id)),
  sendPhase03b: () => commit(sendPhase03b(get().save, Date.now())),
  closeShareWithoutSend: () => commit(closeShareWithoutSend(get().save)),
  continueToEditorNote: () => commit(continueToEditorNote(get().save, Date.now())),
  openOptionalConnections: () => commit(openOptionalConnections(get().save, Date.now())),
  continueToPermissionSheet: () => commit(continueToPermissionSheet(get().save)),
  decideConnection: (kind, accept) => commit(scheduleMayaReferral(decideConnection(get().save, kind, accept), Date.now())),
  enterPublicSources: () => commit(enterPublicSources(get().save)),
  reopenConnections: () => commit(reopenConnections(get().save)),
  inspectSourceStatus: source => commit(inspectSourceStatus(get().save, source)),
  showSourceStatusHint: () => commit(showSourceStatusHint(get().save)),
  answerSourceStatus: answer => commit(answerSourceStatus(get().save, answer)),
  recordS19Observation: answer => commit(recordS19Observation(get().save, answer)),
  labelS19Date: (index,label) => commit(labelS19Date(get().save,index,label)),
  finishS19: () => commit(finishS19(get().save)),
  inspectS20Notice: () => commit(inspectS20Notice(get().save)),
  answerS20Approval: answer => commit(answerS20Approval(get().save,answer)),
  placeS21Card: card => commit(placeS21Card(get().save,card)),
  resetS21Order: () => commit(resetS21Order(get().save)),
  classifyS21: answer => commit(classifyS21(get().save,answer)),
  answerS22: (kind,answer) => commit(answerS22(get().save,kind,answer)),
  setS23Query: query => commit(setS23Query(get().save,query)),
  openS23Result: id => commit(openS23Result(get().save,id)),
  matchS23Source: id => commit(matchS23Source(get().save,id)),
  finishS23: () => commit(finishS23(get().save)),
  finishS24: viewed => commit(finishS24(get().save,viewed)),
  viewS24Note: () => commit(viewS24Note(get().save)),
  selectS27Scope: scope => commit(selectS27Scope(get().save,scope)),
  submitS27Request: () => commit(submitS27Request(get().save,Date.now())),
  recordS27Review: () => commit(recordS27Review(get().save)),
  requestS28Correction: () => commit(requestS28Correction(get().save)),
  openS28Page: page => commit(openS28Page(get().save,page)),
  openS28Directory: () => commit(openS28Directory(get().save)),
  checkS28: async (kind,choice) => { const before = get().save; const next = await checkS28(before,kind,choice); if (get().save === before) commit(next) },
  finishS28: async () => { const before = get().save; const next = await finishS28(before); if (get().save === before) commit(next) },
  citeS29: source => commit(citeS29(get().save,source)),
  saveS29Finding: () => commit(saveS29Finding(get().save)),
  checkS30Role: () => commit(checkS30Role(get().save)),
  saveS30Question: answer => commit(saveS30Question(get().save,answer)),
  completeS30: () => commit(completeS30(get().save)),
  openS25Checkin: () => commit(openS25Checkin(get().save,Date.now())),
  openS26Frame: () => commit(openS26Frame(get().save,Date.now())),
  returnToS27: () => commit(returnToS27(get().save)),
  keepS26Private: () => commit(keepS26Private(get().save)),
  continuePublicWithoutTip: () => commit(continuePublicWithoutTip(get().save)),
  openLateTip: () => commit(openLateTip(get().save)),
  returnToFinding: () => commit(returnToFinding(get().save)),
  linkBoardPair: (a,b) => commit(linkBoardPair(get().save,a,b)),
  unlinkBoardPair: key => commit(unlinkBoardPair(get().save,key)),
}))





