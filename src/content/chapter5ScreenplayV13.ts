import type { CampaignScene } from './chapter3Screenplay'
import { chapter5Screenplay } from './chapter5Screenplay'

type Decision = CampaignScene[1][number]
type Bubbles = Decision[1]
type Edit = [id: number, opening?: Bubbles, followup?: Bubbles]

// Keep original decision IDs for save history and the approved media checkpoints.
const edits: Record<number, Edit[]> = {
  41: [
    [1, [['sophie',"I barely slept. I kept hearing his voice."],['maya',"Every time my phone made a sound, I thought it was him."],['noah',"I made coffee. There’s enough for anybody who needs it."]]],
    [4], [5], [7, [['unknown',"Sophie told me about the call. I thought I’d feel relieved."],['unknown',"Sometimes I wonder if Daniel would still be home if he’d never contacted me."]]],
    [8, [['eli',"I checked the material Adrian gave me against the earlier version. I don’t have an address. I can finally explain how your number got into the export."]],[]],
  ],
  42: [
    [3, [['eli',"Your number came from a public enquiry record. It isn’t in the version that was verified. It was inserted later, and the star made it stand out."],
      ['eli',"It looked personal. Following it would send anyone looking for Daniel away from the records he’d been checking."],
      ['eli',"I’ll send the comparison and Daniel’s warning. He wanted people to leave the starred entry alone. He wasn’t warning them about you."]],[
      ['eli',"The gaps in the activity log still matter. They don’t give us a complete account of what Daniel did, or prove who changed the log."],
      ['eli',"The card and the inventory are a separate lead. They’re part of why he needed something he could check outside that record."],
      ['eli','Contact export comparison']]],
    [8, [['unknown',"The number was why I contacted you. I didn’t know whether to trust it or you. You could’ve walked away when you found out how little we knew."]]],
    [10, [['sophie',"I thought I was calling someone who knew my brother. Instead, somebody put your number where I’d find it."],['sophie',"Do you ever wish you’d ignored my message?"]]],
  ],
  43: [
    [2, [['nora',"Ana’s statement supports the earlier record. People had been warned about the risk before June died. The public account leaves that out and makes it harder to see whose decisions mattered."],['nora',"The two accounts support concealment. They don’t tell us that everybody knew."],['nora','June Ellis · the earlier account']],[]],
    [4], [6], [7], [8], [10],
  ],
  44: [
    [3, [['hayes',"We’re looking at Rowan Bell’s part in the altered records. We cross-checked the messages you received against the communications records. The evidence links his number to those messages."]],
      [['hayes','Communications identification'],['hayes',"That’s enough to treat him as a suspect in Daniel’s disappearance. We’re still investigating why he did it."]]],
    [4],
    [5, [['eli',"The export supports a deliberate insertion. Rowan’s involvement explains how it turned into a false lead. Your number made it look like Daniel’s disappearance was personal, when the records were what mattered."]],[]],
    [8, [['unknown-number',"You think knowing my name explains everything? You weren’t there."]]],
    [10],
  ],
  45: [
    [1, [['nora',"Vivian had the authority to make the decision that put June at risk. The earlier record and Ana’s account show what the later record left out."],
      ['nora',"The evidence supports negligence and concealment. It doesn’t establish that Vivian intended June to die."]],[
      ['nora',"Daniel kept the earlier material because the later version left out Vivian’s responsibility."],['nora','The authorization trail']]],
    [4, [['unknown',"The recording about the verified copy makes more sense in that light. It still doesn’t identify the speakers by itself."],
      ['unknown',"There’s something else. The reference Sophie found on the card is in the material Daniel wanted preserved."]],
      [['unknown',"It’s GH-DSC-03-A. I’ve sent the reference to Eli and Nora so they can check it against their copies."]]],
    [6, [['eli',"The card and public inventory give us the same descriptor. The address comes from a separate storage record. Nora found property records linking Vivian to the facility. We can’t tell who’s there now."],['eli',"We’re sending the material to Hayes."],['eli','Former records-storage facility']],[]],
    [8], [10],
  ],
  46: [
    [3, [['lucas',"I know the building. Daniel mentioned it when we were talking about where older records were kept. Noah and I are watching from somewhere public. I’ve sent Hayes what I could confirm."]]],
    [4], [7], [8], [10],
  ],
  47: [
    [2, [['hayes',"Sophie watched a limited excerpt and recognised Daniel. I’ve cleared the excerpt for you to see. You can leave it unopened."]],
      [['hayes',"This was recorded. It isn’t a live feed."],['hayes','Recorded identification'],['hayes',"He moves and lifts his head. He was alive when it was recorded."]]],
    [3], [4], [6], [8], [9], [10],
  ],
  48: [
    [1], [2], [4],
    [6, undefined, [['hayes',"The immediate danger has passed. Legal proceedings and further enquiries are ongoing."],
      ['hayes',"The evidence suggests they wanted to know what Daniel had preserved and who had a copy. We’re still establishing what happened while he was held."],
      ['hayes','Daniel found alive']]],
    [8, [['unknown',"Sophie told me they found him. I couldn’t watch another family wait for news the way mine did."],['unknown',"There’s something I promised Daniel."]]],
    [9, [['eli',"The material Daniel wanted to preserve has survived. The investigators have the relevant copies."],['eli',"It no longer depends on one version being kept safe."]],[]],
    [10],
  ],
  49: [
    [3, [['sophie',"He’s doing better. He’s already fed up with everyone asking how he feels."],['sophie',"I told him what happened while he was gone. He asked if he could talk to you himself."]]],
    // Every Daniel choice retains the matching approved video branch.
    [4], [5], [6], [7], [8], [9], [10],
  ],
  50: [
    [1], [2], [4], [5], [7], [8], [9], [10],
  ],
}

