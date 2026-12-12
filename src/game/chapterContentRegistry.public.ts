// Public build contains no chapter 3–5 screenplays. The public release remains
// blocked until all navigation, save compatibility and other content are isolated.
import type { CampaignScene } from '../content/chapter3Screenplay'
export const chapter3Screenplay: CampaignScene[] = []
export const chapter3PolishedScenes: Record<number, CampaignScene> = {}
export const chapter3VoiceFinale = undefined as unknown as CampaignScene
export const chapter4Screenplay: CampaignScene[] = []
export const chapter5Screenplay: CampaignScene[] = []
export const chapter5V11Finale: CampaignScene[] = []

export const chapter3Evidence = {}
export const chapter4Evidence = {}
export const chapter5Evidence = {}
export const chapter5CinematicEvidence = {}
export const chapter3VoiceScripts = {}

export const chapter3V13Screenplay: CampaignScene[] = []
export const chapter4V13Screenplay: CampaignScene[] = []
export const chapter4V13OriginalScreenplay: CampaignScene[] = []
export const chapter4V13DecisionIds: Record<number, number[]> = {}
export const chapter3V13Documents:Record<string,{title:string;description:string;source:string}> = {}
export const chapter5V13Screenplay: CampaignScene[] = []
export const chapter5V13DecisionIds: Record<number, number[]> = {}
export const chapter5V13Deliveries: Record<string, string> = {}
