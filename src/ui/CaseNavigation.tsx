import type { Chapter3Thread } from '../content/chapter3Screenplay'
import type { PublicationPage } from './PublicationReference'
import { createContext, useContext } from 'react'
import type { FollowupContact } from '../content/characterFollowups'

export const CaseNavigation = createContext({ openDesk: () => {}, openCaseFiles: () => {}, openProfessional: () => {}, openMaya: () => {}, openSophie: () => {}, openCharacter: (_contact: FollowupContact | 'unknown') => {}, openBulletin: () => {}, openArchive: () => {}, openTraceTracker: () => {}, openPublication: (_page:PublicationPage)=>{}, openPublicArticle: () => {}, openCallThread: (_thread:Chapter3Thread) => {}, openGroup: () => {} })
export const useCaseNavigation = () => useContext(CaseNavigation)
