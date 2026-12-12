import { chapter3Screenplay, type CampaignScene } from './chapter3Screenplay'
import { chapter3PolishedScenes } from './chapter3VoiceScreenplay'

// New games only: retain the published script and evidence limitations for historic saves.
const scenes:CampaignScene[]=structuredClone(chapter3Screenplay.map(scene=>chapter3PolishedScenes[scene[0]]??scene))
const s23=scenes[2][1]
s23[0]=['unknown', [['unknown','Are you available?'],['unknown',"I found something in the material Daniel shared with me."]], [
 ['What happened?', [['unknown',"There's an Axiom verification record. It may help explain what he was looking at."]]],
 ['What did you find?', [['unknown',"A partial record from Axiom. I'll send you the copy I have."]]],
 ['Is Daniel all right?', [['unknown',"I still don't know where he is. But this record gives us another lead."]]],
], []]
s23[1][1].push(['unknown','Axiom verification record'])
s23[7]=['unknown', [['unknown',"I haven't found the earlier revision in the material I can access yet."]], [
 ['Could another copy exist?', [['unknown',"Perhaps. I'll keep looking, and you can ask the others what they remember."]]],
 ['What should we do now?', [['unknown',"Talk to the people who knew him. A record can only tell us so much."]]],
 ['We can still talk to people.', [['unknown',"Exactly. Their memories might tell us where to look next."]]],
], []]
const s28=scenes[7][1]
s28[0][1]=[['unknown',"I found an earlier revision among the material Daniel shared."],['unknown',"I'll send it to you. It is the earliest version available to us, not a verified original."],['unknown','Previous Revision']]
s28[7]=['unknown', [['unknown',"You have the available revision now. Keep its source limitations with it."]], [
 ["I'll look at it later.", [['unknown','Of course. The comparison will be here when you need it.']]],
 ['We should tell Hayes.', [['unknown','Yes. She can decide what needs independent verification.']]],
 ['Is there anything else?', [['unknown',"Not yet. The identity in the earlier account still needs checking."]]],
], []]
export const chapter3V13Screenplay=scenes
