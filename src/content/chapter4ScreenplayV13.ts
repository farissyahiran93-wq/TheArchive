import { chapter4Screenplay } from './chapter4Screenplay'
import type { CampaignScene } from './chapter3Screenplay'

// Preserve the canonical branches and call timings while replacing recovery-specific exchanges.
const scenes:CampaignScene[]=structuredClone(chapter4Screenplay)
scenes[0][1][0][1][0]=['sophie',"I've been thinking about the record Daniel wanted us to see."]
const s35=scenes[4][1]
s35[4][1]=[['unknown',"I found another set of references among the material Daniel shared."],['unknown',"It isn't complete, but it connects his review to the older records."]]
s35[4][2][0]=['What did you find?', [['unknown','References to the records Daniel was reviewing. Their source still needs checking.']]]
s35[4][3]=[['unknown',"Daniel left more information than anyone realised."],['unknown','I will send you the references.'],['unknown','References to the older material']]
const s38=scenes[7][1]
s38[2][1]=[['unknown',"After he went missing, I kept looking through the material he shared."],['unknown',"Not because I wanted to play detective."],['unknown',"Because I didn't know what else to do."]]
s38[2][2][0]=["You kept his material safe.", [['unknown',"I did what I could with the copies he had shared."]]]
const s39=scenes[8][1]
s39[4][1]=[['unknown',"I found more of the information Daniel shared."],['unknown',"Eli's findings make more sense alongside it."]]
s39[4][3]=[['unknown',"It strengthens the connection between Daniel's investigation and June's records."],['unknown','Linked records']]
export const chapter4V13OriginalScreenplay=scenes

type Decision=CampaignScene[1][number]
type Bubbles=Decision[1]

