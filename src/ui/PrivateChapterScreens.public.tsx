// Build-time public substitutes for later-chapter screens. No campaign data is
// present here. Type signatures come from the private modules and erase at build.
import { showAccess } from '../platform/episode'
import { useGameStore } from '../game/store'
import type * as Chat from './Chapter3Chat'
import type * as Trace from './Chapter3Trace'
import type * as Acts from './Chapter2ActChat'
import type * as Audio from './RecoveredAudioPlayer'
import type * as Voice from './Chapter3Voice'
import type * as TraceRecovery from './Chapter2TraceRecovery'
import type * as TraceFinale from './Chapter2TraceFinale'
import type * as Access from './Chapter2Access'
import type * as Reunion from './Chapter2Reunion'
import type * as Continuation from './Chapter2Continuation'
import type * as Life from './DanielLifePhone'
export const Chapter3Chat: typeof Chat.Chapter3Chat = () => <></>
export const Chapter3Inbox: typeof Chat.Chapter3Inbox = () => <></>
export const Chapter3TraceRecords: typeof Trace.Chapter3TraceRecords = () => <></>
export const Chapter3HomeActions: typeof Trace.Chapter3HomeActions = function NextEpisode() {
  const complete = useGameStore(s=>s.save.chapter2Finale?.revision)
  return Number(import.meta.env.VITE_RUNTIME_EPISODE)===2 && complete ?
    <button className="story-home-alert" onClick={()=>showAccess(3)}>Continue to Episode 03</button> : null
}
export const Chapter3Ending: typeof Trace.Chapter3Ending = () => <></>
export const Chapter4Ending: typeof Trace.Chapter4Ending = () => <></>
export const Chapter5Ending: typeof Trace.Chapter5Ending = () => <></>
export const Chapter2ActLines: typeof Acts.Chapter2ActLines = () => <></>
export const Chapter2ActComposer: typeof Acts.Chapter2ActComposer = () => <></>
export const Chapter2ActChat: typeof Acts.Chapter2ActChat = () => <></>
export const RecoveredAudioPlayer: typeof Audio.RecoveredAudioPlayer = () => <></>
export const Chapter3Voice: typeof Voice.Chapter3Voice = () => <></>

export const Chapter2TraceRecovery: typeof TraceRecovery.Chapter2TraceRecovery = () => <></>
export const Chapter2RecoveredContent: typeof TraceRecovery.Chapter2RecoveredContent = () => <></>
export const Chapter2TraceFinale: typeof TraceFinale.Chapter2TraceFinale = () => <></>

export const AccessChat: typeof Access.AccessChat = () => <></>
export const RelaySheet: typeof Access.RelaySheet = () => <></>
export const AccessInstallation: typeof Access.AccessInstallation = () => <></>
export const AccessArchive: typeof Access.AccessArchive = () => <></>
export const ReunionChat: typeof Reunion.ReunionChat = () => <></>
export const JournalPicker: typeof Continuation.JournalPicker = () => <></>
export const ContinuationLinks: typeof Continuation.ContinuationLinks = () => <></>
export const ContinuationPanel: typeof Continuation.ContinuationPanel = () => <></>
export const DanielLifePhone: typeof Life.DanielLifePhone = () => <></>
