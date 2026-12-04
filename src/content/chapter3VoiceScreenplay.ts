import { chapter3Screenplay, type CampaignScene } from './chapter3Screenplay'

export const chapter3VoiceFinale:CampaignScene = structuredClone(chapter3Screenplay[9])
chapter3VoiceFinale[1][5] = ['sophie', [['sophie', 'I found an old voicemail from Daniel.'], ['sophie', 'He was worried about the records. I thought you should hear it.']], [
  ['Thank you for sharing it.', [['sophie', 'I thought it might help us understand what he was facing.']]],
  ['He sounds worried.', [['sophie', 'I know. I wish I had understood sooner.']]],
  ['Do we know what he meant?', [['sophie', 'Not yet. We should be careful about what we assume.']]],
], []]
chapter3VoiceFinale[1][6] = ['sophie', [['sophie', 'Hearing him again is difficult.'], ['sophie', 'I keep wondering what he was trying to tell me.']], [
  ['You could not have known.', [['sophie', 'I keep reminding myself of that.']]],
  ['We will keep looking.', [['sophie', 'Thank you.']]],
  ['His words do not tell us everything.', [['sophie', 'I know. We need to be careful.']]],
], []]
// Only saves started after the polish use these revised turns; existing voiceRevision saves stay pinned.
export const chapter3PolishedScenes:Record<number,CampaignScene> = Object.fromEntries([21,22,25,29,30].map(n=>[n,structuredClone(n===30?chapter3VoiceFinale:chapter3Screenplay[n-21])]))
chapter3PolishedScenes[21][1][9] = ['sophie', [['sophie', 'There is something I would rather say out loud. Can I call you?']], [
  ['I am here for you.', [['sophie', 'Thank you. It helps to know I can talk to you.']]],
  ['What changed before he disappeared?', [['sophie', 'I keep thinking about how tired and distant he seemed.']]],
  ['We should be careful about what it means.', [['sophie', 'I know. I am trying not to assume too much.']]],
], [['sophie', 'I will tell Eli you may get in touch.']]]
chapter3PolishedScenes[22][1][9] = ['eli', [['eli', 'This is easier to explain out loud. I will send you a voice message.']], [
  ['Thanks for explaining.', [['eli', 'Of course. I wanted to be clear about what I know.']]],
  ['Could the discrepancy have an ordinary explanation?', [['eli', 'Yes. A difference alone does not tell us why it happened.']]],
  ['Let me know if you remember anything else.', [['eli', 'I will. I do not want to guess.']]],
], [['eli', 'Sophie trusts you.'], ['eli', 'I would rather she did not lose anyone else.']]]
chapter3PolishedScenes[25][1][9] = ['nora', [['nora', 'There is one more thing about those records. May I call?']], [
  ['Keep looking, but stay careful.', [['nora', 'I intend to.']]],
  ['How much can we actually conclude?', [['nora', 'Only that the inconsistencies deserve investigation.']]],
  ['Please keep Hayes informed.', [['nora', 'I will share what I can substantiate.']]],
], [['nora', 'Someone going missing does not mean their questions disappear with them.']]]
chapter3PolishedScenes[29][1][5] = ['hayes', [['hayes', 'I need to speak to you directly about your safety. May I call?']], [
  ['I will preserve anything I receive.', [['hayes', 'Thank you. Please pass relevant material to us.']]],
  ['Can you tell us more about the item?', [['hayes', 'Not until we have verified it. Sophie will be informed.']]],
  ['We will be careful.', [['hayes', 'Good. We are following the available leads.']]],
], [['hayes', 'I will be in touch.']]]
