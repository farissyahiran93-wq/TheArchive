import { otherCopy } from '../content/chapter2Recovery'
export { groupDiscussion, lucasBackup, backupCapture } from '../content/chapter2Discussion'
export { finalActs } from '../content/chapter2FinalActs'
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