// Keep the original decision numbers that identify delivered lines and media.
// The array position is the cursor in new saves, not the decision number.
const cuts: Record<number, [number, Bubbles?, Bubbles?][]> = {
  31:[
    [1,[['sophie',"I've been thinking about the record Daniel wanted us to see."],
        ['sophie','Someone changed those records. And my brother knew.'],
        ['maya',"I keep going over our last conversations. I wish he'd told me."],
        ['noah',"You couldn't have known what he hadn't told you, Maya."]], [
        ['sophie',"Eli saw him at work every day. Let's ask what he actually saw."]]],
    [7,[['sophie',"Can I tell you something without everyone seeing it? I found something in my room that reminded me of Daniel."],
        ...scenes[0][1][6][1]], [
        ['sophie',"He always took the blame. Even when it was obviously my fault."],
        ['sophie',"I wish he'd let someone look out for him for once. Thank you for staying."]]],
    [10],
  ],
  32:[
    [2,[['eli',"Most of Daniel's work at Axiom was checking which version of a record could be trusted."],
        ['eli',"Then he found two versions of the same historical record. They both looked legitimate, but they told different stories."],
        ['eli',"The explanation for the change didn't match the underlying records."]], [
        ['eli',"Daniel could show that the records changed. He couldn't tell me who changed them or where the instructions came from."]]],
    [6,[['eli',"Toward the end he was worried. He asked me for help with the work, but he never told me the whole story."],
        ['eli',"The record was about June Ellis. Daniel wanted the earlier version to survive somewhere independent. He didn't tell me where."]]],
    [8,[['eli',"One other thing. Your number turns up in material connected to Daniel. That doesn't prove he put it there."]],[]],
    [10,[['eli',"I can take you as far as the revisions. Nora can tell you what the public account said about June."]],[
        ['eli',"June wasn't just a name in a file. Someone has waited a long time for answers."]]],
  ],
  33:[
    [3,[['nora',"Eli mentioned you. I've been looking into June Ellis."],
        ['nora',"The public account calls her death a tragic incident. The earlier record contains a reference that's missing from the later account."],
        ['nora',"That omission changes how you read the question of responsibility. I can't verify the missing context or say who approved the change."]],[]],
    [7,[['nora',"June had a younger sibling who never accepted the explanation. Daniel may have spoken to them, but I won't share their details."],
        ['nora',"I won't publish an accusation on this evidence either. Ana Pierce has context I don't. Ask her what she remembers and give her time to answer."]],[]],
    [9,[['noah',"I keep opening Daniel's chat even though I know he hasn't replied."]]],
    [10],
  ],
  34:[
    [1,[['ana',"I've written this message about five times. I keep deleting it."],
        ['ana',"I was close enough to what happened to June to know the official explanation left things out."],
        ['ana',"Daniel asked if it matched my memory. It didn't. I told him some of that, but I was frightened and I'd already been quiet for years."]],[]],
    [5,[['ana',"I found this from the campus festival."],
        ['ana','From before everything became complicated.']],[
        ['ana',"There are things I saw and things I heard afterwards. I don't want to mix them up or guess what anyone intended."],
        ['ana',"I'll tell Detective Hayes what I remember. I don't want it turning into another rumour."]]],
    [10,[['maya',"Ana told me she spoke to you. I'm glad she did. I keep thinking about Daniel trying to deal with it all on his own."],
         ['maya','What if somebody already knew what he was looking into?']]],
  ],
  35:[
    [1,[['nora',"I went back to the recording about the verified copy."],
        ['nora','Here’s the recording.'],
        ['nora',"One voice says Daniel wasn't supposed to see it. They don't say what he saw, and the audio isn't clear enough to identify either speaker."]],[]],
    [4,[['eli',"I checked where the revisions diverge. It fits the possibility that someone knew Daniel was looking at the earlier version. I can't prove that's what the recording was about."]],[]],
    [5,[...s35[4][1],['unknown',"If another number is contacting you, don't assume it's me."]],[
        ['unknown',"I'll send you the references."],
        ['unknown',"I knew about June before I knew Daniel. I can't talk about that yet."],
        ['unknown','References to the older material']]],
    [10],
  ],
  36:[
    [1,[['sophie',"What's going on?"],
        ['maya',"If someone wants us blaming each other, it's working."],
        ['ana',"I should have spoken sooner. I'll tell Hayes everything I remember."],
        ['noah',"We can be angry. Just remember who we're trying to find."]],[]],
    [8,[['lucas',"Sophie messaged me. I didn't come back to the group, but Daniel's still my friend."],
        ['lucas',"I hated seeing his private life picked apart. I know this is bigger than that now."],
        ['lucas',"Daniel said if something happened, the information wouldn't disappear with him. I thought he meant work. I don't know where he kept anything."]],[
        ['lucas',"I'll tell Hayes what he actually said."]]],
    [9],
    [10],
  ],
  37:[
    [3,[['unknown',"Nora told you June had a younger sibling."],['unknown','June Ellis was my sister.']]],
    [4,undefined,[['unknown',"I needed someone to explain why her story kept changing. Then Daniel got in touch. He asked if I wanted to see what he'd found."]]],
    [5,[['unknown',"We hadn't met. He didn't promise me anything. He listened and said my questions were reasonable."]],[]],
    [8,[['unknown',"I used the name Cipher because I wasn't ready to bring my family into it or trust the wrong person again."],
        ['unknown',"I saw your number in material Daniel shared. I still don't know who put it there or why."]],[]],
    [9],
    [10,[['unknown',"The last time I talked to Daniel, he asked me to do something. I kept what he left me."]]],
  ],
  38:[
    [2,[['unknown',"Daniel didn't want everything kept in one place. If he stopped answering, I wasn't supposed to assume it was over."]]],
    [5,[['unknown',"I kept the copies he shared. At first I was just trying to understand why your number was there. Then I saw you keep showing up for Sophie."],
        ['unknown',"The entry is out of place. Even an authentic record can contain something someone put there to mislead us."]],[
        ['unknown',"I wanted answers about June. Right now another family is waiting for someone to come home. Finding Daniel comes first."]]],
    [8],
    [10,[['sophie',"Adrian told me. He said June was his sister, and Daniel was trying to help her family."],
         ['sophie',"I'm angry and relieved at the same time. It sounds exactly like Daniel."]]],
  ],
  39:[
    [3,[['hayes',"I've spoken to Sophie, Nora and Ana. We're looking at whether Daniel's disappearance is connected to the records he was investigating."],
        ['hayes',"There are grounds to pursue it. I can't name anyone responsible. Sophie mentioned the unidentified number. Keep the messages and leave any follow-up to us."]]],
    [5,[['eli',"The references give us part of a chronology. There are still gaps, and they don't identify a contact.",'eli'],
        ['unknown',"The references I found fit what Eli could establish. I'll send you the copy."]]],
    [8,[['nora',"What happened to June and what happened to Daniel are still two separate questions. We need an independent link.",'nora'],
        ['hayes',"We're following up on Daniel's last known communications. I don't have a location or confirmed contact to share.",'hayes'],
        ...scenes[8][1][7][1]]],
    [10,[['unknown-number','You should have stopped when you had the chance.']]],
  ],
  40:[
    [1,undefined,[]],
    [3,[],[
        ['sophie',"Ask him what he called our blue umbrella. Don't give them the answer. I'll tell Hayes about the call."],
        ['hayes',"Sophie informed me. If the call comes through, stay calm. I'll coordinate the response.",'hayes']]],
    [5],[6],[7],[8],[9],[10],
  ],
}