export const chapter5V13DecisionIds = Object.fromEntries(
  Object.entries(edits).map(([scene, turns]) => [scene, turns.map(([id]) => id)]),
)

export const chapter5V13Screenplay: CampaignScene[] = chapter5Screenplay.map(([scene, turns, ending]) => [
  scene,
  edits[scene].map(([id, opening, followup]): Decision => {
    const [thread, originalOpening, choices, originalFollowup] = turns[id - 1]
    return [thread, opening ?? originalOpening, choices, followup ?? originalFollowup]
  }),
  ending,
])

chapter5V13Screenplay[7][1][5][2] = [
  ["He managed to protect the truth.", [['eli',"Yes. What he preserved wasn’t lost."]]],
  ["I’m glad Hayes has what she needs.", [['eli',"She has copies she can check independently."]]],
  ["I think Daniel needs a break from all of this.", [['eli',"He does. It’s our turn to carry the work."]]],
]

export const chapter5PreviousMorning = chapter5V13Screenplay[0]
export const chapter5PreviousMorningIds = chapter5V13DecisionIds[41]
chapter5V13DecisionIds[41] = [1,4,11,5,7,8]
chapter5V13Screenplay[0] = [41, [
  ['group', [
    ['sophie','There was a call last night.'],
    ['sophie','I wanted to know if Daniel would remember something from when we were kids.'],
    ['sophie','He did.'],['maya',"I've been staring at those two words."],
    ['noah',"I've made coffee. There's enough for anyone who wants some."],
  ], [
    ['How are you doing, Soph?',[['sophie',"I barely slept. For once I didn't mind."]]],
    ['Maya, you still there?',[['maya','Yeah. Just give me a minute.']]],
    ['Did you get any sleep, Noah?',[['noah','Where do you think all the coffee came from?']]],
  ], []],
  ['sophie', [
    ['sophie','First thing I did this morning was open our chat.'],['sophie',"I had to check you'd really typed it."],
    ['sophie','Can I ask you something?'],['sophie','Did he sound scared?'],
  ], [
    ['He sounded exhausted. He wanted to know if you were safe.',[['sophie','Of course he did. Even then.']]],
    ['I think he was frightened, Soph.',[['sophie',"I wish I could've been there."]]],
    ["I couldn't tell. We had so little time.",[['sophie',"I wish you'd had a little longer with him."]]],
  ], []],
  ['hayes', [['hayes','Can you take me through the end of the call?']], [
    ["He said, “Whatever they're telling you… Don't believe—” Then someone else said, “That's enough.” The call cut out.",[]],
  ], []],
  ['hayes', [], [
    ['I keep trying to finish that sentence.',[['hayes',"I know it's hard. Let's stick to the words you heard."]]],
    ['Do you know who the other voice belongs to?',[['hayes',"No. I can't identify them from that."]]],
    ['Is that enough for you to act on?',[['hayes',"Yes. We're taking the call seriously."]]],
  ], [['hayes',"We're checking where the call came from. We still don't have a location for him."]]],
  ...chapter5PreviousMorning[1].slice(3),
], []]
