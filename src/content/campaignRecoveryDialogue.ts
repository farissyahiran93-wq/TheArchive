import { masterFragments } from './masterScene05'

const excerpt=(suffix:string)=>masterFragments.find(fragment=>fragment.id.endsWith(suffix))!.body
export const archiveArrival = ["I’ve linked the encrypted copy to TRACE.", "There’s enough to try the first two recovery missions.", "Let me know what turns up."]
export const archiveRecovered = ["Nice work. We’ve got our first readable records.", "Most are ordinary messages and incomplete notes.", "One name caught my attention. June.", excerpt('JUNE-01')]
export const archiveDecisions = [
  { choices:["No. Who is she?","Could she be someone Daniel knew?","Why did that message catch your attention?"],
    replies:["I don’t know enough to say what this message means.","Maybe. A reference by itself doesn’t tell us how well they knew each other.","Daniel kept coming back to this name. I’d rather understand why before making assumptions."],
    after:["There’s a note about some records as well. Part of it is missing.",excerpt('RECORDS-01')] },
  { choices:["Do you think he was worried about something?","Could we ask Sophie about it?","We probably need more data first."],
    replies:["Maybe. A partial note isn’t enough to tell.","If you decide to ask her, keep it to what you’re comfortable sharing.","Agreed. I wouldn’t build a theory on that fragment."],
    after:["There are some activity records in another part of the archive.", "I’ve made two more missions available. Let’s see what they give us."] },
]
export const timelineRecovered = ["Hey. I’ve been looking through the activity records.", "There’s a file access logged at 19:00 and an automatic sync at 20:00.", "There’s nothing readable between them. An entire hour."]
export const timelineDecision = {
  choices:["Maybe Daniel wasn’t using his phone.","Could someone have removed those records?","What happened during that hour?"],
  replies:["He might not have been. We can’t tell from this copy.","Possibly. We also don’t know what the recovery left out.","I don’t know. We can see the entries on either side of the gap, that’s all."],
  after:["The gap is in what we recovered. It doesn’t tell us what Daniel did, or who had his phone.", "Sophie might be able to help. I won’t send her anything from this chat."],
}
const discussion=(choices:string[],replies:string[],after:string[]=[])=>({choices,replies,after})

export const archiveArrivalV10=[
 "I can talk you through what recovered from Daniel's archive.",
 "The copy is incomplete, so I'll tell you what I can read and where it cuts off.",
]

export const archiveDecisionsV10=[
 ...archiveDecisions.slice(0,1),
 discussion(['Can you see who wrote the note?','Does the archive preserve the whole note?','Could it have been a reminder to himself?'],
  ["I can't verify who wrote it.","No. It breaks off before the context we need.","It could be. We shouldn't read it as an instruction to us."]),
 discussion(['Was June in more than one place?','Is her full name here?','Could there be more than one June?'],
  ["The name recurs. We need more than that to connect the references.","Not in the excerpt I can verify.","Yes. Names alone make poor links."]),
 discussion(["Does the note say which records?","Could those be work records?","What part is actually readable?"],
  ["No clear title survived.","That's possible, given his job. It's too early to pin down a file.","The words about June and a copy survive. The rest needs corroboration."]),
 discussion(["Who else is in the messages?","Did Daniel tell his friends about the note?","What does that ordinary chat tell us?"],
  ["We have fragments of conversations with people you already know.","I didn't recover a message where he explains it to them.","They show people going about their lives. That's valuable context."]),
 discussion(["Can TRACE tell if a message is missing?","Is the gap in the note proof of editing?","What if the missing part was unrelated?"],
  ["It can show me a break. It can't explain every break.","No. Damage and editing are different possibilities.","That's why we keep the limitation attached to the excerpt."]),
 discussion(["Did Daniel send the material as a complete file?","Should we treat this as the verified copy?","Can we keep the recovered text separate?"],
  ["What survived is partial.","No. Presenting it as verified would overstate what we know.","Yes. The excerpt and any explanation of it should stay distinct."]),
 discussion(["Does any of this explain my number?","Could this belong to another conversation?","Is there anything else we can check?"],
  ["Nothing in this excerpt explains the number.","I can't place the note in a conversation from this.","There is a part of the archive with activity records."]),
 discussion(["What might an activity record show?","Could those records tell us who used the phone?","How will we know whether its times are useful?"],
  ["It might give us specific events to compare.","An event log isn't the same as an eyewitness.","We'll check what each entry actually represents before drawing a conclusion."]),
 {...archiveDecisions[1],after:["There are some activity records in another part of the archive.","I'll bring the readable timestamps here when they come through."]},
]

export const timelineDecisionsV10=[
 {...timelineDecision,after:[timelineDecision.after[0]]},
 discussion(['What exactly happened at 19:00?','Which file did he open?','Could a service have accessed it?'],
  ['The entry shows file access. It does not identify the reader.',"There's no readable path in this fragment.",'Possibly. We can keep the entry without assigning it to Daniel.']),
 discussion(['What does the 20:00 sync mean?','Can the phone sync by itself?','Does the sync tell us where he was?'],
  ['A synchronisation event finished. It could have run in the background.','This entry was marked automatic.',"No. There's no location attached to it."]),
 discussion(['Is it exactly an hour?','How reliable are the timestamps?','Could the clock have been wrong?'],
  ['An hour separates the two readable device times.',"We don't have an independent clock for comparison.",'It could have been. Keep these as device times for now.']),
 discussion(['Is anything else readable near that gap?','Do two entries prove the phone stayed in use?','Can we infer when Daniel disappeared?'],
  ['Nothing in between that I can recover.',"No. We don't have a continuous record.",'I would not put a time on his disappearance from this.']),
 discussion(['Could a message corroborate these times?','Would another device help?','Can you cross-check this on your end?'],
  ['Only if the message has a trustworthy timestamp and refers to the same period.',"Perhaps, if we know whose device it is and what it captured.",'I can look through the surviving material. I will tell you if something actually matches.']),
 discussion(['Why does the missing hour matter then?','Is this worth keeping?','Should we concentrate on the readable entries first?'],
  ['It gives us a precise interval to ask about without claiming something happened in it.','Yes. The gap itself is an observation. Its cause is still open.','Yes. The facts on either side are what we can quote.']),
 discussion(['Do we need to tell the whole group?','Would you tell Sophie?','Could we keep the unverified part private?'],
  ['Only share what you can stand behind.','I will leave that conversation to you.','Of course. No one else has this chat from me.']),
 discussion(['Could Sophie place Daniel that evening?','What should I ask Sophie?','Should I mention the missing hour first?'],
  ["She might remember something the phone didn't record.","Start with what she remembers, without suggesting what she ought to remember.","I'd let her tell you what she knows first."]),
 discussion(['I’ll speak with Sophie.','I want to listen to Sophie before we assume anything.','Let’s keep the gap as an open question.'],
  ['Thanks. She deserves room to answer.','That sounds right.','That is all it is for now.'],[timelineDecision.after[1]]),
]
