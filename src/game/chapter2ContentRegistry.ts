import { otherCopy } from '../content/chapter2Recovery'
export const chapter2TraceDocuments = [
  ['TA-S14-EARLIER-EXPORT', 'Earlier Contact Export fragment'],
  ['TA-S14-STARRED-DISCREPANCY', 'Comparison of the readable entries'],
  ['TA-S15-RECORD-FRAGMENTS', 'Recovered record fragments'],
] as const
export { groupDiscussion, lucasBackup, backupCapture } from '../content/chapter2Discussion'
export { finalActs } from '../content/chapter2FinalActs'
export { v13FinalActs } from '../content/chapter2FinalActsV13'
export { addedEntry, otherCopy } from '../content/chapter2Recovery'
export { recoveredAudio } from '../content/recoveredAudio'

export const comparisonTurns=otherCopy.turns.map((turn,index)=>index===2?{...turn,options:[
  {text:"What did you look at?",replies:["The surviving entries on either side of yours. Their references line up."]},
  {text:"Can TRACE compare them?",replies:["It can align the readable parts. The damaged blocks are still missing."]},
  {text:"What can't the copy tell us?",replies:["Anything that depends on the missing portion. I can only compare what survived."]},
]}:index===3?{...turn,options:[
  {text:"Could someone have added my number later?",replies:["Possibly. The missing part prevents us from saying for certain yet."]},
  {text:"Could Daniel have known me anyway?",replies:["The comparison can't tell us who Daniel personally knew."]},
  {text:"Can you tell who changed it?",replies:["No. There’s no operator identity in this comparison."]},
]}:turn)
export const recoveryCampaignLines = {
 opening: "It concerns a contact export in my copy.",
 comparison: ["I compared the two copies. Your starred entry has no match in the readable part of the earlier fragment.", "The damaged area still leaves us with a gap. I can't say what the full earlier copy contained or who changed it."],
 completed: ["The missions finished. TRACE has recovered partial messages, notes and record events."],
}

// V13 conversations deliver existing evidence without a recovery interaction.
export const v13OtherCopy = {
 opening: ["I found an earlier fragment of the contact export Daniel shared with me.", 'Earlier Contact Export', "The entries around yours line up, but your starred entry has no match in the readable portion of this earlier copy.", "The fragment is incomplete. I can't tell who changed it or what the missing part contained."],
 turns: [
  {prompts:[],options:[
   {text:'Could someone have added my number later?',replies:["It's possible. The copies show a difference, but they don't identify who made it."]},
   {text:'Could the earlier copy be incomplete?',replies:["It is. The surrounding entries give us a useful comparison, but the missing area still matters."]},
   {text:'Where did this copy come from?',replies:["It's part of the material Daniel shared with me before he stopped replying. I can't authenticate the original."]},
  ],closing:["I'll send you the other records I found with it."]},
 ]
}
export const v13AddedEntry = {
 opening: ["There are also a few messages, a note and activity records from the same material.", 'Daniel’s record fragments', "Daniel questioned whether the newest copy was the right one. The activity records mention a verification and a later modification; they don't identify the operator."],
 turns: [
  {prompts:[],options:[
   {text:'Did Daniel know the record had changed?',replies:["He questioned a version, and the record shows a modification. I can't say what he saw or who made the change."]},
   {text:'Could this be an ordinary work issue?',replies:["It could be. We need more context before connecting it to his disappearance."]},
   {text:'Who was he talking to?',replies:["The other participant isn't identified in this copy. The words are useful, but they don't tell us who was there."]},
  ],closing:["I'll keep looking into the recording reference. For now, these records give us something specific to discuss with the others."]},
 ]
}
export const v13Episode2Documents: Record<string,{title:string;lines:readonly string[]}> = {
 'TA-S14-EARLIER-EXPORT': {title:'Earlier Contact Export',lines:['The readable fragment includes entries corresponding to Contact 006 and Contact 008.','The starred player entry in the later export has no match in this readable region.','The fragment is incomplete. The original, exporter and missing content remain unverified.']},
 'TA-S17-EXPORT-MODIFICATION': {title:'Export modification record',lines:['A modification event follows verification. The identifier matches the starred entry in the later export.','The available record does not identify the operator or establish why the change was made.']},
 'TA-S20-LOCKED-REVISION': {title:'Revision reference',lines:['A separate earlier revision is referenced in the available records.','The revision body and its authenticity have not been established.']},
 'TA-S15-RECORD-FRAGMENTS': {title:'Daniel’s record fragments',lines:['Message: “That’s not the version I checked.”','Message: “Then someone needs to explain what changed.”','Note: “The newest copy isn’t necessarily the correct one. Check what was there before it changed.”','Activity: verification event; partial record modification. The affected entry and operator remain unresolved.','An audio reference is present but does not yet establish the speakers.']},
}