export const chapter4V13DecisionIds = Object.fromEntries(
  Object.entries(cuts).map(([scene, decisions])=>[scene, decisions.map(([id])=>id)]),
)

export const chapter4V13Screenplay:CampaignScene[]=scenes.map(([scene,turns,ending])=>[
  scene,
  cuts[scene].map(([id,opening,after]):Decision=>{
    const [thread,originalOpening,choices,originalAfter]=turns[id-1]
    return [thread,opening??originalOpening,choices,after??originalAfter]
  }),
  ending,
])
const reveal=chapter4V13Screenplay[6][1]
reveal[1][1]=[['unknown',"I don't expect you to know what to say. Take a second."]]
reveal[1][2]=[
  ["I understand why you kept this private.",[['unknown',"Thank you. I thought saying her name would end this conversation."]]],
  ["You should have told me earlier.",[['unknown',"I should have. I asked you to be honest when I wasn't ready to do the same."]]],
  ["I don't know if I trust you.",[['unknown',"You don't owe me that. I'll tell you what Daniel said, and you can decide what holds up."]]],
]
chapter4V13Screenplay[9][1][1][2]=[
  ["The unknown number offered to let me hear Daniel. How can I tell it's really him?",[['sophie',"There's something he wouldn't have to think about."]]],
  ["Someone says they'll put Daniel on the phone. We don't know if it's really him.",[['sophie',"I know. I want to believe it too much. Let's ask something they couldn't answer for him."]]],
  ["Someone offered to put Daniel on the phone. Can you tell Hayes?",[['sophie',"I'll tell her now. If they put him on, there's one thing you could ask."]]],
]
chapter4V13Screenplay[8][1][1][2][2]=[
  "Does it identify who made the change?",
  [['unknown',"No. It shows what Daniel was looking at. It doesn't tell us who changed it."]],
]

// Keep the complete former scene for saves already inside it.
export const chapter4PreviousCall = chapter4V13Screenplay[9]
export const chapter4PreviousCallIds = chapter4V13DecisionIds[40]

// Seconds from the start of each original MP3. The same cues form the saved transcript.
export const chapter4CallCues: [number, Bubbles[number][0], string][][] = [
  [[0,'daniel','Hello?'],[1.9,'daniel','Can you hear me?'],[3.6,'daniel','Sophie. Is she okay?'],
    [6.2,'daniel',"Please, just tell me she's safe."]],
  [[0,'daniel','The umbrella?'],[1.55,'call-status','[A small, unexpected laugh.]'],
    [2.8,'daniel','The Blue Boat.'],[4.35,'daniel',"That's what we called it."],[5.95,'daniel','She still remembers that?']],
  [[0,'daniel',"Listen. I don't have much time."],[2.75,'daniel',"Whatever they're telling you…"],[4.6,'daniel',"Don't believe—"]],
  [[0,'unidentified',"That's enough."]],
]

chapter4V13DecisionIds[40] = [3,5,7,8,9]
chapter4V13Screenplay[9] = [40, [
  ['sophie', [], [
    ["The unknown number offered to let me hear Daniel. How can I tell it's really him?",[]],
    ["Someone says they'll put Daniel on the phone. We don't know if it's really him.",[]],
    ["Someone offered to put Daniel on the phone. Can you tell Hayes?",[]],
  ], [
    ['sophie',"I'll tell Hayes now."],
    ['hayes',"Sophie informed me. If the call comes through, stay calm. I'll coordinate the response.",'hayes'],
    ['sophie','Can you do something for me?'],['sophie','If it really is him…'],
    ['sophie','Ask him what we called our blue umbrella.'],['sophie',"Don't give him any clues."],['sophie','Please.'],
  ]],
  // Answer is a call control, never a player message.
  ['unknown-number', [['unknown-number','Incoming call']], [], []],
  ['unknown-number', [], [
    ["She's safe. What did you two call your blue umbrella?",[]],
    ["She's okay. She wants to know what you called that blue umbrella.",[]],
    ["She's safe, Daniel. Do you remember the name of your blue umbrella?",[]],
  ], []],
  ['unknown-number', [], [
    ['She does, Daniel.',[]],["She hasn't forgotten you.",[]],['Yeah. She misses you.',[]],
  ], []],
  ['sophie', [['sophie','Well?'],['sophie','What did he say?']], [
    ['The Blue Boat.',[['sophie','Oh my God.']]],
    ['He remembered, Soph. The Blue Boat.',[['sophie','He remembered…']]],
    ['The Blue Boat. He even laughed a little.',[['sophie','He laughed?']]],
  ], [['sophie',"That's my brother."],['sophie',"He's alive."],['sophie','I get to be his little sister again.']]],
], []]
