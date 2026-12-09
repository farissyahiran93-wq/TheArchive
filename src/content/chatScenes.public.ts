import { chapter1ScenePlan } from './chapter1Plan'

const chapter1 = (number: number) => chapter1ScenePlan.find(scene => scene.number === number)?.id

const chapter1Events: Record<string, number> = {
  'CH1-SENDER-FIRST': 2, 'CH1-SENDER-SOPHIE': 3,
  'CH1-NORA-INTRO': 7, 'CH1-NORA-PAGE-REPLY': 8,
  'CH1-ELI-INTRO': 12, 'CH1-ELI-WARNING': 12,
  'CH1-MAYA-CONTEXT': 13, 'CH1-LUCAS-CONTEXT': 14,
  'CH1-NORA-REQUEST': 16, 'CH1-MAYA-REQUEST': 16, 'CH1-LUCAS-REQUEST': 16,
}

export function chatSceneId(eventId: string): string | undefined {
  if(eventId.startsWith('OPEN-VH-')||eventId.startsWith('CH1-VH-'))return 'ch02_scene05_version_history'
  if(eventId.startsWith('OPEN-ORIGIN-')||eventId.startsWith('CH1-ARCHIVE-'))return 'archive_origin_bridge'
  const chapter1Number = /^(?:OPEN-|EV-|CH1-)S(\d{2})-/.exec(eventId)
  if (chapter1Number) return chapter1(Number(chapter1Number[1]))
  if (eventId.startsWith('scene04_')) return chapter1(4)
  if (chapter1Events[eventId]) return chapter1(chapter1Events[eventId])
  // Pinned pre-screenplay routes keep their own historical scene identities.
  if (eventId.startsWith('OPEN-SECOND-')) return 'legacy-opening-private-second'
  if (eventId.startsWith('OPEN-GROUP-') || eventId.startsWith('OPEN-V4-GROUP-')) return 'legacy-opening-group'
  if (eventId.startsWith('OPEN-V4-') || eventId.startsWith('OPEN-SOPHIE-')) return 'legacy-opening-first-contact'
  if (eventId.startsWith('ARC-E01-GROUP-')) return 'legacy-group-followup'
  const followup = /^ARC-E01-(LUCAS|ELI|NORA)-/.exec(eventId)
  if (followup) return `legacy-followup-${followup[1]}`
  const legacyScene = /E01-S(\d{2})/.exec(eventId) ?? /P-S(\d{2})-/.exec(eventId)
  if (legacyScene) return `E01-S${legacyScene[1]}`
  if (eventId.startsWith('EV-E01-P03B:C03-FRAME.')) return 'E01-S26'
  return undefined
}
