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
